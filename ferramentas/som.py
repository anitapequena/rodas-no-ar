# Gera a música (instrumentos reais, FluidR3 GM) e os efeitos. Precisa de numpy, fluidsynth e ffmpeg.
import numpy as np, struct, subprocess, os, wave, random
OUT=os.path.expanduser('~/tm/som/'); W='/tmp/snd/'; os.makedirs(W,exist_ok=True); SR=44100
def vlq(n):
    b=[n&127]; n>>=7
    while n: b.append(128|(n&127)); n>>=7
    return bytes(reversed(b))
def midi(path,ev,bpm,progs,vols,pans):
    T=480; m=[(0,0,bytes([0xff,0x51,3])+int(6e7/bpm).to_bytes(3,'big'))]
    for c,p in progs.items():
        m+= [(0,1,bytes([0xc0|c,p])),(0,1,bytes([0xb0|c,7,vols.get(c,100)])),(0,1,bytes([0xb0|c,10,pans.get(c,64)])),(0,1,bytes([0xb0|c,91,45]))]
    for t,c,n,d,v in ev:
        m.append((int(max(0,t)*T),3,bytes([0x90|c,n,max(1,min(127,int(v)))]))); m.append((int(max(0,t+d)*T),2,bytes([0x80|c,n,0])))
    m.sort(key=lambda e:(e[0],e[1])); d=b'';l=0
    for t,_,b in m: d+=vlq(t-l)+b; l=t
    d+=b'\0\xff\x2f\0'
    open(path,'wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,T)+b'MTrk'+struct.pack('>I',len(d))+d)
def render(name,ev,bpm,progs,vols={},pans={},rev=.35):
    midi(W+name+'.mid',ev,bpm,progs,vols,pans)
    subprocess.run(['fluidsynth','-ni','-q','-g','.55','-r',str(SR),'-o','synth.reverb.room-size=.5','-o','synth.reverb.level='+str(rev),'-o','synth.polyphony=512','-F',W+name+'.wav','/usr/share/sounds/sf2/FluidR3_GM.sf2',W+name+'.mid'],check=True,stdout=subprocess.DEVNULL)
    w=wave.open(W+name+'.wav'); return np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).astype(float)/32768
def save(name,x,peak=.89,br='96k',af=None,mono=True):
    x=np.atleast_2d(x.T).T; x=x/np.abs(x).max()*peak
    if mono: x=x.mean(1,keepdims=True)
    w=wave.open(W+'o.wav','wb'); w.setnchannels(x.shape[1]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',W+'o.wav']+(['-af',af] if af else [])+['-ar','44100','-b:a',br,OUT+name+'.mp3'],check=True)

# ---- tema: 32 compassos A A' B A, em sol maior ----
N={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def p(s): a=N[s[0]]; o=s[1:]; 
def pitch(s):
    a=N[s[0]]; i=1
    if s[1]=='#': a+=1; i=2
    return a+12*(int(s[i:])+1)
def mel(s):
    t=0; r=[]
    for k in s.split():
        n,l=k.split(':'); l=int(l)
        if n!='r': r.append((t/2,pitch(n),l/2))
        t+=l
    assert t%8==0,t; return r
A=mel('B4:1 D5:1 G5:2 F#5:1 G5:1 A5:2 B5:3 A5:1 G5:2 D5:2 E5:1 G5:1 C6:2 B5:1 A5:1 G5:2 A5:3 F#5:1 D5:4 '
      'B4:1 D5:1 G5:2 F#5:1 G5:1 A5:2 B5:2 G5:2 E5:2 G5:2 C6:1 B5:1 A5:1 G5:1 F#5:1 E5:1 D5:1 F#5:1 G5:3 D5:1 G5:4')
B=mel('E5:2 G5:1 B5:3 A5:1 G5:1 F#5:2 D#5:1 B4:3 r:2 E5:1 F#5:1 G5:1 A5:1 B5:2 E6:2 D6:3 B5:1 G#5:2 E5:2 '
      'C6:2 B5:1 A5:3 E5:2 B5:2 A5:1 G5:3 E5:2 C#5:1 E5:1 G5:1 A5:1 B5:2 C#6:2 D6:4 C6:1 A5:1 F#5:1 D5:1')
C1=mel('D5:1 G5:1 B5:1 G5:1 D6:2 B5:2 C6:1 B5:1 A5:1 B5:1 G5:2 E5:2 E5:1 A5:1 C6:1 A5:1 E6:2 C6:2 D6:1 C6:1 B5:1 C6:1 A5:2 F#5:2 '
      'G5:2 r:1 G5:1 B5:1 D6:1 r:2 E6:2 r:1 D6:1 B5:1 G5:1 r:2 C6:1 D6:1 C6:1 B5:1 A5:1 G5:1 F#5:1 A5:1 G5:2 B5:2 G5:2 r:2')
C2=mel('E6:3 D6:1 C6:2 G5:2 D6:3 C6:1 B5:2 G5:2 C6:1 B5:1 A5:1 G5:1 F#5:2 A5:2 B5:1 D6:1 G5:1 B5:1 D6:2 r:2 '
      'E6:1 r:1 E6:1 D6:1 C6:2 E6:2 D6:1 r:1 D6:1 C6:1 B5:2 D6:2 C#6:1 B5:1 A5:1 G5:1 E5:2 A5:2 D6:1 r:1 D6:1 r:1 D6:1 C6:1 A5:1 F#5:1')
K1=['G','Em','Am','D7','G','Em','Am D7','G']; K2=['C','G','D7','G','C','G','A7','D7']
CH={'G':(7,[0,4,7]),'E7':(4,[0,4,10]),'C':(0,[0,4,7]),'D7':(2,[0,4,10]),'Em':(4,[0,3,7]),'Am':(9,[0,3,7]),'B7':(11,[0,4,10]),'A7':(9,[0,4,10])}
CA=['G','G','C','D7','G','Em','Am D7','G']; CB=['Em','B7','Em','E7','Am','Em','A7','D7']
def third(n,ch): # terça diatónica abaixo, em sol
    sc=[0,2,4,6,7,9,11]; pcs=[x for x in range(n-5,n-1) if x%12 in sc]; return min(pcs,key=lambda x:abs(n-x-3.4))
def song(kind):
    R=random.Random(5); ev=[]; j=lambda a=.012:R.uniform(-a,a); add=lambda t,c,n,d,v:ev.append((t+j(),c,n,d*.95,v+R.randint(-7,7)))
    secs=[(A,CA),(A,CA),(B,CB),(A,CA)] if kind=='race' else [(C1,K1),(C1,K1),(C2,K2),(C1,K1)] if kind=='quarto' else [(A,CA),(B,CB)]
    for si,(m,ch) in enumerate(secs):
        b0=si*32
        for t,n,d in m:
            if kind=='race':
                if si in(0,3): add(b0+t,0,n,min(d,.5) if d<=.5 else d*.8,104); add(b0+t,1,n,d,84); add(b0+t,2,third(n,0),d*.8,72)
                if si==1: add(b0+t,3,n,d*.9,104); add(b0+t,4,n+12,d,78)
                if si==2: add(b0+t,1,n,d,104); add(b0+t,1,third(n,0),d,72)
                if si==3: add(b0+t,4,n+12,d,64)
            elif kind=='quarto':
                if si!=2: add(b0+t,4,n+12,d*.8,92); add(b0+t,0,n,d*.8,88)
                if si in(1,3): add(b0+t,3,third(n,0),d*.7,84)
                if si==2: add(b0+t,3,n,d*.95,104); add(b0+t,1,n-12,d*.9,66)
                if si==3: add(b0+t,1,n,d*.9,70)
            else:
                if si==0: add(b0+t,4,n+12,d,76); add(b0+t,3,n,d*.9,58)
                else: add(b0+t,3,n,d*.95,92); add(b0+t,10,n-12,d*.6,66)
        # contracanto de metais
        if kind=='race' and si in(1,3):
            for bar in(1,3,5,7):
                r,iv=CH[ch[bar].split()[-1]]
                for q in iv: 
                    for o,d in((2.5,.4),(3,.8)): add(b0+bar*4+o,2,60+(r+q)%12,d,80)
        for bar,c in enumerate(ch):
            cs=c.split(); 
            for beat in range(4):
                r,iv=CH[cs[-1] if beat>=2 else cs[0]]; t=b0+bar*4+beat; root=(r+5)%12+31
                if beat==0 or(beat==2 and len(cs)>1): add(t,5,root,.8,110)
                elif beat==2: add(t,5,root-5 if root>=36 else root+7,.8,100)
                elif beat==3 and bar%2: add(t,5,root+iv[1],.4,84); add(t+.5,5,root+7,.4,84)
                v=[55+(r+q-7)%12 for q in iv]+[67+(r-7)%12]
                if beat%2: 
                    for i,n in enumerate(sorted(v)): add(t+i*.008,6,n,.32,88 if kind=='race' else 74)
                for i,n in enumerate(sorted(v)):
                    if kind!='menu': add(t+.5+i*.006,6,n,.18,66 if kind=='race' else 54); 
                if kind=='race' and si!=0: 
                    for n in v[:3]: add(t+.5,7,n,.22,50)
                if kind=='menu': add(t,10,sorted(v)[beat%3],.4,58); add(t+.5,10,sorted(v)[(beat+1)%4],.4,50)
                if kind=='quarto':
                    for o in(0,.5): add(t+o,10,sorted(v)[(beat*2+int(o*2))%4]+(0 if o else 0),.3,80)
                D=lambda o,n,vv: add(t+o,9,n,.1,vv)
                if kind=='quarto':
                    if beat%2==0: D(0,36,106)
                    else: D(0,39 if si==2 else 38,88)
                    D(0,70,50);D(.5,70,64);D(.5,54,46)
                    if beat==3 and bar%2: D(.5,76,84);D(.75,77,80)
                    if bar==7 and beat==3: D(0,76,96);D(.25,76,88);D(.5,77,100)
                    if bar==0 and beat==0: D(0,49,76)
                elif kind=='race':
                    if beat%2==0: D(0,36,112)
                    else: D(0,38,104)
                    if beat==2 and bar%2: D(.5,36,90)
                    D(0,42,76);D(.5,42 if not(beat==3) else 46,62);D(.25,70,40);D(.75,70,46)
                    if si in(1,3): D(.5,54,58)
                    if bar==7 and beat>=2:
                        for q,(n,vv) in enumerate([(38,80),(38,92),(48,100),(45,108)] if beat==2 else [(48,100),(45,104),(43,110),(38,118)]): D(q*.25,n,vv)
                    if bar==0 and beat==0: D(0,49,92)
                else:
                    D(0,70,46);D(.5,70,60)
                    if beat%2: D(0,37,58)
                    else: D(0,36,70)
    return ev,len(secs)*32
P={0:56,1:21,2:57,3:71,4:9,5:32,6:25,7:21,9:0,10:12}
for kind,bpm in(('race',164),('menu',116),('quarto',150)):
    ev,L=song(kind); ev2=ev+[(t+L,c,n,d,v) for t,c,n,d,v in ev]
    x=render(kind,ev2+[(t+2*L,c,n,d,v) for t,c,n,d,v in ev if t<4],bpm,P if kind!='quarto' else {**P,0:11,1:21,3:78,4:9,6:24,10:45},{0:96,1:78,2:74,3:94,4:84,5:118,6:92,7:58,9:112,10:86},{0:54,1:80,2:40,3:60,4:84,5:64,6:36,7:92,10:96},.3)
    sec=60/bpm; a=int((L*sec-.25)*SR); b=int((2*L*sec+.25)*SR)
    save({'race':'corrida'}.get(kind,kind),x[a:b],br='128k',af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1.5,alimiter=limit=0.9',mono=False)
    print(kind,'LOOP',L*sec)

# ---- "ondas": guitarra surf em mi menor ----
S1=mel('E5:2 r:1 G5:1 F#5:1 E5:1 B4:2 E5:1 F#5:1 G5:1 A5:1 G5:2 E5:2 D5:2 r:1 F#5:1 E5:1 D5:1 A4:2 D5:1 E5:1 F#5:1 G5:1 F#5:2 D5:2 '
       'C5:2 r:1 E5:1 D5:1 C5:1 G4:2 C5:1 D5:1 E5:1 G5:1 E5:2 C5:2 B4:1 D#5:1 F#5:1 B5:1 A5:1 F#5:1 D#5:1 B4:1 B5:4 r:4')
S2=mel('A5:2 C6:1 E6:3 D6:1 C6:1 B5:2 G5:1 E5:3 r:2 A5:2 C6:1 E6:3 D6:1 C6:1 B5:4 G5:2 E5:2 '
       'C6:2 E6:1 G6:3 E6:1 C6:1 D6:2 F#5:1 A5:3 D6:2 E6:3 D6:1 B5:2 G5:2 F#5:2 A5:2 D#5:2 B4:2')
def ondas():
    R=random.Random(11); ev=[]; add=lambda t,c,n,d,v:ev.append((t+R.uniform(-.01,.01),c,n,d*.95,v+R.randint(-6,6)))
    Q={**CH,'D':(2,[0,4,7])}; K1=['Em','Em','D','D','C','C','B7','B7']; K2=['Am','Em','Am','Em','C','D','Em','B7']
    for si,(m,ks) in enumerate([(S1,K1),(S1,K1),(S2,K2),(S1,K1)]):
        b0=si*32
        for t,n,d in m:
            if si!=2:
                k=max(1,int(d*4)) if d>=1 else 1  # notas longas em tremolo, como na guitarra surf
                for i in range(k): add(b0+t+i*d/k,0,n,d/k,106-(i%2)*16)
                if si==3: add(b0+t,2,n,d*.9,82)
                if si==1: add(b0+t,0,n-12,d*.8,74)
            else: add(b0+t,2,n-12,d*.95,108); add(b0+t,0,n,d*.9,70)
        for bar,c in enumerate(ks):
            r,iv=Q[c]; root=(r+8)%12+28; t=b0+bar*4; v=[59+(r+q-11)%12 for q in iv]
            for i,(o,q) in enumerate([(0,0),(1,0),(1.5,7),(2,12),(3,7),(3.5,5 if c!='B7' else 4)]): add(t+o,5,root+q,.45,108 if i==0 else 92)
            for i in range(8): add(t+i*.5,6,root+12+(7 if i%4==3 else 0),.2,78 if i%2==0 else 62)
            for n in v:
                add(t,1,n,3.8,58 if si!=2 else 70)
                for o in(1,2.5): add(t+o,3,n+12,.25,64)
            D=lambda o,n,x: add(t+o,9,n,.1,x)
            for o in(0,1.5,2): D(o,36,112 if o==0 else 94)
            for o in(1,3,3.5) if bar%2 else (1,1.5,3): D(o,38,106 if o in(1,3) else 84)
            for i in range(8): D(i*.5,51 if si==2 else 42,74 if i%2==0 else 56)
            if bar==0: D(0,49,96)
            if bar==7:
                for i in range(8): D(2+i*.25,[48,48,47,47,45,45,43,43][i],88+i*4)
    return ev,128
ev,L=ondas(); bpm=172
x=render('ondas',[(t+k*L,c,n,d,v) for k in(0,1) for t,c,n,d,v in ev]+[(t+2*L,c,n,d,v) for t,c,n,d,v in ev if t<4],bpm,{0:27,1:16,2:65,3:28,5:33,6:28,9:0},{0:108,1:58,2:96,3:66,5:116,6:70,9:112},{0:50,1:84,2:70,3:98,6:30},.55)
sec=60/bpm; save('ondas',x[int((L*sec-.25)*SR):int((2*L*sec+.25)*SR)],br='128k',af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1,alimiter=limit=0.9,volume=-1.6dB',mono=False); print('ondas LOOP',L*sec)

# ---- efeitos ----
rng=np.random.default_rng(3); tt=lambda d:np.arange(int(d*SR))/SR
def band(x,lo,hi):
    f=np.fft.rfft(x); fr=np.fft.rfftfreq(len(x),1/SR); f*=1/(1+(lo/np.maximum(fr,1))**4)/(1+(fr/hi)**4); return np.fft.irfft(f,len(x))
def noise(d): return rng.standard_normal(int(d*SR))
def modes(d,fs,dec,amps): t=tt(d); return sum(a*np.sin(2*np.pi*f*t)*np.exp(-t*k) for f,k,a in zip(fs,dec,amps))
def env(d,a,r): t=tt(d); return np.minimum(1,t/a)*np.exp(-np.maximum(0,t-a)/r)
def sweepnoise(d,f0,f1,q=.5):
    n=int(d*SR); out=np.zeros(n); x=rng.standard_normal(n); lo=bd=0.; f=np.geomspace(f0,f1,n)
    for i in range(n): g=2*np.sin(np.pi*min(f[i],9000)/SR); hi=x[i]-lo-q*bd; bd+=g*hi; lo+=g*bd; out[i]=bd
    return out
# motor de brinquedo: dois ciclos, com ressonâncias; repete-se sem emenda
n=SR; t=np.arange(n)/SR; eng=np.zeros(n)
for h in range(1,60):
    f=55*h; res=sum(g/(1+((f-c)/w)**2) for c,w,g in((110,60,1),(260,90,.9),(620,160,.55),(1500,400,.22),(2600,600,.08)))
    eng+=res*np.sin(2*np.pi*f*t+rng.uniform(0,6.28)*(.35 if h>2 else 0))*(1+.25*np.cos(2*np.pi*27*t+h))
nz=band(np.tile(rng.standard_normal(SR//11),12)[:n],300,2500); eng=eng/eng.std()+.16*nz/nz.std()*(1+np.cos(2*np.pi*55*t))
save('motor',np.concatenate([eng[-4410:],eng,eng[:4410]]),.8)
sk=band(rng.standard_normal(SR),700,2600); t=np.arange(SR)/SR; sq=sum(np.sin(2*np.pi*f*t+1.5*np.sin(2*np.pi*q*t)) for f,q in((880,9),(1174,13),(1410,7)))
x=sk/sk.std()+.35*sq; save('derrapa',np.concatenate([x[-4410:],x,x[:4410]]),.7)
save('choque',modes(.35,[180,410,930,1720],[22,30,42,60],[1,.6,.35,.2])+.5*band(noise(.35),400,4000)*env(.35,.001,.018))
save('loica',modes(.7,[1850,2930,4310,5870,7400],[9,12,16,22,30],[1,.8,.6,.35,.2])+.5*modes(.7,[240],[35],[1])+.3*band(noise(.7),1500,9000)*env(.7,.001,.01))
d=1.0;save('turbo',sweepnoise(d,300,3800)*env(d,.12,.35)+.9*band(noise(d),50,220)*env(d,.03,.3)*3)
t=tt(.6);save('bolha',sum(np.where(t>o,np.sin(2*np.pi*(f*(t-o)+900*(t-o)**2*2))*np.exp(-np.maximum(0,t-o)*16),0) for o,f in((0,380),(.09,520),(.2,700))))
t=tt(.6);save('azeite',sum(np.where(t>o,np.sin(2*np.pi*(f*(t-o)-500*(t-o)**2))*np.exp(-np.maximum(0,t-o)*14),0) for o,f in((0,420),(.11,300),(.19,360)))+.5*band(noise(.6),200,1400)*env(.6,.02,.1))
t=tt(.9);save('fermento',np.sin(2*np.pi*(90*t+150*t*t)+2*np.sin(2*np.pi*11*t))*env(.9,.2,.3)+.4*sweepnoise(.9,150,900)*env(.9,.3,.25))
save('ervilhas',sum(np.concatenate([np.zeros(int(o*SR)),(lambda q:np.sin(2*np.pi*(950*q-2600*q*q))*np.exp(-q*30)+.5*band(noise(len(q)/SR),600,5000)[:len(q)]*np.exp(-q*70))(tt(.5-o))])[:int(.5*SR)-3] for o in(0,.08,.16)))
t=tt(.95);save('piao',np.sin(2*np.pi*(820*t-310*t*t)+3*np.sin(2*np.pi*7*t))*env(.95,.02,.5)+.35*band(noise(.95),900,3000)*env(.95,.05,.3))
t=tt(1.0);save('queda',np.sin(2*np.pi*(1250*t-520*t*t))*env(1,.02,.6)*(1+.2*np.sin(2*np.pi*6*t)))
save('salto',sweepnoise(.5,500,1600)*env(.5,.08,.16)); save('aterra',modes(.3,[95,190,520],[18,26,50],[1,.5,.2])+.4*band(noise(.3),200,1800)*env(.3,.001,.03))
save('clique',modes(.12,[1250,2600],[60,90],[1,.4]))
g=lambda l,prog,sp=.1,d=.5,v=105,ch=0:[(i*sp*2,ch,n,d,v) for i,n in enumerate(l)]
def cut(x,s): x=x[:int(s*SR)]; x[-3000:]*=np.linspace(1,0,3000)[:,None]; return x
save('apanha',cut(render('a',g([79,83,86,91],9,.055),120,{0:9}),1.1)); save('volta',cut(render('v',g([86,91],14,.12),120,{0:14},rev=.5),1.5))
save('conta',cut(render('c',[(0,0,67,.3,115),(0,1,55,.3,100)],120,{0:12,1:47}),.7)); save('ja',cut(render('j',[(0,0,n,1,115) for n in(67,71,74,79)]+[(0,9,49,1,110),(0,9,36,1,120)],120,{0:61,9:0}),1.5))
f=[(0,67,.3),(.33,67,.3),(.66,67,.3),(1,71,.9),(2,69,.6),(2.66,71,.3),(3,74,2)]; 
save('vitoria',cut(render('w',[(t,c,n+o,d,112) for t,n,d in f for c,o in((0,0),(1,-3 if n!=71 else -4),(1,-12))]+[(3,9,49,1,110)]+[(2+i*.125,9,38,.1,60+i*6) for i in range(8)],132,{0:56,1:61,9:0}),3.2))
save('fim',cut(render('f',[(0,0,62,.7,100),(.8,0,61,.7,98),(1.6,0,60,.7,96),(2.4,0,59,2,94),(2.4,1,43,2,90)],132,{0:57,1:58}),2.6))
# ---- presentes novos ----
d=3.5; save('foguete',(sweepnoise(d,500,2600)*.8+band(noise(d),45,260)*3.2+.25*np.sin(2*np.pi*np.cumsum(np.linspace(140,300,int(d*SR)))/SR)*env(d,.1,9))*np.minimum(1,tt(d)/.06)*np.clip((d-tt(d))/.7,0,1))
d=.7; t_=tt(d); save('mola',np.sin(2*np.pi*np.cumsum(230+520*(t_/d)**.6+46*np.sin(2*np.pi*17*t_))/SR)*env(d,.005,.28)+.3*modes(d,[880,1320],[9,14],[1,.5]))
d=.9; t_=tt(d); save('iman',(np.sin(2*np.pi*np.cumsum(180+260*t_/d)/SR)+.5*np.sin(2*np.pi*2*np.cumsum(181+262*t_/d)/SR))*(.6+.4*np.sin(2*np.pi*22*t_))*env(d,.05,.35))
d=1.0; t_=tt(d); save('despertador',modes(d,[2100,2630,4200],[3,4,7],[1,.8,.3])*(np.sin(2*np.pi*13*t_)>-.2)*np.clip((d-t_)/.3,0,1))
d=.8; t_=tt(d); save('encolhe',np.sin(2*np.pi*np.cumsum(1500*np.exp(-t_*3.2)+120*np.sin(2*np.pi*9*t_))/SR)*env(d,.01,.4))
d=.7; save('troca',sweepnoise(d,400,3200)*env(d,.16,.13)+np.roll(sweepnoise(d,3200,400)*env(d,.16,.13),int(.2*SR))+.25*modes(d,[784,1175],[7,7],[1,1]))
# ---- "feira" (acordeão e ukulele, dó maior) e "voo" (samba-jazz, ré menor) ----
NT={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def frase(s):
    t=0; o=[]
    for w in s.split():
        n,d=w.split(':'); d=float(d)
        if n!='r': o.append((t,12*(int(n[-1])+1)+NT[n[0]]+(1 if '#' in n else -1 if 'b' in n else 0),d))
        t+=d
    assert abs(t-32)<1e-6,t
    return o
AC={'C':(0,[0,4,7]),'F':(5,[0,4,7]),'G':(7,[0,4,7]),'Am':(9,[0,3,7]),'Dm':(2,[0,3,7]),'D7':(2,[0,4,10]),'Dm7':(2,[0,3,10]),'G7':(7,[0,4,10]),'Bb':(10,[0,4,11]),'A7':(9,[1,4,10]),'Gm7':(7,[0,3,10]),'C7':(0,[0,4,10]),'F7+':(5,[0,4,11]),'Em7':(4,[0,3,10])}
F1=frase('E5:.5 G5:.5 C6:1 B5:.5 A5:.5 G5:1 E5:.5 F5:.5 G5:1 E5:1 r:1 A5:.5 A5:.5 C6:1 A5:.5 F5:.5 A5:1 G5:1.5 E5:.5 G5:1 r:1 C6:.5 B5:.5 A5:1 E5:.5 A5:.5 C6:1 D6:1 A5:.5 F5:.5 D5:1 F5:1 G5:.5 B5:.5 D6:1 B5:.5 A5:.5 G5:.5 F5:.5 E5:.5 D5:.5 C5:1 r:1 G5:1')
F2=frase('C6:1.5 A5:.5 F5:1 A5:1 G5:1.5 E5:.5 C5:2 B5:1.5 G5:.5 D5:1 G5:1 A5:1 C6:1 E6:2 F6:1 E6:.5 C6:.5 A5:2 G5:.5 A5:.5 G5:.5 E5:.5 C6:2 F#5:1 A5:1 C6:1 D6:1 B5:.5 C6:.5 B5:.5 A5:.5 G5:2')
V1=frase('r:.5 A5:.5 D6:.5 C6:.5 A5:1 F5:.5 G5:.5 r:.5 G5:.5 B5:.5 A5:.5 G5:1 F5:1 r:.5 A5:.5 D6:.5 C6:.5 A5:.5 C6:.5 D6:1 F6:1.5 E6:.5 D6:2 D6:.5 Bb5:.5 r:.5 D6:.5 F6:1 D6:1 C#6:.5 A5:.5 r:.5 E5:.5 G5:1 A5:1 F5:.5 A5:.5 D6:3 r:4')
V2=frase('Bb5:1.5 A5:.5 G5:1 D6:1 C6:1.5 Bb5:.5 G5:1 E5:1 A5:1.5 G5:.5 F5:1 C6:1 D6:3 r:1 E6:1.5 D6:.5 Bb5:1 G5:1 A5:1.5 C#6:.5 E6:1 G6:1 F6:1 E6:.5 D6:.5 A5:2 r:1 A5:.5 C#6:.5 E6:.5 G6:.5 A6:1')
def nova(kind):
    R=random.Random(4); ev=[]; add=lambda t,c,n,d,v:ev.append((t+R.uniform(-.01,.01),c,n,d*.95,v+R.randint(-6,6)))
    A,B,KA,KB=(F1,F2,'C C F C Am Dm G C','F C G Am F C D7 G') if kind=='feira' else (V1,V2,'Dm7 G7 Dm7 G7 Bb A7 Dm7 A7','Gm7 C7 F7+ Bb Em7 A7 Dm7 A7')
    for si,(m,ks) in enumerate([(A,KA),(A,KA),(B,KB),(A,KA)]):
        b0=si*32
        for t,n,d in m:
            if kind=='feira':
                if si!=2: add(b0+t,0,n,d*.9,100)
                if si in(1,3): add(b0+t,2,n+12,d*.7,76)
                if si==2: add(b0+t,1,n,d,106); add(b0+t,0,n-12,d*.9,70)
                if si==3: add(b0+t,1,n,d*.8,74)
            else:
                if si!=2: add(b0+t,0,n,d*.85,104)
                if si in(1,3): add(b0+t,2,n,d*.7,80)
                if si==2: add(b0+t,1,n-12,d*.95,106); add(b0+t,2,n,d*.6,64)
                if si==3: add(b0+t,1,n-12,d*.8,72)
        for bar,c in enumerate(ks.split()):
            r,iv=AC[c]; t=b0+bar*4; root=(r+8)%12+28; v=sorted(57+(r+q-9)%12 for q in iv); D=lambda o,n,x: add(t+o,9,n,.1,x)
            if kind=='feira':
                for o,q in((0,0),(1,7),(2,0),(3,7 if bar%2 else 4 if 'm' not in c else 3)): add(t+o,5,root+(q if root+q<43 else q-12),.6,108 if o%2==0 else 94)
                for o in(.5,1,1.5,2.5,3,3.5):
                    for i,n in enumerate(v+[v[0]+12]): add(t+o+i*.01,6,n+12,.16,88 if o%1 else 66)
                for n in v: add(t+.5,3,n,.3,62); add(t+2.5,3,n,.3,62)
                D(0,36,108);D(2,36,100);D(1,39,92);D(3,39,96)
                for i in range(8): D(i*.5,54 if i%2 else 70,66 if i%2 else 48)
                if bar==3: D(3.5,76,84)
                if bar==7: D(2,77,92);D(2.5,76,92);D(3,38,100);D(3.25,38,84);D(3.5,38,108)
            else:
                for o,q,d in((0,0,1.4),(1.5,7,.45),(2,7,1.4),(3.5,0,.45)): add(t+o,5,root+(q if root+q<43 else q-12),d,110 if o in(0,2) else 90)
                for o in((0,1,2.5,3.5) if bar%2==0 else (.5,1.5,2,3)):
                    for n in v: add(t+o,6,n+(12 if n<57 else 0),.28,80)
                for n in v: add(t,3,n,3.7,46 if si!=2 else 62)
                for i in range(8): D(i*.5,42,80 if i%2==0 else 56)
                for i in range(16): D(i*.25,70,56 if i%4==0 else 36)
                for o in(0,1.5,2,3.5): D(o,36,104 if o in(0,2) else 84)
                for o in((0,1,2.5) if bar%2==0 else (.5,1.5,3)): D(o,37,92)
                for o in((.5,2,3) if bar%2 else (1,1.5,3.5)): D(o,62 if o<2 else 63,70)
                if bar==7: 
                    for i,n in enumerate((50,50,48,48,45,45,43,43)): D(2+i*.25,n,84+i*4)
            if bar==0: D(0,49,88)
    return ev,128
for kind,bpm,P2 in(('feira',152,{0:21,1:22,2:72,3:25,5:32,6:24,9:0}),('voo',172,{0:73,1:66,2:11,3:48,5:33,6:4,9:0})):
    ev,L=nova(kind); x=render(kind,[(t+k*L,c,n,d,v) for k in(0,1) for t,c,n,d,v in ev]+[(t+2*L,c,n,d,v) for t,c,n,d,v in ev if t<4],bpm,P2,{0:100,1:92,2:84,3:70,5:118,6:92,9:110},{0:54,1:78,2:88,3:96,6:36},.35)
    sec=60/bpm; save(kind,x[int((L*sec-.25)*SR):int((2*L*sec+.25)*SR)],br='128k',af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1,alimiter=limit=0.9'+(',volume=-3dB' if kind=='orbita' else ''),mono=False); print(kind,'LOOP',L*sec)
# ---- "susto" (celesta, cravo e pizicato, lá menor) e "orbita" (sintetizadores, mi menor) ----
AC.update({'E7':(4,[0,4,10]),'Em':(4,[0,3,7]),'D':(2,[0,4,7])})
S1=frase('A4:.5 C5:.5 E5:.5 A5:.5 G#5:1 E5:1 F5:.5 E5:.5 D#5:.5 E5:.5 C5:1 r:1 D5:.5 F5:.5 A5:.5 D6:.5 C6:1 A5:1 B5:.5 A5:.5 G#5:.5 A5:.5 E5:1 r:1 A4:.5 C5:.5 E5:.5 A5:.5 C6:1 B5:.5 A5:.5 F5:.5 A5:.5 C6:.5 F6:.5 E6:1 C6:1 B5:.5 G#5:.5 E5:.5 D5:.5 C5:.5 B4:.5 G#4:1 A4:.5 E5:.5 A5:1 A4:1 r:1')
S2=frase('D6:1.5 C6:.5 A5:1 F5:1 E5:1.5 F5:.5 E5:2 B5:1.5 A5:.5 G#5:1 E5:1 A5:1 C6:1 E6:2 F6:1.5 E6:.5 D6:1 A5:1 C6:1.5 B5:.5 A5:2 B5:.5 C6:.5 D6:.5 D#6:.5 E6:1 G#5:1 E5:.5 F5:.5 F#5:.5 G5:.5 G#5:2')
O1=frase('E5:.75 B5:.75 E6:.5 D6:1 B5:1 C6:.75 B5:.75 G5:.5 E5:2 D5:.75 A5:.75 D6:.5 C6:1 A5:1 B5:.75 A5:.75 F#5:.5 B4:2 E5:.75 B5:.75 E6:.5 F#6:1 G6:1 E6:.75 D6:.75 C6:.5 G5:2 A5:.5 B5:.5 C6:.5 D6:.5 B5:1 G5:1 F#5:.5 A5:.5 D6:1 E6:2')
O2=frase('G6:2 F#6:1 D6:1 E6:3 B5:1 C6:2 D6:1 E6:1 B5:3 r:1 A5:1.5 B5:.5 C6:1 E6:1 D6:1.5 B5:.5 G5:2 A5:1 C6:1 F#6:1 E6:1 D#6:2 B5:1 F#6:1')
def nova2(kind):
    R=random.Random(9); ev=[]; add=lambda t,c,n,d,v:ev.append((t+R.uniform(-.008,.008),c,n,d*.95,v+R.randint(-5,5))); G=kind=='susto'
    A,B,KA,KB=(S1,S2,'Am F Dm E7 Am F E7 Am','Dm Am E7 Am Dm F E7 E7') if G else (O1,O2,'Em C D Em Em C G D','Em Em C G Am G D B7')
    for si,(m,ks) in enumerate([(A,KA),(A,KA),(B,KB),(A,KA)]):
        b0=si*32
        for t,n,d in m:
            if G:
                if si!=2: add(b0+t,0,n,d*.8,104); add(b0+t,2,n+12,.3,62)
                if si==1: add(b0+t,1,n-12,d*.6,84)
                if si==2: add(b0+t,3,n,d,98)
                if si==3: add(b0+t,1,n-12,d*.6,92); add(b0+t,3,n,d*.8,56)
            else:
                if si!=2: add(b0+t,0,n,d*.9,100)
                if si in(1,3): add(b0+t,2,n+12,.4,66)
                if si==2: add(b0+t,1,n,d,104)
                if si==3: add(b0+t,1,n-12,d*.9,78)
        for bar,c in enumerate(ks.split()):
            r,iv=AC[c]; t=b0+bar*4; root=(r+8)%12+28; v=sorted(57+(r+q-9)%12 for q in iv); D=lambda o,n,x: add(t+o,9,n,.1,x)
            if G:
                for o,q in((0,0),(1,7),(2,12),(3,7)): add(t+o,5,root+(q if root+q<46 else q-12),.5,108 if o%2==0 else 92)
                for o in(.5,1.5,2.5,3.5):
                    for n in v: add(t+o,6,n,.18,84)
                for n in v: add(t,4,n-12,3.8,44 if si!=2 else 60)
                D(0,36,106);D(2,36,98);D(1,37,84);D(3,37,90)
                for o in(.5,.75,1.5,2.5,2.75,3.5): D(o,76 if o%1==.5 else 77,62)
                for i in range(8): D(i*.5,42,54)
                if bar==7: D(2,57,70); [D(2+i*.25,45 if i<4 else 41,80+i*4) for i in range(8)]
            else:
                for i in range(8): add(t+i*.5,5,root+(12 if i%2 and root<34 else 0),.4,110 if i%2==0 else 88)
                for i in range(16): add(t+i*.25,6,v[(0,1,2,1)[i%4]]+(12 if i%8<4 else 24),.2,60 if i%4 else 74)
                for n in v: add(t,4,n,3.9,58 if si==2 else 46)
                for o in(0,1,2,3): D(o,36,108)
                for o in(1,3): D(o,39,92); D(o,38,84)
                for i in range(8): D(i*.5,46 if i%2 else 42,64 if i%2 else 54)
                if bar==7: [D(3+i*.25,38,76+i*8) for i in range(4)]
            if bar==0: D(0,49,86)
    return ev,128
AC['B7']=(11,[1,4,10]) if False else (11,[0,4,10])
for kind,bpm,P2 in(('susto',148,{0:6,1:58,2:8,3:78,4:48,5:32,6:45,9:0}),('orbita',144,{0:81,1:80,2:98,4:89,5:38,6:88,9:0})):
    ev,L=nova2(kind); x=render(kind,[(t+k*L,c,n,d,v) for k in(0,1) for t,c,n,d,v in ev]+[(t+2*L,c,n,d,v) for t,c,n,d,v in ev if t<4],bpm,P2,{0:96,1:84,2:80,3:88,4:70,5:114,6:84,9:108},{0:54,1:80,2:90,3:70,4:50,6:36},.45)
    sec=60/bpm; save(kind,x[int((L*sec-.25)*SR):int((2*L*sec+.25)*SR)],br='128k',af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1,alimiter=limit=0.9'+(',volume=-3dB' if kind=='orbita' else ''),mono=False); print(kind,'LOOP',L*sec)

# ---- "assombro" (órgão, coro e um teremim a uivar), "valsa" (caixa de música) e "recreio" (flauta e xilofone) ----
AC.update({'Fm':(5,[0,3,7]),'Cm':(0,[0,3,7]),'Ab':(8,[0,4,7]),'G7b':(7,[1,4,10]),'Db':(1,[0,4,7]),'Gm':(7,[0,3,7]),'Ddim':(2,[0,3,6]),'E7':(4,[0,4,10]),'D':(2,[0,4,7]),'Em':(4,[0,3,7])})
def frase2(s,tot):
    t=0;o=[]
    for w in s.split():
        n,d=w.split(':'); d=float(d)
        if n!='r': o.append((t,12*(int(n[-1])+1)+NT[n[0]]+(1 if '#' in n else -1 if 'b' in n else 0),d))
        t+=d
    assert abs(t-tot)<1e-6,(s[:20],t)
    return o
def teremim(notas,bpm,dur,vol=.2,vib=5.6,prof=.35):
    # onda quase pura que escorrega de nota em nota e treme, como um fantasma a cantar
    n=int(dur*SR); alvo=np.zeros(n); amp=np.zeros(n); sec=60/bpm
    for t,p,d in notas:
        a,b=int(t*sec*SR),min(n,int((t+d)*sec*SR)); alvo[a:b]=p; amp[a:b]=1
    ult=notas[0][1]; 
    for i in range(0,n,256):
        k=alvo[i]; ult=k if k else ult; alvo[i:i+256]=ult
    k=np.exp(-1/(SR*.07)); from scipy.signal import lfilter
    m=lfilter([1-k],[1,-k],alvo-alvo[0])+alvo[0]; ka=np.exp(-1/(SR*.09)); am=lfilter([1-ka],[1,-ka],amp)
    t=np.arange(n)/SR; m=m+prof*np.sin(2*np.pi*vib*t)*np.clip(am*1.3-.3,0,1); f=440*2**((m-69)/12); ph=2*np.pi*np.cumsum(f)/SR
    x=(np.sin(ph)+.22*np.sin(2*ph)+.07*np.sin(3*ph))*am*vol; r=x.copy()
    for a,g in((.11,.35),(.19,.28),(.31,.22),(.47,.15),(.66,.1)): q=int(a*SR); r[q:]+=x[:-q]*g
    return np.stack([r*.95+np.roll(r,400)*.1,r*.9],1)
def vento(dur,laco,sem=3):
    from scipy.signal import butter,sosfilt
    G=np.random.default_rng(sem); n=int(laco*SR); z=G.standard_normal(n*2); o=np.zeros(n*2); t=np.arange(n*2)/SR
    for f0,am,w in((380,1,2),(620,.7,3),(900,.4,5)):
        y=sosfilt(butter(2,[f0*.85,f0*1.18],'band',fs=SR,output='sos'),z); o+=y*am*(.5+.5*np.sin(2*np.pi*w*t/laco+f0))**2
    o=o[n:n*2]; c=int(SR*.5); u=np.linspace(0,1,c); o[:c]=o[:c]*u+0; o[-c:]*=u[::-1]
    o=np.tile(o,int(dur/laco)+2)[:int(dur*SR)]; return np.stack([o,np.roll(o,900)],1)
A1=frase2('C5:1 Eb5:1 G5:2 F#5:1 G5:1 Ab5:2 G5:3 r:1 F5:1 Ab5:1 C6:2 B5:1 C6:1 D6:2 B5:3 r:1 Eb6:2 D6:1 C6:1 G5:3 r:1',32)
A2=frase2('Ab5:3 G5:1 F5:2 Eb5:2 D5:1 F5:1 Ab5:2 G5:4 Db6:3 C6:1 Ab5:2 F5:2 G5:1 Ab5:1 B5:1 D6:1 G6:3 r:1',32)
W1=frase2('G5:1 C6:1 Eb6:1 D6:2 C6:1 B5:1 D6:1 F6:1 Eb6:3 Ab6:1 G6:1 F6:1 Eb6:2 D6:1 C6:1 B5:1 Ab5:1 G5:3 G5:1 C6:1 Eb6:1 D6:1 Eb6:1 F#6:1 G6:2 Eb6:1 C6:3 F6:1 Eb6:1 D6:1 G5:1 Ab5:1 B5:1 C6:3 r:3',48)
W2=frase2('Ab5:1 C6:1 F6:1 Eb6:2 C6:1 G5:1 C6:1 Eb6:1 D6:3 Ab5:1 B5:1 D6:1 F6:2 D6:1 Eb6:1 D6:1 C6:1 G5:3 F6:1 G6:1 Ab6:1 G6:2 Eb6:1 D6:1 F6:1 Ab6:1 G6:3 F#6:1 G6:1 F#6:1 D6:1 B5:1 Ab5:1 G5:3 r:3',48)
E1=frase('G5:.5 G5:.5 A5:.5 B5:.5 D6:1 B5:1 C6:.5 B5:.5 A5:.5 G5:.5 A5:1 D5:1 G5:.5 B5:.5 D6:.5 G6:.5 E6:1 D6:1 C6:.5 A5:.5 B5:.5 C6:.5 D6:2 E6:.5 E6:.5 D6:.5 C6:.5 B5:1 G5:1 A5:.5 B5:.5 C6:.5 A5:.5 B5:1 D5:1 E5:.5 G5:.5 A5:.5 C6:.5 B5:.5 A5:.5 F#5:1 G5:1 D6:.5 D6:.5 G5:1 r:1')
E2=frase('E6:1 B5:.5 C6:.5 D6:1 B5:1 C6:1 G5:.5 A5:.5 B5:2 A5:.5 A5:.5 B5:.5 C6:.5 D6:1 F#5:1 G5:.5 A5:.5 B5:.5 C6:.5 B5:2 E6:1 G6:.5 E6:.5 D6:1 B5:1 C6:.5 C6:.5 B5:.5 A5:.5 G5:1 E5:1 A5:.5 C6:.5 E6:.5 C6:.5 A5:.5 B5:.5 C6:.5 C#6:.5 D6:.5 D6:.5 E6:.5 F#6:.5 D6:2')
def nova3(kind):
    R=random.Random(21); ev=[]; add=lambda t,c,n,d,v:ev.append((t+R.uniform(-.008,.008),c,n,d*.95,v+R.randint(-5,5)))
    if kind=='valsa':
        KA,KB='Cm G7 G7 Cm Fm Cm Ddim G7 Cm Cm Cm Ab Fm G7 Cm Cm','Fm Cm Cm G7 Ddim G7 Cm Cm Fm Cm Ddim G7 D7 G7 G7 G7'
        for si,(m,ks) in enumerate([(W1,KA),(W2,KB),(W1,KA),(W2,KB)]):
            b0=si*48
            for t,n,d in m:
                add(b0+t,0,n,d*.95,96)
                if si>=2: add(b0+t,1,n-12,d*.9,84)
                if si==2: add(b0+t,2,n+12,.4,52)
            for bar,c in enumerate(ks.split()):
                r,iv=AC[c]; t=b0+bar*3; root=(r+8)%12+28; v=sorted(57+(r+q-9)%12 for q in iv)
                add(t,5,root,.9,106); add(t,4,root+12,2.9,58)
                for o in(1,2):
                    for n in v: add(t+o,6,n,.35,80)
                if si!=0:
                    for n in v: add(t,3,n,2.9,58)
                add(t,9,36,.1,84); add(t+1,9,76,.1,50); add(t+2,9,77,.1,46)
                if bar%4==3: add(t+2,9,42,.1,70); add(t+2.5,9,42,.1,54)
                if bar%8==0: add(t,7,root+36,2.8,66)
        return ev,192
    if kind=='assombro':
        KA,KB='Cm Cm Ab G7 Fm G7b Cm G7','Fm Cm Ddim G7 Db Fm G7b G7'
        for si,(m,ks) in enumerate([(A1,KA),(A2,KB),(A1,KA),(A2,KB)]):
            b0=si*32
            for t,n,d in m:
                if si>=2: add(b0+t,0,n-12,d*.95,92); add(b0+t,2,n,d*.3,60)
            for bar,c in enumerate(ks.split()):
                r,iv=AC[c]; t=b0+bar*4; root=(r+8)%12+28; v=sorted(53+(r+q-5)%12 for q in iv); D=lambda o,n,x: add(t+o,9,n,.1,x)
                for o,q in((0,0),(1,0),(1.5,7),(2,12),(3,7),(3.5,3)): add(t+o,5,root+q,.42,104 if o in(0,2) else 88)
                for n in v: add(t,1,n,3.9,60 if si%2==0 else 74); add(t,3,n+12,3.9,64)
                for i in range(8): add(t+i*.5,6,v[(0,1,2,1,0,2,1,2)[i]]+12,.2,74 if i%2==0 else 58)
                D(0,36,104);D(2,36,92);D(1,37,80);D(3,37,86);D(2.5,36,64)
                for i in range(4): D(i+.0,76 if i%2==0 else 77,58)
                for i in range(8): D(i*.5,42,40)
                if bar%4==0: add(t,7,root+24,3.5,84)
                if bar==7: [D(2+i*.25,45 if i<4 else 41,70+i*5) for i in range(8)]
        return ev,128
    KA,KB='G D G D C G Am G','Em G D G Em C A7 D'
    for si,(m,ks) in enumerate([(E1,KA),(E1,KA),(E2,KB),(E1,KA)]):
        b0=si*32
        for t,n,d in m:
            if si!=2: add(b0+t,0,n,d*.8,100); add(b0+t,2,n+12,.25,60)
            if si in(1,3): add(b0+t,1,n,.3,92)
            if si==2: add(b0+t,1,n,.3,106); add(b0+t,3,n-12,d*.9,76)
            if si==3: add(b0+t,3,n-12,d*.8,70)
        for bar,c in enumerate(ks.split()):
            r,iv=AC[c]; t=b0+bar*4; root=(r+8)%12+28; v=sorted(57+(r+q-9)%12 for q in iv); D=lambda o,n,x: add(t+o,9,n,.1,x)
            for o,q in((0,0),(1,7),(2,0),(3,7)): add(t+o,5,root+(q if root+q<43 else q-12),.6,106 if o%2==0 else 92)
            for o in(.5,1.5,2.5,3.5):
                for n in v: add(t+o,6,n,.2,82)
            D(0,36,104);D(2,36,98);D(1,39,92);D(3,39,96)
            for i in range(8): D(i*.5,54 if i%2 else 42,60 if i%2 else 48)
            for o in((.5,.75,1.5) if bar%2 else (2.5,2.75,3.5)): D(o,76,64)
            if bar==7: D(2,38,90);D(2.5,38,96);D(3,38,100);D(3.25,38,84);D(3.5,38,108)
            if bar==0: D(0,49,80)
    return ev,128
for kind,bpm,P2 in(('assombro',118,{0:19,1:16,2:14,3:52,5:32,6:45,7:14,9:0}),('valsa',150,{0:10,1:40,2:8,3:52,4:48,5:32,6:45,7:14,9:0}),('recreio',150,{0:74,1:13,2:9,3:56,5:32,6:24,9:0})):
    ev,L=nova3(kind); x=render(kind,[(t+k*L,c,n,d,v) for k in(0,1) for t,c,n,d,v in ev]+[(t+2*L,c,n,d,v) for t,c,n,d,v in ev if t<4],bpm,P2,{0:92,1:84,2:72,3:78,4:66,5:112,6:80,7:84,9:104},{0:54,1:80,2:92,3:64,4:50,6:36,7:30},.75 if kind!='recreio' else .35)
    sec=60/bpm; x=x.copy(); dur=len(x)/SR
    if kind=='assombro':
        T=[(t+k*L+b,n,d) for k in(0,1,2) for b,m in((0,A1),(32,A2),(64,A1),(96,A2)) for t,n,d in m if t+k*L+b<dur/sec-1]
        y=teremim(T,bpm,dur,.115); z=vento(dur,L*sec)*.10; x=x*.8+y[:len(x)]+z[:len(x)]
    if kind=='valsa':
        T=[(t+k*L+b,n-12,d) for k in(0,1,2) for b,m in((96,W1),(144,W2)) for t,n,d in m if t+k*L+b<dur/sec-1]; T=[(0,67,.01)]+T
        x=x*.9+teremim(T,bpm,dur,.09)[:len(x)]+vento(dur,L*sec,5)[:len(x)]*.07
    x=np.tanh(x*1.05)/1.05 if np.abs(x).max()>1 else x
    save(kind,x[int((L*sec-.25)*SR):int((2*L*sec+.25)*SR)],br='128k' if kind!='valsa' else '112k',af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1,alimiter=limit=0.9'+(',volume=-2.2dB' if kind=='assombro' else ''),mono=False); print(kind,'LOOP',L*sec)
