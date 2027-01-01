import os, subprocess, json, numpy as np, soundfile as sf
from libra_tts import LibraTTS

# PatahLogi Ep14 kura-kura kotak Maya fakta 1 Jan 2027 — Libra TTS Maya
# A40 belum siap membuka hati; fakta ceria cepat, galau sad melow pelan.
OUTDIR = "out/voice-patahlogi-ep14-kura-kotak"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-ep14-kura-kotak"; os.makedirs(WORK, exist_ok=True)
VOICE = "maya"
beats = [
    ("Tahukah kamu???", "excited", "fast", 1.00, 0.55, 1.12),
    ("Ada kura-kura. bisa menutup. cangkangnya rapat-rapat!!", "cheerful", "fast", 1.00, 0.22, 1.15),
    ("Namanya. kura-kura kotak!", "excited", "fast", 1.00, 0.22, 1.15),
    ("Bagian bawah cangkangnya. punya engsel!", "cheerful", "fast", 1.00, 0.22, 1.15),
    ("Kepala kakinya masuk. engselnya menutup!", "excited", "fast", 1.00, 0.25, 1.13),
    ("Hampir tak ada celah. untuk predator!", "cheerful", "fast", 1.00, 1.30, 1.10),
    ("<sigh> Sore ini. di studio keramik. tanganku di tanah liat...", "sad", "slow", 0.90, 0.50, 1.08),
    ("Teman sekelasku. mengajak ngopi. sepulang kelas...", "tender", "slow", 0.89, 0.50, 1.07),
    ("Dia baik. menunggu jawabanku. sambil tersenyum...", "tender", "slow", 0.89, 0.50, 1.07),
    ("Aku bilang. maaf. aku belum siap...", "sad", "slow", 0.88, 0.50, 1.06),
    ("Bukan dia kurang baik. justru dia baik...", "sad", "slow", 0.88, 0.50, 1.06),
    ("Dulu. di pasar pagi. kamu memilih mangkuk biru...", "tender", "slow", 0.87, 0.50, 1.05),
    ("Kamu ketawa. mengangkatnya. ke matahari...", "tender", "slow", 0.86, 0.50, 1.05),
    ("Kamu bilang. yang ini. buat supmu...", "tender", "slow", 0.85, 0.50, 1.04),
    ("Kita tertawa. di antara tumpukan mangkuk...", "tender", "slow", 0.85, 0.50, 1.04),
    ("Sekarang mangkuk biru itu. masih di rakku...", "sad", "slow", 0.84, 0.55, 1.03),
    ("Aku tak mau. memberi harapan palsu. ke orang sebaik dia...", "sad", "slow", 0.83, 0.55, 1.02),
    ("Kita berpisah baik-baik. bukan karena benci...", "sad", "slow", 0.82, 0.55, 1.01),
    ("Hatiku belum siap. membuka diri. untuk siapa pun...", "sad", "slow", 0.81, 0.60, 1.00),
    ("Tanganku masih belajar. memegang yang rapuh. tanpa gemetar...", "whispering", "slow", 0.80, 0.0, 0.99),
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

audios = []
for i, (text, style, pace, gain, pause, atempo) in enumerate(beats):
    audio = tts.synthesize(text, voice=VOICE, lang="id", style=style, pace=pace, seed=42+i)
    audio = trim(np.asarray(audio, dtype=np.float32))
    if atempo != 1.0:
        raw = f"{WORK}/beat{i+1:02d}.wav"; sf.write(raw, audio, sr, subtype="PCM_16")
        stretched = f"{WORK}/beat{i+1:02d}_s.wav"
        subprocess.run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",f"atempo={atempo}",stretched], check=True)
        audio, _ = sf.read(stretched, dtype="float32")
    audios.append(audio * gain)
    print(f"beat{i+1:02d} {style}/{pace} gain={gain} pause={pause} atempo={atempo} dur={len(audio)/sr:.2f}s peak={np.abs(audio).max():.3f}")

parts = []
for i, audio in enumerate(audios):
    parts.append(audio)
    if beats[i][4] > 0:
        parts.append(np.zeros(int(sr*beats[i][4]), dtype=np.float32))
full = np.concatenate(parts)
peak = np.abs(full).max()
norm = 0.89/peak if peak > 0.89 else 1.0
if norm != 1.0:
    full = full * norm
    audios = [a * norm for a in audios]
print(f"peak_before_norm={peak:.3f} norm={norm:.4f}")

log_beats = []
cursor = 0.0
for i, (text, style, pace, gain, pause, atempo) in enumerate(beats):
    audio = audios[i]
    dur = len(audio)/sr
    wav_name = f"beat{i+1:02d}.wav"; mp3_name = f"beat{i+1:02d}.mp3"
    sf.write(f"{OUTDIR}/{wav_name}", audio, sr, subtype="PCM_16")
    subprocess.run(["ffmpeg","-y","-v","error","-i",f"{OUTDIR}/{wav_name}","-codec:a","libmp3lame","-b:a","192k",f"{OUTDIR}/{mp3_name}"], check=True)
    log_beats.append({
        "index": i+1, "text": text, "style": style, "pace": pace,
        "gain": gain, "atempo": atempo, "pause_after_s": pause,
        "dur_s": round(dur, 3), "start_s": round(cursor, 3),
        "end_s": round(cursor+dur, 3), "wav": wav_name, "mp3": mp3_name,
    })
    cursor += dur + pause

full_wav = f"{WORK}/full.wav"; sf.write(full_wav, full, sr, subtype="PCM_16")
subprocess.run(["ffmpeg","-y","-v","error","-i",full_wav,"-codec:a","libmp3lame","-b:a","192k",f"{OUTDIR}/full.mp3"], check=True)

log = {
    "episode": "patahlogi-ep14-kura-kotak-belum-siap",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
