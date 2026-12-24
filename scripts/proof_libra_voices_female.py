import os, subprocess, json, numpy as np, soundfile as sf
from libra_tts import LibraTTS

OUTDIR = "out/libra-voices-female"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-voices"; os.makedirs(WORK, exist_ok=True)

# Potongan naskah persis user 23 Des (fakta ceria -> sad), style sama dgn proof omar
beats = [
    ("Tahukah kamu?", "excited", None, 1.00, 0.25, 1.00),
    ("Merpati bisa pulang dari tempat yang belum pernah ia datangi!!", "cheerful", "fast", 1.00, 0.35, 1.00),
    ("Sejauh apa pun ia terbang. ia selalu mencari jalan pulang ke rumah...", "tender", "slow", 0.94, 1.20, 0.98),
    ("<sigh> Aku pun demikian...", "sad", "slow", 0.88, 0.70, 0.96),
    ("Sudah pindah kota. ganti nomor. hapus foto dan kenangan...", "sad", "slow", 0.865, 0.70, 0.94),
    ("Mungkin penyebabnya... orang yang kupanggil rumah. sudah tidak menginginkanku lagi.", "tender", "slow", 0.82, 0.90, 0.93),
    ("Merpati. pulang ke rumah... Aku. pulang ke kenangan...", "tender", "slow", 0.78, 0.0, 0.92),
]
VOICES = ["nina", "sofia", "aliya", "maya"]  # 4 preset cewek; Sam cowok tetap terkunci produksi

tts = LibraTTS(backend="onnx")
print("voices", tts.voices); print("styles", tts.styles); print("sr", tts.sample_rate)
sr = tts.sample_rate

def trim(a, thr=0.006, pad_ms=30):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    pad = int(sr * pad_ms / 1000)
    return a[max(0, idx[0]-pad): min(len(a), idx[-1]+pad)]

log = {}
for vi, voice in enumerate(VOICES):
    parts = []
    for i, (text, style, pace, gain, pause, atempo) in enumerate(beats):
        audio = trim(np.asarray(tts.synthesize(text, voice=voice, lang="id", style=style, pace=pace, seed=42+i), dtype=np.float32))
        if atempo != 1.0:
            raw = f"{WORK}/{voice}-{i}.wav"; sf.write(raw, audio, sr, subtype="PCM_16")
            stretched = f"{WORK}/{voice}-{i}s.wav"
            subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",f"atempo={atempo}",stretched], check=True)
            audio, _ = sf.read(stretched, dtype="float32")
        parts.append(audio * gain)
        if pause > 0: parts.append(np.zeros(int(sr*pause), dtype=np.float32))
    full = np.concatenate(parts)
    peak = np.abs(full).max()
    if peak > 0.89: full = full * (0.89/peak)
    name = f"{15+vi}-libra-voice-{voice}-fakta-ke-sad.mp3"
    wav = f"{WORK}/{voice}-full.wav"; sf.write(wav, full, sr, subtype="PCM_16")
    subprocess.run(["ffmpeg","-y","-v","error","-i",wav,"-codec:a","libmp3lame","-b:a","192k",f"{OUTDIR}/{name}"], check=True)
    log[voice] = {"file": name, "dur_s": round(len(full)/sr, 2)}
    print(voice, name, log[voice]["dur_s"], "s")

json.dump({"voices_all": list(tts.voices), "female_rendered": log}, open(f"{OUTDIR}/log.json","w"), indent=2)
print("DONE", log)
