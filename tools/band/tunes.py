# Eeri's tunes. Original melodies; shuffle piano, plucked bass, one friendly soloist at a time.
from band import *; import sys
CH={'':(0,4,7),'6':(0,4,7,9),'7':(0,4,7,10),'m':(0,3,7),'m7':(0,3,7,10),'m6':(0,3,7,9),'o':(0,3,6,9),'+':(0,4,8,10)}
def ch(name):
    m=re.match(r'([A-G][#b]?)(m7|m6|m|6|7|o|\+)?(?:/([A-G][#b]?))?$',name); r=midi(m[1]+'3')%12; return r,CH[m[2] or ''],midi((m[3] or m[1])+'3')%12
def low(pc,lo):
    while lo%12!=pc: lo+=1
    return lo
def voice(name,lo,n,last):
    r,q,b=ch(name); pcs=[(r+x)%12 for x in q]
    if len(pcs)>n: pcs=[pcs[1],pcs[3],pcs[0]][:n]
    best=None
    for inv in range(len(pcs)):
        v=[]; x=lo
        for p in pcs[inv:]+pcs[:inv]:
            while x%12!=p: x+=1
            v.append(x); x+=1
        c=sum(abs(a-z) for a,z in zip(v,last)) if last else v[-1]-v[0]
        if best is None or c<best[0]: best=(c,v)
    return best[1]
D={'s':.25,'e':.5,'q':1,'d':1.5,'h':2,'t':3,'w':4}
def mel(s,t0=0,vel=.6,bpb=4):
    out=[]
    for i,bar in enumerate(s.split('|')):
        b=0
        for k in bar.split():
            d=D[k[-1]]; n=k[:-1]
            if n!='r': out.append((t0+i*bpb+b,midi(n),d,vel+(.1 if b%1==0 and int(b)%2==0 else 0)+(.05 if d>=1 else 0)))
            b+=d
        assert abs(b-bpb)<.01,(i,bar,b)
    return out
def chords(s,bpb): return [(i*bpb+k*bpb/len(b.split()),bpb/len(b.split()),c) for i,b in enumerate(s.split('|')) for k,c in enumerate(b.split())]
def at(seq,b): return [c for t,l,c in seq if t<=b+.001][-1]
def comp(s,t0,style='stride',vel=.45,bpb=4,g=None):
    seq=chords(s,bpb); P,B,T,S=[],[],[],[]; last=None; n=int(sum(l for _,l,_ in seq))
    for j,(t,l,c) in enumerate(seq):
        r,q,b=ch(c); v=voice(c,53,3,last); last=v; nx=ch(seq[(j+1)%len(seq)][2])[2]; lo=low(b,29); hi=low((r+q[2])%12,29); hi=hi if hi!=lo else hi+12
        if style=='stop':
            P+=[(t,[lo,lo+12]+[x+12 for x in v],.3,vel+.25)] if t%bpb==0 else []; B+=[(t,lo,.4,.75)] if t%bpb==0 else []
            if t%bpb==0: P.append((t+1.5,[x+12 for x in v],.25,vel+.12)); B.append((t+1.5,lo,.3,.6))
            continue
        for k in range(int(l)):
            bt=int(t)+k; on=bt%bpb==0 if bpb==3 else bt%2==0
            if style=='walk':
                root=lo; line=[root,root+q[1],root+q[2],(low(nx,29)+(1 if low(nx,29)<root+q[2] else -1))]; line=line if l>=4 else [root,line[3]]; B.append((t+k,line[k%len(line)],.92,.55+.06*(k%2==0)))
                if bt%4==1: P.append((t+k+.5,[x+7-7 for x in v],.3,vel-.02))
                if bt%4==3: P.append((t+k,v,.25,vel-.05))
                continue
            if on:
                m=lo if (k==0 or bpb==3) else hi; P.append((t+k,[m,m+12] if m<38 and style=='stride' else m,.6,vel+.08)); B.append((t+k,m,.9,.62)); T.append((t+k,m if m>33 else m+12,.4,.5))
            else:
                P.append((t+k,v,.32,vel+(.06 if style=='stride' else 0)))
                if style=='stride' and bt%4==1: P.append((t+k+.5,[x+12 for x in v[1:]],.28,vel-.05))
                if style=='stride' and bt%8==7: P.append((t+k+.5,[x+12 for x in v],.28,vel+.02))
                if k==l-1 and bpb==4 and nx!=lo%12:
                    z=low(nx,29); s1=-1 if j%2 else 1; B+= [(t+k,z+2*s1,.42,.5),(t+k+.5,z+s1,.4,.52)]
    sh=lambda e:[(t0+x[0],)+tuple(x[1:]) for x in e]; return sh(P),sh(B),sh(T),seq
def rag(ev,seq,t0,up=0,vel=.0):
    """the tune under two hands: a crushed note going in, a chord note under the strong ones"""
    out=[]
    for i,(b,m,d,v) in enumerate(ev):
        m+=up; c=ch(at(seq,b-t0)); ns=[m]
        if d>=1 or (b%2==0):
            tones=[x for x in range(m-10,m-2) if (x-c[0])%12 in c[1]]; ns=([m-12] if d>=1 else [])+tones[-1:]+[m]
        if d>=1 and i%3==0: out.append((b-.1,m-1,.1,v-.18+vel))
        out.append((b,ns,d*.8,v+vel))
    return out
def under(ev,seq,t0,up=0):
    """a second voice, a third or a sixth below, always a note of the chord"""
    return [(b,max([x for x in range(m-9,m-2) if (x-ch(at(seq,b-t0))[0])%12 in ch(at(seq,b-t0))[1]])+up,d,v-.12) for b,m,d,v in ev]
def pads(s,t0,bpb=4,lo=(48,60),vel=.42):
    v1,v2=[],[]; last=None
    for t,l,c in chords(s,bpb): v=voice(c,58,3,last); last=v; v1.append((t0+t,v[1:],l*.97,vel)); v2.append((t0+t,low(ch(c)[2],41),l*.97,vel))
    return v1,v2
import json
NOW=['']
GAIN=json.load(open('gain.json')) if os.path.exists('gain.json') else {}
class Song:
    def __init__(s,bpm,swing,bpb=4,seed=1): s.bpm=bpm; s.sw=swing; s.bpb=bpb; s.t=0; s.tr=[]; s.drive=[]; s.seed=seed; s.names=[]; s.name=NOW[0]
    def add(s,k,e,drive=False): (s.drive if drive else s.tr).append((k,e))
    def sec(s,chs,tune,lead,style='stride',vel=.45,pad=False,second=None,double=None,drums=1,tuba=False,answers=None,up=0,lv=.6):
        gn=GAIN.get(s.name,[1]*9)[len(s.names)]; s.names.append(lead)
        t0=s.t; P,B,T,seq=comp(chs,t0,style,vel,s.bpb); s.add('piano',P); s.add('bass',B); s.add('tuba',T,not tuba); ev=mel(tune,t0,lv,s.bpb); n=len(chs.split('|'))*s.bpb
        if lead=='piano': s.add('pianoR',[e+(gn,) for e in rag(ev,seq,t0,12+up,.1)])
        elif lead: s.add(lead,[(b,m+up,d*.95,v,gn) for b,m,d,v in ev])
        if double=='piano': s.add('pianoD',[e+(.5,) for e in rag(ev,seq,t0,12,-.12)])
        elif double: s.add(double,[(b,m+12,d*.9,v-.2,.55) for b,m,d,v in ev])
        if second: s.add(second,under(ev,seq,t0))
        if pad: a,b=pads(chs,t0,s.bpb); s.add('vln',a); s.add('cello',b)
        if answers: s.add(answers[0],mel(answers[1],t0,.52,s.bpb))
        if drums:
            for b in range(n):
                on=b%s.bpb==0 if s.bpb==3 else b%2==0
                s.add('kick' if on else 'snr',[(t0+b,None,.2,.5*drums)]); s.add('shk',[(t0+b,None,.2,(.45 if on else .75)*drums),(t0+b+.5,None,.2,.35*drums)]); s.add('tmb',[(t0+b,None,.2,.8)] if not on else [],True)
            s.add('mute',[(t0+b+x,[v+12 for v in voice(at(seq,b),53,3,None)[1:]],.25,.5) for b in range(0,n,s.bpb) if (b//s.bpb)%2 for x in ((2,2.5) if s.bpb==4 else (1,2))],True)
        s.t+=n; return s
    def render(s,B,drive=False,**k):
        tr=[(B[a],e) for a,e in (s.drive if drive else s.tr) if e]; return play(tr,s.bpm,s.t,swing=s.sw,seed=s.seed,**k)
def site():
    A1='F D7|Gm7 C7|F F7/A|Bb Bbm6|F/C D7|G7|Gm7 C7|C7'; A2='F D7|Gm7 C7|F F7/A|Bb Bo|F/C D7|G7 C7|F Bb6|F C7'
    M='A4q C5e A4e F#4q A4e C5e|Bb4d G4e E4q G4q|A4e Bb4e C5q Eb5d D5e|D5h Db5q Bb4q|'
    M1=M+'C5q A4e C5e D5q C5e A4e|B4q G4e B4e D5d F5e|E5e D5e Bb4q C5h|rh G4e A4e Bb4e B4e'
    M2=M.replace('D5h Db5q Bb4q','D5q F5q D5q G#4q')+'A4e C5e F5q D5q C5e A4e|B4e D5e G5q E5e C5e D5e E5e|F5d D5e D5q C5q|A4e C5e F4q rh'
    C='F7|F7|Bb7|Bb7|F/C D7|G7 C7|F Bo|F/C C7'
    MC='A4e C5e Eb5e C5e A4e C5e F5q|Eb5e C5e A4e F4e A4q rq|Bb4e D5e F5e D5e Ab5q F5q|Ab5e F5e D5e Bb4e D5q rq|C5e F5e A5e F5e F#5q D5q|B4e D5e F5e G5e E5e D5e C5e Bb4e|A4q C5q D5e F5e G#5e D5e|F5h rh'
    BR='Bb|Bo|F/C|A7/C#|Dm|G7|Gm7 Bbm6|C7'; MB='D5h F5q D5q|G#4q B4q D5h|C5h A4q C5q|C#5h E5h|F5h E5q D5q|D5h B4h|Bb4q D5q Db5q F5q|E5q C5e D5e E5e G5e E5e C5e'
    an='rw|rh C5e D5e C5q|rw|rh Bb4e C5e Db5q|rw|rh D5e E5e F5q|rw|A4e C5e F5q rh'.replace('rw','rt rq')
    s=Song(140,.64,seed=4); s.sec(A1,M1,'piano',vel=.42).sec(A2,M2,'clar',double='piano').sec(C,MC,'clar',style='stop',drums=.5).sec(BR,MB,'vln',pad=True,vel=.4,lv=.55,double='glock').sec(A2,M2,'clar',double='piano',tuba=True,answers=('mute',an)); return s
def pipes():
    A='G|E7|Am7|D7|G|G7|C Cm6|G D7'; A2='G|E7|Am7|D7|G/D E7|A7 D7|G C|G'
    M='D5e re B4e re G4q B4q|G#4e B4e E5q re D5e B4q|C5e re A4e re E4q A4q|F#4e A4e D5q re C5e A4q|'
    M1=M+'B4e D5e G5q F#5e G5e D5q|F5e D5e B4e G4e F4q B4q|E5q C5e E5e Eb5q C5q|D5t rq'; M2=M+'D5e B4e G4e B4e E5q D5e B4e|C#5e E5e G5e E5e D5e C5e A4q|B4q D5e B4e C5e E5e D5e C5e|B4e A4e G4q rh'
    BR='C|C#o|G/D|B7/D#|Em|A7|Am7|D7'; MB='E4h G4q E4q|G4h E4h|D4h B3q D4q|D#4h F#4h|G4d F#4e E4h|C#4h E4h|C4q E4q G4q E4q|D4h F#4e G4e A4e C5e'
    an='rh B5e D6e B5q|rh|rh C6e E6e C6q|rh|rh D6e B5e G5q|rh|rh|rh'; an='|'.join(x if len(x)>3 else 'rw' for x in an.split('|'))
    return Song(132,.6,seed=5).sec(A,M1,'mar',style='two',second='vlnP').sec(A2,M2,'clar',style='two',double='mar',second='vlnP').sec(BR,MB,'bsn',style='two',answers=('glock',an)).sec(A,M1,'piano',vel=.42).sec(A2,M2,'flute',up=12,double='mar',second='vlnP',tuba=True)
def farm():
    A='D|D|G|D|E7|A7|D|A7'; A2='D|D7|G|G#o|D/A B7|E7 A7|D G|D'
    M1='F#5e E5e D5e A4e B4e D5e A4q|F#4e A4e D5e F#5e E5q D5q|B4e D5e G5e D5e B5q G5q|F#5e D5e A4e D5e F#5q rq|G#5e E5e B4e E5e G#5e B5e E5q|G5e E5e C#5e A4e G5q E5q|F#5e A5e F#5e D5e A4q D5q|E5q A4e B4e C#5e D5e E5q'
    M2='F#5e E5e D5e A4e B4e D5e A4q|F#4e A4e C5e D5e F#5q D5q|B4e D5e G5e D5e B5q G5q|G#5e F5e D5e F5e B5q G#5q|A5e F#5e D5e F#5e D#5q B4q|E5e G#5e B5e G#5e G5e E5e C#5e A4e|D5q F#5e D5e G5e E5e D5e B4e|D5q F#4q D4q rq'.replace('D4q rq','A4q rq')
    BR='G|A7|F#m|Bm|Em|A7|D D7|G A7'; MB='D5h B4h|E5h C#5q E5q|C#5h A4q C#5q|D5h F#5h|G5h E5q B4q|C#5h E5h|F#5h A5q F#5q|G5q B5q A5q G5q'
    return Song(144,.56,seed=6).sec(A,M1,'fid',style='two').sec(A2,M2,'fid',style='two',double='piano').sec(BR,MB,'flute',style='two',pad=True,up=0,vel=.4).sec(A,M1,'piano',up=-12,vel=.42).sec(A2,M2,'fid',second='clar',tuba=True)
def forest():
    A='Bb|Bb/D|Eb|F7|Bb|G7|C7|F7'; A2='Bb|Bb7|Eb|Eo|Bb/F|G7|C7|Bb'
    M1='F5q D5e F5e Bb5q|A5e F5e D5h|G5q Eb5e G5e Bb5q|A5e F5e C5h|D5q F5e D5e Bb4q|B4e D5e G5h|E5e G5e Bb5q G5q|F5h C5e Eb5e'
    M2='F5q D5e F5e Bb5q|Ab5e F5e D5h|G5q Eb5e G5e Bb5q|G5e E5e C#5h|D5q F5e Bb5e D5q|F5e D5e B4h|C5e E5e G5q E5q|Bb4h rq'
    BR='Gm|D7|Gm|C7|F|D7|Gm C7|F7'.replace('Gm C7','C7'); MB='Bb4h D5q|A4h C5q|Bb4q D5q G5q|E5h C5q|A4h C5q|F#4h A4q|Bb4q E5q G5q|F5h Eb5q'
    return Song(172,.58,3,seed=7).sec(A,M1,'flute',style='waltz',drums=.6).sec(A2,M2,'flute',style='waltz',double='glock',second='clar',drums=.6).sec(BR,MB,'clar',style='waltz',pad=True,drums=.6).sec(A,M1,'piano',up=-12,style='waltz').sec(A2,M2,'flute',style='waltz',double='glock',second='clar',pad=True,tuba=True)
def night():
    A='Dm|Gm6|A7|Dm A7|Dm|Gm6|Bb7 A7|Dm'; BR='F|D7|Gm|C7|F|Bb7|E7|A7'
    M='rq A4e D5e F5q E5e D5e|E5d Bb4e G4h|rq C#5e E5e G5q F5e E5e|F5e D5e A4h re A4e|D5e F5e A5q G5e F5e D5q|Bb4e D5e G5q F5e E5e D5q|D5q Ab4e Bb4e C#5q E5q|D5t rq'
    MB='A4e C5e F5q re C5e A4q|F#4e A4e C5q re D5e C5q|Bb4e D5e G5q F5e D5e Bb4q|E5q C5e Bb4e G4h|A4e C5e F5q re C5e A4q|Ab4e Bb4e D5q F5q D5q|G#4e B4e E5q D5e B4e G#4q|A4e C#5e E5e G5e E5q rq'
    an='rw|rh G5e A5e Bb5q|rw|rw|rw|rh D6e C6e Bb5q|rw|D6e A5e F5q rh'
    return Song(118,.66,seed=8).sec(A,M,'mute',style='walk',drums=.7,answers=('glock',an)).sec(A,M,'clar',style='walk',drums=.7,second='bsn').sec(BR,MB,'piano',style='walk',pad=True,drums=.7).sec(A,M,'mute',style='walk',drums=.8,double='glock',second='clar',tuba=False)
def yard():
    A='C|C7|F7|C|D7|G7|C A7|D7 G7'; A2='C|C7|F7|F#o|C/G A7|D7 G7|C F7|C'
    M='G4e C5e E5q re E5e C5q|G4e C5e Eb5e E5e Bb4q rq|A4e C5e F5q re Eb5e C5q|'
    M1=M+'G4e C5e E5q C5h|F#4e A4e D5q re C5e A4q|G4e B4e F5q D5h|E5q C5e E5e C#5q A4q|D5e C5e A4e F#4e G4q B4q'; M2=M+'A4e C5e Eb5q F#5h|E5e G5e E5e C5e C#5q A4q|D5e F#5e D5e C5e B4e D5e F5e D5e|C5q E5e C5e Eb5q C5q|C5q G4q C5q rq'
    BR='F|F#o|C/G|E7/G#|Am|D7|Dm7 Fm6|G7'; MB='A4h C5q A4q|C5h Eb5h|E5h G5q E5q|D5h B4h|C5h E5h|F#5h D5h|F5q D5q Ab4q C5q|B4q G4e A4e B4e D5e F5q'
    an='rh E5e G5e E5q|rw|rh F5e A5e F5q|rw|rh|rw|rw|rw'.replace('rh|rw|rw|rw','rw|rw|rw|rw')
    return Song(134,.62,seed=9).sec(A,M1,'tpt',tuba=True,second='bsn').sec(A2,M2,'piano',tuba=True).sec(BR,MB,'vln',pad=True,tuba=True,double='glock').sec(A,M1,'clar',double='piano',tuba=True,answers=('mute',an)).sec(A2,M2,'tpt',double='piano',second='bsn',tuba=True)
def title():
    A='F D7|Gm7 C7|F F7/A|Bb Bbm6|F/C D7|G7 C7|F Bb6|F C7'; M='A4q C5e A4e F#4q A4e C5e|Bb4d G4e E4q G4q|A4e Bb4e C5q Eb5d D5e|D5h Db5q Bb4q|A4e C5e F5q D5q C5e A4e|B4e D5e G5q E5e C5e D5e E5e|F5d D5e D5q C5q|A4e C5e F4q rh'
    return Song(112,.64,seed=10).sec(A,M,'clar',pad=True,drums=.5,vel=.4).sec(A,M,'piano',pad=True,drums=.7,second=None,vel=.4,double='glock')
def clear():
    s=Song(140,.64,seed=11); s.sec('F D7|G7 C7|F','C5e F5e A5q F#5e A5e D5q|G5e B5e G5e F5e E5e G5e C5q|F5q C5e D5e F5q rq','clar',double='piano',tuba=True,answers=('tpt','rh C5e D5e C5q|rh E5e D5e C5q|A4q rq F5q rq')); return s
ALL=dict(site=site,pipes=pipes,farm=farm,forest=forest,night=night,yard=yard,title=title,clear=clear)
if __name__=='__main__':
    B=band(); B['pianoR']=B['pianoD']=B['piano']
    for n in sys.argv[1:] or ALL:
        NOW[0]=n; s=ALL[n](); once=n=='clear'; x=s.render(B,loop=not once,tail=2.5 if once else 3.5); g=.125/np.sqrt((x**2).mean()); y=np.tanh(x*g*1.05)/np.tanh(1.05)*.95; L=len(y)
        sf.write(f'out/{n}.wav',y,SR); print(n,round(L/SR,2),'s peak',round(np.abs(x*g).max(),2))
        if not once: z=s.render(B,True); sf.write(f'out/{n}-drive.wav',np.tanh(z*g*1.0),SR); print('   drive rms',round(20*np.log10(np.sqrt((z**2).mean())*g),1))
