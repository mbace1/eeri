# Each tune in parts, so that the game can change it while it plays: the band (bed), the tune itself in three
# arrangements, one for each level of the world (lead1..3), a layer for driving and one for when there is a robot about.
from tunes import *; import sys
SWAP=[{},dict(piano='mar',clar='mute',vln='flute',fid='clar',flute='clar',mar='piano',bsn='tpt',mute='bsn',tpt='clar'),dict(piano='clar',clar='fid',vln='clar',fid='piano',flute='fid',mar='flute',bsn='clar',mute='piano',tpt='fid')]
LOW=dict(clar=52,flute=60,mute=55,tpt=55,fid=55,vln=55,mar=53,bsn=36,piano=30,glock=77); HIGH=dict(clar=88,flute=93,mute=81,tpt=84,fid=90,vln=88,mar=95,bsn=67,piano=100,glock=106)
real=Song.sec; SEC=[]
def sec(s,chs,tune,lead,**k):
    t0=s.t; n=len(s.tr); r=real(s,chs,tune,lead,**k); BED=('piano','bass','tuba','kick','snr','shk','cello') ; new=s.tr[n:]; s.tr=s.tr[:n]
    pad=k.get('pad'); rest=[]
    for i,(a,e) in enumerate(new):
        if a in BED or (a=='vln' and pad and isinstance(e[0][1],list)): s.tr.append((a,e))
        else: rest.append((a,e))
    SEC.append(dict(t0=t0,t1=s.t,lead=lead,ev=mel(tune,t0,k.get('lv',.6),s.bpb),up=k.get('up',0),seq=chords(chs,s.bpb),gn=GAIN[s.name][len(s.names)-1],rest=rest)); return r
Song.sec=sec
W=butter(2,[350,5000],'band',fs=SR,output='sos')
def loud(I,ev,bpm):
    x=[I.note(m,d*60/bpm*.96,v)*I.gain for _,m,d,v in ev]; return np.sqrt(np.mean([(sosfilt(W,y,axis=0)**2).mean() for y in x if len(y)>50]))
def fit(ev,i):
    ms=[m for _,m,_,_ in ev]; c=[u for u in (0,12,-12,24,-24) if min(ms)+u>=LOW[i] and max(ms)+u<=HIGH[i]]; return min(c,key=abs) if c else (-12 if i=='bsn' else 0)
def lead(s,B,k):
    tr=[]
    for q in SEC:
        L=q['lead']; N=SWAP[k].get(L,L); mine='pianoR' if L=='piano' else L
        if N==L: tr+=q['rest']; continue
        now=[(b,m+q['up'],d,v) for b,m,d,v in q['ev']]; raw_=q['ev'] if N!='piano' else q['ev']; u=fit(raw_,N); g=q['gn']*float(np.clip(loud(B[L],now,s.bpm)/loud(B[N],[(b,m+u,d,v) for b,m,d,v in raw_],s.bpm),.3,4))
        if N=='piano': tr.append(('pianoR',[e+(g,) for e in rag(raw_,q['seq'] if 0 else [(t,l,c) for t,l,c in q['seq']],q['t0'],12,.1)]))
        else: tr.append((N,[(b,m+u,d*.95,v,g) for b,m,d,v in raw_]))
        for a,e in q['rest']:
            if a!=mine and a!=N: tr.append((a,e))
        if k==2 and L!='piano' and not any(a in('mar','glock') for a,_ in q['rest']): tr.append(('glock',[(b,m+(24 if m<72 else 12),d*.8,v-.25,.5) for b,m,d,v in q['ev'] if d>=1]))
    return play([(B[a],e) for a,e in tr if e],s.bpm,s.t,swing=s.sw,seed=7+k)
def sneak(s,B):
    P,Q,C=[],[],[]
    for q in SEC:
        n=q['t1']-q['t0']
        for b in range(n):
            c=at(q['seq'],b); v=voice(c,60,3,None); r=low(ch(c)[2],41); t=q['t0']+b
            P+=[(t,v[b%3],.3,.55),(t+.5,v[(b+1)%3]+(12 if b%4==3 else 0),.25,.42)]
            if b%s.bpb in ((0,) if s.bpb==3 else (0,2)): Q.append((t,r,.35,.75))
            C.append((t+.5,None,.1,.35))
    return play([(B['vlnP'],P),(B['bsn'],Q),(B['blk'],C)],s.bpm,s.t,swing=s.sw,seed=3)
if __name__=='__main__':
    B=band(); B['pianoR']=B['pianoD']=B['piano']
    for n in sys.argv[1:]:
        SEC.clear(); NOW[0]=n; s=ALL[n](); rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9)
        bed=s.render(B); l1=lead(s,B,0); g=.125/np.sqrt(((bed+l1)**2).mean()); sat=lambda x:np.tanh(x*g*1.05)/np.tanh(1.05)*.95; w=lambda k,x:sf.write(f'out/{n}-{k}.wav',sat(x),SR); w('bed',bed); w('lead1',l1); out=[f'bed {rms(bed*g):.1f}',f'l1 {rms(l1*g):.1f}']
        if n!='title':
            ref=rms(sosfilt(W,l1,axis=0))
            for k in (1,2): x=lead(s,B,k); x*=10**(np.clip(ref-rms(sosfilt(W,x,axis=0)),-6,6)/20); w(f'lead{k+1}',x); out.append(f'l{k+1} {rms(x*g):.1f}')
            z=s.render(B,True); w('drive',z*1.9); z=sneak(s,B); z*=10**((rms(l1)-rms(z)+0)/20); w('sneak',z); out.append(f'drive {rms(s.render(B,True)*g*1.9):.1f}')
        print(n,' '.join(out),round(len(bed)/SR,2),flush=True)
