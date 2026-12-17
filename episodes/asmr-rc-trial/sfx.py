#!/usr/bin/env python3
"""SFX ASMR sintesis prosedural, sinkron timeline storyboard 30 dtk.
Kardus, plastik, obeng klik/ratchet, roda, mekanik, motor RC.
Tanpa narasi, tanpa musik melodis. Output sfx.wav 48kHz stereo."""
import numpy as np, wave, struct
SR=48000; DUR=30.0; N=int(SR*DUR)
rng=np.random.default_rng(7)
out=np.zeros((N,2))
def add(sig,t0,pan=0.0,gain=1.0):
    i=int(t0*SR); j=min(N,i+len(sig))
    if i>=N or j<=i: return
    s=sig[:j-i]*gain
    out[i:j,0]+=s*np.sqrt((1-pan)/2)*1.414
    out[i:j,1]+=s*np.sqrt((1+pan)/2)*1.414
def env(n,a=.005,d=None):
    e=np.ones(n); ai=int(a*SR)
    if ai>0: e[:ai]=np.linspace(0,1,ai)
    if d: 
        di=min(n,int(d*SR)); e[-di:]*=np.linspace(1,0,di)**1.5
    return e
def noise(dur,lp=0.25):
    x=rng.standard_normal(int(dur*SR)); y=np.zeros_like(x); acc=0
    for i,v in enumerate(x): acc+=lp*(v-acc); y[i]=acc
    return y/(np.max(np.abs(y))+1e-9)
def burst(dur,lp,gain=1.0):
    x=noise(dur,lp); return x*env(len(x),.004,dur*.8)*gain
def click(freq=2600,dur=.045,gain=1.0):
    t=np.arange(int(dur*SR))/SR
    return (np.sin(2*np.pi*freq*t)*.7+noise(dur,.9)*.5)*np.exp(-t*90)*gain
def thump(freq=95,dur=.22,gain=1.0):
    t=np.arange(int(dur*SR))/SR
    return np.sin(2*np.pi*(freq-t*160)*t)*np.exp(-t*16)*gain
# ambience workshop sangat pelan: room tone
room=noise(DUR,.015)*.018
out[:,0]+=room; out[:,1]+=np.roll(room,997)
# 0-3 Opening: kotak diletakkan, geser kardus, ketuk
add(burst(.5,.12,.55),.25,-.2); add(thump(82,.3,.9),.62,0)
add(burst(.8,.08,.4),1.15,.25); add(click(900,.07,.5),2.1,-.3); add(click(760,.07,.45),2.45,.3)
# 3-6 Unboxing: flap kardus, plastik crinkle kuat, part jatuh
add(burst(1.1,.18,.75),3.35,-.35); add(burst(.9,.22,.65),3.9,.35)
for i,t in enumerate([4.15,4.55,4.95,5.3]):
    add(burst(.55,.75,.85),t,-.5+i*.33)
    for j in range(7): add(click(3400+rng.integers(0,1800),.03,.32),t+.05+j*.07,-.5+i*.33)
add(thump(120,.18,.55),5.75,.1)
# 6-10 Chassis: part klik pasang, obeng ratchet 4 sekrup
for i,t in enumerate([6.5,7.15,7.8,8.45,9.1]):
    add(click(1500+i*160,.06,.8),t,-.45+i*.22); add(thump(150,.12,.35),t+.03,-.45+i*.22)
for s,t0 in enumerate([6.85,7.7,8.55,9.3]):
    for j in range(11):
        add(click(2300+j*55,.032,.52),t0+j*.052,-.4+s*.27)
    add(click(3200,.07,.85),t0+.62,-.4+s*.27)
# 10-15 Wheels: roda meluncur, pasang klik, putar bearing
for i,t in enumerate([10.45,11.5,12.55,13.6]):
    add(burst(.65,.3,.5),t,-.55+i*.36)
    add(thump(105,.2,.8),t+1.05,-.55+i*.36)
    add(click(1900,.06,.9),t+1.12,-.55+i*.36)
    # spin bearing whir
    d=.8; tt=np.arange(int(d*SR))/SR
    whir=np.sin(2*np.pi*(420+tt*500)*tt)*np.exp(-tt*3.2)*.16+noise(d,.65)*np.exp(-tt*3.5)*.2
    add(whir,t+1.18,-.55+i*.36)
# 15-20 Fine tuning: obeng kecil, pegas shock, baterai klik
for s,t0 in enumerate([15.5,16.7,17.9]):
    for j in range(14): add(click(2800+j*40,.028,.42),t0+j*.045,-.4+s*.4)
    add(click(3600,.06,.7),t0+.7,-.4+s*.4)
for i,t in enumerate([16.1,17.3,18.4]):
    d=.42; tt=np.arange(int(d*SR))/SR
    add(np.sin(2*np.pi*(720-tt*700)*tt)*np.exp(-tt*9)*.34,t,-.3+i*.3)  # spring boing halus
add(burst(.4,.5,.55),18.6,-.4); add(click(1300,.07,.95),19.55,0); add(thump(140,.16,.6),19.6,0)
# 20-25 Final check: suspensi pantul, roda spin bebas, ketuk body
for i in range(6):
    t=20.25+i*.78
    add(thump(88,.24,.72),t,-.25+(i%2)*.5)
    add(click(1050,.05,.4),t+.1,-.25+(i%2)*.5)
d=2.6; tt=np.arange(int(d*SR))/SR
add(noise(d,.55)*np.exp(-tt*1.1)*.34+np.sin(2*np.pi*(300+tt*260)*tt)*np.exp(-tt*1.2)*.1,21.2,.2)
# 25-30 Ready: motor RC naik, roda spin, berhenti klik
d=4.2; tt=np.arange(int(d*SR))/SR
freq=180+1500*(1-np.exp(-tt*1.35))
phase=2*np.pi*np.cumsum(freq)/SR
motor=(np.sin(phase)*.34+np.sin(phase*2.02)*.14+noise(d,.8)*.12)*(1-np.exp(-tt*4))*np.exp(-np.maximum(0,tt-3.3)*2.4)
add(motor,25.15,0)
add(click(2100,.07,.8),29.55,0); add(thump(96,.26,.7),29.62,0)
# master: soft clip + normalisasi -1 dBFS
out=np.tanh(out*1.15)
peak=np.max(np.abs(out)); out*=0.89/peak
pcm=(out*32767).astype(np.int16)
with wave.open('sfx.wav','wb') as w:
    w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes(pcm.tobytes())
print('sfx.wav peak',float(peak))
