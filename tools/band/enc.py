import soundfile as sf, numpy as np, json, subprocess, os
SR=44100; ROOT=os.path.abspath('../..')+'/'; A=ROOT+'assets/audio/'; T={}
def ping(x):  # a click at the very start, so that the game can find out how far a decoder shifted everything
    p=np.zeros((int(.2*SR),x.shape[1])); p[int(.05*SR):int(.05*SR)+8]=.9; return np.concatenate([p,x])
def enc(x,name,br,mono=False):
    if mono: x=x.mean(1,keepdims=True)
    sf.write('enc/t.wav',np.clip(x,-1,1),SR); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','enc/t.wav','-codec:a','libmp3lame','-ar','32000' if mono and name!='kit.mp3' else '44100','-b:a',br,A+name],check=True); return os.path.getsize(A+name)//1024
os.makedirs(A,exist_ok=True); tot=0
k=int(.25*SR); r=lambda y:np.concatenate([y[-k:],y,y[:k]])      # a bit of run-in and run-out, so that a loop has something to stand on
def world(n):
    t=0
    for q,br,mono in (('bed','80k',False),('lead1','40k',True),('lead2','40k',True),('lead3','40k',True),('drive','32k',True),('sneak','32k',True)):
        if not os.path.exists(f'out/{n}-{q}.wav') or n=='title' and q not in ('bed','lead1'): continue
        x,_=sf.read(f'out/{n}-{q}.wav'); T[n]=round(len(x)/SR,4); t+=enc(ping(r(x)),f'{n}-{q}.mp3',br,mono)
    return t
for n in ('site','pipes','farm','forest','night','yard','title'): tot+=world(n)
x,_=sf.read('out/clear.wav'); tot+=enc(ping(x),'clear.mp3','96k'); x,_=sf.read('out/kit.wav'); tot+=enc(ping(x),'kit.mp3','96k',True)
print(tot,'KB'); K=json.load(open('out/kit.json'))
o="// EERI: where each sound is in assets/audio/kit.mp3: [starts at, how long, how loud], seconds. And how long each tune is.\n// Written by tools/band/ (see assets/audio/README.md); do not edit by hand.\nexport const KIT = {\n"+''.join(f"  {json.dumps(k)}: [{a}, {b}, {c}],\n" for k,(a,b,c) in K.items())+"};\nexport const TUNES = "+json.dumps(T)+";\n"
open(ROOT+'js/audio-kit.js','w').write(o)
