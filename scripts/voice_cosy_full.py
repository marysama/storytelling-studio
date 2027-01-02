"""Voice penuh CosyVoice3 (Model B) + mix SFX -> voice.mp3 + mix.mp3 (30fps timeline).

Lake Nyos 16 Des 2026: per-line Mandarin emotion instruct dari lines.json
(field "instruct"), ref narator sama seperti Yoro/kuis. Assembly adaptif +
mix disalin dari voice_full.py; profil SFX "nyos" ditambah di bawah.

- CosyVoice3 CPU, instruct emosi Mandarin per baris (hormat/tertahan untuk
  Nyos; tanpa angry/shout). Ref clone = output Kokoro (Apache-2.0) casting
  yang user setujui, bukan rekaman orang asli.
- Dialog + start frame + instruct dari episodes/<slug>/lines.json.
- SFX disintesis numpy, cue persis kata bernama. Tanpa bed melodis.

Jalan di GitHub Actions (workflow voice-cosy-full.yml). Output di-commit ke repo:
episodes/<slug>/voice.mp3, mix.mp3, line-timings.json — supaya voice-timing,
captions, dan finish-qc bisa jalan tanpa plumbing run-id antar workflow.
"""
import json, os, subprocess, sys, time
import numpy as np

EP = sys.argv[1] if len(sys.argv) > 1 else "ep01-dont-answer-the-well"
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
EPDIR = os.path.join(ROOT, "episodes", EP)
WORK = os.path.join(ROOT, "build", EP, "work")
os.makedirs(os.path.join(WORK, "lines"), exist_ok=True)
SR_V = 24000  # placeholder; di-set ulang = model.sample_rate setelah load
SR = 48000
FPS = 30
_cfg = {}
_cfgp = os.path.join(EPDIR, "config.json")
if os.path.exists(_cfgp):
    _cfg = json.load(open(_cfgp))
DUR = _cfg.get("duration_frames", 5100) / FPS

lines = json.load(open(os.path.join(EPDIR, "lines.json")))
print(f"{len(lines)} lines", flush=True)

# ---------------- 1. generate per line (CosyVoice3) ----------------
# API terbukti di scripts/voice_emotion_pack.py: AutoModel(model_dir env),
# inference_instruct2(text, "You are a helpful assistant. <Mandarin><|endofprompt|>",
# ref_path, stream=False), seed 1234, SR = model.sample_rate.
import torch
import torchaudio as ta
_repo = os.environ.get("COSYVOICE_REPO")
if _repo:
    sys.path[:0] = [_repo, os.path.join(_repo, "third_party", "Matcha-TTS")]
from cosyvoice.cli.cosyvoice import AutoModel

t0 = time.time()
model = AutoModel(model_dir=os.environ["COSYVOICE_MODEL_DIR"])
SR_V = model.sample_rate  # jangan hardcode; assembly assert sr==SR_V, mix resample ke 48k
print("model load", round(time.time() - t0, 1), "s sr", SR_V, flush=True)

timings = []
for ln in lines:
    t = time.time()
    ref = os.path.join(ROOT, ln["ref"])
    instruct = f"You are a helpful assistant. {ln['instruct']}<|endofprompt|>"
    torch.manual_seed(1234)
    chunks = [j["tts_speech"] for j in model.inference_instruct2(
        ln["text"], instruct, ref, stream=False)]
    wav = torch.cat(chunks, dim=1)
    path = os.path.join(WORK, "lines", ln["id"] + ".wav")
    ta.save(path, wav, SR_V)
    _tempo = float(ln.get("tempo", _cfg.get("voice_tempo", 1.0)))
    if _tempo != 1.0:
        # Kuis spot-the-difference: jendela narasi sempit (hook 3 dtk, A 4 dtk,
        # reveal 1,5 dtk, narator diam fase cari) — CosyVoice3 mentah terlalu
        # lambat dan bocor ke fase cari. atempo jaga pitch, identitas tetap.
        _tmp = path + ".tempo.wav"
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path,
                        "-filter:a", f"atempo={_tempo}", _tmp], check=True)
        os.replace(_tmp, path)
        wav, _sr = ta.load(path)
        print(ln["id"], "tempo", _tempo, flush=True)
    dur = wav.shape[1] / SR_V
    start = ln["start_frame"] / FPS
    timings.append({**ln, "gen_s": round(time.time() - t, 1), "dur_s": round(dur, 2),
                    "start_s": round(start, 2), "end_s": round(start + dur, 2),
                    "end_frame": int(round((start + dur) * FPS))})
    print(ln["id"], ln["who"], f"{dur:.2f}s", f"f{ln['start_frame']}-{int(round((start + dur) * FPS))}", flush=True)

json.dump(timings, open(os.path.join(EPDIR, "line-timings.json"), "w"), indent=1, ensure_ascii=False)

# ---------------- 2. rakit voice.mp3 di timeline 170 dtk ----------------
# Penempatan adaptif (revisi 11 Des): Chatterbox non-deterministik — durasi
# tiap baris berubah tiap run. Aturan: tiap baris mulai di max(start rencana,
# akhir baris sebelumnya + 0,25 dtk) — tidak pernah menumpuk baris
# sebelumnya, dan ditarik maju bila baris sebelumnya keluar lebih pendek.
# (v4 sempat menarik baris ke awal shot: simulasi membuktikan itu
# mengompres dialog ke depan shot dan membuka jeda 6 dtk di akhir shot —
# aturan itu DIBATALKAN, kembali ke aturan ini.)
voice = np.zeros(int(DUR * SR_V), np.float32)
prev_end = -1.0
for ln, tm in zip(lines, timings):
    wav, sr = ta.load(os.path.join(WORK, "lines", ln["id"] + ".wav"))
    assert sr == SR_V
    v = wav[0].numpy().astype(np.float32)
    dur = len(v) / SR_V
    start = max(tm["start_s"], prev_end + 0.25)
    tm["start_s"] = round(start, 2)
    tm["start_frame"] = int(round(start * FPS))
    tm["end_s"] = round(start + dur, 2)
    tm["end_frame"] = int(round((start + dur) * FPS))
    i = int(start * SR_V)
    j = min(len(voice), i + len(v))
    if j > i:
        voice[i:j] += v[: j - i]
    prev_end = start + dur
    print(ln["id"], "placed f", tm["start_frame"], "-", tm["end_frame"], flush=True)
json.dump(timings, open(os.path.join(EPDIR, "line-timings.json"), "w"), indent=1, ensure_ascii=False)
# normalisasi puncak ringan, tanpa kompresor/emosi tambahan
peak = np.abs(voice).max() or 1.0
voice = voice / peak * 0.85
ta.save(os.path.join(WORK, "voice24.wav"), torch.from_numpy(voice)[None, :], SR_V)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(WORK, "voice24.wav"),
                "-codec:a", "libmp3lame", "-b:a", "128k",
                os.path.join(EPDIR, "voice.mp3")], check=True)
print("voice.mp3 ok", flush=True)

# ---------------- 3. mix SFX + voice -> mix.mp3 ----------------
rng = np.random.default_rng(11)
N = int(DUR * SR)
t_all = np.arange(N) / SR

def place(buf, sig, t0, gain=1.0):
    i = int(t0 * SR); j = min(N, i + len(sig))
    if i < N and j > i:
        buf[i:j] += sig[: j - i] * gain

def env(n, a=0.005, r=0.2):
    t = np.arange(n) / SR
    return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t / r)

def lp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4); return np.fft.irfft(X, len(x)).astype(np.float32)

def noise(d):
    return rng.standard_normal(int(d * SR)).astype(np.float32)

def knock(gain=1.0, f0=78):
    """TOK ketukan pintu/sumur: pukul kayu + klik."""
    d = 0.32; n = int(d * SR); t = np.arange(n) / SR
    body = (np.sin(2 * np.pi * f0 * t * (1 + 0.5 * np.exp(-t * 40))) * np.exp(-t * 16)
            + lp_fast(noise(d), 1200) * np.exp(-t * 28) * 0.5)
    return (body * gain).astype(np.float32)

def rumble(d, gain=1.0):
    n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 160) * 3 * np.minimum(1, t / 0.2) * np.exp(-t / (d * 0.45)) * gain).astype(np.float32)

def thump():
    """Detak jantung tunggal (lub)."""
    d = 0.22; n = int(d * SR); t = np.arange(n) / SR
    return (np.sin(2 * np.pi * 52 * t) * np.exp(-t * 18) * 0.9).astype(np.float32)

def tick():
    d = 0.06; n = int(d * SR); t = np.arange(n) / SR
    return (hp_fast(noise(d), 2500) * np.exp(-t * 60) * 0.5).astype(np.float32)

def step_wet():
    d = 0.28; n = int(d * SR); t = np.arange(n) / SR
    return (lp_fast(noise(d), 700) * np.exp(-t * 12) * 0.8
            + np.sin(2 * np.pi * 65 * t) * np.exp(-t * 14) * 0.5).astype(np.float32)

def rain_bed(d, gain=0.035):
    """Hujan jauh: noise pita menengah, naik-turun pelan.
    Gain + lowpass diturunkan (revisi 11 Des): hujan sintetis lama memicu
    WARN harsh HF / noise-like di QC, dan terdengar terlalu keras di dalam rumah."""
    n = int(d * SR); t = np.arange(n) / SR
    s = hp_fast(lp_fast(noise(d), 3200), 1200)
    mod = 0.75 + 0.25 * np.sin(2 * np.pi * 0.23 * t)
    fade = np.minimum(1, t / 0.6) * np.minimum(1, (d - t) / 0.8)
    return (s * mod * fade * gain).astype(np.float32)

sfx = np.zeros(N, np.float32)
# Bed ambience kontinu (revisi 11 Des, v5): film tidak pernah hening digital.
# Tiga kali revisi membuktikan kejar-kejaran start baris tidak bisa menutup
# jeda diam secara deterministik (Chatterbox me-re-roll durasi tiap run:
# v2 2,05 dtk, v3 2,43+2,51 dtk, v4 2,09+2,63 dtk — selalu ada 2 jeda yang
# lolos). Jadi selain dialog padat (56 baris, ~57% VAD), mix kini punya
# room-tone/angin pelan di seluruh 170 dtk, dinormalisasi ke RMS -40 dBFS
# (di atas ambang hening QC -45 dB, di bawah dialog; level ambience film
# yang wajar, bukan trik senyap). Bed ini TIDAK menggantikan dialog.
_bed = lp_fast(noise(DUR), 500)
_bed = _bed / (np.sqrt(np.mean(_bed ** 2)) + 1e-9) * 0.01  # RMS -40 dBFS
_mod = 0.8 + 0.2 * np.sin(2 * np.pi * 0.07 * t_all)
_bed = (_bed * _mod).astype(np.float32)
_bed[: int(0.5 * SR)] *= np.linspace(0, 1, int(0.5 * SR))
_bed[-int(0.5 * SR):] *= np.linspace(1, 0, int(0.5 * SR))
sfx += _bed
print("ambience bed RMS", round(float(np.sqrt(np.mean(_bed ** 2))), 4), flush=True)
F = lambda f: f / FPS
if _cfg.get("sfx") == "nyos":
    # Lake Nyos: hormat/tertahan. SFX persis kata bernama (storyboard),
    # tanpa bed melodis, TANPA thunder, TANPA heartbeat. Cue dihitung dari
    # start baris final T[id] + offset kata proporsional posisi kata di teks
    # x durasi baris (estimasi; tidak ada word-alignment helper di voice_full).
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        """Waktu estimasi kata `word` (kemunculan ke-occ) di baris lid."""
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def whuff(t0, gain=0.30):
        """Lampu minyak padam: puff noise terfilter + sine turun pelan."""
        d = 0.38; n = int(d * SR); t = np.arange(n) / SR
        puff = lp_fast(noise(d), 900) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
        drop = np.sin(2 * np.pi * (210 - 120 * t / d) * t) * np.exp(-t * 9) * 0.35
        place(sfx, ((puff * 0.8 + drop) * gain).astype(np.float32), t0)
    def tink(t0, freq=2600, gain=0.14):
        """Glass tink/clink: ping sine tinggi decay cepat + harmonik."""
        d = 0.45; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.45 * np.sin(2 * np.pi * freq * 2.76 * t)) * np.exp(-t * 16) * gain
        place(sfx, sig.astype(np.float32), t0)
    def bird(t0, f0=2900, gain=0.045):
        """Burung jauh: dua chirp sweep pelan."""
        for k, dt in enumerate([0.0, 0.34]):
            d = 0.22; n = int(d * SR); t = np.arange(n) / SR
            chirp = np.sin(2 * np.pi * (f0 + 650 * np.sin(2 * np.pi * 7 * t)) * t) * np.exp(-t * 11) * gain
            place(sfx, chirp.astype(np.float32), t0 + dt)
    def insects(t0, d, gain=0.05, fade_in=False):
        """Serangga malam/pagi: noise HP ber-AM; fade out (l03) / in (l17)."""
        n = int(d * SR); t = np.arange(n) / SR
        s = hp_fast(noise(d), 4800) * (0.55 + 0.45 * np.sin(2 * np.pi * 19 * t))
        envv = np.linspace(0.05, 1.0, n) if fade_in else np.linspace(1.0, 0.03, n)
        place(sfx, (s * envv * gain).astype(np.float32), t0)
    def fizz(t0, d, gain=0.10, crescendo=False):
        """Desis gas terlarut: noise HP; crescendo naik ke burst (l11)."""
        n = int(d * SR); t = np.arange(n) / SR
        s = hp_fast(noise(d), 3200)
        envv = (np.linspace(0.08, 1.0, n) ** 2) if crescendo else np.sin(np.pi * np.minimum(1, t / d)) ** 1.2
        place(sfx, (s * envv * gain).astype(np.float32), t0)
    def pssh(t0, gain=0.22):
        """Tutup soda lepas (HANYA l11; ditahan di l09 botol tersegel)."""
        d = 0.65; n = int(d * SR); t = np.arange(n) / SR
        s = hp_fast(noise(d), 2600) * np.exp(-t * 7)
        place(sfx, (s * gain).astype(np.float32), t0)
    def swell(t0, d, cutoff, gain, hp=False):
        """Noise LP/HP membengkak lalu surut (angin, hush aliran, muffle)."""
        n = int(d * SR); t = np.arange(n) / SR
        s = hp_fast(noise(d), cutoff) if hp else lp_fast(noise(d), cutoff)
        place(sfx, (s * np.sin(np.pi * np.minimum(1, t / d)) ** 1.5 * gain).astype(np.float32), t0)
    def groan(t0, gain=0.30):
        """Air dalam naik: sine sangat rendah turun + noise LP pelan."""
        d = 1.9; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * (58 - 16 * t / d) * t) * 0.7
               + lp_fast(noise(d), 220) * 0.8) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.3
        place(sfx, (sig * gain).astype(np.float32), t0)
    def match(t0, gain=0.20):
        """Korek: scratch noise pendek + desis api menangkap."""
        d = 0.16; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (hp_fast(noise(d), 3800) * np.exp(-t * 22) * gain).astype(np.float32), t0)
        fizz(t0 + 0.14, 0.9, gain=0.055)
        swell(t0 + 0.14, 1.4, 700, 0.06)
    def cup_slide(t0, gain=0.16):
        d = 0.34; n = int(d * SR); t = np.arange(n) / SR
        s = lp_fast(noise(d), 1500) * np.sin(np.pi * np.minimum(1, t / d)) ** 2
        place(sfx, (s * gain).astype(np.float32), t0)
    # l01 hook: rumble rendah di bawah "1986", whuff persis "out", lalu hening
    place(sfx, rumble(2.2, 0.32), max(0.0, W("l01", "1986") - 0.2))
    whuff(W("l01", "out"), 0.34)
    tink(W("l02", "oil"), 2500, 0.13)                       # l02 glass tink "oil"
    insects(T.get("l03", 7.0), 3.2, 0.05)                   # l03 serangga memudar
    bird(W("l04", "morning"))                               # l04 burung jauh
    swell(W("l04", "morning"), 3.4, 520, 0.10)              #     + angin pelan
    for name in ["Nyos", "Kam", "Cha", "Subum"]:            # l05 whuff tiap desa
        whuff(W("l05", name), 0.26)
    for opt in ["fire", "poison", "gas"]:                   # l06 tick tiap opsi
        place(sfx, tick(), W("l06", opt), 0.45)
    swell(W("l07", "deep"), 2.8, 300, 0.22)                 # l07 muffle bawah air
    fizz(W("l08", "dissolved"), 2.2, 0.085)                 # l08 fizz "dissolved"
    tink(W("l09", "bottle"), 1900, 0.13)                    # l09 clink saja, NO pssh
    groan(W("l10", "rose"))                                 # l10 groan "rose"
    _burst = W("l11", "burst")                              # l11 klimaks terkendali
    fizz(max(0.0, _burst - 1.15), 1.25, 0.16, crescendo=True)
    swell(_burst, 1.5, 1600, 0.34)                          #     foam whoosh
    pssh(_burst, 0.20)                                      #     soda pssh akhirnya
    swell(W("l12", "flowed"), 3.2, 780, 0.20)               # l12 flowing hush
    _l13 = T.get("l13", 51.0)                               # l13 counter + lampu padam berurutan
    for i in range(9):
        place(sfx, tick(), _l13 + 0.25 + i * 0.38, 0.34)
    for i in range(5):
        whuff(_l13 + 0.7 + i * 0.78, 0.24)
    whuff(W("l14", "thirty-seven"), 0.28)                   # l14 satu whuff
    _slow = W("l15", "slowly")                              # l15 fountain spray pipa
    swell(_slow, 3.6, 2400, 0.13, hp=True)
    for i in range(14):
        place(sfx, tick(), _slow + 0.2 + i * 0.24, 0.16)
    match(W("l16", "breath"))                               # l16 korek + api "breath"
    insects(T.get("l17", 71.0), 4.2, 0.045, fade_in=True)   # l17 serangga sore kembali
    cup_slide(W("l18", "seven")); cup_slide(W("l18", "cups"))  # l18 teaser kuis besok
    cup_slide(W("l18", "shuffling"))
    tink(W("l18", "coin"), 3300, 0.16)                      #     coin clink "coin"
    print("nyos cue ok", flush=True)
elif _cfg.get("sfx") == "playa":
    # Walking Stones: angin gurun + retak es persis kata + gesekan batu.
    # Tanpa bed melodis. Cue dari start baris final + offset kata proporsional.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def wind_gust(t0, d, gain=0.12):
        n = int(d * SR); t = np.arange(n) / SR
        s = lp_fast(noise(d), 650) * (0.7 + 0.3 * np.sin(2 * np.pi * 0.4 * t))
        place(sfx, (s * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4 * gain).astype(np.float32), t0)
    def ice_crack(t0, gain=0.3):
        # pop + retak beruntun: burst HP pendek menurun
        for k, dt in enumerate([0.0, 0.09, 0.21, 0.38]):
            d = 0.07; n = int(d * SR); t = np.arange(n) / SR
            sig = hp_fast(noise(d), 2600) * np.exp(-t * 55) * gain * (1 - k * 0.18)
            place(sfx, sig.astype(np.float32), t0 + dt)
        d = 0.5; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (hp_fast(noise(d), 3400) * np.exp(-t * 7) * gain * 0.35).astype(np.float32), t0)
    def scrape(t0, d, gain=0.14):
        # batu bergeser di lumpur basah: noise LP kasar berdenyut pelan
        n = int(d * SR); t = np.arange(n) / SR
        s = lp_fast(noise(d), 420) * (0.65 + 0.35 * np.sin(2 * np.pi * 2.2 * t))
        place(sfx, (s * np.sin(np.pi * np.minimum(1, t / d)) ** 1.2 * gain).astype(np.float32), t0)
    def beep(t0, freq=1560, gain=0.1):
        d = 0.12; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (np.sin(2 * np.pi * freq * t) * np.exp(-t * 18) * gain).astype(np.float32), t0)
    wind_gust(0.0, 5.0, 0.13)                                  # hook angin gurun
    place(sfx, rumble(2.0, 0.3), max(0.0, W("l01", "moved") - 0.2))
    scrape(W("l01", "moved"), 1.6, 0.16)                       # batu bergeser "moved"
    wind_gust(W("l02", "tracks"), 4.0, 0.1)
    for opt in ["storm", "magnetism", "thinner"]:              # tick tiap opsi tebak
        place(sfx, tick(), W("l04", opt), 0.45)
    for i in range(3):                                         # beep GPS
        beep(W("l05", "GPS") + i * 0.32)
    wind_gust(W("l06", "pond"), 3.6, 0.08)                     # kolam tenang
    ice_crack(W("l07", "froze"), 0.16)                         # es mulai membeku
    ice_crack(W("l08", "crack"), 0.38)                         # RETAK persis kata "crack"
    ice_crack(W("l08", "crack") + 0.9, 0.22)
    ice_crack(W("l09", "broke"), 0.3)                          # lembaran pecah "broke"
    wind_gust(W("l10", "wind"), 4.2, 0.16)                     # angin ringan mendorong
    scrape(W("l11", "nudged"), 3.4, 0.17)                      # batu didorong panel
    scrape(W("l12", "carve"), 2.2, 0.13)                       # mengukir jejak "carve"
    for i in range(6):                                         # 60+ batu: scrape berlapis
        scrape(T.get("l13", 60.0) + 0.3 + i * 0.55, 1.8, 0.09)
    wind_gust(W("l14", "apart"), 3.8, 0.11)
    ice_crack(W("l15", "windowpane"), 0.2)                     # retak lembut penutup
    wind_gust(W("l15", "desert"), 4.0, 0.09)
    place(sfx, rumble(1.8, 0.32), T.get("l16", 75.0) + 0.5)    # janji kuis besok
    beep(W("l16", "spot"), 1180, 0.12)
    print("playa cue ok", flush=True)
elif _cfg.get("sfx") == "ringing":
    # Ringing Rocks: dering lonceng inharmonik persis kata + thud + hutan.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def ring_bell(t0, f0=740, gain=0.34):
        # partial inharmonik batu berdering: fundamental + overtone tak-harmonik
        d = 2.6; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2*np.pi*f0*t) * np.exp(-t*1.9)
               + 0.55*np.sin(2*np.pi*f0*2.76*t) * np.exp(-t*2.8)
               + 0.32*np.sin(2*np.pi*f0*5.4*t) * np.exp(-t*4.2)
               + 0.18*np.sin(2*np.pi*f0*8.9*t) * np.exp(-t*6.0))
        strike = hp_fast(noise(0.08), 3000) * np.exp(-np.arange(int(0.08*SR))/SR*60)
        sig[:len(strike)] += strike * 0.8
        place(sfx, (sig * gain).astype(np.float32), t0)
    def thud(t0, gain=0.4):
        d = 0.35; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2*np.pi*92*t) * np.exp(-t*20)
               + lp_fast(noise(d), 700) * np.exp(-t*24) * 0.7)
        place(sfx, (sig * gain).astype(np.float32), t0)
    def bird(t0, f0=2900, gain=0.04):
        for k, dt in enumerate([0.0, 0.34]):
            d = 0.22; n = int(d * SR); t = np.arange(n) / SR
            chirp = np.sin(2*np.pi*(f0+650*np.sin(2*np.pi*7*t))*t) * np.exp(-t*11) * gain
            place(sfx, chirp.astype(np.float32), t0 + dt)
    def leaves(t0, d, gain=0.07):
        n = int(d * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(d), 4200), 1400) * (0.7+0.3*np.sin(2*np.pi*0.35*t))
        place(sfx, (sig * np.sin(np.pi*np.minimum(1, t/d))**1.3 * gain).astype(np.float32), t0)
    def crack_ice(t0, gain=0.28):
        for k, dt in enumerate([0.0, 0.1, 0.23, 0.4]):
            d = 0.07; n = int(d * SR); t = np.arange(n) / SR
            place(sfx, (hp_fast(noise(d), 2600) * np.exp(-t*55) * gain * (1-k*0.18)).astype(np.float32), t0+dt)
    ring_bell(max(0.0, W("l01", "bell") - 0.15), 740, 0.38)   # hook: dering dulu
    ring_bell(W("l02", "rings"), 820, 0.34)
    thud(W("l02", "thud"), 0.45)                              # tetangga: thud
    ring_bell(W("l03", "sing"), 690, 0.3)
    for opt in ["hollow", "metal", "tension"]:
        place(sfx, tick(), W("l04", opt), 0.45)
    bird(T.get("l05", 20.0) + 0.6); leaves(T.get("l05", 20.0), 5.0)
    for i in range(8):                                        # tick survei hitung batu
        place(sfx, tick(), T.get("l06", 26.0) + 0.4 + i*0.42, 0.3)
    ring_bell(W("l07", "rang"), 780, 0.32)
    place(sfx, rumble(3.2, 0.36), W("l08", "magma") - 0.3)    # magma purba
    place(sfx, rumble(2.6, 0.3), W("l09", "tearing"))
    crack_ice(W("l10", "freeze"), 0.3); crack_ice(W("l10", "cracked"), 0.36)
    leaves(W("l11", "weathers"), 4.0, 0.06)
    ring_bell(W("l12", "bell"), 740, 0.36)                    # tension -> lonceng
    thud(W("l13", "silent"), 0.35)
    ring_bell(W("l13", "sing"), 860, 0.34)
    ring_bell(W("l14", "hammer"), 740, 0.4)                   # pukulan terakhir
    for i in range(6):                                        # teaser count-it: flash beep cepat
        d = 0.09; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (np.sin(2*np.pi*(1100+i*160)*t) * np.exp(-t*24) * 0.1).astype(np.float32),
              T.get("l15", 74.0) + 0.3 + i*0.3)
    print("ringing cue ok", flush=True)
elif _cfg.get("sfx") == "yoro2":
    # Yoro v2 storyboard disetujui: pagi sesudah badai, takjub bukan horor.
    # Ambience alami: burung pagi + tetes atap; hujan CC0 hanya legenda;
    # air sungai persis "floods"; marimba festival; lonceng gereja sekali.
    def load_cc0(name):
        raw = subprocess.run(["ffmpeg","-v","error","-i",os.path.join(ROOT,"assets","sfx",name),
                              "-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
        return np.frombuffer(raw,dtype=np.float32).copy()
    rain = load_cc0("rain-tent.mp3"); drip_s = load_cc0("water-drip.mp3")
    rain = rain / (np.sqrt(np.mean(rain**2))+1e-9) * 0.02
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def bird(t0, f0=2600):
        d=0.28; n=int(d*SR); t=np.arange(n)/SR
        chirp=np.sin(2*np.pi*(f0+700*np.sin(2*np.pi*9*t))*t)*np.exp(-t*9)*0.06
        place(sfx, chirp.astype(np.float32), t0)
    for tt in [1.2,4.8,9.5,15.0,21.5,44.0,52.0,64.0,73.0,77.5]:
        bird(tt, 2300+ (int(tt*10)%5)*180)
    # tetes atap + ikan menggelepar persis kata fish (l02), ember (l05)
    for i in range(4):
        place(sfx, drip_s, T.get("l02",8.8)+2.2+i*0.5, 0.7)
    def flop(t0):
        d=0.22; n=int(d*SR); t=np.arange(n)/SR
        sig=(lp_fast(noise(d),900)*np.exp(-t*16)*0.7+np.sin(2*np.pi*180*t)*np.exp(-t*22)*0.25)
        place(sfx, sig.astype(np.float32), t0)
    for lid,off in [("l02",2.6),("l03",0.4),("l05",1.4),("l05",3.2),("l07",0.5),("l11",5.2),("l13",1.2)]:
        flop(T.get(lid,0)+off)
    def clank(t0):
        d=0.4; n=int(d*SR); t=np.arange(n)/SR
        sig=(np.sin(2*np.pi*620*t)+0.6*np.sin(2*np.pi*930*t))*np.exp(-t*14)*0.16
        place(sfx, sig.astype(np.float32), t0)
    clank(T.get("l05",22.2)+0.9); clank(T.get("l12",57.0)+2.0); clank(T.get("l16",75.7)+0.3)
    # legenda: hujan CC0 naik + lonceng gereja jauh sekali
    ls, le = T.get("l06",29.8), T.get("l08",38.8)
    seg = rain[:int(max(1.0,le-ls)*SR)].copy()
    seg *= np.linspace(0.25,1.0,len(seg)).astype(np.float32)
    place(sfx, seg, ls)
    def bell(t0):
        d=2.4; n=int(d*SR); t=np.arange(n)/SR
        sig=(np.sin(2*np.pi*523*t)+0.5*np.sin(2*np.pi*784*t)+0.25*np.sin(2*np.pi*1046*t))*np.exp(-t*1.6)*0.12
        place(sfx, sig.astype(np.float32), t0)
    bell(T.get("l06",29.8)+1.0)
    # waterspout: angin melemah persis teori langit (l08-l09)
    wd = max(2.0, T.get("l10",46.5)-T.get("l08",38.8))
    wn = int(wd*SR); wt = np.arange(wn)/SR
    wind = lp_fast(noise(wd),700) * np.linspace(0.5,0.03,wn) * 0.5
    place(sfx, wind.astype(np.float32), T.get("l08",38.8))
    # sungai banjir persis kata floods (l11): air deras lalu surut
    fd = 7.0; fn=int(fd*SR)
    flood = lp_fast(noise(fd),1100) * (np.linspace(0.15,1.0,fn//2).tolist()+np.linspace(1.0,0.2,fn-fn//2).tolist()) * 0.55
    place(sfx, flood.astype(np.float32), T.get("l11",49.8)+1.6)
    # festival: marimba jauh (bilah kayu pentatonik) + keramaian pelan
    def marimba(t0, freq):
        d=0.7; n=int(d*SR); t=np.arange(n)/SR
        sig=(np.sin(2*np.pi*freq*t)+0.35*np.sin(2*np.pi*freq*3.9*t))*np.exp(-t*7)*0.14
        place(sfx, sig.astype(np.float32), t0)
    notes=[523,587,659,784,880,784,659,587,523,659,784,880]
    fs0=T.get("l12",57.0)
    for i,fq in enumerate(notes):
        marimba(fs0+0.4+i*0.42, fq)
    crowd = lp_fast(noise(6.0),500)*0.10
    place(sfx, crowd.astype(np.float32), fs0)
    print("yoro2 cue ok", flush=True)
elif _cfg.get("sfx") == "countit":
    # Kuis count-it Atacama (21 Des): narator DIAM fase flash, whoosh persis
    # tiap meteor (frame event story.js), blip pelan lampu merah pesawat,
    # tick counter tiap angka reveal akumulasi, ding jawaban, desis uap
    # janji sungai mendidih. Tanpa bed melodis.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def whoosh_c(t0, gain=0.26, dur=0.42):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 5200), 900) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    def ding_c(t0, freq=1320, gain=0.18):
        d = 0.8; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t)) * np.exp(-t * 6) * gain
        place(sfx, sig.astype(np.float32), t0)
    def blip_c(t0, gain=0.07):
        d = 0.16; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (np.sin(2 * np.pi * 880 * t) * np.exp(-t * 22) * gain).astype(np.float32), t0)
    # angin gurun malam pelan di bawah dialog
    wind = lp_fast(noise(DUR), 420)
    wind = wind / (np.sqrt(np.mean(wind ** 2)) + 1e-9) * 0.006
    place(sfx, wind.astype(np.float32), 0)
    # hook: 3 whoosh meteor demo frame 0
    for fr in (0, 22, 48):
        whoosh_c(fr / 30, 0.30)
    ding_c(T.get("l01", 0.2) + 1.5, 980, 0.12)            # "Blink, and you lose"
    # flash ronde: (frame awal fase, offset event, tipe) persis story.js
    R1 = [(6,'w'),(21,'g'),(36,'w'),(51,'r'),(66,'g'),(81,'w'),(96,'r'),(111,'w'),(126,'g'),(141,'w'),(156,'r')]
    R2 = [(5,'g'),(17,'w'),(29,'w'),(38,'r'),(50,'g'),(62,'w'),(71,'g'),(83,'w'),(95,'r'),(104,'w'),(116,'g'),(128,'w'),(137,'g'),(149,'r'),(161,'w'),(170,'g')]
    R3 = [(5,'w'),(16,'g'),(27,'r'),(38,'w'),(49,'g'),(49,'w'),(60,'g'),(71,'r'),(82,'w'),(93,'g'),(104,'w'),(115,'r'),(126,'g'),(137,'w'),(137,'g'),(148,'w'),(159,'r'),(170,'g'),(181,'w'),(192,'g'),(203,'w')]
    for base, evs in ((165, R1), (465, R2), (780, R3)):
        for off, typ in evs:
            if typ == 'r':
                blip_c((base + off) / 30)
            else:
                whoosh_c((base + off) / 30, 0.30 if typ == 'g' else 0.24)
    # reveal akumulasi: tick tiap slot counter + ding jawaban di awal
    for a, b, total in ((345, 404, 8), (660, 719, 6), (1005, 1124, 17)):
        ding_c(a / 30, 1320, 0.18)
        slot = (b - a + 1) / total
        for i in range(total):
            place(sfx, tick(), (a + i * slot) / 30, 0.5)
    ding_c(T.get("l08", 37.7) + 2.4, 880, 0.12)           # "subitizing"
    # janji besok: desis uap sungai mendidih
    _st = T.get("l09", 42.2) + 0.9
    d = 1.8; n = int(d * SR); t = np.arange(n) / SR
    steam = hp_fast(noise(d), 3000) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4 * 0.13
    place(sfx, steam.astype(np.float32), _st)
    print("countit cue ok", flush=True)
elif _cfg.get("sfx") == "shanay":
    # Shanay-Timpishka (22 Des): hutan Amazon + desis uap + gelembung hot
    # spring persis kata bernama, hujan persis "Rain", rumble panas bumi,
    # whoosh air naik. Tanpa bed melodis.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def hiss(t0, d=1.8, gain=0.13):
        n = int(d * SR); t = np.arange(n) / SR
        sig = hp_fast(noise(d), 3000) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4 * gain
        place(sfx, sig.astype(np.float32), t0)
    def bubbling(t0, d=3.5, gain=0.16):
        rng = np.random.default_rng(41)
        for _ in range(int(d * 7)):
            bt = t0 + rng.random() * d
            f0 = 300 + rng.random() * 700
            bd = 0.09 + rng.random() * 0.08
            n = int(bd * SR); t = np.arange(n) / SR
            sig = np.sin(2 * np.pi * (f0 + 500 * t / bd) * t) * np.exp(-t * 26) * gain
            place(sfx, sig.astype(np.float32), bt)
    def bird(t0, f0=2900, gain=0.04):
        for k, dt in enumerate([0.0, 0.32]):
            d = 0.2; n = int(d * SR); t = np.arange(n) / SR
            chirp = np.sin(2*np.pi*(f0+600*np.sin(2*np.pi*7*t))*t) * np.exp(-t*11) * gain
            place(sfx, chirp.astype(np.float32), t0 + dt)
    def insects(t0, d, gain=0.028):
        n = int(d * SR); t = np.arange(n) / SR
        s_ = np.sin(2*np.pi*4300*t) * (0.5 + 0.5*np.sin(2*np.pi*13*t)) ** 2
        place(sfx, (s_ * np.sin(np.pi*np.minimum(1, t/d))**1.2 * gain).astype(np.float32), t0)
    def stream(t0, d=4.5, gain=0.09):
        n = int(d * SR); t = np.arange(n) / SR
        sig = lp_fast(noise(d), 1600) * np.sin(np.pi*np.minimum(1, t/d))**1.2 * gain
        place(sfx, sig.astype(np.float32), t0)
    def beep(t0, freq=1560, gain=0.09):
        d = 0.14; n = int(d * SR); t = np.arange(n) / SR
        place(sfx, (np.sin(2*np.pi*freq*t) * np.exp(-t*20) * gain).astype(np.float32), t0)
    def whoosh(t0, gain=0.22, dur=0.7):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4200), 700) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    # ambience hutan pelan di bawah dialog (burung + serangga, bukan musik)
    for tt in [0.8, 6.5, 12.0, 22.5, 33.0, 44.0, 55.0, 66.0, 74.5]:
        bird(tt, 2400 + (int(tt * 10) % 5) * 220)
    insects(1.0, 9.0); insects(28.0, 9.0); insects(58.0, 9.0)
    hiss(max(0.0, W("l01", "eighty-six") - 0.2), 2.2, 0.15)   # hook: desis uap
    bubbling(W("l01", "river"), 3.0, 0.12)
    hiss(W("l02", "boiling"), 2.0, 0.14)
    bubbling(W("l03", "boiled"), 2.5, 0.11)
    for opt in ["volcano", "sun", "faults"]:
        place(sfx, tick(), W("l04", opt), 0.45)
    stream(W("l05", "stream"), 4.5, 0.10)                     # hulu 27C tenang
    bubbling(W("l06", "springs"), 4.0, 0.17)                  # hot spring masuk
    hiss(W("l06", "dangerous"), 1.6, 0.12)
    beep(W("l07", "ninety-nine"), 1560, 0.10)                 # probe 99,1C
    beep(W("l07", "ninety-nine") + 0.22, 1560, 0.08)
    bubbling(W("l07", "spring"), 3.5, 0.15)
    bird(W("l08", "legend"), 2100, 0.045)
    whoosh(W("l09", "real"), 0.2, 0.8); hiss(W("l09", "real") + 0.3, 1.8, 0.12)
    # hujan persis kata Rain: patter noise highpass
    _rt = W("l10", "Rain"); d = 4.2; n = int(d * SR); t = np.arange(n) / SR
    rain_sig = hp_fast(noise(d), 2400) * np.sin(np.pi*np.minimum(1, t/d))**1.3 * 0.11
    place(sfx, rain_sig.astype(np.float32), _rt)
    place(sfx, rumble(3.4, 0.34), W("l11", "underground") - 0.2)  # panas bumi
    whoosh(W("l12", "rises"), 0.24, 0.9)                      # air naik lagi
    bubbling(W("l12", "springs"), 3.5, 0.15); hiss(W("l12", "river"), 1.8, 0.12)
    place(sfx, tick(), W("l13", "magma"), 0.4)
    place(sfx, tick(), W("l13", "volcano"), 0.4)
    hiss(W("l13", "rising"), 2.0, 0.13)
    hiss(W("l14", "touch"), 1.6, 0.11)                        # peringatan panas
    # teaser odd-one-out: 3 kicau sama + 1 beda nada (yang berbohong)
    for i, fq in enumerate([2600, 2600, 2600, 1750]):
        bird(T.get("l15", 74.0) + 0.4 + i * 0.55, fq, 0.05)
    print("shanay cue ok", flush=True)
elif _cfg.get("sfx") == "oddone":
    # Kuis odd-one-out Nairobi (23 Des): narator DIAM fase think, pop panel
    # hewan muncul bertahap, tick timer 6..1 tiap detik, ding+buzz reveal
    # pembohong, ambience savana senja (burung + serangga pelan), rumble
    # janji danau batu. Tanpa bed melodis. Frame persis story.js: think
    # mulai 165/465/765 (7 dtk), reveal 375/675/975.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def pop_o(t0, f0=520, gain=0.34):
        d = 0.18; n = int(d * SR); t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * (f0 + 500 * t / d) * t) * np.exp(-t * 20) * gain
        place(sfx, sig.astype(np.float32), t0)
    def ding_o(t0, freq=1320, gain=0.18):
        d = 0.8; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t)) * np.exp(-t * 6) * gain
        place(sfx, sig.astype(np.float32), t0)
    def buzz_o(t0, gain=0.16):
        d = 0.42; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 185 * t) + 0.6 * np.sin(2 * np.pi * 370 * t)) \
            * np.sin(np.pi * t / d) ** 1.2 * gain
        place(sfx, sig.astype(np.float32), t0)
    def bird_o(t0, f0=2600, gain=0.035):
        for dt in [0.0, 0.3]:
            d = 0.18; n = int(d * SR); t = np.arange(n) / SR
            chirp = np.sin(2*np.pi*(f0+500*np.sin(2*np.pi*7*t))*t) * np.exp(-t*12) * gain
            place(sfx, chirp.astype(np.float32), t0 + dt)
    def insects_o(t0, d, gain=0.02):
        n = int(d * SR); t = np.arange(n) / SR
        s_ = np.sin(2*np.pi*4400*t) * (0.5 + 0.5*np.sin(2*np.pi*12*t)) ** 2
        place(sfx, (s_ * np.sin(np.pi*np.minimum(1, t/d))**1.2 * gain).astype(np.float32), t0)
    # ambience savana senja pelan di bawah dialog
    for tt in [1.2, 8.0, 17.5, 27.0, 36.5]:
        bird_o(tt, 2300 + (int(tt * 10) % 5) * 200)
    insects_o(0.5, 12.0); insects_o(20.0, 12.0); insects_o(34.0, 9.0)
    # hook: 4 pop hewan + buzz persis "lying"
    for i in range(4):
        pop_o((8 + i * 8) / 30, 460 + i * 90, 0.3)
    buzz_o(T.get("l01", 0.2) + 1.35, 0.13)
    ding_o(T.get("l02", 3.2) + 1.6, 980, 0.12)          # "Spot the liar"
    for a in (165, 465, 765):                            # tiap ronde think
        for i in range(4):                               # panel muncul bertahap
            pop_o((a + i * 12) / 30, 500 + i * 80, 0.32)
        for k in range(6):                               # timer 6..1
            place(sfx, tick(), (a + 35 + k * 35) / 30, 0.8 if k == 5 else 0.55)
    for a in (375, 675, 975):                            # reveal pembohong
        ding_o(a / 30, 1320, 0.18)
        buzz_o(a / 30 + 0.12, 0.15)
        place(sfx, knock(0.35, 120), a / 30 + 0.3)
    ding_o(T.get("l08", 35.7) + 3.2, 880, 0.12)          # "illusory truth effect"
    place(sfx, rumble(1.8, 0.3), T.get("l09", 40.7) + 0.5)  # janji danau batu
    print("oddone cue ok", flush=True)
elif _cfg.get("sfx") == "natron":
    # Lake Natron format baru (24 Des): angin kering pelan, crackle garam/
    # kristal persis "stone" + "sodium carbonate", tick tiap opsi
    # Stone/salt/soda, desis + gelembung di "sixty degrees"/"burn",
    # senyap relatif + crack di "die", kepak sayap + panggilan flamingo
    # berkelompok rendah (bukan melodi) di l08, whoosh loop l09.
    # Tanpa bed musik melodis.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def crackle(t0, d=1.1, gain=0.16, seed=71):
        """Kristal garam retak: rentetan klik highpass acak makin jarang."""
        rng = np.random.default_rng(seed)
        for _ in range(int(d * 26)):
            bt = t0 + (rng.random() ** 1.4) * d
            bd = 0.025 + rng.random() * 0.045
            n = int(bd * SR); t = np.arange(n) / SR
            sig = hp_fast(noise(bd), 3400) * np.exp(-t * 90) * gain * (0.5 + rng.random())
            place(sfx, sig.astype(np.float32), bt)
    def crack(t0, gain=0.34):
        """Satu retakan kering tunggal (kata die): klik + badan kayu pendek."""
        place(sfx, knock(gain, 150), t0)
        crackle(t0 + 0.03, 0.5, 0.13, seed=73)
    def hiss_n(t0, d=1.8, gain=0.13):
        n = int(d * SR); t = np.arange(n) / SR
        sig = hp_fast(noise(d), 3200) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.4 * gain
        place(sfx, sig.astype(np.float32), t0)
    def bubbling_n(t0, d=3.2, gain=0.15):
        rng = np.random.default_rng(79)
        for _ in range(int(d * 7)):
            bt = t0 + rng.random() * d
            f0 = 280 + rng.random() * 650
            bd = 0.09 + rng.random() * 0.08
            n = int(bd * SR); t = np.arange(n) / SR
            sig = np.sin(2 * np.pi * (f0 + 460 * t / bd) * t) * np.exp(-t * 26) * gain
            place(sfx, sig.astype(np.float32), bt)
    def whoosh_n(t0, gain=0.22, dur=0.75):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4200), 650) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    def flamingo_calls(t0, d=4.2, gain=0.05):
        """Panggilan kawanan lesser flamingo: chirp rendah berkelompok
        acak (frekuensi/waktu jitter, BUKAN melodi) + kepak sayap."""
        rng = np.random.default_rng(83)
        for _ in range(int(d * 9)):
            bt = t0 + rng.random() * d
            f0 = 620 + rng.random() * 480
            bd = 0.13 + rng.random() * 0.1
            n = int(bd * SR); t = np.arange(n) / SR
            chirp = np.sin(2 * np.pi * (f0 - 180 * t / bd
                                        + 90 * np.sin(2 * np.pi * 17 * t)) * t) \
                * np.sin(np.pi * t / bd) ** 1.3 * gain * (0.6 + rng.random() * 0.7)
            place(sfx, chirp.astype(np.float32), bt)
        for _ in range(7):  # kepak sayap: denyut noise lowpass
            bt = t0 + rng.random() * d
            bd = 0.22
            n = int(bd * SR); t = np.arange(n) / SR
            flap = lp_fast(noise(bd), 900) * np.sin(np.pi * t / bd) ** 2 * 0.16
            place(sfx, flap.astype(np.float32), bt)
    # angin kering Rift Valley pelan di bawah dialog (bukan musik)
    wind = lp_fast(noise(DUR), 460)
    wind = wind / (np.sqrt(np.mean(wind ** 2)) + 1e-9) * 0.006
    place(sfx, wind.astype(np.float32), 0)
    crackle(W("l01", "stone"), 1.2, 0.18)                    # hook: kristal garam
    for opt in ["Stone", "salt", "soda"]:                    # taruhan A/B/C
        place(sfx, tick(), W("l02", opt), 0.5)
    crackle(W("l02", "Stone") + 0.05, 0.7, 0.1, seed=89)
    place(sfx, tick(), W("l03", "pH"), 0.42)                 # kartu pH 10.5
    bubbling_n(W("l03", "water"), 2.6, 0.1)
    hiss_n(W("l04", "sixty"), 2.0, 0.15)                     # shallows 60C
    bubbling_n(W("l04", "sixty"), 3.4, 0.16)
    hiss_n(W("l04", "burn"), 1.5, 0.13)
    crackle(W("l05", "stone"), 0.9, 0.12, seed=97)           # myth: koreksi kering
    crack(W("l06", "die"))                                   # senyap relatif + crack
    crackle(W("l06", "sodium"), 1.8, 0.17, seed=101)         # lapisan tumbuh
    crackle(W("l07", "dry"), 1.4, 0.12, seed=103)
    whoosh_n(W("l07", "statues"), 0.13, 1.1)                 # angin garam di deretan patung
    flamingo_calls(W("l08", "hatches"), 4.4, 0.05)           # twist: kawanan hidup
    whoosh_n(W("l08", "flamingos"), 0.18, 0.9)
    crackle(W("l09", "Stone"), 0.8, 0.13, seed=107)          # loop ke frame 0
    place(sfx, tick(), W("l09", "Soda"), 0.5)                # jawaban: soda
    whoosh_n(W("l09", "Tomorrow"), 0.24, 0.85)               # teaser higher-or-lower
    place(sfx, tick(), W("l09", "higher"), 0.45)
    place(sfx, tick(), W("l09", "lower"), 0.45)
    print("natron cue ok", flush=True)
elif _cfg.get("sfx") == "waterfall":
    # Upward waterfall Kinder Downfall (31 Des): ambience air terjun
    # kontinu (noise lowpass + desis spray pelan, BUKAN bed melodis),
    # wind gust persis kata "wind" (kuat di l04, pelan di taruhan
    # l02/l08), spray hiss persis "spray" (l06) + "throws" (l05),
    # whoosh naik persis "up" (l01/l05), tick tiap opsi taruhan,
    # tetes kecil persis "trickle" (l07), whoosh janji "Tomorrow".
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def wind_gust(t0, d=2.6, gain=0.20):
        """Hembusan angin: noise lowpass membengkak, cutoff terasa naik
        lewat lapisan band menengah yang ikut membengkak."""
        n = int(d * SR); t = np.arange(n) / SR
        envv = np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
        low = lp_fast(noise(d), 520) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.55 * t))
        mid = hp_fast(lp_fast(noise(d), 1900), 700) * np.minimum(1, t / (d * 0.45))
        place(sfx, ((low * 1.15 + mid * 0.55) * envv * gain).astype(np.float32), t0)
    def spray_hiss(t0, d=2.0, gain=0.13):
        """Desis spray: noise highpass halus membengkak lalu surut."""
        n = int(d * SR); t = np.arange(n) / SR
        sig = hp_fast(noise(d), 3400) * np.sin(np.pi * np.minimum(1, t / d)) ** 1.35 * gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh_up(t0, gain=0.20, dur=0.8):
        """Air terlempar naik: whoosh band menengah cepat."""
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4600), 650) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    def drip(t0, gain=0.10):
        """Tetes trickle musim panas: sine turun pendek."""
        d = 0.16; n = int(d * SR); t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * (980 - 520 * t / d) * t) * np.exp(-t * 26) * gain
        place(sfx, sig.astype(np.float32), t0)
    # ambience air terjun kontinu di bawah dialog: deru rendah +
    # lapisan spray jauh, modulasi pelan tak beraturan (bukan musik)
    fall = lp_fast(noise(DUR), 880)
    fall = fall / (np.sqrt(np.mean(fall ** 2)) + 1e-9) * 0.011
    spray_far = hp_fast(lp_fast(noise(DUR), 5200), 2400)
    spray_far = spray_far / (np.sqrt(np.mean(spray_far ** 2)) + 1e-9) * 0.0035
    amb = (fall + spray_far) * (0.82 + 0.18 * np.sin(2 * np.pi * 0.09 * t_all))
    amb[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    amb[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
    place(sfx, amb.astype(np.float32), 0)
    whoosh_up(W("l01", "up"), 0.24, 0.9)                     # hook: air naik
    spray_hiss(W("l01", "waterfall"), 1.6, 0.09)
    for opt in ["Gravity", "wind", "camera"]:                # taruhan A/B/C
        place(sfx, tick(), W("l02", opt), 0.5)
    wind_gust(W("l02", "wind"), 1.7, 0.11)                   # gust pelan di "wind"
    place(sfx, tick(), W("l03", "Thirty"), 0.42)             # kartu 30 m
    spray_hiss(W("l03", "dropping"), 2.2, 0.10)              # air jatuh dari tebing
    wind_gust(W("l04", "wind"), 3.4, 0.26)                   # GUST KUAT persis "wind"
    place(sfx, rumble(1.8, 0.30), W("l04", "slams"))         # angin menghantam tebing
    place(sfx, tick(), W("l04", "seventy-five"), 0.45)       # kartu 75 km/h
    whoosh_up(W("l05", "up"), 0.22, 0.9)                     # udara terdesak naik
    whoosh_up(W("l05", "throws"), 0.26, 1.0)                 # air terlempar balik
    spray_hiss(W("l05", "throws"), 2.0, 0.13)
    spray_hiss(W("l06", "spray"), 2.6, 0.16)                 # SPRAY HISS persis "spray"
    wind_gust(W("l06", "miles"), 2.4, 0.12)                  # awan spray terbawa jauh
    for i in range(4):                                       # trickle musim panas
        drip(W("l07", "trickle") + i * 0.38, 0.10 - i * 0.015)
    whoosh_up(W("l07", "upside-down"), 0.16, 0.8)             # Hawaii/India
    for opt in ["gravity", "wind", "camera"]:                # taruhan penutup
        place(sfx, tick(), W("l08", opt), 0.5)
    wind_gust(W("l08", "wind"), 1.6, 0.10)
    whoosh_up(W("l08", "Tomorrow"), 0.22, 0.85)              # janji besok
    place(sfx, tick(), W("l08", "true"), 0.45)
    place(sfx, tick(), W("l08", "false"), 0.45)
    print("waterfall cue ok", flush=True)
elif _cfg.get("sfx") == "blueblood":
    # Quiz true-or-false darah biru (2 Jan 2027): stamp thud + tick
    # countdown di taruhan, pop persis "False", bubble fizz tabung,
    # shimmer persis "scatters", splash + copper chime persis "copper",
    # whoosh janji "Tomorrow". Tanpa bed melodis; ambience lab sangat
    # pelan (noise lowpass) di bawah dialog.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def stamp_thud(t0, gain=0.55):
        """Cap TRUE/FALSE menghantam: thud rendah + klik kertas."""
        d = 0.3; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 64 * t * (1 + 0.4 * np.exp(-t * 30))) * np.exp(-t * 15)
               + lp_fast(noise(d), 900) * np.exp(-t * 30) * 0.6
               + hp_fast(noise(d), 3000) * np.exp(-t * 70) * 0.25)
        place(sfx, (sig * gain).astype(np.float32), t0)
    def pop(t0, gain=0.5):
        """Pop reveal persis kata False: sine naik cepat."""
        d = 0.14; n = int(d * SR); t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * (420 + 900 * t / d) * t) * np.exp(-t * 30)
        place(sfx, (sig * gain).astype(np.float32), t0)
    def bubble_fizz(t0, d=3.2, gain=0.10):
        """Gelembung O2 di tabung: desis halus + letupan kecil acak."""
        sig = hp_fast(noise(d), 2600) * np.sin(np.pi * np.minimum(1, np.arange(int(d * SR)) / (d * SR))) ** 1.2 * gain
        place(sfx, sig.astype(np.float32), t0)
        for i in range(14):
            bt = t0 + 0.15 + i * (d - 0.3) / 14 + float(rng.uniform(-0.05, 0.05))
            bd = 0.07; bn = int(bd * SR); bt_arr = np.arange(bn) / SR
            f0 = float(rng.uniform(700, 1500))
            place(sfx, (np.sin(2 * np.pi * f0 * bt_arr) * np.exp(-bt_arr * 55) * 0.09).astype(np.float32), bt)
    def shimmer(t0, d=1.8, gain=0.07):
        """Kilau cahaya menyebar persis 'scatters': harmonik sine pelan naik."""
        n = int(d * SR); t = np.arange(n) / SR
        envv = np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
        sig = (np.sin(2 * np.pi * (1568 + 420 * t / d) * t)
               + 0.6 * np.sin(2 * np.pi * (2093 + 560 * t / d) * t)
               + 0.35 * np.sin(2 * np.pi * (2637 + 700 * t / d) * t)) * envv * gain
        place(sfx, sig.astype(np.float32), t0)
    def splash(t0, d=1.6, gain=0.20):
        """Cipratan air pantai horseshoe crab: noise lowpass membengkak."""
        n = int(d * SR); t = np.arange(n) / SR
        envv = np.sin(np.pi * np.minimum(1, t / d)) ** 1.4
        sig = (lp_fast(noise(d), 1500) * 0.9 + hp_fast(lp_fast(noise(d), 5200), 2200) * 0.4) * envv * gain
        place(sfx, sig.astype(np.float32), t0)
    def copper_chime(t0, gain=0.16):
        """Denting tembaga persis 'copper': parsial logam meluruh."""
        d = 1.4; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 1568 * t) * np.exp(-t * 5.5)
               + 0.55 * np.sin(2 * np.pi * 2349 * t) * np.exp(-t * 7.5)
               + 0.3 * np.sin(2 * np.pi * 3136 * t) * np.exp(-t * 10)) * gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh_bb(t0, gain=0.20, dur=0.8):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4600), 650) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    # ambience lab/pantai sangat pelan di bawah dialog (bukan musik)
    amb = lp_fast(noise(DUR), 700)
    amb = amb / (np.sqrt(np.mean(amb ** 2)) + 1e-9) * 0.006
    amb[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    amb[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
    place(sfx, amb.astype(np.float32), 0)
    place(sfx, tick(), W("l01", "blue"), 0.45)               # hook: vena biru
    whoosh_bb(W("l01", "air"), 0.14, 0.7)
    stamp_thud(W("l02", "True"))                             # cap TRUE
    stamp_thud(W("l02", "false"), 0.6)                       # cap FALSE
    for i in range(5):                                       # countdown taruhan
        place(sfx, tick(), W("l02", "comments") + 0.35 + i * 0.8, 0.5)
    pop(W("l03", "False"))                                   # POP reveal
    stamp_thud(W("l03", "False") + 0.05, 0.5)
    bubble_fizz(W("l03", "oxygen"), 3.4, 0.10)               # gelembung O2 tabung
    place(sfx, tick(), W("l03", "bright"), 0.45)
    place(sfx, tick(), W("l03", "dark"), 0.45)
    shimmer(W("l04", "scatters"))                            # SHIMMER persis scatters
    whoosh_bb(W("l04", "deeper"), 0.13, 0.9)                 # merah dive
    splash(W("l05", "horseshoe"), 1.8, 0.20)                 # SPLASH pantai
    copper_chime(W("l05", "copper"))                         # CHIME persis copper
    place(sfx, tick(), W("l05", "iron"), 0.45)
    shimmer(W("l05", "blue"), 1.4, 0.06)                     # darah biru menyala
    whoosh_bb(W("l06", "Tomorrow"), 0.22, 0.85)              # janji besok
    place(sfx, tick(), W("l06", "bleeds"), 0.45)
    print("blueblood cue ok", flush=True)
elif _cfg.get("sfx") == "dragontree":
    # Fenomena dragon's blood tree Socotra (3 Jan 2027): ambience angin
    # kering plateau sangat pelan, drip resin persis "bleeds"/"resin",
    # tick tiap opsi taruhan A/B/C + countdown, wind gust persis
    # "Socotra"/"mist", pop reveal persis "not blood", chime persis
    # "dragon's blood", tick tiap kegunaan resin, shimmer persis
    # "mist", whoosh janji "Tomorrow". Tanpa bed melodis.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def resin_drip(t0, gain=0.20):
        """Tetes resin kental: sine turun lambat + klik basah kecil."""
        d = 0.34; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * (720 - 380 * t / d) * t) * np.exp(-t * 13)
               + hp_fast(noise(d), 2400) * np.exp(-t * 60) * 0.3)
        place(sfx, (sig * gain).astype(np.float32), t0)
    def wind_gust_dt(t0, d=2.6, gain=0.18):
        """Hembusan angin kering plateau: noise lowpass membengkak."""
        n = int(d * SR); t = np.arange(n) / SR
        envv = np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
        low = lp_fast(noise(d), 520) * (0.75 + 0.25 * np.sin(2 * np.pi * 0.5 * t))
        mid = hp_fast(lp_fast(noise(d), 1800), 700) * np.minimum(1, t / (d * 0.45))
        place(sfx, ((low * 1.15 + mid * 0.5) * envv * gain).astype(np.float32), t0)
    def pop_dt(t0, gain=0.5):
        d = 0.14; n = int(d * SR); t = np.arange(n) / SR
        sig = np.sin(2 * np.pi * (420 + 900 * t / d) * t) * np.exp(-t * 30)
        place(sfx, (sig * gain).astype(np.float32), t0)
    def resin_chime(t0, gain=0.15):
        """Denting resin persis 'dragon's blood': parsial logam meluruh."""
        d = 1.4; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 1318 * t) * np.exp(-t * 5.5)
               + 0.55 * np.sin(2 * np.pi * 1975 * t) * np.exp(-t * 7.5)
               + 0.3 * np.sin(2 * np.pi * 2637 * t) * np.exp(-t * 10)) * gain
        place(sfx, sig.astype(np.float32), t0)
    def shimmer_dt(t0, d=1.8, gain=0.07):
        n = int(d * SR); t = np.arange(n) / SR
        envv = np.sin(np.pi * np.minimum(1, t / d)) ** 1.5
        sig = (np.sin(2 * np.pi * (1568 + 420 * t / d) * t)
               + 0.6 * np.sin(2 * np.pi * (2093 + 560 * t / d) * t)) * envv * gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh_dt(t0, gain=0.20, dur=0.8):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4600), 650) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    # ambience angin kering plateau sangat pelan di bawah dialog
    amb = lp_fast(noise(DUR), 460)
    amb = amb / (np.sqrt(np.mean(amb ** 2)) + 1e-9) * 0.007
    amb[: int(0.4 * SR)] *= np.linspace(0, 1, int(0.4 * SR))
    amb[-int(0.6 * SR):] *= np.linspace(1, 0, int(0.6 * SR))
    place(sfx, amb.astype(np.float32), 0)
    resin_drip(W("l01", "bleeds"), 0.24)                     # DRIP persis bleeds
    resin_drip(W("l01", "bleeds") + 0.55, 0.16)
    for opt in ["Real", "resin", "painted"]:                  # taruhan A/B/C
        place(sfx, tick(), W("l02", opt), 0.5)
    for i in range(5):                                       # countdown taruhan
        place(sfx, tick(), W("l02", "comments") + 0.35 + i * 0.8, 0.5)
    wind_gust_dt(W("l03", "Socotra"), 3.0, 0.20)             # angin plateau
    place(sfx, tick(), W("l03", "nowhere"), 0.45)
    place(sfx, tick(), W("l03", "Nine"), 0.45)               # kartu 9 m
    place(sfx, tick(), W("l03", "twelve"), 0.45)             # kartu 12 m
    pop_dt(W("l04", "not"))                                  # POP reveal
    resin_drip(W("l04", "weeps"), 0.22)
    resin_drip(W("l04", "resin"), 0.26)                      # DRIP persis resin
    resin_chime(W("l04", "dragon"))                          # CHIME dragon's blood
    place(sfx, tick(), W("l05", "thousand"), 0.45)
    for use in ["dye", "pigment", "medicine", "violin"]:     # 4 kegunaan resin
        place(sfx, tick(), W("l05", use), 0.5)
    wind_gust_dt(W("l06", "umbrella"), 2.6, 0.14)
    shimmer_dt(W("l06", "mist"))                             # SHIMMER persis mist
    wind_gust_dt(W("l06", "mist"), 2.8, 0.16)
    resin_drip(W("l07", "bleeding"), 0.20)                   # loop ke frame 0
    whoosh_dt(W("l07", "Tomorrow"), 0.22, 0.85)              # janji kuis besok
    place(sfx, tick(), W("l07", "quiz"), 0.45)
    print("dragontree cue ok", flush=True)
elif _cfg.get("sfx") == "storm":
    # Quiz higher-or-lower padang badai (25 Des): bed angin+hujan rendah
    # (noise, bukan melodi), crack guntur persis "Lightning"/"Higher",
    # tick tiap opsi higher/lower/same, tick countdown tiap detik think
    # (frame 270..390), ding "Thirty", crackle listrik "bolt"/"channel",
    # boom dalam "thunder", whoosh "Tomorrow" + tick "waterfall".
    # Gain konservatif: puncak guntur sedang, tidak clipping.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    _tm = {tm["id"]: tm for tm in timings}
    def W(lid, word, occ=1):
        tm = _tm.get(lid)
        if tm is None:
            return 0.0
        text = tm["text"].lower(); w = word.lower(); idx = -1
        for _ in range(occ):
            idx = text.find(w, idx + 1)
            if idx < 0:
                return tm["start_s"]
        return tm["start_s"] + (idx / max(len(text), 1)) * tm["dur_s"]
    def thunder_crack(t0, gain=0.42, dur=2.0):
        """Retakan guntur: burst highpass tajam + rumble rendah menyusul."""
        d = 0.4; n = int(d * SR); t = np.arange(n) / SR
        crack_sig = hp_fast(noise(d), 1600) * np.exp(-t * 13) * gain
        place(sfx, crack_sig.astype(np.float32), t0)
        place(sfx, rumble(dur, gain * 0.75), t0 + 0.06)
    def thunder_boom(t0, gain=0.5, dur=2.4):
        """Boom dalam guntur: sub sine turun + noise lowpass panjang."""
        n = int(dur * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * (58 - 16 * np.minimum(1, t / dur)) * t)
               * np.exp(-t * 1.7) * gain
               + lp_fast(noise(dur), 240) * np.minimum(1, t / 0.08)
               * np.exp(-t / (dur * 0.42)) * gain * 0.9)
        place(sfx, sig.astype(np.float32), t0)
    def crackle_e(t0, d=0.9, gain=0.12, seed=131):
        """Crackle listrik kanal petir: klik highpass acak rapat."""
        rng = np.random.default_rng(seed)
        for _ in range(int(d * 34)):
            bt = t0 + rng.random() * d
            bd = 0.02 + rng.random() * 0.04
            n = int(bd * SR); t = np.arange(n) / SR
            sig = hp_fast(noise(bd), 4200) * np.exp(-t * 110) * gain * (0.5 + rng.random())
            place(sfx, sig.astype(np.float32), bt)
    def ding_s(t0, freq=1320, gain=0.16):
        d = 0.8; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t)) * np.exp(-t * 6) * gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh_s(t0, gain=0.22, dur=0.8):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = hp_fast(lp_fast(noise(dur), 4200), 650) * np.sin(np.pi * t / dur) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    # bed angin padang + hujan rendah di bawah dialog (bukan musik)
    wind = lp_fast(noise(DUR), 460)
    wind = wind / (np.sqrt(np.mean(wind ** 2)) + 1e-9) * 0.006
    place(sfx, wind.astype(np.float32), 0)
    place(sfx, rain_bed(DUR, 0.026), 0)
    thunder_crack(W("l01", "Lightning"), 0.42, 1.9)          # hook: petir menyambar
    crackle_e(W("l01", "Lightning") + 0.15, 0.7, 0.09, seed=137)
    for opt in ["higher", "lower", "same"]:                  # taruhan A/B/C
        place(sfx, tick(), W("l02", opt), 0.5)
    for k, fr in enumerate(range(270, 391, 30)):             # countdown 5..1
        place(sfx, tick(), fr / 30, 0.8 if k == 4 else 0.55)
    thunder_crack(W("l04", "Higher"), 0.55, 2.3)             # reveal: crack besar
    ding_s(W("l04", "Thirty"), 1320, 0.16)                   # angka 30.000
    crackle_e(W("l05", "bolt"), 0.9, 0.12, seed=139)         # kanal petir
    crackle_e(W("l05", "channel"), 0.9, 0.11, seed=149)
    thunder_boom(W("l06", "thunder"), 0.5, 2.4)              # udara meledak = guntur
    whoosh_s(W("l07", "Tomorrow"), 0.22, 0.85)               # teaser air terjun naik
    place(sfx, tick(), W("l07", "waterfall"), 0.45)
    print("storm cue ok", flush=True)
elif _cfg.get("sfx") == "museum":
    # Kuis spot-the-difference museum (19 Des): narator DIAM fase cari,
    # tick jam tiap detik countdown 5->1, thump mask, ding reveal ring,
    # room tone arsip pelan. Tanpa bed melodis. Frame persis story.js:
    # hook 0-89; ronde A 90/420/750 (4 dtk), mask +120 (0,5 dtk),
    # B +135 (5 dtk cari), reveal +285 (1,5 dtk); tutup 1080-1259.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def ding_m(t0, freq=1180, gain=0.16):
        d = 0.8; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t)) * np.exp(-t * 6) * gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh_m(t0, gain=0.30):
        d = 0.45; n = int(d * SR); t = np.arange(n) / SR
        sig = lp_fast(noise(d), 1400) * np.sin(np.pi * t / d) ** 2 * gain
        place(sfx, sig.astype(np.float32), t0)
    # room tone arsip: dengung sangat pelan di bawah dialog
    room = lp_fast(noise(DUR), 380)
    room = room / (np.sqrt(np.mean(room ** 2)) + 1e-9) * 0.005
    place(sfx, room.astype(np.float32), 0)
    place(sfx, knock(0.5, 92), 0.12)                    # hook: ketuk meja arsip
    ding_m(T.get("l01", 0.2) + 1.55, 980, 0.13)          # "five seconds"
    for a in (90, 420, 750):                            # tiap ronde
        whoosh_m((a + 118) / 30, 0.34)                  # mask masuk
        place(sfx, thump(), (a + 122) / 30, 0.8)        # mask menutup
        for k in range(5):                              # countdown 5..1 tick jam
            place(sfx, tick(), (a + 135 + k * 30) / 30, 0.85 if k == 4 else 0.6)
        ding_m((a + 285) / 30, 1320, 0.20)              # reveal ring emas
        place(sfx, knock(0.35, 120), (a + 288) / 30)    # objek ditunjuk
    ding_m(T.get("l08", 36.2) + 2.6, 880, 0.12)          # "change blindness"
    place(sfx, rumble(1.6, 0.30), T.get("l09", 40.4) + 0.4)  # janji batu berdering
    print("museum cue ok", flush=True)
elif _cfg.get("sfx") == "cups7":
    # Kuis 7 cups Marrakech: gesekan cangkir kuningan persis tiap swap event
    # story.js, clink koin mark/reveal, tick countdown, tanpa bed melodis.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def cup_slide(t0, gain=0.30, dur=0.34):
        n = int(dur * SR); t = np.arange(n) / SR
        sig = (lp_fast(noise(dur), 1600) * 0.8
               + np.sin(2 * np.pi * 2100 * t) * np.exp(-t * 30) * 0.18) \
              * np.sin(np.pi * np.minimum(1, t / dur)) ** 1.6 * gain
        place(sfx, sig.astype(np.float32), t0)
    def coin_clink(t0, gain=0.20):
        d = 0.5; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * 3300 * t) + 0.45 * np.sin(2 * np.pi * 4950 * t)) * np.exp(-t * 14) * gain
        place(sfx, sig.astype(np.float32), t0)
    def ding7(t0, freq=1180, gain=0.16):
        d = 0.8; n = int(d * SR); t = np.arange(n) / SR
        sig = (np.sin(2 * np.pi * freq * t) + 0.4 * np.sin(2 * np.pi * freq * 2 * t)) * np.exp(-t * 6) * gain
        place(sfx, sig.astype(np.float32), t0)
    # ambience pasar malam jauh: keramaian pelan di bawah dialog
    crowd = lp_fast(noise(DUR), 420)
    crowd = crowd / (np.sqrt(np.mean(crowd ** 2)) + 1e-9) * 0.006
    place(sfx, crowd.astype(np.float32), 0)
    coin_clink(T.get("l01", 0.2) + 1.4, 0.16)          # "one coin"
    cup_slide(140/30, 0.26, 0.4); coin_clink(150/30, 0.22)   # mark angkat cup 4
    cup_slide(205/30, 0.24, 0.35)                      # tutup lagi
    ding7(T.get("l03", 7.7) + 0.1, 980, 0.14)          # "No cuts."
    for sf, dur in [(360,27),(392,25),(422,23),(450,21),(476,19),(500,18),(523,16),(544,15),(564,14)]:
        cup_slide(sf/30, 0.34, max(0.22, dur/30))      # 12 swap, makin cepat
    ding7(T.get("l06", 19.7) + 0.1, 980, 0.18)         # "Stop."
    tt = 690/30                                        # countdown ticking
    while tt < 800/30:
        place(sfx, tick(), tt, 0.55); tt += 0.42
    cup_slide(800/30, 0.30, 0.45); coin_clink(812/30, 0.26); ding7(812/30, 1320, 0.20)  # reveal cup 2
    cd = 1.6; cn = int(cd * SR); ct = np.arange(cn) / SR
    cheer = lp_fast(noise(cd), 2400) * np.sin(np.pi * np.minimum(1, ct / cd)) ** 1.5 * 0.18
    place(sfx, cheer.astype(np.float32), 800/30)
    for sf in [885, 900, 915, 930, 945]:               # replay gesekan pelan
        cup_slide(sf/30, 0.16, 0.3)
    ding7(T.get("l12", 38.2) + 1.2, 1180, 0.15)        # kartu 14%
    place(sfx, rumble(1.8, 0.32), T.get("l13", 41.2) + 0.6)  # janji batu besok
    print("cups7 cue ok", flush=True)
elif _cfg.get("sfx") == "quiz5":
    # Kuis 5 bola 15 Des: SFX persis kata/aksi, tanpa bed musik melodis.
    # Whoosh mengikuti jadwal swap story.js (frame/30), pop persis warna
    # berubah + reveal, ticking countdown, confetti + sorak sintetis pelan.
    T = {tm["id"]: tm["start_s"] for tm in timings}
    def pop(t0, f0=520, gain=0.5):
        d=0.16; n=int(d*SR); t=np.arange(n)/SR
        sig=np.sin(2*np.pi*(f0+900*np.exp(-t*30))*t)*np.exp(-t*26)*gain
        place(sfx, sig.astype(np.float32), t0)
    def whoosh(t0, gain=0.32):
        d=0.42; n=int(d*SR); t=np.arange(n)/SR
        sig=lp_fast(noise(d),1800)*np.sin(np.pi*t/d)**2*gain
        place(sfx, sig.astype(np.float32), t0)
    def ding(t0, freq=1180, gain=0.16):
        d=0.8; n=int(d*SR); t=np.arange(n)/SR
        sig=(np.sin(2*np.pi*freq*t)+0.4*np.sin(2*np.pi*freq*2*t))*np.exp(-t*6)*gain
        place(sfx, sig.astype(np.float32), t0)
    pop(T.get("l01",0.2)+0.15, 640, 0.35)                 # hook: bola muncul
    ding(T.get("l02",4.3)+0.2)                            # ring penanda merah
    pop(268/30, 520, 0.55)                                # semua jadi biru (f268)
    for sf in [330,378,424]: whoosh(sf/30, 0.30)          # swap lambat
    for sf in [462,492,522,552,582]: whoosh(sf/30, 0.38)  # swap cepat
    ding(T.get("l06",20.3)+0.1, 980, 0.18)                # "Stop." nomor muncul
    tt=715/30                                             # countdown ticking
    while tt < 852/30:
        place(sfx, tick(), tt, 0.55); tt += 0.45
    pop(852/30, 760, 0.65)                                # reveal nomor 4
    ding(852/30+0.05, 1320, 0.20)
    # confetti + sorak: noise pita lebar membengkak lalu surut, bukan musik
    cd=1.6; cn=int(cd*SR); ct=np.arange(cn)/SR
    cheer=lp_fast(noise(cd),2400)*np.sin(np.pi*np.minimum(1,ct/cd))**1.5*0.20
    place(sfx, cheer.astype(np.float32), 852/30)
    place(sfx, rumble(1.8, 0.35), T.get("l12",41.8)+0.6) # janji danau besok
    print("quiz5 cue ok", flush=True)
elif _cfg.get("sfx") == "fishrain":
    # Yoro: ambience hujan+guntur rekaman CC0, cue persis kata, ducking akhir.
    def load_cc0(name):
        raw = subprocess.run(["ffmpeg","-v","error","-i",os.path.join(ROOT,"assets","sfx",name),
                              "-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
        return np.frombuffer(raw,dtype=np.float32).copy()
    rain = load_cc0("rain-tent.mp3"); thunder = load_cc0("rain-thunder.mp3"); drip_s = load_cc0("water-drip.mp3")
    rain = rain / (np.sqrt(np.mean(rain**2))+1e-9) * 0.016
    # loop hujan sepanjang episode dengan crossfade kasar per segmen
    pos = 0
    while pos < N:
        seg = rain[:min(len(rain), N-pos)]; sfx[pos:pos+len(seg)] += seg; pos += len(seg)
    T = {tm["id"]: tm["start_s"] for tm in timings}
    # guntur persis kata Thunder (l03), hujan mengeras badai, tetes ikan/ember
    place(sfx, thunder[int(20*SR):int(26*SR)], T.get("l03",10.5), 0.35)
    place(sfx, thunder[int(60*SR):int(65*SR)], T.get("l14",65.5), 0.25)
    for lid, off in [("l05",1.2),("l06",0.8),("l10",2.0),("l15",1.0),("l16",2.4)]:
        for i in range(3):
            place(sfx, drip_s, T.get(lid,0)+off+i*0.45, 0.6)
    print("fishrain CC0 cue ok", flush=True)
elif _cfg.get("sfx") == "bloody3":
    # Ep2: ambience/SFX REKAMAN CC0 asli (assets/sfx/MANIFEST.md),
    # cue persis kata dari line-timings, ducking di mix akhir.
    def load_cc0(name):
        raw = subprocess.run(["ffmpeg","-v","error","-i",os.path.join(ROOT,"assets","sfx",name),
                              "-ac","1","-ar",str(SR),"-f","f32le","-"],capture_output=True,check=True).stdout
        return np.frombuffer(raw,dtype=np.float32).copy()
    amb = load_cc0("bathroom-ambience.mp3")
    amb = amb / (np.sqrt(np.mean(amb**2))+1e-9) * 0.012
    place(sfx, amb[:N], 0)
    drip_s = load_cc0("water-drip.mp3"); heart_s = load_cc0("heartbeat.mp3"); scratch_s = load_cc0("glass-scratch.mp3")
    T = {tm["id"]: tm["start_s"] for tm in timings}
    # tetes keran: jarang di awal, 13x persis baris "thirteen times" (l06)
    for tt in [3.1, 12.7, 21.4]:
        place(sfx, drip_s, tt, 0.5)
    t0 = T.get("l06", 25.5)
    for i in range(13):
        place(sfx, drip_s, t0 + 0.4 + i*0.34, 0.55)
    # heartbeat naik sebelum pengakuan June (l08) dan klimaks (l14-l15)
    for base, dur in [(T.get("l08",35.5)-2.5, 2.5), (T.get("l14",65.5)-1.0, 6.0)]:
        tt = base
        while tt < base + dur:
            place(sfx, heart_s, tt, 0.8); tt += 0.85
    # korek api/lilin mati persis l11, garukan persis kata scratched l15,
    # garukan lembut penutup l16 ONE MORE
    for i in range(3):
        place(sfx, tick(), T.get("l11",50.5)+0.8+i*1.3, 0.9)
    place(sfx, scratch_s[:int(2.2*SR)], T.get("l15",70.5)+0.5, 0.85)
    place(sfx, scratch_s[:int(1.4*SR)], T.get("l16",75.5)+2.2, 0.5)
    print("bloody3 CC0 cue ok", flush=True)
elif _cfg.get("sfx") in ("bloody", "bloody2"):

    # Bloody Mary revisi pola referensi: SFX persis pada kata, music bed
    # drone rendah ducking di bawah narasi (duck diterapkan di mix akhir).
    def drip():
        d = 0.18; n = int(d * SR); t = np.arange(n) / SR
        return (np.sin(2 * np.pi * (900 - 500 * t) * t) * np.exp(-t * 30) * 0.5).astype(np.float32)
    def scratch():
        d = 0.7; n = int(d * SR); t = np.arange(n) / SR
        x = hp_fast(noise(d), 3000) * np.sin(2 * np.pi * 13 * t) ** 2
        return (x * np.exp(-t * 2.2) * 0.5).astype(np.float32)
    def sting():
        d = 1.6; n = int(d * SR); t = np.arange(n) / SR
        return ((np.sin(2 * np.pi * 98 * t) + np.sin(2 * np.pi * 104 * t)) * np.exp(-t * 2.5) * 0.45).astype(np.float32)
    # TANPA music bed nada (revisi 13 Des, pola referensi FB Lorong 11):
    # drone note-note sintetis terdengar seperti game bounce, monoton,
    # tidak seram — dihapus total. Yang tinggal ambience natural kamar
    # mandi malam: room tone bed di atas + tetes keran JARANG dan tak
    # beraturan, heartbeat hanya sebelum wajah muncul, SFX persis kata.
    for tt in [4.7, 13.9, 27.8, 38.4, 57.1, 71.6]:
        place(sfx, drip(), tt, 0.32)
    place(sfx, knock(0.65, 120), 7.5)            # "locked door"
    place(sfx, tick(), 12.0, 0.7)                # kunci berputar
    tt = 54.0
    while tt < 64.5:                             # heartbeat HANYA sebelum wajah muncul (~60,5)
        g = 0.3 + 0.45 * (tt - 54) / 10.5
        place(sfx, thump(), tt, g); place(sfx, thump(), tt + 0.17, g * 0.6); tt += 0.95
    place(sfx, knock(0.8, 100), 45.5)            # "my friend knocked"
    place(sfx, knock(0.6, 100), 46.3)
    place(sfx, sting(), 53.0)                    # nama ketiga + berputar
    place(sfx, rumble(2.2, 0.55), 62.0)          # perempuan di belakang
    place(sfx, tick(), 65.2, 0.9)                # lilin mati
    for i, tt in enumerate([67.5, 70.5, 73.5]):  # garukan pada kata scratch
        place(sfx, scratch(), tt, 0.7 + i * 0.12)
    place(sfx, knock(0.4, 90), 78.5)             # ketuk pelan penutup
else:
  # Ketukan (storyboard + camera kicks di story.js): hook x2, koridor x2, ketiga, cliff pelan
  place(sfx, knock(0.95), F(70)); place(sfx, knock(0.95), F(105))
  place(sfx, knock(0.85), F(2380)); place(sfx, knock(0.85), F(2470))
  place(sfx, knock(1.0), F(4020))
  place(sfx, knock(0.5), F(5010))
  # Hujan jauh di shot hujan/malam: hook, headman, flashlight+well, cliff
  for a, b in [(0, 6), (52, 64), (90, 118), (164, 170)]:
      place(sfx, rain_bed(b - a), a)
  # Guntur jauh di awal shot kepala desa
  place(sfx, rumble(2.6, 0.5), F(1560))
  # Langkah basah ayah ke sumur (shot 8): tiap ~0.8 dtk
  tt = F(2700)
  while tt < F(3160):
      place(sfx, step_wet(), tt, 0.5); tt += 0.8
  # Detik jam di false calm (shot 10)
  tt = F(3540)
  while tt < F(3839):
      place(sfx, tick(), tt, 0.5); tt += 1.0
  # Detak jantung di third knock (shot 11): lub-dub tiap 1.05 dtk
  tt = F(3840)
  while tt < F(4190):
      place(sfx, thump(), tt, 0.7); place(sfx, thump(), tt + 0.16, 0.45); tt += 1.05

# Voice ke 48k (resample torchaudio), ducking SFX di bawah suara
v48 = np.zeros(N, np.float32)
res = ta.transforms.Resample(SR_V, SR)
up = res(torch.from_numpy(voice)[None, :])[0].numpy().astype(np.float32)
v48[: len(up)] = up
ve = np.abs(v48); k = int(0.05 * SR)
ve = np.convolve(ve, np.ones(k) / k, "same")
duck = 1 - 0.5 * np.clip(ve / (np.abs(v48).max() * 0.25 + 1e-6), 0, 1)
mix = v48 + sfx * duck
mix = np.tanh(mix * 0.95) / np.tanh(0.95)
peak = np.abs(mix).max() or 1.0
mix = mix / peak * 0.89
fade = int(0.05 * SR); mix[-fade:] *= np.linspace(1, 0, fade)
stereo = np.stack([mix, mix], axis=1)
pcm = (np.clip(stereo, -1, 1) * 32767).astype(np.int16)
import wave
with wave.open(os.path.join(WORK, "mix48.wav"), "wb") as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", os.path.join(WORK, "mix48.wav"),
                "-codec:a", "libmp3lame", "-b:a", "160k",
                os.path.join(EPDIR, "mix.mp3")], check=True)
print("mix.mp3 ok, dur", DUR, "s; peak", round(float(peak), 3), flush=True)
for tm in timings:
    print(tm["id"], tm["who"], f"start f{tm['start_frame']} end f{tm['end_frame']} dur {tm['dur_s']}s")
