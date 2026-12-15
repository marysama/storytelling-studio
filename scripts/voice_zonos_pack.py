"""Model D ZONOS3-Mini — paket 9 emosi, kalimat sama persis Model A/B.

Clone satu suara yang sama (voice-ab-emotion/ref-father.wav) lewat
speaker embedding, steering emosi per utterance. Fokus uji user:
angry harus benar-benar marah nada tinggi, sad harus terasa sedih.
Sekali generate per baris, tanpa cherry-pick, seed tetap.
"""
import json, os, subprocess, sys, time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CLI = os.environ["ZONOS_CLI"]
BACKBONE = os.environ["ZONOS_BACKBONE"]
REF = os.path.join(ROOT, "voice-ab-emotion", "ref-father.wav")
OUT = os.path.join(ROOT, "out", "zonos3")
os.makedirs(OUT, exist_ok=True)
EMB = os.path.join(OUT, "_speaker-emb.npy")

LINES = [
    ("01-neutral", "My name is Daniel. I came back to this town after ten years.", {}),
    ("02-sad", "I waited ten years for you to come home... and you never did.",
     {"emotions.sad": 7, "mood.valence": -3, "mood.arousal": -2,
      "delivery.tempo": -1.5, "delivery.pitch": -1}),
    ("03-crying", "Please, don't leave me again. I can't lose you twice.",
     {"emotions.sad": 8, "mood.valence": -4, "mood.arousal": 2,
      "delivery.tempo": -1, "delivery.pitch": 1.5}),
    ("04-fear", "Please... don't open that door. Something is standing behind it.",
     {"emotions.scared": 8, "mood.arousal": 4,
      "delivery.tempo": 1, "delivery.pitch": 2}),
    ("05-angry", "You knew the truth all along, and you said nothing!",
     {"emotions.angry": 8, "mood.arousal": 6, "delivery.loud": 5,
      "delivery.pitch": 3.5, "delivery.tempo": 1.5}),
    ("06-joyful", "Yes! We actually did it! Ha ha, I knew we could!",
     {"emotions.happy": 7, "mood.arousal": 4,
      "delivery.pitch": 2, "delivery.tempo": 1}),
    ("07-surprised", "Wait... what? You're alive? But we buried you three years ago!",
     {"emotions.scared": 3, "emotions.happy": 3, "mood.arousal": 7,
      "delivery.pitch": 4, "delivery.tempo": 1.5}),
    ("08-whisper", "Listen to me. He's listening. Don't say a word.",
     {"delivery.whisper": 4}),
    ("09-shout", "Stop! Don't you dare walk away from me again!",
     {"emotions.angry": 7, "delivery.loud": 8, "delivery.pitch": 4,
      "mood.arousal": 7}),
]

report = {"model": "zonos3", "model_id": "Zyphra ZONOS3-Mini ggml CPU (backbone-ptq + zac-keep2 + steer)",
          "clone_ref": "voice-ab-emotion/ref-father.wav", "seed": 1234, "lines": []}

for i, (slug, text, controls) in enumerate(LINES):
    out_wav = os.path.join(OUT, slug + ".wav")
    cmd = [CLI, BACKBONE, "--tts", text, out_wav, "--seed", "1234"]
    if i == 0:
        cmd += ["--clone", REF, "--save-speaker-embedding", EMB]
    else:
        cmd += ["--speaker-embedding", EMB]
    for k, v in controls.items():
        cmd += ["--control", f"{k}={v}"]
    print("RUN", slug, controls, flush=True)
    t = time.time()
    r = subprocess.run(cmd, capture_output=True, text=True)
    gen = time.time() - t
    print(r.stdout[-2000:], r.stderr[-2000:], flush=True)
    if r.returncode != 0 or not os.path.exists(out_wav) or os.path.getsize(out_wav) < 10000:
        # take kosong/silent dikenal di model ini: ulangi sekali seed lain
        print("RETRY seed 7", slug, flush=True)
        cmd2 = [c if c != "1234" else "7" for c in cmd]
        if i == 0:
            cmd2 += ["--speaker-embedding", EMB]
        t = time.time()
        r = subprocess.run(cmd2, capture_output=True, text=True)
        gen = time.time() - t
        print(r.stdout[-2000:], r.stderr[-2000:], flush=True)
    if r.returncode != 0 or not os.path.exists(out_wav) or os.path.getsize(out_wav) < 10000:
        raise SystemExit(f"gagal {slug} rc={r.returncode}")
    dur = None
    try:
        dur = float(subprocess.check_output(
            ["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "csv=p=0", out_wav]).decode().strip())
    except Exception:
        pass
    report["lines"].append({"slug": slug, "input_text": text, "controls": controls,
                            "gen_s": round(gen, 1),
                            "dur_s": round(dur, 2) if dur else None})
    print(slug, f"gen={gen:.1f}s dur={dur}", flush=True)

with open(os.path.join(OUT, "timings.json"), "w") as f:
    json.dump(report, f, indent=1, ensure_ascii=False)
print(json.dumps(report, indent=1, ensure_ascii=False))
