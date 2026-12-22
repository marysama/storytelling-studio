import os, shutil, numpy as np, soundfile as sf, torch
from huggingface_hub import snapshot_download, hf_hub_download
mdir = snapshot_download("grandhigh/Chatterbox-TTS-Indonesian", local_dir="/tmp/model-id",
    allow_patterns=["ve.safetensors","s3gen.safetensors","t3_cfg.safetensors","tokenizer.json"])
shutil.copy(hf_hub_download("ResembleAI/chatterbox","conds.pt"), "/tmp/model-id/conds.pt")
from chatterbox.tts import ChatterboxTTS
model = ChatterboxTTS.from_local("/tmp/model-id", "cpu")
sr = model.sr
beats = [
 ("[excited][warmly]","Tahukah kamu?",0.85,0.5,0.25,1.0),
 ("[curious]","Merpati bisa pulang dari tempat yang belum pernah ia datangi!",0.75,0.5,0.35,1.0),
 ("[curious]","Ia membaca matahari, medan magnet bumi, dan bau jalan yang pernah ia lewati.",0.70,0.45,0.45,0.98),
 ("[softly]","Sejauh apa pun ia terbang, ia selalu mencari jalan pulang ke RUMAH.",0.45,0.35,1.2,0.92),
 ("[sighs][softly]","Aku pun demikian.",0.35,0.3,0.7,0.88),
 ("[resigned]","Sudah pindah kota, ganti nomor, hapus foto dan kenangan.",0.35,0.3,0.7,0.88),
 ("[quietly]","Tapi setiap pulang kembali, aku masih merasa tetap hilang arah.",0.30,0.3,0.9,0.85),
 ("[hesitant]","Mungkin penyebabnya...",0.30,0.28,0.9,0.85),
 ("[softly]","orang yang kupanggil rumah, sudah tidak menginginkanku lagi.",0.25,0.28,0.9,0.82),
 ("[whispers]","Jadi sekarang, aku pulang ke tempat yang sama, tapi rasanya tidak pernah sampai.",0.20,0.25,0.9,0.78),
 ("[softly]","Merpati pulang ke rumah. Aku pulang ke kenangan.",0.30,0.3,0.0,0.85),
]
def sigh(sr, dur=0.55):
    rng=np.random.default_rng(7); n=int(sr*dur)
    x=rng.standard_normal(n).astype(np.float32); k=80
    x=np.convolve(x,np.ones(k)/k,mode="same")*8
    env=np.sin(np.linspace(0,np.pi,n))**1.5*np.linspace(1,0.25,n)
    return (x*env*0.12).astype(np.float32)
parts=[]
for tag,text,ex,cfg,pause,gain in beats:
    if "[sighs]" in tag:
        parts.append(sigh(sr)); parts.append(np.zeros(int(sr*0.15),dtype=np.float32))
    wav=model.generate(text, exaggeration=ex, cfg_weight=cfg)
    a=wav.squeeze().detach().cpu().numpy().astype(np.float32)*gain
    parts.append(a)
    if pause: parts.append(np.zeros(int(sr*pause),dtype=np.float32))
    print(tag, len(a)/sr, flush=True)
out=np.concatenate(parts); out=out/(np.max(np.abs(out)) or 1)*0.89
os.makedirs("proof-out",exist_ok=True)
sf.write("proof-out/proof-chatterbox-indo-teknik-elevenlabs-fakta-ke-sad.wav",out,sr)
print("DONE",len(out)/sr,sr)
