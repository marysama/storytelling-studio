#!/usr/bin/env python3
"""Proof Laras-TTS (bobot pocket-tts-indonesian) teknik ElevenLabs, 23 Des 2026.

Voice: prompt default Laras = Common Voice 22.0 Indonesia CC0
(common_voice_id_19961910.mp3), satu voice sama fakta+galau.
Model tidak punya tag/instruct emosi: tag ElevenLabs diterjemahkan ke
temp per beat (stability 50 -> rentang temp rendah-sedang, fakta lebih
hidup, galau lebih terkendali), tempo atempo tidak seragam, gain menurun,
jeda persis spek. Tag TIDAK dimasukkan ke teks (akan dibaca model).
Ellipses dan kapital RUMAH dipertahankan di teks.
"""
import json, os, subprocess, sys
import numpy as np
import soundfile as sf
import torch
from huggingface_hub import hf_hub_download
from pocket_tts import TTSModel

CFG = "hf://anak10thn/pocket-tts-indonesian/indonesian_6l.yaml@17257664e384561c957b02ac92edd1a24807f0e5"
EOS = -3.0  # default Laras
SR = 24000
OUT = "out/laras-proof"
os.makedirs(OUT, exist_ok=True)

# tag, teks (tanpa tag), temp, tempo(atempo), gain, jeda sesudah (dtk)
BEATS = [
    ("[excited][warmly]", "Tahukah kamu?", 0.30, 1.03, 1.00, 0.25),
    ("[curious]", "Merpati bisa pulang dari tempat yang belum pernah ia datangi!", 0.25, 1.00, 1.00, 0.35),
    ("[curious]", "Ia membaca matahari, medan magnet bumi, dan bau jalan yang pernah ia lewati.", 0.22, 0.98, 0.98, 0.45),
    ("[softly]", "Sejauh apa pun ia terbang, ia selalu mencari jalan pulang ke rumah.", 0.15, 0.92, 0.92, 1.20),
    ("[sighs][softly]", "Aku pun demikian.", 0.12, 0.88, 0.88, 0.70),
    ("[resigned]", "Sudah pindah kota, ganti nomor, hapus foto dan kenangan.", 0.12, 0.90, 0.88, 0.70),
    ("[quietly]", "Tapi setiap pulang kembali, aku masih merasa tetap hilang arah.", 0.10, 0.85, 0.85, 0.90),
    ("[hesitant]", "Mungkin penyebabnya...", 0.10, 0.82, 0.85, 0.90),
    ("[softly]", "orang yang kupanggil RUMAH, sudah tidak menginginkanku lagi.", 0.10, 0.85, 0.82, 0.90),
    ("[whispers]", "Jadi sekarang, aku pulang ke tempat yang sama, tapi rasanya tidak pernah sampai.", 0.08, 0.80, 0.78, 0.90),
    ("[softly]", "Merpati pulang ke rumah. Aku pulang ke kenangan.", 0.10, 0.88, 0.85, 0.0),
]

def run(cmd):
    print("+", " ".join(cmd), flush=True)
    subprocess.run(cmd, check=True)

# --- voice prompt Indonesia CC0 (default Laras) ---
mp3 = hf_hub_download("anak10thn/pocket-tts-indonesian",
                      "voices/common_voice_id_19961910.mp3")
ref = os.path.join(OUT, "ref-common-voice-id.wav")
run(["ffmpeg", "-y", "-v", "error", "-i", mp3, "-ar", str(SR), "-ac", "1", ref])
info = sf.info(ref)
print(f"ref {ref} dur={info.duration:.2f}s sr={info.samplerate}", flush=True)

log = []
parts = []
for i, (tag, text, temp, tempo, gain, pause) in enumerate(BEATS):
    model = TTSModel.load_model(config=CFG, temp=temp, eos_threshold=EOS)
    state = model.get_state_for_audio_prompt(ref)
    torch.manual_seed(1234 + i)
    audio = model.generate_audio(state, text)
    a = audio.detach().cpu().numpy().astype(np.float32).reshape(-1)
    del model, state
    raw = os.path.join(OUT, f"beat-{i+1:02d}-raw.wav")
    sf.write(raw, a, SR)
    proc = os.path.join(OUT, f"beat-{i+1:02d}.wav")
    run(["ffmpeg", "-y", "-v", "error", "-i", raw,
         "-filter:a", f"atempo={tempo},volume={gain}", "-ar", str(SR), "-ac", "1", proc])
    b, sr = sf.read(proc, dtype="float32")
    assert sr == SR
    dur = len(b) / SR
    print(f"beat {i+1} {tag} temp={temp} tempo={tempo} gain={gain} "
          f"pause={pause} dur={dur:.2f}s text={text!r}", flush=True)
    log.append({"beat": i + 1, "tag": tag, "text": text, "temp": temp,
                "tempo": tempo, "gain": gain, "pause_after": pause,
                "duration": round(dur, 3)})
    parts.append(b)
    if pause > 0:
        parts.append(np.zeros(int(pause * SR), dtype=np.float32))

mix = np.concatenate(parts)
peak = float(np.max(np.abs(mix))) if len(mix) else 0.0
if peak > 0.95:
    mix = mix * (0.95 / peak)
    print(f"peak cap {peak:.3f} -> 0.95", flush=True)
wav = os.path.join(OUT, "04-laras-tts-teknik-elevenlabs-fakta-ke-sad.wav")
sf.write(wav, mix, SR)
mp3_out = os.path.join(OUT, "04-laras-tts-teknik-elevenlabs-fakta-ke-sad.mp3")
run(["ffmpeg", "-y", "-v", "error", "-i", wav, "-codec:a", "libmp3lame",
     "-b:a", "192k",
     "-metadata", "comment=Synthetic speech. Pocket TTS Indonesian oleh anak10thn, CC-BY-4.0; voice prompt Common Voice Indonesia CC0",
     mp3_out])
total = len(mix) / SR
print(f"TOTAL {total:.2f}s peak={peak:.3f}", flush=True)
with open(os.path.join(OUT, "proof-log.json"), "w") as f:
    json.dump({"voice_prompt": "common_voice_id_19961910.mp3 (Common Voice 22.0 Indonesia, CC0)",
               "config": CFG, "eos_threshold": EOS, "total_duration": round(total, 3),
               "beats": log}, f, indent=2, ensure_ascii=False)
print("DONE", mp3_out)
