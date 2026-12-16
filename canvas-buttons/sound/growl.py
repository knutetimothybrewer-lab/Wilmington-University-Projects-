import numpy as np, wave
sr=44100; D=1.5; n=int(sr*D); t=np.arange(n)/sr
rng=np.random.default_rng(7)
def lowpass(x,f):
    a=np.exp(-2*np.pi*f/sr); y=np.zeros_like(x); s=0.0
    for i in range(len(x)): s=(1-a)*x[i]+a*s; y[i]=s
    return y
def smooth_noise(rate,amt):
    k=int(sr/rate); pts=rng.normal(0,1,n//k+3)
    x=np.interp(np.arange(n)/k,np.arange(len(pts)),pts); return x*amt
# pitch contour: low start, swell up, sag down (Hz)
f0=np.interp(t,[0,.15,.45,.9,1.5],[62,92,108,80,50])*(1+smooth_noise(18,.05))
ph=np.cumsum(f0/sr)
# glottal-ish pulse train: sharp pulses (rich low harmonics)
saw=(ph%1.0)
src=np.exp(-saw*9)-0.1
# rattle: irregular amplitude flutter 22-34 Hz (the 'grrr')
rat_ph=np.cumsum((28+smooth_noise(6,5))/sr)
rattle=0.55+0.45*np.abs(np.sin(np.pi*rat_ph))**1.5
src*=rattle
noise=lowpass(lowpass(rng.normal(0,1,n),900),900)*1.2*rattle
x=src+noise
def biquad_bp(x,f,q):
    w=2*np.pi*f/sr; al=np.sin(w)/(2*q)
    b0,b1,b2=al,0,-al; a0,a1,a2=1+al,-2*np.cos(w),1-al
    b0,b1,b2,a1,a2=b0/a0,b1/a0,b2/a0,a1/a0,a2/a0
    y=np.zeros_like(x); x1=x2=y1=y2=0.0
    for i in range(len(x)):
        xi=x[i]; yi=b0*xi+b1*x1+b2*x2-a1*y1-a2*y2
        x2,x1,y2,y1=x1,xi,y1,yi; y[i]=yi
    return y
# throat/mouth resonances of a big cat (low and wide)
y=biquad_bp(x,260,1.4)*1.0+biquad_bp(x,620,2.2)*1.1+biquad_bp(x,1150,3.0)*0.7+biquad_bp(x,2300,4)*0.12
y+=lowpass(x,140)*0.8   # chest rumble
env=np.interp(t,[0,.07,.25,.85,1.25,1.5],[0,.75,1,.85,.25,0])**1.2
y*=env
# gentle saturation for grit
y=np.tanh(y/np.max(np.abs(y))*1.8)
y=lowpass(lowpass(y,2600),2600)
y/=np.max(np.abs(y)); y*=10**(-3/20)
rms=np.sqrt(np.mean(y[int(.1*sr):int(1.1*sr)]**2)); print('peak -3 dBFS, rms dBFS', round(20*np.log10(rms),1))
# spectrum centroid
S=np.abs(np.fft.rfft(y)); fr=np.fft.rfftfreq(n,1/sr); print('centroid Hz',round((S*fr).sum()/S.sum()))
w=wave.open('growl.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes((y*32767).astype(np.int16).tobytes()); w.close()
