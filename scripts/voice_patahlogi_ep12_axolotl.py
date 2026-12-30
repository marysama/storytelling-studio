import os, subprocess, json, numpy as np, soundfile as sf
from libra_tts import LibraTTS

# PatahLogi Ep12 axolotl Maya fakta 30 Des 2026 — Libra TTS Maya
# A12 lega lalu bersalah; fakta ceria cepat, galau sad melow pelan.
OUTDIR = "out/voice-patahlogi-ep12-axolotl"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-ep12-axolotl"; os.makedirs(WORK, exist_ok=True)
VOICE = "maya"
beats = [
    ("Tahukah kamu???", "excited", "fast", 1.00, 0.55, 1.10),
    ("Ada hewan. yang bisa menumbuhkan. bagian tubuhnya lagi!!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Namanya. axolotl!", "excited", "fast", 1.00, 0.22, 1.12),
    ("Kaki yang hilang. bisa tumbuh kembali!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Bahkan sebagian jantung. dan otaknya. bisa diperbaiki!", "excited", "fast", 1.00, 0.25, 1.10),
    ("Tanpa bekas luka. seperti semula!", "cheerful", "fast", 1.00, 1.30, 1.08),
    ("<sigh> Sore ini. di laundry. aku melipat baju...", "sad", "slow", 0.90, 0.55, 0.95),
    ("Bajunya hangat. tanganku ringan...", "tender", "slow", 0.89, 0.55, 0.94),
    ("Tiba-tiba. aku sadar. hari ini aku tidak menangis...", "sad", "slow", 0.89, 0.55, 0.94),
    ("Aku tersenyum. sebentar...", "tender", "slow", 0.88, 0.55, 0.94),
    ("Lalu dadaku sesak. karena aku lega...", "sad", "slow", 0.88, 0.55, 0.93),
    ("Dulu. di akuarium kota. kamu menunjuk axolotl pink...", "tender", "slow", 0.87, 0.55, 0.93),
    ("Kamu bilang. dia tersenyum terus...", "tender", "slow", 0.86, 0.55, 0.93),
    ("Kita tertawa. menempel di kaca...", "tender", "slow", 0.85, 0.55, 0.93),
    ("Suaramu jelas sekali. waktu itu...", "sad", "slow", 0.84, 0.60, 0.93),
    ("Sekarang. suaramu mulai jauh...", "sad", "slow", 0.83, 0.60, 0.93),
    ("Aku takut. bagian yang sembuh. membuatku lupa...", "sad", "slow", 0.82, 0.60, 0.93),
    ("Kita berpisah baik-baik. bukan karena benci...", "sad", "slow", 0.81, 0.60, 0.93),
    ("Aku hanya. mulai bisa bernapas...", "sad", "slow", 0.80, 0.65, 0.92),
    ("Maaf. hari ini aku lega. tanpa menangis...", "whispering", "slow", 0.79, 0.0, 0.92),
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

log_beats = [
    ("Tahukah kamu???", "excited", "fast", 1.00, 0.55, 1.10),
    ("Ada hewan. yang bisa menumbuhkan. bagian tubuhnya lagi!!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Namanya. axolotl!", "excited", "fast", 1.00, 0.22, 1.12),
    ("Kaki yang hilang. bisa tumbuh kembali!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Bahkan sebagian jantung. dan otaknya. bisa diperbaiki!", "excited", "fast", 1.00, 0.25, 1.10),
    ("Tanpa bekas luka. seperti semula!", "cheerful", "fast", 1.00, 1.30, 1.08),
    ("<sigh> Sore ini. di laundry. aku melipat baju...", "sad", "slow", 0.90, 0.55, 0.95),
    ("Bajunya hangat. tanganku ringan...", "tender", "slow", 0.89, 0.55, 0.94),
    ("Tiba-tiba. aku sadar. hari ini aku tidak menangis...", "sad", "slow", 0.89, 0.55, 0.94),
    ("Aku tersenyum. sebentar...", "tender", "slow", 0.88, 0.55, 0.94),
    ("Lalu dadaku sesak. karena aku lega...", "sad", "slow", 0.88, 0.55, 0.93),
    ("Dulu. di akuarium kota. kamu menunjuk axolotl pink...", "tender", "slow", 0.87, 0.55, 0.93),
    ("Kamu bilang. dia tersenyum terus...", "tender", "slow", 0.86, 0.55, 0.93),
    ("Kita tertawa. menempel di kaca...", "tender", "slow", 0.85, 0.55, 0.93),
    ("Suaramu jelas sekali. waktu itu...", "sad", "slow", 0.84, 0.60, 0.93),
    ("Sekarang. suaramu mulai jauh...", "sad", "slow", 0.83, 0.60, 0.93),
    ("Aku takut. bagian yang sembuh. membuatku lupa...", "sad", "slow", 0.82, 0.60, 0.93),
    ("Kita berpisah baik-baik. bukan karena benci...", "sad", "slow", 0.81, 0.60, 0.93),
    ("Aku hanya. mulai bisa bernapas...", "sad", "slow", 0.80, 0.65, 0.92),
    ("Maaf. hari ini aku lega. tanpa menangis...", "whispering", "slow", 0.79, 0.0, 0.92),
]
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
    "episode": "patahlogi-ep12-axolotl-humor-topeng",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
