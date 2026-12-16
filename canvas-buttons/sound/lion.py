"""An original, intense lion roar made in code (about 1.5 s): a deep, raspy, open-throated roar.
Deep pitch with period-doubling and heavy breath noise, wide low resonances (no nasal ring), chest rumble, grit."""
import numpy as np, wave, sys
sr=44100; D=1.55; n=int(sr*D); t=np.arange(n)/sr
rng=np.random.default_rng(23)
def sn(rate,amt):
    k=max(1,int(sr/rate)); pts=rng.normal(0,1,n//k+3)
    return np.interp(np.arange(n)/k,np.arange(len(pts)),pts)*amt
K=lambda xs,ys: np.interp(t,xs,ys)
def lp(x,f):
    a=np.exp(-2*np.pi*f/sr); y=np.zeros(n); s=0.0
    for i in range(n): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def tvbp(x,F,q,g):
    y=np.zeros(n); x1=x2=y1=y2=0.0
    for i in range(n):
        w=2*np.pi*F[i]/sr; al=np.sin(w)/(2*q); a0=1+al
        b0=al/a0; a1=-2*np.cos(w)/a0; a2=(1-al)/a0
        yi=b0*x[i]-b0*x2-a1*y1-a2*y2
        x2=x1; x1=x[i]; y2=y1; y1=yi; y[i]=yi
    return y*g
f0=K([0,.12,.35,.6,1.0,1.3,1.55],[80,110,165,175,140,105,85])*(1+sn(55,.05)+sn(9,.04))
ph=np.cumsum(f0/sr)
pulse=np.exp(-(ph%1)*5)
sub=np.exp(-((ph/2)%1)*5)
sub3=np.exp(-((ph/3)%1)*5)
rough=K([0,.2,.5,1.1,1.55],[.5,.6,.65,.6,.55])
src=pulse*(1-rough*.6)+sub*rough*.8+sub3*.25
rat=np.abs(np.sin(np.pi*np.cumsum((30+sn(6,6))/sr)))**1.2      # the rasp/flutter of the throat
src*=.55+.45*rat
breath=lp(rng.normal(0,1,n),2500)*K([0,.15,.6,1.2,1.55],[1.4,1.1,1.0,1.1,1.3])*(.6+.4*rat)
x=src+breath*.9
x=x-lp(x,45)
F1=K([0,.2,.5,1.1,1.55],[420,600,720,650,480]); F2=K([0,.2,.5,1.1,1.55],[950,1100,1200,1100,950]); F3=K([0,1.55],[2300,2200])
y=tvbp(x,F1,1.1,1.0)+tvbp(x,F2,1.3,.4)+tvbp(x,F3,2.0,.18)+lp(x,220)*.8
env=K([0,.05,.18,.35,.9,1.2,1.45,1.55],[0,.55,.75,1,.95,.6,.15,0])
y*=env
y=np.tanh(y/np.max(np.abs(y))*2.4)
y=lp(lp(y,2600),2600); y=y-lp(y,50)
out=y.copy()
for d,g in [(.021,.22),(.037,.16),(.061,.11),(.089,.07)]:
    k=int(d*sr); out[k:]+=y[:-k]*g
out/=np.max(np.abs(out)); out*=10**(-3/20)
w=wave.open(sys.argv[1],'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
