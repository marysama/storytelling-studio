import os, subprocess, json, numpy as np, soundfile as sf
from libra_tts import LibraTTS

# PatahLogi Ep6 pengganti Venus flytrap / mengetik — Libra TTS voice Maya
# (selingan cewek terkunci user 24 Des 2026; Sam tetap utama)
# Transkrip persis docs/draft-ep06-venus-flytrap-mengetik-24des.md
# (koma->titik, titik->titik tiga). Pola ep06 ngengat: fakta
# excited/cheerful/warm -> tender -> galau sad/whispering melow bukan nangis,
# pace/gain/atempo menurun, <sigh> di jembatan galau.
# v3 (kritik user 24 Des sore): narator fakta = sad, sad kecepetan, sad
# duluan di fakta daun. Perbaikan: fakta full excited/cheerful fast,
# galau pace slow + atempo 0.90-0.95 (diperlambat), jeda galau panjang,
# jeda jembatan 1,3 dtk. Durasi lebih panjang diterima demi emosi.
# PatahLogi lumba-lumba Maya pure (24 Des 2026) — timing user: narator
# fakta ceria terang cepat, TIDAK sad duluan; galau sad melow PELAN
# pace slow atempo 0.90-0.95, jeda panjang, jembatan sigh + jeda 1,3 dtk.
# Pembuka "Tahukah kamu???" + jeda (kritik user awal kecepetan).
# Surat diperjelas: surat diterima kerja (user tanya maksudnya).
OUTDIR = "out/voice-patahlogi-proof-puisi-hilang-maya"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-proof-puisi-hilang-maya"; os.makedirs(WORK, exist_ok=True)
VOICE = "maya"
beats = [
    ('<sigh> Kamu... hari ini aku kembali menulis...', 'sad', 'slow', 0.9, 0.55, 0.95),
    ('Entah kamu peduli atau tidak... tapi jariku seperti tahu...', 'sad', 'slow', 0.9, 0.5, 0.95),
    ('ada yang masih ingin disampaikan... meski bibirku sudah terlalu lelah untuk mengucapkan apa-apa...', 'sad', 'slow', 0.89, 0.6, 0.95),
    ('Aku mulai terbiasa tidak mendengar suaramu...', 'sad', 'slow', 0.89, 0.5, 0.95),
    ('Mulai terbiasa dengan kepergianmu...', 'sad', 'slow', 0.88, 0.55, 0.95),
    ('Tapi tidak... jangan salah paham... terbiasa bukan berarti ikhlas...', 'tender', 'slow', 0.88, 0.65, 0.94),
    ('Terbiasa hanya berarti... aku sudah tidak kaget lagi kalau kamu memang tidak di sini...', 'sad', 'slow', 0.88, 0.6, 0.95),
    ('Lucu, ya? Dulu aku selalu ingin kamu tahu rindu ini sebesar apa...', 'tender', 'slow', 0.87, 0.55, 0.95),
    ('Tapi sekarang... aku hanya ingin rindu ini tidak menyakitiku terlalu dalam...', 'sad', 'slow', 0.87, 0.6, 0.94),
    ('Aku tidak sedang berharap kamu kembali... Aku tidak lagi menunggu kabar...', 'tender', 'slow', 0.87, 0.55, 0.95),
    ('Aku hanya masih belajar berdamai dengan bagian dari diriku yang terus mengingatmu...', 'sad', 'slow', 0.86, 0.5, 0.95),
    ('meski tahu kamu tak lagi mengingatku...', 'whispering', 'slow', 0.85, 0.65, 0.94),
    ('Ada saat-saat aku ingin marah... Bukan karena kamu pergi...', 'sad', 'slow', 0.86, 0.5, 0.95),
    ('tapi karena aku membiarkanmu pergi dengan begitu banyak rasa yang belum sempat aku sampaikan...', 'sad', 'slow', 0.85, 0.6, 0.95),
    ('Dan aku benci diriku karena masih menyimpan semuanya... rapat-rapat... Rapi...', 'sad', 'slow', 0.85, 0.6, 0.94),
    ('Seperti surat yang tak pernah terkirim...', 'whispering', 'slow', 0.84, 0.7, 0.94),
    ('Tapi mungkin memang begini takdirmu dalam hidupku... bukan sebagai pelabuhan... melainkan ombak...', 'tender', 'slow', 0.85, 0.55, 0.95),
    ('yang datang sejenak... menggugurkan ketenangan... lalu menjauh perlahan...', 'sad', 'slow', 0.84, 0.55, 0.95),
    ('tanpa pernah benar-benar bisa kugenggam...', 'whispering', 'slow', 0.83, 0.65, 0.94),
    ('Kalau nanti kamu membaca ini... atau hanya merasakan sisa-sisa getarnya... ketahuilah...', 'tender', 'slow', 0.84, 0.55, 0.95),
    ('aku sudah tidak berharap kamu merespons...', 'sad', 'slow', 0.83, 0.6, 0.94),
    ('Cukup tahu... bahwa ada seseorang di suatu tempat... yang pernah mencintaimu sedalam ini...', 'tender', 'slow', 0.83, 0.6, 0.94),
    ('Yang sampai saat ini... masih belum benar-benar selesai...', 'sad', 'slow', 0.82, 0.6, 0.94),
    ('Tapi perlahan sedang belajar untuk melepaskan... tanpa membenci...', 'tender', 'slow', 0.82, 0.6, 0.94),
    ('Dan rindu kali ini... tak lagi minta dibalaskan...', 'sad', 'slow', 0.81, 0.6, 0.93),
    ('Ia hanya ingin dimengerti... lalu dibiarkan pergi dengan tenang...', 'whispering', 'slow', 0.8, 0.0, 0.93),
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
    "episode": "patahlogi-proof-puisi-hilang-maya",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
