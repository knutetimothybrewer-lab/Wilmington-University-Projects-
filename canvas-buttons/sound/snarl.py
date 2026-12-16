"""An original cat snarl-roar (short), made in code: a rumbling growl that swells into an open-mouthed roar
(rising, rough pitch with period-doubling, formants that open with the jaw), then a grunting finish."""
import numpy as np, wave, sys
sr=44100; D=0.95; n=int(sr*D); t=np.arange(n)/sr
rng=np.random.default_rng(11)
def sn(rate,amt):
    k=max(1,int(sr/rate)); pts=rng.normal(0,1,n//k+3)
    return np.interp(np.arange(n)/k,np.arange(len(pts)),pts)*amt
K=lambda xs,ys: np.interp(t,xs,ys)
# pitch: growl 75-110 Hz, roar up to ~230 Hz, then sag and grunt
f0=K([0,.1,.3,.5,.75,.95],[150,240,400,360,250,180])*(1+sn(40,.035)+sn(7,.03))
ph=np.cumsum(f0/sr)
p=ph%1.0
pulse=np.exp(-p*7)                                  # bright glottal-ish pulse
sub=np.exp(-((ph/2)%1.0)*7)                          # period doubling: the rough 'tearing' sound of a roar
rough=K([0,.1,.35,.7,.95],[.35,.45,.4,.35,.3])
src=pulse*(1-rough*.5)+sub*rough
# growl rattle early and in the tail, smoother in the full roar
rat=np.abs(np.sin(np.pi*np.cumsum((26+sn(5,4))/sr)))**1.4
rat_amt=K([0,.12,.25,.7,.95],[.6,.4,.1,.15,.3])
src*=(1-rat_amt)+rat_amt*rat
# grunts at the end: two short pulses of energy
gr=np.ones(n)
pass
breath=rng.normal(0,1,n)*K([0,.08,.3,.7,.95],[1.1,.6,.4,.5,.7])
src=src-lp(src,40) if False else src
x=src*1.0+breath*.35
# time-varying formants (jaw opens in the roar): F1, F2, F3
F1=K([0,.15,.4,.7,.95],[450,600,950,800,600]); F2=K([0,.15,.4,.7,.95],[2000,1800,1450,1200,1100]); F3=K([0,.95],[3000,2800])
def tvbp(x,F,q,g):
    y=np.zeros(n); x1=x2=y1=y2=0.0
    for i in range(n):
        w=2*np.pi*F[i]/sr; al=np.sin(w)/(2*q); a0=1+al
        b0=al/a0; a1=-2*np.cos(w)/a0; a2=(1-al)/a0
        yi=b0*x[i]-b0*x2-a1*y1-a2*y2
        x2=x1; x1=x[i]; y2=y1; y1=yi; y[i]=yi
    return y*g
def lp(x,f):
    a=np.exp(-2*np.pi*f/sr); y=np.zeros(n); s=0.0
    for i in range(n): s=(1-a)*x[i]+a*s; y[i]=s
    return y
x=x-lp(x,45)
y=tvbp(x,F1,2.0,1.0)+tvbp(x,F2,3.0,.7)+tvbp(x,F3,5.0,.25)+lp(x,170)*.15
env=K([0,.04,.12,.25,.55,.8,.95],[0,.5,.6,1,.95,.4,0])*gr
y*=env
y=np.tanh(y/np.max(np.abs(y))*2.6)                   # grit
y=lp(lp(y,5500),5500); y=y-lp(y,55)
# a little room so it sounds big
out=y.copy()
for d,g in [(.019,.15),(.033,.1),(.051,.06)]:
    k=int(d*sr); out[k:]+=y[:-k]*g
out/=np.max(np.abs(out)); out*=10**(-3/20)
S=np.abs(np.fft.rfft(out)); fr=np.fft.rfftfreq(n,1/sr)
print('centroid',round((S*fr).sum()/S.sum()))
w=wave.open(sys.argv[1] if len(sys.argv)>1 else 'roar.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((out*32767).astype(np.int16).tobytes()); w.close()
