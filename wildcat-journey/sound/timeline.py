# Film timeline: scene clocks ported from src/sets/index.js (clock) and src/kit.js (path).
import bisect
def clock(*parts):
    k=[[0.0,0.0]]; r=0.0; a=0.0
    for to,pace in parts:
        r+=(to-a)*pace; a=to; k.append([round(r,3),a])
    return k
def path(t,keys):
    n=len(keys)
    if t<=keys[0][0]: return keys[0][1]
    if t>=keys[n-1][0]: return keys[n-1][1]
    i=1
    while t>keys[i][0]: i+=1
    val=lambda k: keys[k][1]
    sec=lambda k: (val(k+1)-val(k))/max(1e-6,keys[k+1][0]-keys[k][0])
    def slope(k):
        if k==0: return sec(0)
        if k==n-1: return sec(n-2)
        a,b=sec(k-1),sec(k)
        if a*b<=0: return 0.0
        h0=keys[k][0]-keys[k-1][0]; h1=keys[k+1][0]-keys[k][0]; w1=2*h1+h0; w2=h1+2*h0
        return (w1+w2)/(w1/a+w2/b)
    t0=keys[i-1][0]; h=keys[i][0]-t0; x=(t-t0)/h; x2=x*x; x3=x2*x
    p0,p1=val(i-1),val(i); m0=slope(i-1)*h; m1=slope(i)*h
    return (2*x3-3*x2+1)*p0+(x3-2*x2+x)*m0+(-2*x3+3*x2)*p1+(x3-x2)*m1
SC=[('arrive',clock([3.7,1.85],[7.5,1.35],[10.4,1.3])),('hall',clock([5.6,1.6])),('w1',clock([6.7,1.7],[9.4,1.45])),('w2',clock([4.3,1.85],[6.35,1.3],[10,1.4])),
    ('w3',clock([4.3,1.55],[5.75,1.3],[9.6,1.45])),('w4',clock([4.0,1.75],[9.4,1.4])),('w5',clock([6.2,1.7],[9.8,1.5])),('w6',clock([10.2,1.5])),
    ('w7',clock([3.0,1.43],[6.0,1.5],[11.2,1.4])),('grad',clock([3.45,1.4],[8.0,1.5],[13.6,1.5]))]
START={}; LEN={}; CLK={}; T0=0.0
for sid,c in SC:
    START[sid]=T0; LEN[sid]=c[-1][0]; CLK[sid]=c; T0+=c[-1][0]
TOTAL=T0
_inv={}
def ft(sid,st):
    """film time (s) at which scene `sid` reaches story time `st`"""
    if sid not in _inv:
        c=CLK[sid]; n=int(LEN[sid]*2000)+1
        xs=[i/2000 for i in range(n+1)]; ys=[path(x,c) for x in xs]
        _inv[sid]=(xs,ys)
    xs,ys=_inv[sid]
    j=bisect.bisect_left(ys,st)
    if j<=0: return START[sid]
    if j>=len(ys): return START[sid]+LEN[sid]
    y0,y1=ys[j-1],ys[j]; f=0 if y1==y0 else (st-y0)/(y1-y0)
    return START[sid]+xs[j-1]+(xs[j]-xs[j-1])*f
if __name__=='__main__':
    print('TOTAL %.3f'%TOTAL)
    for sid,_ in SC: print('%-7s start %8.3f len %7.3f'%(sid,START[sid],LEN[sid]))
    ev=[('arrive',[('title in',.35),('bus away',.4),('cut reverse',3.7),('stop+wave',5.0),('jump',6.6),('cut behind',7.5),('doors open',8.3),('doors full',9.2)]),
        ('hall',[('cut behind',1.9),('door opens',3.0),('door full',4.0),('turn',4.25)]),
        ('w1',[('type start',.7),('step1',.9),('step2',1.45),('step3',2.0),('step4',2.55),('bubble',1.5),('type end',2.6),('heading',2.7),('tokens go',2.7),('tokens arrive',4.0),('think start',4.0),('chart',4.3),('bars',4.7),('word flies',5.75),('word lands',6.7),('aha',6.85),('think end',6.4)]),
        ('w2',[('route1',1.0),('route2',1.45),('route3',1.9),('check1',2.0),('check2',2.42),('check3',2.84),('check4',3.26),('check5',3.68),('cut run',4.3),('run start',4.35),('kick',5.72),('cut wide',6.35),('good',7.0),('jump',7.05),('ball lands',7.55)]),
        ('w3',[('drop1',.9),('land1',1.1),('drop2',1.5),('drop3',2.1),('drop4',2.7),('land4',2.9),('walk',1.6),('stop',4.3),('toss',5.0),('land',5.75),('sign',6.0)]),
        ('w4',[('wrench1 start',.9),('wrench1 end',1.9),('holoA on',1.95),('wrench2 start',2.3),('wrench2 end',3.25),('holoB on',3.3),('hood shut',4.0),('lights on',4.1),('rev start',4.15),('robot spin',4.9),('rev end',6.2)]),
        ('w5',[('curl',.7),('paper in',1.0),('press1',1.4),('scan start',2.0),('press2',2.6),('alarm',3.3),('oops',4.75),('needle settle',5.4),('drop',5.9),('drop end',6.5),('flex',6.2),('banner',6.35)]),
        ('w6',[('beam moves',.8),('land',5.4),('hook up',5.9),('cheer',5.8),('banner',6.6)]),
        ('w7',[('three',.9),('two',1.6),('one',2.3),('press',3.0),('lift',3.75),('joy',6.2),('confetti',6.25)]),
        ('grad',[('doors open',.15),('walk out',.45),('cut close',3.45),('badge1 start',3.9),('badge1 lands',4.85),('badge7 lands',6.65),('fw first',5.5),('crouch',6.95),('toss',7.45),('cut wide',8.0),('end card',8.8),('end card full',9.5),('catch',9.95),('fw last',5.5+11*.58),('end',13.6)])]
    for sid,l in ev:
        print(sid+': '+'  '.join('%s %.2f(+%.2f)'%(n,ft(sid,s),ft(sid,s)-START[sid]) for n,s in l))
