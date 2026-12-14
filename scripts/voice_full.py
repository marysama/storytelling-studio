"""Voice penuh Episode 1 + mix SFX -> voice.mp3 + mix.mp3 (170 detik, 30fps timeline).

Keputusan produksi (11 Des 2026):
- Chatterbox Turbo CPU, tempo natural, TANPA pengarahan intonasi manual.
- Referensi clone per karakter = output Kokoro (Apache-2.0) dari casting yang
  user setujui, di-pitch-shift bila perlu (grandma/mia); ayah/ibu/kepala desa
  ref Kokoro mentah. Bukan rekaman orang asli — batas jujur yang sudah dicatat.
- Dialog + start frame dari episodes/<slug>/lines.json (storyboard STORYBOARD.md).
- SFX disintesis numpy (ketukan, hujan, guntur, detak jantung, detik jam,
  langkah basah). Tanpa musik bed — storyboard hanya minta musik berhenti di
  shot 3, dan SFX + hening adalah identitas episode ini.

Jalan di GitHub Actions (workflow voice-full.yml). Output di-commit ke repo:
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
SR_V = 24000  # Chatterbox native
SR = 48000
FPS = 30
_cfg = {}
_cfgp = os.path.join(EPDIR, "config.json")
if os.path.exists(_cfgp):
    _cfg = json.load(open(_cfgp))
DUR = _cfg.get("duration_frames", 5100) / FPS

lines = json.load(open(os.path.join(EPDIR, "lines.json")))
print(f"{len(lines)} lines", flush=True)

# ---------------- 1. generate per line ----------------
import torch
import torchaudio as ta
from chatterbox.tts_turbo import ChatterboxTurboTTS

def ref_path(ln):
    """Ref clone per karakter. Chatterbox Turbo menolak prompt audio < 5 dtk —
    ref ayah/ibu/kepala desa (kalimat casting Kokoro, 3,6-4,2 dtk) diulang
    (tile + jeda 0,15 dtk) sampai ~7,5 dtk. Isi suara sama, hanya durasi prompt."""
    src = os.path.join(ROOT, ln["ref"])
    wav, sr = ta.load(src)
    dur = wav.shape[1] / sr
    if dur >= 6.0:
        return src
    gap = torch.zeros(1, int(0.15 * sr))
    tiled = wav
    while tiled.shape[1] / sr < 7.5:
        tiled = torch.cat([tiled, gap, wav], dim=1)
    out = os.path.join(WORK, "refs", ln["who"] + ".wav")
    os.makedirs(os.path.dirname(out), exist_ok=True)
    ta.save(out, tiled, sr)
    print(ln["who"], "ref tiled", round(dur, 2), "->", round(tiled.shape[1] / sr, 2), "s", flush=True)
    return out

t0 = time.time()
model = ChatterboxTurboTTS.from_pretrained(device="cpu")
print("model load", round(time.time() - t0, 1), "s", flush=True)

timings = []
for ln in lines:
    t = time.time()
    ref = ref_path(ln)
    wav = model.generate(ln["text"], audio_prompt_path=ref)
    path = os.path.join(WORK, "lines", ln["id"] + ".wav")
    ta.save(path, wav, model.sr)
    dur = wav.shape[1] / model.sr
    start = ln["start_frame"] / FPS
    # cari shot tempat baris ini berada (dari story.js SHOTS, hardcode ringan via frame)
    timings.append({**ln, "gen_s": round(time.time() - t, 1), "dur_s": round(dur, 2),
                    "start_s": round(start, 2), "end_s": round(start + dur, 2),
                    "end_frame": int(round((start + dur) * FPS))})
    print(ln["id"], ln["who"], f"{dur:.2f}s", f"f{ln['start_frame']}-{int(round((start + dur) * FPS))}", flush=True)

json.dump(timings, open(os.path.join(EPDIR, "line-timings.json"), "w"), indent=1)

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
json.dump(timings, open(os.path.join(EPDIR, "line-timings.json"), "w"), indent=1)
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
if _cfg.get("sfx") == "yoro2":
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
