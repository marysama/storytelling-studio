import os, subprocess, numpy as np, soundfile as sf
from libra_tts import LibraTTS

OUT = "out/libra-proof/07-free-license-lain-teknik-elevenlabs-fakta-ke-sad.mp3"
os.makedirs(os.path.dirname(OUT), exist_ok=True)
WORK = "/tmp/libra-beats"; os.makedirs(WORK, exist_ok=True)

# (text, style, pace, gain, pause_after, atempo)  -- ElevenLabs tag -> Libra style mapping
# naskah persis user 23 Des: koma->titik sekali, titik->titik tiga kali
beats = [
    ("Tahukah kamu?", "excited", None, 1.00, 0.25, 1.00),
    ("Merpati bisa pulang dari tempat yang belum pernah ia datangi!!", "cheerful", "fast", 1.00, 0.35, 1.00),
    ("Ia membaca matahari. medan magnet bumi. dan bau jalan yang pernah ia lewati...", "warm", None, 0.98, 0.45, 1.00),
    ("Sejauh apa pun ia terbang. ia selalu mencari jalan pulang ke rumah...", "tender", "slow", 0.94, 1.20, 0.98),
    ("<sigh> Aku pun demikian...", "sad", "slow", 0.88, 0.70, 0.96),
    ("Sudah pindah kota. ganti nomor. hapus foto dan kenangan...", "sad", "slow", 0.865, 0.70, 0.94),
    ("Tapi. setiap pulang kembali. aku masih merasa tetap hilang arah...", "tender", "slow", 0.85, 0.90, 0.95),
    ("Mungkin penyebabnya...", "calm", "slow", 0.835, 0.90, 0.92),
    ("orang yang kupanggil rumah. sudah tidak menginginkanku lagi.", "tender", "slow", 0.82, 0.90, 0.93),
    ("Jadi. sekarang... aku pulang ke tempat yang sama. tapi. rasanya tidak pernah sampai...", "whispering", "slow", 0.80, 0.90, 0.90),
    ("Merpati. pulang ke rumah... Aku. pulang ke kenangan...", "tender", "slow", 0.78, 0.0, 0.92),
]

tts = LibraTTS(backend="onnx")
print("voices", tts.voices); print("styles", tts.styles); print("tags", tts.tags)
print("langs", tts.languages); print("sr", tts.sample_rate)
sr = tts.sample_rate

def trim(a, thr=0.006, pad_ms=30):
    idx = np.where(np.abs(a) > thr)[0]
    if len(idx) == 0: return a
    pad = int(sr * pad_ms / 1000)
    return a[max(0, idx[0]-pad): min(len(a), idx[-1]+pad)]

parts = []
for i, (text, style, pace, gain, pause, atempo) in enumerate(beats):
    audio = tts.synthesize(text, voice="omar", lang="id", style=style, pace=pace, seed=42+i)
    audio = trim(np.asarray(audio, dtype=np.float32))
    raw = f"{WORK}/beat{i+1:02d}.wav"; sf.write(raw, audio, sr, subtype="PCM_16")
    if atempo != 1.0:
        stretched = f"{WORK}/beat{i+1:02d}_s.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",f"atempo={atempo}",stretched], check=True)
        audio, _ = sf.read(stretched, dtype="float32")
    print(f"beat{i+1:02d} {style}/{pace} gain={gain} pause={pause} atempo={atempo} dur={len(audio)/sr:.2f}s peak={np.abs(audio).max():.3f}")
    parts.append(audio * gain)
    if pause > 0:
        parts.append(np.zeros(int(sr*pause), dtype=np.float32))

full = np.concatenate(parts)
peak = np.abs(full).max()
if peak > 0.89: full = full * (0.89/peak)
wav = f"{WORK}/full.wav"; sf.write(wav, full, sr, subtype="PCM_16")
subprocess.run(["ffmpeg","-y","-v","error","-i",wav,"-codec:a","libmp3lame","-b:a","192k",OUT], check=True)
print("OUT", OUT, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
