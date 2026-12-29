# A small sampled orchestra: reads single-note recordings, finds their pitch, plays scores, puts them in one room.
import numpy as np, soundfile as sf, glob, os, re, json, functools
from scipy.signal import resample_poly, fftconvolve, butter, sosfilt
SR=44100; LIB=os.environ.get('LIB','/tmp/VSCO-2-CE/')
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def midi(s):
    if isinstance(s,(int,float)): return s
    m=re.match(r'([A-G])([#b]?)(-?\d)$',s); return N[m[1]]+{'#':1,'b':-1,'':0}[m[2]]+12*(int(m[3])+1)
def load(p):
    x,r=sf.read(p,always_2d=True); x=x.astype(np.float32)
    if x.shape[1]==1: x=np.repeat(x,2,1)
    if r!=SR: x=resample_poly(x,SR//np.gcd(SR,r),r//np.gcd(SR,r),axis=0).astype(np.float32)
    m=np.abs(x).max(1); k=np.argmax(m>0.04*m.max()); return x[max(0,k-int(.004*SR)):]
def pitch(x,guess):
    # octave and cents by autocorrelation near the octaves of the name's guess
    m=x.mean(1); a=int(.12*SR); s=m[a:a+8192]
    if len(s)<4096: s=m[:8192]
    s=s*np.hanning(len(s)); f=np.fft.rfft(s,1<<16); ac=np.fft.irfft(np.abs(f)**2); best=None
    for o in (-1,0,1,2):
        g=guess+12*o
        lags=np.arange(int(SR/(440*2**((g+.7-69)/12))),int(SR/(440*2**((g-.7-69)/12)))+2)
        lags=lags[(lags>8)&(lags<len(ac)//2)]
        if not len(lags): continue
        k=lags[np.argmax(ac[lags])]; v=ac[k]/ac[0]; best=(best or [])+[(v,o,k)]
    top=max(b[0] for b in best); b=max((b for b in best if b[0]>.93*top),key=lambda b:b[1]); return guess+12*b[1]
def cents(x,m):
    # how far off the name it was really played
    s=x.mean(1)[int(.08*SR):int(.08*SR)+16384]
    if len(s)<8000 or m>98: return 0
    s=s*np.hanning(len(s)); F=np.abs(np.fft.rfft(s,1<<18)); f0=440*2**((m-69)/12); h=[]
    for c in range(-120,121,4):
        f=f0*2**(c/1200); h.append((sum(F[int(f*k*(1<<18)/SR)]/k**.5 for k in (1,2,3,4) if f*k<SR/2),c))
    return max(h)[1]
class Inst:
    def __init__(s,pat,name=None,off=0,vel=None,rel=.12,gain=1.,pan=0.,rev=.25,atk=0.,lp=None,only=None):
        s.z={}; s.rel=rel; s.gain=gain; s.pan=pan; s.rev=rev; s.atk=atk; s.lp=lp; s.rr=0
        for p in sorted(glob.glob(LIB+pat)):
            b=os.path.basename(p)
            if only and not re.search(only,b): continue
            if name: m=name(b)
            else:
                q=re.search(r'_([A-G]#?-?\d)_',b.replace('.wav','_')); m=midi(q[1])+off if q else None
            if m is None: continue
            v=re.search(r'(?:_v|dyn)(\d)',b); s.z.setdefault(int(v[1]) if v else 1,{}).setdefault(m,[]).append(p)
        assert s.z,pat; s.lv=sorted(s.z); s.c={}
    def note(s,m,dur,vel):
        lv=s.lv[min(len(s.lv)-1,int(vel*len(s.lv)*.999))]; ks=s.z[lv]; k=min(ks,key=lambda q:(abs(q-m),q)); s.rr+=1; p=ks[k][s.rr%len(ks[k])]
        if p not in s.c:
            x=load(p); x/=max(1e-6,np.sqrt((x[:int(.5*SR)]**2).mean()))*9; s.c[p]=(x,cents(x,k))
        x,ct=s.c[p]; r=2**((m-k-ct/100)/12); n=int(min((dur+s.rel*3)*SR,(len(x)-2)/r)); t=np.arange(n)*r; i=t.astype(int); f=(t-i)[:,None]; y=x[i]*(1-f)+x[i+1]*f
        e=np.ones(n,np.float32); d=int(dur*SR)
        if d<n: e[d:]=np.exp(-np.arange(n-d)/(s.rel*SR)*2.3)
        e[-min(n,400):]*=np.linspace(1,0,min(n,400)); 
        if s.atk: a=min(n,int(s.atk*SR)); e[:a]*=np.linspace(0,1,a)**.7
        y=y*e[:,None]*(.35+.65*vel)
        if s.lp: y=sosfilt(butter(1,s.lp,fs=SR,output='sos'),y,axis=0)
        return y
class Hit(Inst):
    def __init__(s,files,gain=1.,pan=0.,rev=.2,rel=.3,hp=None):
        s.f=[p for f in files for p in sorted(glob.glob(LIB+f))]; assert s.f,files; s.gain=gain; s.pan=pan; s.rev=rev; s.rr=0; s.c={}; s.hp=hp
    def note(s,m,dur,vel):
        s.rr+=1; p=s.f[s.rr%len(s.f)]
        if p not in s.c:
            x=load(p)[:int(1.6*SR)]; x=x/np.abs(x).max()*.5
            if s.hp: x=sosfilt(butter(2,s.hp,'high',fs=SR,output='sos'),x,axis=0)
            s.c[p]=x
        return s.c[p]*vel
def room(T=1.5,seed=3):
    g=np.random.default_rng(seed); n=int(T*SR); t=np.arange(n)/SR; x=g.normal(size=(n,2))*np.exp(-t*6.9/T)[:,None]
    x=sosfilt(butter(1,[180,5200],'band',fs=SR,output='sos'),x,axis=0); pre=int(.018*SR); h=np.zeros((n+pre,2)); h[pre:]=x
    for d,a in ((.011,.5),(.019,.35),(.027,.3),(.041,.22)): h[int(d*SR),0]+=a*4; h[int((d+.004)*SR),1]+=a*4
    return h/np.sqrt((h**2).sum(0))
def play(tracks,bpm,beats,swing=.62,loop=True,seed=1,tail=3.5,rev=1.):
    """tracks: [(inst,[(beat,note(s),len,vel)...])]. swing: where the off-beat eighth falls."""
    g=np.random.default_rng(seed); spb=60/bpm; L=int(beats*spb*SR); n=L+int(tail*SR); dry=np.zeros((n,2)); wet=np.zeros((n,2))
    def at(b):
        w=np.floor(b); f=b-w; f=f/.5*swing if f<.5 else swing+(f-.5)/.5*(1-swing); return (w+f)*spb
    for ins,ev in tracks:
        for e_ in ev:
            b,ns,l,v=e_[:4]; g5=e_[4] if len(e_)>4 else 1; t0=at(b); d=at(b+l)-t0
            for j,m in enumerate(ns if isinstance(ns,(list,tuple)) else [ns]):
                y=ins.note(midi(m) if m is not None else 60,d*.96,float(np.clip(v+g.normal()*.04,.05,1)))*ins.gain*g5
                k=max(0,int((t0+g.normal()*.006+j*.006)*SR)); y=y[:n-k]; pl,pr=np.cos((ins.pan+1)*np.pi/4)*1.3,np.sin((ins.pan+1)*np.pi/4)*1.3
                y=np.stack([y[:,0]*pl,y[:,1]*pr],1); dry[k:k+len(y)]+=y; wet[k:k+len(y)]+=y*ins.rev
    h=room(); w=np.stack([fftconvolve(wet[:,c],h[:,c])[:n] for c in (0,1)],1); x=dry+w*rev
    if loop: x[:n-L]+=x[L:]; x=x[:L]
    x=sosfilt(butter(2,35,'high',fs=SR,output='sos'),x,axis=0); 
    return x
def master(x,peak=.89,drive=1.):
    x=x/np.sqrt((x**2).mean())*.125*drive; return np.tanh(x*1.05)/np.tanh(1.05)*peak if np.abs(x).max()>peak else x
