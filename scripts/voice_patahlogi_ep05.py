import os, subprocess, json, numpy as np, soundfile as sf
from libra_tts import LibraTTS

# PatahLogi Ep5 kucing mendarat — Libra TTS voice Sam (dikunci user 23 Des 2026)
# Naskah persis draft-ep05-kucing-mendarat-23des.md (koma->titik, titik->titik tiga)
# Pola proof_libra_tts.py: style excited/cheerful/warm/tender -> sad/tender/whispering,
# pace/gain/atempo menurun, <sigh> sebelum "Aku juga sering jatuh..."
OUTDIR = "out/voice-patahlogi-ep05"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-ep05"; os.makedirs(WORK, exist_ok=True)
VOICE = "sam"

# (text, style, pace, gain, pause_after, atempo)
beats = [
    ("Tahukah kamu?", "excited", None, 1.00, 0.25, 1.00),
    ("Kucing bisa berputar di udara. bahkan saat jatuh terbalik!!", "cheerful", "fast", 1.00, 0.35, 1.00),
    ("Telinga dalamnya tahu. mana atas. dan mana bawah...", "warm", None, 0.98, 0.45, 1.00),
    ("Tulang punggungnya lentur. jadi badan depannya berputar dulu. lalu badan belakangnya menyusul...", "warm", None, 0.96, 0.45, 1.00),
    ("Dalam sekejap. ia sudah menghadap ke bawah. dan mendarat dengan kakinya...", "tender", "slow", 0.94, 1.20, 0.98),
    ("<sigh> Aku juga sering jatuh...", "sad", "slow", 0.88, 0.70, 0.96),
    ("Sudah coba ganti jalan. hapus chat. dan pura-pura lupa...", "sad", "slow", 0.865, 0.70, 0.94),
    ("Tapi setiap kali ada lagu itu. atau lewat stasiun yang sama. aku jatuh lagi...", "tender", "slow", 0.85, 0.90, 0.95),
    ("Bedanya. kucing selalu tahu. ke mana ia harus mendarat...", "tender", "slow", 0.835, 0.80, 0.93),
    ("Sedangkan aku. sejauh apa pun pergi. selalu mendarat di ingatan yang sama...", "sad", "slow", 0.82, 0.90, 0.92),
    ("Mungkin aku belum gagal melupakanmu...", "whispering", "slow", 0.81, 0.90, 0.92),
    ("Aku hanya selalu pulang. ke tempat yang sudah tidak menungguku...", "whispering", "slow", 0.80, 0.90, 0.90),
    ("Kucing mendarat dengan kakinya... Aku mendarat di kenangan...", "tender", "slow", 0.78, 0.0, 0.92),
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
    "episode": "patahlogi-ep05-kucing-mendarat",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
