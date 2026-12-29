# The sound effects, played by the band's own toy box. Each: a list of (time, source, pitch shift, gain). Everything short.
from band import *
W='VSCO 1 Percussion/varWood/'; M='VSCO 1 Percussion/varMetal/'; V=M+'various/'; DR='VSCO 1 Percussion/drums/'; L=W+'log_drum/'
B=band(); B['xyl']=Inst('Percussion/Xylo/*',lambda f:(lambda q:midi(q[1])+12 if q else None)(re.search(r'_([A-G]#?\d)_',f)),rel=.25,gain=.8); B['stT']=Inst('Brass/Trumpet/stac/*',off=12,rel=.06)
C={}
def raw(p):
    if p not in C: x=load(LIB+p); C[p]=x/np.abs(x).max()*.8
    return C[p]
def warp(x,r):  # r: a speed, or (from, to): a slide
    n=len(x); a,b=r if isinstance(r,tuple) else (r,r); k=np.arange(int(n/min(a,b))+1); u=np.clip(k/max(1,int(n/((a+b)/2))),0,1); pos=np.cumsum(a+(b-a)*u); pos=pos[pos<n-2]; i=pos.astype(int); f=(pos-i)[:,None]; return x[i]*(1-f)+x[i+1]*f
def hit(p,r=1,g=1,d=None):
    x=warp(raw(p),r)*g
    if d: n=min(len(x),int(d*SR)); x=x[:n].copy(); f=min(n,int(.6*d*SR)); x[-f:]*=np.linspace(1,0,f)[:,None]**1.6
    return x
def n(k,m,d,v=.6,g=1,r=None):  # a note of the band; r: slide
    x=B[k].note(midi(m),d,v)*g; 
    if x.size: x=x/np.abs(x).max()*.7*g
    return warp(x,r) if r else x
def noise(d,lo,hi,a=.01,p=1.5,seed=0):
    g=np.random.default_rng(seed); k=int(d*SR); x=g.normal(size=(k,2)); x=sosfilt(butter(2,[lo,hi],'band',fs=SR,output='sos'),x,axis=0); t=np.arange(k)/SR; e=np.minimum(1,t/a)*(1-t/d)**p; x=x*e[:,None]; return x/np.abs(x).max()*.8
def mix(*ev):
    N=max(int(t*SR)+len(x) for t,x in ev); y=np.zeros((N,2))
    for t,x in ev: k=int(t*SR); y[k:k+len(x)]+=x
    return y
S0=L+'slitdrum0_mp_1.wav'; S1=L+'slitdrum1_mp_2.wav'; S2=L+'slitdrum2_mp_1.wav'; S3=L+'slitdrum3_mp_2.wav'; BD=DR+'bass/bdrum_muted_mf_1.wav'; BB=DR+'bass/bdrum_mp_1.wav'; CK=W+'wood_click_mp.wav'; SL=W+'slapstick_quiet1.wav'
K={}
def add(name,x,vol,dur=None,rev=.12): K[name]=(x,vol,dur,rev)
# ---- his own feet and hands: wood and skin, and very short, because they come all the time
add('jump',mix((0,hit(S2,(1.15,1.75),.8,.16)),(0,noise(.13,500,2600,.03,2)*.16)),.5,.24)
add('jump2',mix((0,hit(S3,(1.1,1.7),.8,.16)),(0,noise(.13,600,2800,.03,2,1)*.16)),.5,.24)
add('land',mix((0,hit(BD,1.5,.8,.13)),(0,noise(.11,300,1800,.004,2)*.3)),.42,.2)
add('step',mix((0,hit(CK,.7,.4,.05)),(0,noise(.05,300,1500,.002,2,3)*.5)),.12,.08)
add('stomp',mix((0,hit(SL,1.1,.6,.1)),(.01,hit(S0,1.0,.8,.2)),(.07,hit(S2,(1.1,1.8),.7,.18))),.6,.34)
add('toss',mix((0,noise(.2,500,3200,.06,1.2,2)*.6),(.0,hit(W+'guiro_short2.wav',(1.3,2.0),.35,.12))),.36,.26)
add('clap',mix((0,hit(SL,1.35,.9,.12)),(.09,n('xyl','C6',.2,.6,.6)),(.17,n('xyl','F6',.3,.6,.6))),.55,.5)
add('dismount',mix((0,hit(W+'ratchet1.wav',1.3,.35,.16)),(.12,hit(S1,(1.3,.95),.8,.2))),.5,.36)
add('mount',mix((0,hit(W+'ratchet1.wav',1.0,.35,.2)),(.16,hit(S0,1.1,.8,.2)),(.2,n('tuba','F2',.18,.6,.7))),.55,.5)
# ---- picking up. One bolt is a xylophone key and a ring of the metal; the game plays it up the scale
add('bolt',mix((0,n('xyl','F5',.22,.7,.75)),(0,n('glock','F6',.35,.5,.35))),.42,.45,.2)
add('found',mix((0,hit(V+'flexatone_fast.wav',1.2,.25,.3)),*[(.06*i+.05,n('mar',m,.3,.7,.6)) for i,m in enumerate(('F4','A4','C5','F5'))]),.6,.7,.2)
add('friend',mix(*[(.085*i,n('xyl',m,.3,.7,.7)) for i,m in enumerate(('F5','A5','C6','D6','F6'))],(.36,n('glock','F6',.8,.6,.5)),(.36,hit(M+'triangle/1/triangle1_hit_mp.wav',1,.2,.7))),.6,1.1,.3)
add('golden',mix(*[(.07*i,n('mar',m,.3,.8,.6)) for i,m in enumerate(('F4','A4','C5','F5','A5','C6'))],(.42,n('glock','F6',1.2,.7,.6)),(.42,n('glock','C7',1.2,.6,.4)),(.1,hit(V+'windchimes_fastAsc1.wav',1.2,.4,1.3)),(.42,hit(M+'Cymbals/susp/susp_hit_softmall_p.wav',1.2,.25,1.0))),.7,1.7,.35)
# ---- the machines
add('horn',mix((0,n('stT','F4',.1,.7,.6)),(0,n('bsn','A3',.1,.7,.5)),(.17,n('stT','C5',.26,.8,.6)),(.17,n('bsn','C4',.24,.7,.5))),.6,.6,.25)
add('toot',mix(*[(t,n(k,m,d,.7,.45)) for t,d in ((0,.14),(.27,.5)) for k,m in (('tuba','C3'),('bsn','G3'),('clar','C4'),('clar','E4'))],(0,noise(.3,900,4000,.02,2)*.12)),.65,1.0,.3)
add('beep',mix((0,hit(V+'agogoBell2_mp_1.wav',1,.6,.12)),(.12,hit(V+'agogoBell2_mp_2.wav',1.33,.6,.18))),.4,.34)
add('warn',mix((0,hit(V+'cowbell_mf_1.wav',1.1,.8,.1)),(.13,hit(V+'cowbell_mf_2.wav',1.1,.8,.16))),.55,.34)
add('chuff',mix((0,hit(V+'cabasa_1.wav',.8,.6,.12)),(0,noise(.13,350,1800,.012,2)*.5)),.36,.2)
add('boom',mix((0,hit(DR+'bass/bdrum_muted_pp_1.wav',1.2,.7,.18)),(.01,noise(.16,180,900,.02,2)*.4)),.42,.26)
add('clank',mix((0,hit(V+'brake_mp.wav',.9,.5,.25)),(.02,hit(V+'agogoBell_mf1.wav',.6,.4,.3)),(0,hit(BD,1.2,.5,.15))),.5,.45,.2)
add('thunk',mix((0,hit(BB,1.15,.9,.35)),(0,hit(S0,.8,.7,.3)),(.01,noise(.12,200,1400,.003,2)*.25)),.7,.5,.2)
add('snap',mix((0,hit(CK,1.0,.8,.08)),(.01,hit(W+'claves_mp.wav',.8,.4,.1))),.5,.16)
add('splat',mix((0,hit(BD,.9,.7,.2)),(0,noise(.32,250,2200,.004,1.8)*.6),(.05,hit(W+'guiro_short.wav',(1.2,.7),.35,.25))),.55,.45)
add('boing',mix((0,n('bass','C3',.4,.8,.8,(.8,1.9))),(0,hit(V+'flexatone1.wav',1.4,.16,.25))),.5,.4)
add('gong',mix((0,hit(M+'Gong/gong_hit_mp.wav',1.5,.8,1.6)),(0,n('glock','F6',.8,.5,.2))),.6,1.8,.3)
add('splash',mix((0,noise(.5,400,3800,.012,1.6)*.8),(.03,noise(.35,1500,7000,.05,2,5)*.3),(.05,hit(S1,(1.6,2.4),.3,.12))),.5,.6)
# ---- everybody else is somebody in the band
add('squeak',mix((0,n('clarS','A5',.08,.7,.7,(1,1.3))),(.1,n('clarS','C6',.1,.6,.6,(1.2,.9)))),.32,.26)
add('baa',(lambda x:x*(1-.55*(np.sin(np.arange(len(x))/SR*2*np.pi*11)>0)[:,None]))(n('bsn','E4',.42,.7,.8)),.42,.5)
add('bleat',mix((0,(lambda x:x*(1-.6*(np.sin(np.arange(len(x))/SR*2*np.pi*14)>0)[:,None]))(n('mute','C5',.36,.7,.7)))),.32,.42)
add('cluck',mix((0,n('clarS','E5',.05,.6,.7)),(.09,n('clarS','D5',.05,.6,.7)),(.18,n('clarS','A5',.08,.7,.8,(1,1.25)))),.34,.32)
add('oink',mix((0,n('bsn','F2',.09,.8,.8,(1,1.35))),(.15,n('bsn','A2',.1,.8,.8,(1,1.4)))),.46,.34)
add('moo',mix((0,n('bsn','C3',.7,.6,.7,(.82,1.05))),(0,n('tuba','C3',.6,.5,.5,(.82,1.05)))),.5,.95,.25)
add('neigh',mix(*[(.055*i,n('mute',m,.05,.8,.8)) for i,m in enumerate(('C5','E5','B4','D#5','A#4','D5','A4','C#5','G4','F4'))]),.4,.8,.25)
add('quack',mix((0,n('mute','D4',.09,.9,.9,(1.1,.85))),(.16,n('mute','C4',.11,.9,.9,(1.1,.8)))),.44,.34)
add('bark',mix((0,n('bsn','C3',.06,.9,.9,(1.5,.9))),(0,hit(BD,1.6,.3,.08)),(.15,n('bsn','D3',.07,.9,.9,(1.5,.9))),(.15,hit(BD,1.7,.3,.08))),.42,.3)
add('yip',mix((0,n('clarS','F5',.05,.7,.7,(1,1.4))),(.09,n('clarS','A5',.06,.7,.7,(1,1.4)))),.36,.24)
add('crow',mix((0,n('mute','C5',.1,.8,.7)),(.13,n('mute','E5',.1,.8,.7)),(.26,n('mute','G5',.4,.9,.8,(1.0,.93)))),.42,.85,.3)
add('moose',mix((0,n('tuba','D3',.3,.8,.8,(1.1,.8)))),.55,.5,.25)
add('hoot',mix((0,n('flute','C4',.16,.5,.7)),(.24,n('flute','C4',.4,.5,.7,(1,.95)))),.38,.8,.35)
add('growl',mix((0,(lambda x:x*(1-.5*(np.sin(np.arange(len(x))/SR*2*np.pi*23)>0)[:,None]))(n('tuba','G1',.35,.7,.8)))),.46,.5)
add('snore',mix((0,(lambda x:x*np.hanning(len(x))[:,None])(noise(.6,120,480,.2,1)))),.16,.6)
add('sigh',mix((0,n('bsn','G3',.35,.4,.6,(1.05,.75))),(0,noise(.4,300,1300,.12,1.5)*.1)),.34,.5,.2)
FO=dict(mole=('bsn',('D3','A3'),.1),paint=('mar',('C4','G4'),.1),mixer=('stT',('G4','B4'),.12),frog=('bsn',('C3','G3'),.12),crab=('xyl',('C7','E7'),.08),drip=('mar',('F5','C6'),.09),owl=('flute',('F4','D4'),.22),beaver=('bsn',('F3','F3','A3'),.08),hedgehog=('clarS',('A5','C6'),.09),moth=('glock',('C7','D7'),.12),bat=('clarS',('E6','F6'),.07),barrow=('tuba',('F3','C3'),.09),churn=('tuba',('C3','E3'),.13),forklift=('stT',('A4','A4'),.12))
for w,(k,ns,s) in FO.items(): add('folk-'+w,mix(*[(i*(s+.02),n(k,m,s*.8,.6,.8)) for i,m in enumerate(ns)]),.32,.5,.2)
# an engine to go round and round: four soft thumps, not quite even
def engine():
    T=.5; y=np.zeros((int(T*SR),2)); g=np.random.default_rng(2)
    for i in range(6):
        x=mix((0,hit(BD,.75+.05*(i%3),.8,.09)),(0,noise(.06,140,900,.006,2,i)*.35)); k=int((i/6+(.006 if i%2 else 0))*T*SR); idx=(k+np.arange(len(x)))%len(y); np.add.at(y,idx,x*(1 if i%3==0 else .75))
    return sosfilt(butter(1,900,fs=SR,output='sos'),np.concatenate([y]*3),axis=0)[len(y):2*len(y)]
def main():
    h=room(.7,5); out=[np.zeros((int(.1*SR),2))]; pos=.1; T={}
    for k,(x,vol,d,rev) in K.items():
        d=d or len(x)/SR; N=int((d+.12)*SR); y=np.zeros((N,2)); y[:min(N,len(x))]=x[:N]; w=np.stack([fftconvolve(y[:,c],h[:,c])[:N] for c in (0,1)],1); y=y+w*rev; f=int(.12*SR); y[-f:]*=np.linspace(1,0,f)[:,None]
        W2=butter(2,[200,6000],'band',fs=SR,output='sos'); z=sosfilt(W2,y,axis=0); r=np.sqrt(np.convolve((z**2).mean(1),np.ones(2205)/2205,'valid')[::100].max()); y=y*min(.2/r,.95/np.abs(y).max())
        out+=[y,np.zeros((int(.06*SR),2))]; T[k]=(round(pos,3),round(N/SR,3),vol); pos+=N/SR+.06
    e=engine(); e=e/np.abs(e).max()*.6; tile=np.concatenate([e]*4); T['engine']=(round(pos,3),round(len(tile)/SR,3),.5); out+=[tile,np.zeros((int(.1*SR),2))]
    x=np.concatenate(out); sf.write('out/kit.wav',x,SR); print(len(K),'sounds',round(len(x)/SR,1),'s'); json.dump(T,open('out/kit.json','w'))
main()
