#!/usr/bin/env python3
"""Uji jeda + ganti voice Laras (bobot pocket-tts-indonesian), 23 Des 2026.
User: Laras better keep dulu; bisa jeda koma/titik/...? voice bisa diganti?
1) kalimat sama 4 varian tanda baca/manual, ukur jeda hening internal.
2) voice prompt lain Common Voice Indonesia CC0, cowok dewasa (F0 85-155Hz),
   proof fakta ceria -> sad teknik ElevenLabs.
Bukan clone orang: prompt dataset CC0, satu voice sama per proof.
"""
import json, os, subprocess
import numpy as np, soundfile as sf, torch
from huggingface_hub import hf_hub_download, list_repo_files
from pocket_tts import TTSModel

CFG="hf://anak10thn/pocket-tts-indonesian/indonesian_6l.yaml@17257664e384561c957b02ac92edd1a24807f0e5"
SR=24000; OUT="out/laras-jeda-voice"; os.makedirs(OUT,exist_ok=True)
def run(c): subprocess.run(c,check=True)
def get_ref(fname,name):
    p=hf_hub_download("anak10thn/pocket-tts-indonesian",fname)
    ref=os.path.join(OUT,name)
    run(["ffmpeg","-y","-v","error","-i",p,"-ar",str(SR),"-ac","1",ref]); return ref
def synth(ref,text,temp,seed):
    m=TTSModel.load_model(config=CFG,temp=temp,eos_threshold=-3.0)
    st=m.get_state_for_audio_prompt(ref); torch.manual_seed(seed)
    a=m.generate_audio(st,text).detach().cpu().numpy().astype(np.float32).reshape(-1)
    del m,st; return a
def gaps(a,thr=0.01,min_s=0.12):
    # jeda hening internal >=min_s di antara bunyi pertama-terakhir
    idx=np.where(np.abs(a)>thr)[0]
    if len(idx)==0: return []
    a=a[idx[0]:idx[-1]+1]; sil=np.abs(a)<=thr; out=[]; s=None
    for i,v in enumerate(sil):
        if v and s is None: s=i
        if not v and s is not None:
            if (i-s)/SR>=min_s: out.append(round((i-s)/SR,3))
            s=None
    return out
def save_mp3(a,name,comment):
    wav=os.path.join(OUT,name+".wav"); sf.write(wav,a,SR)
    mp3=os.path.join(OUT,name+".mp3")
    run(["ffmpeg","-y","-v","error","-i",wav,"-codec:a","libmp3lame","-b:a","192k","-metadata",f"comment={comment}",mp3])
    return mp3
def f0_median(path):
    a,sr=sf.read(path,dtype="float32"); a=a.reshape(-1)
    # frame 40ms, autocorr, ambil median frame bersuara
    vals=[]; win=int(sr*0.04)
    for i in range(0,len(a)-win,win//2):
        f=a[i:i+win]*np.hanning(win)
        if np.sqrt((f**2).mean())<0.02: continue
        c=np.correlate(f,f,"full")[len(f)-1:]
        lo,hi=int(sr/300),int(sr/60)
        if hi>=len(c): continue
        lag=lo+int(np.argmax(c[lo:hi]))
        if c[lag]>0.3*c[0]: vals.append(sr/lag)
    return round(float(np.median(vals)),1) if vals else None

log={}
ref=get_ref("voices/common_voice_id_19961910.mp3","ref-default.wav")
# --- 1) uji jeda kalimat sama ---
variants={
 "koma":"Aku pun demikian, sudah pindah kota, ganti nomor, hapus foto dan kenangan, tapi orang yang kupanggil rumah sudah tidak menginginkanku lagi.",
 "titik":"Aku pun demikian. Sudah pindah kota. Ganti nomor. Hapus foto dan kenangan. Tapi orang yang kupanggil rumah sudah tidak menginginkanku lagi.",
 "ellipsis":"Aku pun demikian... sudah pindah kota... ganti nomor... hapus foto dan kenangan... tapi orang yang kupanggil rumah... sudah tidak menginginkanku lagi.",
}
parts=[]; log["jeda"]={}
for name,text in variants.items():
    a=synth(ref,text,0.12,777)
    log["jeda"][name]={"text":text,"duration":round(len(a)/SR,3),"internal_gaps_s":gaps(a)}
    print(name,log["jeda"][name],flush=True)
    parts += [a, np.zeros(int(1.0*SR),dtype=np.float32)]
# manual: potong per frasa + hening terukur
manual=["Aku pun demikian.","Sudah pindah kota, ganti nomor,","hapus foto dan kenangan.","Tapi orang yang kupanggil rumah,","sudah tidak menginginkanku lagi."]
pauses=[0.7,0.5,0.9,0.9,0]
mp=[]
for i,(t,p) in enumerate(zip(manual,pauses)):
    mp.append(synth(ref,t,0.12,777+i))
    if p: mp.append(np.zeros(int(p*SR),dtype=np.float32))
ma=np.concatenate(mp)
log["jeda"]["manual"]={"text":" / ".join(manual),"pauses_s":pauses,"duration":round(len(ma)/SR,3),"internal_gaps_s":gaps(ma)}
print("manual",log["jeda"]["manual"],flush=True)
parts.append(ma)
save_mp3(np.concatenate(parts),"08-laras-uji-jeda-koma-titik-ellipsis-manual",
 "Synthetic speech. Pocket TTS Indonesian anak10thn CC-BY-4.0; prompt Common Voice Indonesia CC0. Urutan: koma, titik, ellipsis, manual.")
# --- 2) ganti voice: prompt CC0 lain, cowok dewasa ---
files=[f for f in list_repo_files("anak10thn/pocket-tts-indonesian") if f.startswith("voices/") and f.endswith((".mp3",".wav"))]
print("voice files",files,flush=True); log["voice_files"]=files
cands=[]
for f in files:
    if "19961910" in f: continue
    try:
        r=get_ref(f,"cand-"+os.path.basename(f).rsplit(".",1)[0]+".wav")
        dur=sf.info(r).duration; f0=f0_median(r)
        print("cand",f,"dur",round(dur,2),"f0",f0,flush=True)
        cands.append({"file":f,"ref":r,"duration":round(dur,2),"f0_median":f0})
    except Exception as e: print("cand fail",f,e,flush=True)
log["candidates"]=cands
male=[c for c in cands if c["f0_median"] and 85<=c["f0_median"]<=155 and c["duration"]>=3]
male.sort(key=lambda c:abs(c["f0_median"]-115))
print("male candidates",male,flush=True)
if male:
    c=male[0]; log["chosen_voice"]=c
    beats=[("Tahukah kamu?",0.30,1.03,1.0,0.25),
     ("Merpati bisa pulang dari tempat yang belum pernah ia datangi!",0.25,1.0,1.0,0.35),
     ("Sejauh apa pun ia terbang, ia selalu mencari jalan pulang ke rumah.",0.15,0.92,0.92,1.2),
     ("Aku pun demikian.",0.12,0.88,0.88,0.7),
     ("Sudah pindah kota, ganti nomor, hapus foto dan kenangan.",0.12,0.90,0.88,0.7),
     ("Mungkin penyebabnya...",0.10,0.82,0.85,0.9),
     ("orang yang kupanggil RUMAH, sudah tidak menginginkanku lagi.",0.10,0.85,0.82,0.9),
     ("Merpati pulang ke rumah. Aku pulang ke kenangan.",0.10,0.88,0.85,0)]
    pp=[]
    for i,(t,temp,tempo,gain,pause) in enumerate(beats):
        a=synth(c["ref"],t,temp,1234+i)
        raw=os.path.join(OUT,f"alt-{i}.wav"); sf.write(raw,a,SR)
        proc=os.path.join(OUT,f"alt-{i}p.wav")
        run(["ffmpeg","-y","-v","error","-i",raw,"-filter:a",f"atempo={tempo},volume={gain}","-ar",str(SR),"-ac","1",proc])
        b,_=sf.read(proc,dtype="float32"); pp.append(b)
        if pause: pp.append(np.zeros(int(pause*SR),dtype=np.float32))
    save_mp3(np.concatenate(pp),"09-laras-voice-lain-cowok-indo-fakta-ke-sad",
     "Synthetic speech. Pocket TTS Indonesian anak10thn CC-BY-4.0; prompt Common Voice Indonesia CC0")
else:
    log["chosen_voice"]=None; print("NO male candidate",flush=True)
json.dump(log,open(os.path.join(OUT,"log.json"),"w"),indent=2,ensure_ascii=False)
print("DONE",json.dumps(log,ensure_ascii=False))
# --- 3) naskah persis user: koma->titik, titik->... ---
fakta="Tahukah kamu? Merpati bisa pulang dari tempat yang belum pernah ia datangi!! Ia membaca matahari. medan magnet bumi. dan bau jalan yang pernah ia lewati... Sejauh apa pun ia terbang. ia selalu mencari jalan pulang ke rumah..."
galau="Aku pun demikian... Sudah pindah kota. ganti nomor. hapus foto dan kenangan... Tapi. setiap pulang kembali. aku masih merasa tetap hilang arah... Mungkin penyebabnya... orang yang kupanggil rumah. sudah tidak menginginkanku lagi. Jadi. sekarang... aku pulang ke tempat yang sama. tapi. rasanya tidak pernah sampai... Merpati. pulang ke rumah... Aku. pulang ke kenangan..."
fa=synth(ref,fakta,0.22,2026); ga=synth(ref,galau,0.10,2027)
full=np.concatenate([fa,np.zeros(int(1.2*SR),dtype=np.float32),ga])
save_mp3(full,"10-laras-naskah-user-titik-ellipsis","Synthetic speech. Pocket TTS Indonesian anak10thn CC-BY-4.0; prompt Common Voice Indonesia CC0")
print("USER SCRIPT laras fakta gaps",gaps(fa),"galau gaps",gaps(ga),"dur",len(full)/SR,flush=True)
