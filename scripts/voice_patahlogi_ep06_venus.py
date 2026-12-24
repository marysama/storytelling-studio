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
# jeda jembatan 1,3 dtk. v4: pace slow semua galau=136dtk terlalu
# panjang, sad pace normal atempo 0.97, whispering tetap slow 0.90.
OUTDIR = "out/voice-patahlogi-ep06-venus"; os.makedirs(OUTDIR, exist_ok=True)
WORK = "/tmp/libra-ep06-venus"; os.makedirs(WORK, exist_ok=True)
VOICE = "maya"

# (text, style, pace, gain, pause_after, atempo)
beats = [
    # FAKTA: narator ceria terang, TIDAK ada warm/tender/sad (kritik user
    # 24 Des sore: belum masuk sad sudah sad duluan di "di dalam daunnya")
    ("Tahukah kamu???...", "excited", None, 1.00, 0.85, 1.00),
    ("Venus flytrap tidak menutup. hanya karena disentuh sekali!!", "cheerful", None, 1.00, 0.35, 1.03),
    ("Di dalam daunnya. ada rambut-rambut kecil yang peka!", "excited", None, 1.00, 0.35, 1.03),
    ("Satu sentuhan. dianggap belum tentu mangsa!", "cheerful", None, 1.00, 0.35, 1.03),
    ("Tapi kalau tersentuh lagi. dalam waktu sekitar dua puluh detik. daunnya langsung menutup!!", "excited", None, 1.00, 1.30, 1.03),
    # JEMBATAN + GALAU: sad melow PELAN (pace slow + atempo <1, bukan
    # dipercepat), jeda panjang. Transisi jelas sesudah jeda 1,3 dtk + sigh.
    ("<sigh> Pagi ini. tulisan itu muncul lagi...", "sad", None, 0.90, 0.55, 0.97),
    ("mengetik...", "sad", None, 0.88, 0.65, 0.97),
    ("Lalu hilang...", "sad", None, 0.87, 0.70, 0.97),
    ("Aku pura-pura lanjut memakai bedak. seolah tidak melihat apa-apa...", "sad", None, 0.88, 0.60, 0.97),
    ("Lima detik kemudian. tulisan itu muncul lagi...", "sad", None, 0.86, 0.60, 0.97),
    ("Dan tanganku berhenti. sebelum otakku sempat melarang...", "sad", None, 0.85, 0.70, 0.97),
    ("Padahal belum ada satu kata pun yang terkirim...", "sad", None, 0.84, 0.60, 0.97),
    ("Tapi aku sudah menyusun jawaban. untuk pertanyaan yang bahkan belum dia tanyakan...", "sad", None, 0.84, 0.60, 0.97),
    ("\"Kabar baik. Kamu sendiri gimana?\"...", "tender", "slow", 0.86, 0.50, 0.95),
    ("Terlalu cepat...", "whispering", "slow", 0.82, 0.60, 0.90),
    ("\"Baik kok.\"...", "tender", "slow", 0.84, 0.50, 0.95),
    ("Terlalu dingin...", "whispering", "slow", 0.81, 0.70, 0.90),
    ("Lalu tulisan itu hilang. untuk ketiga kalinya...", "sad", None, 0.82, 0.60, 0.97),
    ("Kali ini. tidak kembali...", "whispering", "slow", 0.80, 0.90, 0.90),
    ("Aku menatap cermin. Bedak di pipi kiriku belum rata...", "sad", None, 0.82, 0.70, 0.97),
    ("Daun itu menutup. setelah dua sentuhan...", "sad", None, 0.82, 0.60, 0.97),
    ("Aku justru membuka lagi. semua yang susah payah kututup...", "sad", None, 0.81, 0.75, 0.97),
    ("Ponselnya tidak jadi kubalik...", "sad", None, 0.81, 0.60, 0.97),
    ("Kutaruh lagi. di samping cermin. layarnya menghadap ke atas...", "sad", None, 0.80, 0.70, 0.97),
    ("Biar kalau tulisan itu muncul lagi. aku tidak terlambat melihatnya...", "whispering", "slow", 0.79, 0.75, 0.90),
    ("Bedak di pipi kiriku. masih belum rata...", "sad", None, 0.79, 0.70, 0.97),
    ("Tapi tanganku. tidak mau lanjut...", "whispering", "slow", 0.78, 0.75, 0.90),
    ("Aku cuma duduk. menatap layar yang diam...", "sad", None, 0.78, 0.80, 0.97),
    ("Menunggu seseorang. yang bahkan tidak jadi bicara...", "whispering", "slow", 0.77, 0.0, 0.90),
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
    "episode": "patahlogi-ep06-venus-flytrap-mengetik",
    "voice": VOICE, "lang": "id", "sample_rate": sr,
    "total_dur_s": round(len(full)/sr, 3),
    "full_mp3": "full.mp3",
    "beats": log_beats,
}
json.dump(log, open(f"{OUTDIR}/log.json", "w"), indent=2, ensure_ascii=False)
print("OUT", OUTDIR, f"dur={len(full)/sr:.2f}s peak={np.abs(full).max():.3f} rms={np.sqrt((full**2).mean()):.4f}")
print(json.dumps(log, indent=2, ensure_ascii=False))
