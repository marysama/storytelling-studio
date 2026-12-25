import os, sys, json, itertools, numpy as np, soundfile as sf
from libra_tts import LibraTTS
voice=sys.argv[1]  # sam|maya
out=f"out/dataset-{voice}"; os.makedirs(out,exist_ok=True)
tts=LibraTTS(backend="onnx"); sr=tts.sample_rate
print(voice,"sr",sr,"styles",tts.styles,flush=True)

id_subj=["Aku","Kamu","Dia","Kami","Kita","Mereka","Ibu","Ayah","Kakak","Adik","Temanku","Guru itu","Dokter itu","Penjual itu","Anak itu","Orang itu"]
id_verb=["pergi ke pasar","pulang ke rumah","belajar di perpustakaan","bekerja di kantor","bermain di taman","makan di warung","minum kopi hangat","membaca buku cerita","menulis surat panjang","mendengarkan musik pelan","menonton film lama","berjalan di tepi sungai","berlari di pagi hari","tidur lebih awal","bangun sebelum subuh","memasak nasi goreng"]
id_tail=["sambil tersenyum lebar","dengan hati yang tenang","karena hari ini cerah","meskipun hujan turun deras","setelah menunggu cukup lama","sebelum matahari terbenam","tanpa merasa terburu-buru","dengan suara yang lembut","sambil membawa tas kecil","dan bercerita tentang kemarin","lalu tertawa bersama teman","kemudian duduk di bangku kayu","sambil melihat awan putih","dengan penuh rasa syukur","karena janji sudah dibuat","agar besok lebih baik"]
id_q=["Kamu sudah makan belum","Besok kita jadi pergi tidak","Kenapa kamu terlihat sedih","Siapa yang menelepon tadi","Kapan kamu akan kembali","Di mana kamu menyimpan kuncinya","Bagaimana kabarmu hari ini","Apa yang sedang kamu pikirkan","Boleh aku ikut bersamamu","Apakah kamu mendengar suaraku"]
en_subj=["I","You","She","He","We","They","My mother","My father","My sister","My brother","My friend","The teacher","The doctor","The seller","The child","That person"]
en_verb=["went to the market","came back home","studied in the library","worked at the office","played in the park","ate at a small restaurant","drank a warm coffee","read a story book","wrote a long letter","listened to quiet music","watched an old movie","walked beside the river","ran in the morning","slept a little earlier","woke up before sunrise","cooked fried rice"]
en_tail=["with a bright smile","with a calm heart","because the day was sunny","although the rain was heavy","after waiting for a long time","before the sun went down","without feeling rushed","in a gentle voice","while carrying a small bag","and talked about yesterday","then laughed with friends","and sat on a wooden bench","while watching white clouds","with a grateful heart","because a promise was made","so tomorrow would be better"]
en_q=["Have you eaten yet","Are we still going tomorrow","Why do you look so sad","Who called you earlier","When will you come back","Where did you put the key","How are you feeling today","What are you thinking about","Can I come with you","Can you hear my voice"]

def build(lang):
    s,v,t,q=(id_subj,id_verb,id_tail,id_q) if lang=="id" else (en_subj,en_verb,en_tail,en_q)
    rows=[]
    # 128 declarative combos (stride sampling for variety) + questions + numbers/emotion lines
    combos=list(itertools.product(range(len(s)),range(len(v)),range(len(t))))
    for k in range(128):
        a,b,c=combos[(k*37)%len(combos)]
        rows.append(f"{s[a]} {v[b]} {t[c]}." if lang=="id" else f"{s[a]} {v[b]} {t[c]}.")
    for i,x in enumerate(q*2): rows.append(x+"?")
    if lang=="id":
        rows += [f"Hari ini tanggal {d} dan jam menunjukkan pukul {h} lewat {m} menit." for d,h,m in [(3,7,15),(12,9,30),(21,13,45),(28,19,5)]]
        rows += ["Aku senang sekali mendengar kabar baik itu hari ini!","Aku sedih, tapi aku tetap berusaha tersenyum pelan.","Wah, luar biasa, aku tidak menyangka hasilnya sebagus ini!","Tolong bicara lebih pelan, aku belum mengerti maksudmu.","Terima kasih banyak, bantuanmu sangat berarti untukku.","Aku marah karena janji itu dilanggar lagi kemarin.","Aku takut sendirian di tempat yang gelap ini.","Santai saja, semua akan baik-baik saja pada waktunya."]
    else:
        rows += [f"Today is day {d} and the clock shows {h} and {m} minutes." for d,h,m in [(3,7,15),(12,9,30),(21,13,45),(28,19,5)]]
        rows += ["I am so happy to hear that good news today!","I feel sad, but I still try to smile gently.","Wow, that is amazing, I never expected such a good result!","Please speak more slowly, I do not understand you yet.","Thank you so much, your help means a lot to me.","I am angry because that promise was broken again.","I am afraid of being alone in this dark place.","Just relax, everything will be fine in time."]
    return rows

styles=["neutral","cheerful","tender","sad","excited"]
def trim(a,thr=0.006):
    idx=np.where(np.abs(a)>thr)[0]
    if len(idx)==0: return a
    pad=int(sr*0.03); return a[max(0,idx[0]-pad):min(len(a),idx[-1]+pad)]

manifest=[]; total=0.0
for lang in ["id","en"]:
    rows=build(lang)
    for i,text in enumerate(rows):
        style=styles[i%len(styles)] if i%3==0 else "neutral"
        try:
            audio=trim(np.asarray(tts.synthesize(text,voice=voice,lang=lang,style=style,seed=1000+i),dtype=np.float32))
        except Exception as e:
            print("retry neutral",lang,i,e,flush=True)
            audio=trim(np.asarray(tts.synthesize(text,voice=voice,lang=lang,style="neutral",seed=1000+i),dtype=np.float32))
        peak=np.abs(audio).max()
        if peak>0.89: audio=audio*(0.89/peak)
        name=f"{voice}_{lang}_{i:04d}.wav"
        sf.write(f"{out}/{name}",audio,sr,subtype="PCM_16")
        dur=len(audio)/sr; total+=dur
        manifest.append({"file":name,"lang":lang,"style":style,"dur":round(dur,2),"text":text})
        if i%20==0: print(lang,i,"total_s",round(total),flush=True)
json.dump({"voice":voice,"sr":sr,"files":len(manifest),"total_s":round(total,1),"items":manifest},open(f"{out}/manifest.json","w"),indent=1)
print("DONE",voice,len(manifest),"files",round(total/60,1),"minutes")
