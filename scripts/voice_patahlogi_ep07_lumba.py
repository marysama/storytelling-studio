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
OUTDIR = "out/voice-patahlogi-ep07-lumba"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-ep07-lumba"; os.makedirs(WORK, exist_ok=True)
VOICE = "maya"
beats = [
    ("Tahukah kamu???", "excited", "fast", 1.00, 0.55, 1.10),
    ("Lumba-lumba punya nama panggilan!!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Setiap lumba-lumba punya peluit khas. yang hanya miliknya!", "excited", "fast", 1.00, 0.22, 1.12),
    ("Temannya bisa meniru peluit itu. untuk memanggil dia secara khusus!", "cheerful", "fast", 1.00, 0.22, 1.12),
    ("Lalu yang dipanggil. menjawab dengan peluitnya sendiri!!", "excited", "fast", 1.00, 0.30, 1.10),
    ("Seolah berkata. aku di sini!!", "cheerful", "fast", 1.00, 1.30, 1.08),
    ("<sigh> Siang ini. surat diterima kerja yang kutunggu. akhirnya datang...", "sad", "slow", 0.90, 0.60, 0.94),
    ("Aku diterima...", "tender", "slow", 0.88, 0.65, 0.94),
    ("Tanganku gemetar. lalu refleks menoleh ke kursi kosong di sampingku...", "sad", "slow", 0.87, 0.70, 0.93),
    ("Dulu. kabar sekecil apa pun. selalu kuceritakan padanya lebih dulu...", "sad", "slow", 0.86, 0.70, 0.93),
    ("Kami berpisah baik-baik...", "sad", "slow", 0.85, 0.65, 0.92),
    ("Dia tidak menyakitiku. Aku juga tidak membencinya...", "tender", "slow", 0.85, 0.65, 0.93),
    ("Kami hanya sampai di fase hidup. yang tidak bisa lagi berjalan bersama...", "sad", "slow", 0.84, 0.70, 0.92),
    ("Jadi kabar baik ini. kusimpan sendiri...", "sad", "slow", 0.83, 0.65, 0.92),
    ("Bukan karena aku tidak ingin bercerita...", "sad", "slow", 0.83, 0.60, 0.93),
    ("Tapi karena aku menghormati keputusan yang kami buat berdua...", "tender", "slow", 0.82, 0.75, 0.92),
    ("Malamnya. tanpa sadar. aku menyebut nama panggilannya pelan...", "whispering", "slow", 0.81, 0.75, 0.90),
    ("Tidak ada yang menjawab...", "whispering", "slow", 0.80, 0.90, 0.90),
    ("Lumba-lumba memanggil. lalu temannya datang...", "sad", "slow", 0.81, 0.65, 0.92),
    ("Aku memanggil dalam hati. lalu hanya bisa mendoakan dia dari jauh...", "sad", "slow", 0.80, 0.70, 0.92),
    ("Semoga dia sehat...", "whispering", "slow", 0.79, 0.70, 0.90),
    ("Semoga suatu hari. kalau kami sama-sama bebas dan siap...", "sad", "slow", 0.79, 0.60, 0.92),
    ("aku masih boleh bercerita padanya lagi. seperti dulu...", "whispering", "slow", 0.78, 0.0, 0.90),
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
    "episode": "patahlogi-ep07-lumba-nama-panggilan",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
