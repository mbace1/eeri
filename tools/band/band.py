from orch import *
def pno(b):
    m=re.search(r'_(\d{3})\.wav',b); k=int(m[1]); return 21+k*2 if k<44 else 108
def band():
    B={}
    B['piano']=Inst('Keys/Upright Piano/Player_dyn*',pno,rel=.16,gain=0.9,pan=-.12,rev=.2)
    B['bass']=Inst('Strings/Solo Contrabass/Pizz/*',off=12,rel=.12,gain=1.05,pan=.05,rev=.1)
    B['tuba']=Inst('Brass/Tuba/stac/*',off=12,rel=.08,gain=.8,pan=.25,rev=.3)
    B['clar']=Inst('Woodwinds/Clarinet/susLong/*',off=12,rel=.07,gain=1.25,pan=.2,rev=.35,atk=.012)
    B['clarS']=Inst('Woodwinds/Clarinet/stac/*',off=12,rel=.07,gain=1.0,pan=.2,rev=.35)
    B['mute']=Inst('Brass/Trumpet/harmonM-sus/*',off=12,rel=.08,gain=1.1,pan=-.3,rev=.4,atk=.01)
    B['tpt']=Inst('Brass/Trumpet/susvib/*',off=12,rel=.08,gain=.6,pan=-.3,rev=.45)
    B['bsn']=Inst('Woodwinds/Bassoon/stac/*',off=12,rel=.07,gain=.7,pan=.35,rev=.3)
    B['vln']=Inst('Strings/Violin Section/susVib/*',off=12,rel=.3,gain=0.62,pan=-.35,rev=.6,atk=.09)
    B['vlnP']=Inst('Strings/Violin Section/Pizz/*',off=12,rel=.2,gain=.8,pan=-.3,rev=.45)
    B['cello']=Inst('Strings/Cello Section/susvib/*',off=12,rel=.3,gain=0.62,pan=.35,rev=.6,atk=.09)
    B['flute']=Inst('Woodwinds/Flute/susvib/*',off=12,rel=.09,gain=.55,pan=0,rev=.45,atk=.01)
    B['glock']=Inst('Percussion/Glock/*',off=12,rel=.6,gain=0.42,pan=.4,rev=.6)
    W='VSCO 1 Percussion/varWood/'; D='VSCO 1 Percussion/drums/'
    B['shk']=Hit([W+"Camo's Shaker/*.wav"],gain=0.6,pan=.3,rev=.15,hp=2500)
    B['blk']=Hit([W+'wood_click_mp.wav',W+'wood_click2_mp.wav'],gain=0.7,pan=-.4,rev=.4)
    B['tmb']=Hit([W+'tambourine_Down.wav',W+'tambourine_down_2.wav'],gain=.12,pan=-.25,rev=.3)
    B['kick']=Hit([D+'bass/bdrum_muted_m*_*.wav'],gain=0.95,rev=.15)
    B['tri']=Hit(['VSCO 1 Percussion/varMetal/triangle/1/*.wav'],gain=.1,pan=.5,rev=.5)
    B['mar']=Inst('Percussion/Marimba/*',lambda f:(lambda q:midi(q[1])+12 if q else None)(re.search(r'_([A-G]#?\d)',f)),rel=.5,gain=.8,pan=-.25,rev=.35)
    B['fid']=Inst('Strings/Violin Section/susVib/*',off=12,rel=.08,gain=.8,pan=-.2,rev=.35,atk=.025)
    B['snr']=Hit([D+'snare/drum1/snare1_mp_?.wav',D+'snare/drum1/snare1_p*_1.wav'],gain=.35,pan=.1,rev=.3,hp=400)
    return B
if __name__=='__main__':
    for k,i in band().items():
        out=[]
        for lv in i.lv[:1]:
            for m in sorted(i.z[lv])[::4]:
                try: out.append((m,pitch(load(i.z[lv][m][0]),m)-m))
                except Exception as e: out.append((m,str(e)[:20]))
        print(k,i.lv,min(i.z[i.lv[0]]),max(i.z[i.lv[0]]),out)
