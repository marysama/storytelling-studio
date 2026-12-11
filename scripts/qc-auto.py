#!/usr/bin/env python3
"""QC gate otomatis untuk MP4 final storytelling-studio.

Repo QC yang dipakai (semua MIT/BSD, jalan di GitHub Actions tanpa GPU):
  - avqa 0.1.0 (operatranscend/avqa): audio ada, silence gaps, loudness
    LUFS, true peak, black frames. Exit non-zero kalau FAIL.
  - video-qc-gate 0.1.1 (emreertekin/video-qc-gate): motion optical-flow
    per 2 detik (static stretch), jitter, near-black, colour jump,
    loudness, noise-like audio, OCR teks. Exit non-zero kalau FAIL.
  - Silero VAD 6.3 (snakers4/silero-vad, MIT): speech coverage %
    (detik berdialog / total durasi) — angka buat "banyak hal gaada
    percakapan". VAD tidak bisa bedakan umur suara.
  - PySceneDetect 0.7.4 (BSD-3): daftar scene + durasi tiap shot.

Threshold terkalibrasi dari baseline video referensi
(goals/animated-storytelling-channel/files/qc-gate-baseline-referensi-2026-12-11.md):
  - Referensi: 0 jeda diam >=0,5 dtk, loudness -13,68 LUFS, 44 cut
    (rata-rata shot 3,1 dtk), 0 black/freeze. Tapi referensi sendiri
    kena FAIL static stretch (3x) + true peak -0,4 di kedua tool.
  - Silence >= 2 dtk di -45 dB (di luar intro/outro) = FAIL.
  - Loudness target -14 LUFS, FAIL kalau selisih > 1,0 LUFS.
  - True peak: WARN kalau > -1,0 dBTP, FAIL kalau > -0,3 dBTP
    (referensi -0,4 jadi WARN, bukan FAIL).
  - Static stretch = WARN dulu, bukan FAIL (referensi sendiri kena 3x).
  - Noise-like audio = WARN (SFX hujan/angin bisa false positive).
  - Resolusi 720x1280 = PASS (preset kita).
  - Hujan di interior: tidak ada repo siap pakai. Dua lapis:
    (a) cek story.js — efek hujan hanya boleh di shot exterior;
    (b) CLIP zero-shot WARN-only (open_clip_torch, best-effort; kalau
    tidak terpasang, cek ini di-skip dengan catatan, bukan FAIL).

Pemakaian:
  python3 scripts/qc-auto.py <file.mp4> [--episode ep01-...] [--out dir]
Keluar 0 kalau tidak ada FAIL, 1 kalau ada FAIL. Selalu tulis
qc_report.md + qc_report.json ke --out.
"""
import json, os, re, shutil, subprocess, sys
from pathlib import Path

LUFS_TARGET = -14.0
LUFS_TOL = 1.0
SILENCE_DB = -45
SILENCE_MIN_S = 2.0
TP_WARN = -1.0
TP_FAIL = -0.3
# Shot interior Ep1 (kamera pakai offset IX = set dalam rumah). Hujan
# hanya boleh di shot exterior. Daftar ini dibaca dari story.js bila ada.
INTERIOR_SHOTS_DEFAULT = {"corridor", "knock3", "answer", "skeptic", "calm", "morning"}
RAIN_SHOTS = {"hook", "headman", "flashlight", "well", "cliff"}


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def ffprobe_json(f):
    r = run(["ffprobe", "-v", "error", "-show_entries",
             "format=duration,size", "-show_entries",
             "stream=codec_type,width,height,r_frame_rate,sample_rate",
             "-of", "json", str(f)])
    return json.loads(r.stdout) if r.returncode == 0 else {}


def silence_gaps(f, duration):
    """Jeda >= SILENCE_MIN_S detik di SILENCE_DB dB (ffmpeg silencedetect)."""
    r = run(["ffmpeg", "-i", str(f), "-af",
             f"silencedetect=noise={SILENCE_DB}dB:d={SILENCE_MIN_S}",
             "-f", "null", "-"])
    # Progress ffmpeg memakai \r, bukan \n — pecah keduanya.
    gaps, pending_start = [], None
    for line in re.split(r"[\r\n]+", r.stderr):
        m1 = re.search(r"silence_start: ([\d.]+)", line)
        m2 = re.search(r"silence_end: ([\d.]+) \| silence_duration: ([\d.]+)", line)
        if m1:
            pending_start = float(m1.group(1))
        elif m2 and pending_start is not None:
            s, e, d = pending_start, float(m2.group(1)), float(m2.group(2))
            pending_start = None
            if d < SILENCE_MIN_S:
                continue
            # Abaikan intro/outro (1 detik awal/akhir).
            if e <= 1.0 or s >= duration - 1.0:
                continue
            gaps.append({"start": round(s, 2), "end": round(e, 2), "duration": round(d, 2)})
    return gaps


def loudness(f):
    """EBU R128 dua pass via loudnorm; kembalikan integrated LUFS + true peak."""
    r = run(["ffmpeg", "-i", str(f), "-af",
             "loudnorm=I=-14:TP=-1.5:LRA=7:print_format=json", "-f", "null", "-"])
    m = re.search(r"\{[^}]*\"input_i\"[^}]*\}", r.stderr)
    if not m:
        return None
    try:
        d = json.loads(m.group(0))
        return {"lufs": float(d["input_i"]), "true_peak_dbTP": float(d["input_tp"])}
    except Exception:
        return None


def tool_path(name):
    """Cari tool di PATH, atau di samping python yang menjalankan script
    (venv Actions/CI tidak selalu punya venv/bin di PATH)."""
    p = shutil.which(name)
    if p:
        return p
    cand = Path(sys.executable).parent / name
    return str(cand) if cand.exists() else name


def speech_coverage(f, duration, tmp):
    """Silero VAD: % durasi yang berisi ucapan manusia."""
    try:
        import torch
        from silero_vad import load_silero_vad, get_speech_timestamps
    except Exception as e:
        return {"status": "skipped", "reason": f"silero-vad tidak tersedia: {e}"}
    wav = tmp / "vad16k.wav"
    r = run(["ffmpeg", "-v", "error", "-y", "-i", str(f),
             "-ac", "1", "-ar", "16000", "-c:a", "pcm_s16le", str(wav)])
    if r.returncode != 0:
        return {"status": "skipped", "reason": "ffmpeg extract audio gagal"}
    try:
        # Baca WAV manual (stdlib wave) — tidak butuh torchaudio/torchcodec.
        import wave
        import numpy as np
        with wave.open(str(wav), "rb") as w:
            n = w.getnframes()
            raw = w.readframes(n)
        audio = torch.from_numpy(
            np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0)
        model = load_silero_vad()
        ts = get_speech_timestamps(audio, model, return_seconds=True)
        speech_s = sum(t["end"] - t["start"] for t in ts)
        return {"status": "ok", "speech_s": round(speech_s, 1),
                "coverage_pct": round(100 * speech_s / duration, 1) if duration else 0,
                "segments": len(ts)}
    except Exception as e:
        return {"status": "skipped", "reason": str(e)}


def scene_list(f):
    """PySceneDetect: daftar shot + durasi; flag shot > 12 detik."""
    try:
        from scenedetect import open_video, SceneManager
        from scenedetect.detectors import ContentDetector
    except Exception as e:
        return {"status": "skipped", "reason": f"scenedetect tidak tersedia: {e}"}
    try:
        video = open_video(str(f))
        mgr = SceneManager()
        mgr.add_detector(ContentDetector(threshold=27.0))
        mgr.detect_scenes(video, show_progress=False)
        scenes = mgr.get_scene_list()
        out = []
        for i, (s, e) in enumerate(scenes):
            out.append({"shot": i + 1, "start_s": round(s.get_seconds(), 2),
                        "end_s": round(e.get_seconds(), 2),
                        "duration_s": round(e.get_seconds() - s.get_seconds(), 2)})
        return {"status": "ok", "count": len(out),
                "long_shots_gt12s": [x for x in out if x["duration_s"] > 12],
                "shots": out}
    except Exception as e:
        return {"status": "skipped", "reason": str(e)}


def story_rain_check(repo_root, episode):
    """Cek story.js: efek hujan (rain(...)) hanya di shot exterior."""
    sj = Path(repo_root) / "episodes" / episode / "story.js"
    if not sj.exists():
        return {"status": "skipped", "reason": "story.js tidak ditemukan"}
    text = sj.read_text(errors="replace")
    # Potong per blok case 'id': — rain(...) hanya dihitung kalau ada
    # di dalam blok case shot itu sendiri (sebelum break/case berikut).
    bad = []
    parts = re.split(r"case '([a-z0-9]+)':", text)
    # parts = [sebelum, id1, isi1, id2, isi2, ...]
    for i in range(1, len(parts) - 1, 2):
        shot, body = parts[i], parts[i + 1]
        # Blok case ganda 'a': case 'b': — isi body milik shot kedua juga;
        # tangani: kalau body diawali "case 'x':", rain di situ milik x.
        m2 = re.match(r"\s*case '([a-z0-9]+)':", body)
        if m2:
            shot = m2.group(1)
            body = body[m2.end():]
        # Berhenti di break pertama (isi setelahnya bukan blok ini).
        body = body.split("break;")[0]
        if "rain(" in body and shot in INTERIOR_SHOTS_DEFAULT:
            bad.append(shot)
    return {"status": "ok", "rain_in_interior_shots": sorted(set(bad)),
            "verdict": "FAIL" if bad else "PASS"}


def clip_rain_warn(f, duration, tmp):
    """CLIP zero-shot WARN-only: frame interior yang terlihat 'hujan di dalam'."""
    try:
        import open_clip, torch
        from PIL import Image
    except Exception as e:
        return {"status": "skipped", "reason": f"open_clip tidak tersedia: {e}"}
    try:
        model, _, preprocess = open_clip.create_model_and_transforms(
            "ViT-B-32", pretrained="laion2b_s34b_b79k")
        tokenizer = open_clip.get_tokenizer("ViT-B-32")
        model.eval()
        labels = ["rain falling inside a room", "a dry room interior",
                  "rain outside a window at night"]
        toks = tokenizer(labels)
        frames_dir = tmp / "clip_frames"
        frames_dir.mkdir(exist_ok=True)
        run(["ffmpeg", "-v", "error", "-y", "-i", str(f), "-vf",
             "fps=1/4,scale=224:-1", str(frames_dir / "f%04d.jpg")])
        hits = []
        with torch.no_grad():
            tf = model.encode_text(toks)
            tf = tf / tf.norm(dim=-1, keepdim=True)
            for img_p in sorted(frames_dir.glob("*.jpg")):
                img = preprocess(Image.open(img_p)).unsqueeze(0)
                imf = model.encode_image(img)
                imf = imf / imf.norm(dim=-1, keepdim=True)
                probs = (100 * (imf @ tf.T).softmax(dim=-1)).squeeze(0)
                p_rain_in = float(probs[0])
                if p_rain_in > 60:
                    hits.append({"frame": img_p.name, "rain_inside_prob_pct": round(p_rain_in, 1)})
        return {"status": "ok", "frames_checked": len(list(frames_dir.glob('*.jpg'))),
                "rain_inside_hits": hits, "verdict": "WARN" if hits else "PASS"}
    except Exception as e:
        return {"status": "skipped", "reason": str(e)}


def run_tool(name, cmd, out_json=None):
    r = run(cmd)
    return {"tool": name, "exit": r.returncode, "stdout": r.stdout[-4000:],
            "stderr": r.stderr[-2000:]}


def main():
    if len(sys.argv) < 2:
        print("pakai: qc-auto.py <file.mp4> [--episode slug] [--out dir]")
        return 2
    f = Path(sys.argv[1])
    if not f.exists():
        print(f"ERROR: file tidak ditemukan: {f}")
        return 2
    episode = "ep01-dont-answer-the-well"
    out_dir = Path("qc-out")
    i = 2
    while i < len(sys.argv):
        if sys.argv[i] == "--episode":
            episode = sys.argv[i + 1]; i += 2
        elif sys.argv[i] == "--out":
            out_dir = Path(sys.argv[i + 1]); i += 2
        else:
            i += 1
    out_dir.mkdir(parents=True, exist_ok=True)
    tmp = out_dir / "_tmp"
    tmp.mkdir(exist_ok=True)
    repo_root = Path(__file__).resolve().parents[1]

    results, fails, warns = {}, [], []

    def fail(msg):
        fails.append(msg)
    def warn(msg):
        warns.append(msg)

    # 1. Dasar: durasi, resolusi, audio.
    probe = ffprobe_json(f)
    fmt = probe.get("format", {})
    streams = probe.get("streams", [])
    duration = float(fmt.get("duration", 0) or 0)
    video = next((s for s in streams if s.get("codec_type") == "video"), {})
    audio = next((s for s in streams if s.get("codec_type") == "audio"), {})
    width, height = int(video.get("width", 0) or 0), int(video.get("height", 0) or 0)
    results["basic"] = {"duration_s": duration, "resolution": f"{width}x{height}",
                        "audio": bool(audio), "size_bytes": int(fmt.get("size", 0) or 0)}
    if not audio:
        fail("tidak ada track audio")
    if (width, height) == (720, 1280):
        results["basic"]["resolution_verdict"] = "PASS (preset 720)"
    else:
        warn(f"resolusi {width}x{height} bukan preset 720x1280")

    # 2. Jeda diam >= 2 detik di -45 dB = FAIL (threshold baseline).
    gaps = silence_gaps(f, duration)
    results["silence_gte2s_at_-45dB"] = {"gaps": gaps, "count": len(gaps)}
    if gaps:
        worst = max(g["duration"] for g in gaps)
        fail(f"{len(gaps)} jeda diam >= 2 dtk, terpanjang {worst} dtk "
             f"(contoh {gaps[0]['start']}-{gaps[0]['end']} dtk)")
    else:
        results["silence_gte2s_at_-45dB"]["verdict"] = "PASS"

    # 3. Loudness + true peak.
    loud = loudness(f)
    results["loudness"] = loud or {"status": "skipped"}
    if loud:
        d = loud["lufs"] - LUFS_TARGET
        results["loudness"]["target_lufs"] = LUFS_TARGET
        if abs(d) > LUFS_TOL:
            fail(f"loudness {loud['lufs']} LUFS, target {LUFS_TARGET} (selisih {d:+.2f})")
        if loud["true_peak_dbTP"] > TP_FAIL:
            fail(f"true peak {loud['true_peak_dbTP']} dBTP > {TP_FAIL}")
        elif loud["true_peak_dbTP"] > TP_WARN:
            warn(f"true peak {loud['true_peak_dbTP']} dBTP di atas {TP_WARN} (masih di bawah FAIL {TP_FAIL})")

    # 4. avqa (loudness/black/silence-pattern) — silence pattern-nya
    #    tidak andal untuk konten musik-bed, jadi dicatat, bukan FAIL gate.
    avqa_bin = tool_path("avqa")
    if shutil.which("avqa") or Path(avqa_bin).exists():
        av = run_tool("avqa", [avqa_bin, str(f), "--lufs", str(int(LUFS_TARGET)), "--json"])
        try:
            avj = json.loads(av["stdout"] or av["stderr"] or "{}")
        except Exception:
            avj = {}
        results["avqa"] = {"exit": av["exit"], "ok": avj.get("ok"),
                           "checks": avj.get("checks", [])}
        if avj.get("checks"):
            for c in avj["checks"]:
                if c["check"] in ("audio_stream", "black_frames") and not c.get("ok"):
                    fail(f"avqa {c['check']}: {c.get('detail')}")
                if c["check"] == "silence_gaps" and not c.get("ok"):
                    d2 = c.get("detail", {})
                    warn(f"avqa silence_gaps (pola, bukan gate): "
                         f"{d2.get('unintended')} unintended, terburuk "
                         f"{d2.get('worst_s')} dtk")
    else:
        results["avqa"] = {"status": "skipped", "reason": "avqa tidak terpasang"}

    # 5. video-qc-gate — static stretch & noise-like = WARN (baseline:
    #    referensi yang bagus pun kena), FAIL lain dicatat.
    vqg_bin = tool_path("video-qc-gate")
    if shutil.which("video-qc-gate") or Path(vqg_bin).exists():
        vqg_dir = out_dir / "vqg"
        # --no-ocr: tesseract tidak selalu ada di runner; OCR caption
        # dicek terpisah dari captions.ass/srt, bukan dari frame.
        vq = run_tool("video-qc-gate",
                      [vqg_bin, str(f), "--out", str(vqg_dir), "--no-ocr"])
        rep = vqg_dir / "qc_report.json"
        vqj = json.loads(rep.read_text()) if rep.exists() else {}
        results["video_qc_gate"] = {"exit": vq["exit"], "report": vqj}
        fails_v = vqj.get("fails", []) or vqj.get("fail", [])
        warns_v = vqj.get("warns", []) or vqj.get("warnings", [])
        for w in warns_v:
            if "unusual resolution" in str(w):
                continue  # false positive: 720x1280 memang preset kita
            warn(f"video-qc-gate WARN: {w}")
        # Static stretch, noise-like & harsh HF sengaja turun jadi WARN
        # (kalibrasi baseline: video referensi yang bagus pun kena).
        for fl in fails_v:
            s = str(fl).lower()
            if "static" in s or "noise-like" in s or "harsh" in s:
                warn(f"video-qc-gate FAIL->WARN (kalibrasi baseline): {fl}")
            else:
                fail(f"video-qc-gate FAIL: {fl}")
    else:
        results["video_qc_gate"] = {"status": "skipped", "reason": "video-qc-gate tidak terpasang"}

    # 6. Silero VAD — speech coverage %.
    results["speech_coverage"] = speech_coverage(f, duration, tmp)
    cov = results["speech_coverage"]
    if cov.get("status") == "ok" and cov["coverage_pct"] < 20:
        warn(f"speech coverage hanya {cov['coverage_pct']}% "
             f"({cov['speech_s']} dtk dialog dari {duration} dtk)")

    # 7. PySceneDetect — shot > 12 detik.
    results["scenes"] = scene_list(f)
    sc = results["scenes"]
    if sc.get("status") == "ok" and sc.get("long_shots_gt12s"):
        warn(f"{len(sc['long_shots_gt12s'])} shot > 12 dtk: "
             f"{[x['start_s'] for x in sc['long_shots_gt12s']]}")

    # 8a. Cek story.js: hujan di interior = FAIL (pencegahan).
    results["story_rain_check"] = story_rain_check(repo_root, episode)
    if results["story_rain_check"].get("verdict") == "FAIL":
        fail(f"story.js: hujan di shot interior {results['story_rain_check']['rain_in_interior_shots']}")

    # 8b. CLIP zero-shot WARN-only (best-effort).
    results["clip_rain_inside"] = clip_rain_warn(f, duration, tmp)
    if results["clip_rain_inside"].get("verdict") == "WARN":
        warn(f"CLIP: kemungkinan hujan di interior di "
             f"{len(results['clip_rain_inside']['rain_inside_hits'])} frame")

    # 9. QA contact sheet (ffmpeg tile) — ganti scripts/qc.sh lama.
    sheet = out_dir / "qa_sheet.jpg"
    run(["ffmpeg", "-v", "error", "-y", "-i", str(f),
         "-vf", "fps=2,scale=180:-1,tile=10x4", "-frames:v", "1", str(sheet)])
    results["qa_sheet"] = str(sheet) if sheet.exists() else None

    verdict = "FAIL" if fails else "PASS"
    results["verdict"] = verdict
    results["fails"] = fails
    results["warns"] = warns
    results["file"] = str(f)
    results["episode"] = episode

    (out_dir / "qc_report.json").write_text(json.dumps(results, indent=2, ensure_ascii=False))
    md = [f"# QC Gate — {episode}", "", f"**Verdict: {verdict}** — {f.name}",
          f"Durasi {duration} dtk, {width}x{height}, "
          f"loudness {loud['lufs'] if loud else '?'} LUFS (target {LUFS_TARGET})",
          "", "## FAIL" if fails else "## FAIL (tidak ada)"]
    md += [f"- {x}" for x in fails] or ["- (tidak ada)"]
    md += ["", "## WARN"]
    md += [f"- {x}" for x in warns] or ["- (tidak ada)"]
    md += ["", "## Angka kunci",
           f"- Jeda diam >= 2 dtk di -45 dB: {len(gaps)} "
           f"(terpanjang {max((g['duration'] for g in gaps), default=0)} dtk)",
           f"- Speech coverage (Silero VAD): "
           f"{cov.get('coverage_pct', '?')}% ({cov.get('speech_s', '?')} dtk)",
           f"- Shot (PySceneDetect): {sc.get('count', '?')} shot, "
           f"{len(sc.get('long_shots_gt12s', []))} shot > 12 dtk",
           f"- Story.js hujan di interior: {results['story_rain_check'].get('verdict', '?')}",
           f"- CLIP hujan-di-dalam: {results['clip_rain_inside'].get('verdict', results['clip_rain_inside'].get('status', '?'))}",
           "", f"Detail lengkap: qc_report.json"]
    (out_dir / "qc_report.md").write_text("\n".join(md) + "\n")

    print(f"QC {verdict}: {len(fails)} FAIL, {len(warns)} WARN — {out_dir}/qc_report.md")
    for x in fails:
        print("FAIL:", x)
    for x in warns:
        print("WARN:", x)
    return 1 if fails else 0


if __name__ == "__main__":
    sys.exit(main())
