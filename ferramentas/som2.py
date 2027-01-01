# As músicas dos circuitos novos, todas originais: python3 som2.py nome...
import sys,os,re; import numpy as np
SRC=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'som.py')).read()
exec(SRC[:SRC.index('# ---- tema')]); exec(re.search(r'^N=\{.*\n(?:def p\(s\).*\n)?',SRC,re.M).group(0))
W=f'/tmp/snd{os.getpid()}/'; os.makedirs(W,exist_ok=True)  # cada processo com a sua pasta
NT={'C':0,'D':2,'E':4,'F':5,'G':7,'A':9,'B':11}
def nota(s): return NT[s[0]]+(1 if '#' in s else -1 if 'b' in s else 0)+12*(int(s[-1])+1)
def frase(s,tot):
    o=[];t=0
    for x in s.replace('|',' ').split():
        n,d=x.split(':'); d=float(d)
        if n!='r': o.append((t,nota(n),d))
        t+=d
    assert abs(t-tot)<1e-6,(t,tot,s[:40]); return o
def ac(c):
    m=re.match(r'([A-G][#b]?)(.*)',c); r=(NT[m[1][0]]+(1 if '#' in m[1] else -1 if 'b' in m[1] else 0))%12
    return r,{'':[0,4,7],'m':[0,3,7],'7':[0,4,7,10],'m7':[0,3,7,10],'5':[0,7],'sus':[0,5,7]}[m[2]]
# estilos: baixo [(tempo, 'r'aiz/'q'uinta/'o'itava, duração)], acorde [(tempo, duração, força)], bateria {nota: [(tempo, força)]}
def q(*a,v=80): return [(x,v) for x in a]
def musica(nome,bpm,A,B,KA,KB,prog,baixo,acorde,bat,comp=4,vol={},viradas=True,lead2b=True,rev=.35,tr=0,arp=None,brk='112k',altos=12,ganho=''):
    tot=comp*8; a=frase(A,tot); b=frase(B,tot); ev=[]; add=lambda t,c,n,d,v: ev.append((t,c,int(n),d,v)); rng=np.random.default_rng(len(nome)*7)
    for si,(m,ks) in enumerate([(a,KA),(a,KA),(b,KB),(a,KA)]):
        b0=si*tot
        for t,n,d in m:
            n+=tr
            add(b0+t,1 if si==2 else 0,n,d*.88,104)
            if si in(1,3): add(b0+t,1,n+(altos if si==3 else 0),d*.7,70)
            if si==2 and lead2b: add(b0+t,0,n-12,d*.8,62)
        K=ks.split(); assert len(K)==8,(nome,ks)
        for bar,c in enumerate(K):
            r,iv=ac(c); r=(r+tr)%12; t=b0+bar*comp; root=(r+8)%12+28; v=sorted(55+(r+x-7)%12 for x in iv)
            for o,k,d in baixo: add(t+o,5,root+{'r':0,'q':7,'o':12,'t':iv[1]}[k],d,104 if o==0 else 90)
            for o,d,f in acorde:
                for n in v: add(t+o,2,n,d,f)
            if si>0:
                for n in v: add(t,3,n+12,comp*.98,52 if si!=2 else 64)
            if arp and si!=0:
                seq=v+[v[0]+12]; n=int(comp/arp)
                for i in range(n): add(t+i*arp,4,seq[[0,1,2,3,2,1][i%6]%len(seq)]+12,arp*.9,62)
            for n,l in bat.items():
                for o,f in l: add(t+o,9,n,.1,f+rng.integers(-5,6))
            if bar==7 and viradas:
                for i in range(4): add(t+comp-1+i*.25,9,[38,38,45,48][i],.1,74+i*9)
            if bar==0: add(t,9,49,.1,64 if si else 50)
    L=tot*4; P={9:0,**{i:p for i,p in enumerate(prog)}}; V={0:100,1:92,2:70,3:60,4:62,5:108,9:100,**vol}
    x=render(nome,[(t+k*L,c,n,d,f) for k in(0,1) for t,c,n,d,f in ev]+[(t+2*L,c,n,d,f) for t,c,n,d,f in ev if t<4],bpm,P,V,{0:58,1:74,2:88,3:64,4:38},rev)
    s=60/bpm; save(nome,x[int((L*s-.25)*SR):int((2*L*s+.25)*SR)],br=brk,af='highpass=f=35,acompressor=threshold=0.18:ratio=2.6:attack=12:release=160:makeup=2,equalizer=f=3200:t=q:w=1:g=1,alimiter=limit=0.9'+ganho,mono=False)
    print(f'{nome}: {L*s:.6f},',flush=True)

FANT=('A5:1 C6:.5 A5:.5 F5:1 G5:1 | E5:1 G5:.5 C6:.5 Bb5:1 G5:1 | F5:.5 A5:.5 D6:1 C6:.5 A5:.5 F5:1 | G5:1 Bb5:1 D6:1.5 C6:.5 | A5:.5 Bb5:.5 C6:1 F6:1 C6:1 | E6:.5 D6:.5 C6:1 G5:1 Bb5:1 | D6:.5 C6:.5 Bb5:1 G5:.5 A5:.5 Bb5:1 | A5:1 G5:.5 A5:.5 F5:2',
 'D6:1.5 F6:.5 E6:1 D6:1 | C6:1.5 E6:.5 C6:1 A5:1 | Bb5:1 D6:1 F6:1 D6:1 | C6:3 r:1 | Bb5:1 G5:.5 Bb5:.5 D6:1 G6:1 | F6:1.5 E6:.5 D6:2 | Bb5:.5 C6:.5 D6:1 Bb5:1 G5:1 | C6:1 D6:.5 E6:.5 G6:2','F C7 Dm Bb F C7 Bb F','Dm Am Bb F Gm Dm Bb C7')
VER=('B5:.5 B5:.5 r:.5 D6:.5 B5:.5 G5:1 r:.5 | C6:.5 C6:.5 r:.5 E6:.5 C6:.5 A5:1 r:.5 | B5:.5 D6:.5 G6:1 D6:.5 B5:.5 G5:1 | A5:.5 F#5:.5 A5:.5 C6:.5 A5:2 | B5:.5 B5:.5 r:.5 D6:.5 G6:.5 D6:1 r:.5 | E6:.5 G6:.5 E6:.5 C6:.5 A5:1 C6:1 | D6:.5 C6:.5 A5:.5 F#5:.5 A5:.5 C6:.5 B5:.5 A5:.5 | G5:1 r:.5 D5:.5 G5:2',
 'E6:1 B5:.5 E6:.5 G6:1 E6:1 | C6:1 E6:.5 C6:.5 G5:2 | B5:.5 C6:.5 D6:1 B5:1 G5:1 | A5:1 r:.5 A5:.5 F#5:.5 A5:.5 D6:1 | E6:1 B5:.5 E6:.5 G6:1 F#6:1 | E6:.5 D6:.5 C6:1 E6:1 G6:1 | F#6:.5 D6:.5 A5:.5 D6:.5 C6:1 A5:1 | D6:.5 E6:.5 F#6:.5 D6:.5 A5:2','G C G D7 G C D7 G','Em C G D7 Em C D7 D7')
NAT=('F#5:.5 G5:.5 A5:1 D6:1 A5:1 | B5:.5 A5:.5 G5:1 B5:2 | A5:.5 F#5:.5 D5:1 F#5:1 A5:1 | G5:.5 F#5:.5 E5:1 C#6:2 | D6:.5 C#6:.5 D6:1 F#6:1 D6:1 | E6:.5 D6:.5 B5:1 G5:2 | C#6:.5 B5:.5 A5:1 E5:1 G5:1 | F#5:1 E5:.5 F#5:.5 D5:2',
 'D6:1 F#6:1 B5:1 D6:1 | C#6:1.5 A5:.5 F#5:2 | G5:.5 B5:.5 D6:1 E6:1 D6:1 | F#6:3 r:1 | G6:1 E6:.5 G6:.5 B5:1 E6:1 | F#6:1 D6:.5 F#6:.5 B5:2 | G5:.5 A5:.5 B5:1 D6:1 G6:1 | E6:1 C#6:.5 D6:.5 E6:2','D G D A7 Bm G A7 D','Bm F#m G D Em Bm G A7')
# viagem: o mesmo tema original, vestido à maneira de cada cidade
VIA3=('E5:1 A5:1 C6:1 | B5:2 A5:1 | G#5:1 B5:1 D6:1 | C6:3 | A5:1 D6:1 F6:1 | E6:2 C6:1 | B5:1 C6:1 G#5:1 | A5:3','G5:1 C6:1 E6:1 | G6:2 E6:1 | F6:1 D6:1 B5:1 | C6:3 | A5:1 F6:1 D6:1 | C6:2 A5:1 | F5:1 B5:1 D#6:1 | E6:3','Am E7 E7 Am Dm Am E7 Am','C C G7 C Dm Am F E7')
VIA4=('E5:.5 A5:1 C6:.5 B5:1 A5:1 | G5:.5 B5:1 D6:.5 C6:2 | A5:.5 D6:1 F6:.5 E6:1 C6:1 | B5:.5 C6:.5 D6:.5 B5:.5 A5:2 | E5:.5 A5:1 C6:.5 E6:1 C6:1 | D6:.5 E6:.5 D6:.5 B5:.5 G5:2 | F5:.5 A5:.5 C6:1 B5:.5 G#5:.5 E5:1 | A5:1 C6:.5 B5:.5 A5:2',
 'G5:.5 C6:.5 E6:1 G6:1.5 E6:.5 | F6:.5 E6:.5 D6:1 B5:1 G5:1 | A5:.5 C6:.5 F6:1 E6:1 C6:1 | D6:1 C6:.5 D6:.5 E6:2 | G5:.5 C6:.5 E6:1 G6:1 A6:1 | F6:.5 E6:.5 D6:1 F6:1 D6:1 | C6:1 A5:1 D6:1 F6:1 | E6:1 D6:.5 B5:.5 G#5:2','Am G Dm Am Am G F Am','C G7 F C C Dm Dm E7')
TOQ=('E5:.5 A5:.5 B5:1 C6:.5 B5:.5 A5:1 | E5:1 F5:.5 E5:.5 C5:2 | E5:.5 A5:.5 B5:1 E6:1 C6:1 | B5:.5 C6:.5 B5:.5 A5:.5 B5:2 | C6:.5 B5:.5 A5:1 F5:1 A5:1 | E6:1 C6:.5 B5:.5 A5:2 | F5:.5 E5:.5 F5:.5 A5:.5 B5:1 C6:1 | B5:.5 A5:.5 E5:1 A5:2',
 'A5:1 C6:.5 E6:.5 F6:2 | E6:1 C6:.5 B5:.5 A5:2 | F5:1 A5:.5 B5:.5 C6:1 E6:1 | B5:3 r:1 | A6:1 F6:.5 E6:.5 C6:2 | E6:1 C6:.5 B5:.5 A5:1 B5:1 | C6:.5 E6:.5 F6:1 E6:1 C6:1 | B5:1 C6:.5 B5:.5 E5:2','Am Am Am E5 F Am F Am','F Am F E5 F Am F E5')
# tempo: outro tema original, tocado como em cada época
TEM=('D5:.5 F5:.5 A5:1 D6:1 C6:.5 A5:.5 | C6:1 G5:.5 A5:.5 E5:2 | F5:.5 A5:.5 C6:1 F6:1 E6:.5 D6:.5 | E6:1 C6:.5 D6:.5 A5:2 | Bb5:.5 D6:.5 F6:1 D6:1 Bb5:1 | A5:1 F5:.5 A5:.5 D6:2 | G5:.5 Bb5:.5 D6:1 C6:.5 Bb5:.5 A5:.5 G5:.5 | A5:1 E5:.5 F5:.5 D5:2',
 'F6:1 E6:.5 F6:.5 C6:1 A5:1 | G6:1 E6:.5 G6:.5 C6:2 | D6:.5 E6:.5 F6:1 D6:1 A5:1 | Bb5:1 D6:.5 F6:.5 A6:2 | F6:1 E6:.5 F6:.5 C6:1 A5:1 | G6:.5 E6:.5 C6:1 E6:1 G6:1 | Bb5:.5 D6:.5 G6:1 F6:1 D6:1 | E6:1 C#6:.5 D6:.5 E6:2','Dm C F Am Bb Dm Gm Dm','F C Dm Bb F C Gm A7')
pop={36:q(0,2,v=100),38:q(1,3,v=88),42:q(0,.5,1,1.5,2,2.5,3,3.5,v=52)}
M={
 'fadas':lambda:musica('fadas',132,*FANT,[8,73,45,49,46,32],[(0,'r',.9),(2,'q',.9)],[(1,.25,66),(1.5,.25,54),(3,.25,66)],{36:q(0,2,v=82),39:q(1,3,v=48),70:q(0,.5,1,1.5,2,2.5,3,3.5,v=52),81:q(0,v=48),42:q(.5,1.5,2.5,3.5,v=42)},arp=.5,rev=.6),
 'verao':lambda:musica('verao',116,*VER,[114,12,25,50,12,33],[(0,'r',.9),(1.5,'q',.4),(2,'o',.4),(3,'q',.7)],[(.5,.2,78),(1.5,.2,78),(2.5,.2,78),(3.5,.2,78)],{36:q(0,2.5,v=98),37:q(1,3,v=84),42:q(0,.5,1,1.5,2,2.5,3,3.5,v=46),70:q(.25,.75,1.25,1.75,2.25,2.75,3.25,3.75,v=42),64:q(1.5,3.5,v=70),63:q(2,2.75,v=62)},vol={2:78}),
 'natal':lambda:musica('natal',140,*NAT,[9,60,45,48,46,32],[(0,'r',.9),(2,'q',.9)],[(1,.25,70),(3,.25,70)],{36:q(0,2,v=78),54:q(0,1,2,3,v=72)+q(.5,1.5,2.5,3.5,v=46),40:q(1,3,v=46),81:q(0,v=40)},arp=.5,rev=.6,vol={0:108,1:78}),
 'paris':lambda:musica('paris',176,*VIA3,[21,40,26,49,21,32],[(0,'r',.9)],[(1,.3,74),(2,.3,66)],{36:q(0,v=84),42:q(1,2,v=56),37:q(2,v=36)},comp=3,viradas=False),
 'londres':lambda:musica('londres',138,*VIA4,[56,61,0,48,6,32],[(0,'r',.45),(.5,'r',.4),(1,'r',.4),(1.5,'q',.4),(2,'r',.45),(2.5,'r',.4),(3,'q',.4),(3.5,'o',.4)],[(0,.4,74),(1,.4,70),(2,.4,74),(3,.4,70)],{**pop,54:q(1,3,v=62)},vol={0:90}),
 'toquio':lambda:musica('toquio',134,*TOQ,[107,77,106,49,107,38],[(0,'r',.7),(1.5,'r',.4),(2,'q',.8),(3.5,'o',.4)],[(.5,.2,62),(1.5,.2,62),(2.5,.2,62),(3.5,.2,62)],{36:q(0,1.5,2,v=102),41:q(0,2.75,v=86),38:q(1,3,v=78),42:q(0,.5,1,1.5,2,2.5,3,3.5,v=46),80:q(2,v=40)},arp=.5,rev=.5),
 'lisboa':lambda:musica('lisboa',128,*VIA4,[25,105,24,48,24,32],[(0,'r',.9),(1,'q',.5),(2,'o',.9),(3,'q',.5)],[(.5,.25,70),(1,.25,60),(1.5,.25,70),(2.5,.25,70),(3,.25,60),(3.5,.25,70)],{37:q(1,3,v=62),36:q(0,2,v=76),70:q(0,.5,1,1.5,2,2.5,3,3.5,v=50),39:q(3,v=44)},vol={1:80},altos=0,tr=-3,arp=.5),
 'roma':lambda:musica('roma',208,*VIA3,[105,21,25,48,25,32],[(0,'r',.8),(2,'q',.5)],[(0,.25,74),(1,.25,60),(2,.25,70)],{54:q(0,2,v=78)+q(1,v=52),36:q(0,v=92)},comp=3,vol={0:96,1:80},altos=0,tr=2,viradas=False),
 'anos':lambda:musica('anos',126,*TEM,[81,80,90,89,81,38],[(.5,'r',.35),(1,'r',.25),(1.5,'o',.35),(2.5,'r',.35),(3,'r',.25),(3.5,'o',.35)],[(0,.5,66),(.75,.5,60),(1.5,.5,66),(2.5,.4,62),(3.25,.4,62)],{36:q(0,1,2,3,v=108),39:q(1,3,v=92),42:q(.25,.75,1.25,1.75,2.25,2.75,3.25,3.75,v=42),46:q(.5,1.5,2.5,3.5,v=60)},arp=.25,vol={0:84,1:80,4:42}),
 'torneio':lambda:musica('torneio',132,*TEM,[75,68,24,52,46,43],[(0,'r',.9),(1.5,'q',.4),(2,'r',.9),(3,'q',.8)],[(0,.4,74),(1,.3,60),(1.5,.3,64),(2,.4,70),(3,.3,62)],{41:q(0,1.5,2,v=100),45:q(1,3,v=74),54:q(0,1,2,3,v=56)+q(2.5,3.5,v=40)},arp=.5,rev=.55,altos=0),
 'futuro':lambda:musica('futuro',150,*TEM,[87,80,90,95,81,39],[(0,'r',.22),(.5,'r',.22),(.75,'o',.2),(1,'r',.22),(1.5,'r',.22),(2,'r',.22),(2.5,'q',.22),(3,'r',.22),(3.5,'o',.22)],[(0,.9,56),(1.5,.9,52),(3,.9,52)],{36:q(0,.75,2,2.75,v=106),38:q(1,3,v=98),42:q(0,.25,.5,.75,1,1.25,1.5,1.75,2,2.25,2.5,2.75,3,3.25,3.5,3.75,v=42)},arp=.25,vol={0:78,1:76,4:44},altos=0,tr=2),
 'selva':lambda:musica('selva',118,*TEM,[12,79,13,52,108,32],[(0,'r',.5),(1.5,'r',.4),(2,'q',.5),(3.5,'r',.4)],[(.5,.2,70),(1.25,.2,60),(2.5,.2,70),(3.25,.2,60)],{41:q(0,.75,2,2.75,v=108),45:q(1,3,3.5,v=92),64:q(.5,1.5,2.5,v=78),63:q(1.25,3.25,v=70),69:q(0,.5,1,1.5,2,2.5,3,3.5,v=46),58:q(3,v=44)},vol={0:112,1:92},tr=-2,rev=.5),
 'deserto':lambda:musica('deserto',124,'D5:.5 Eb5:.5 F#5:1 G5:.5 F#5:.5 Eb5:1 | D5:1 A5:1 G5:.5 F#5:.5 Eb5:1 | F#5:.5 G5:.5 A5:1 Bb5:.5 A5:.5 G5:1 | F#5:1 Eb5:.5 F#5:.5 D5:2 | A5:.5 Bb5:.5 C#6:1 D6:1 C#6:.5 Bb5:.5 | A5:1 G5:.5 A5:.5 F#5:2 | G5:.5 Bb5:.5 A5:.5 G5:.5 F#5:1 Eb5:1 | F#5:.5 Eb5:.5 C5:.5 Eb5:.5 D5:2','D6:1.5 C#6:.5 Bb5:1 A5:1 | G5:1 Bb5:1 D6:2 | Eb6:1 D6:.5 C6:.5 Bb5:1 G5:1 | A5:3 r:1 | D6:1.5 Eb6:.5 F#6:1 Eb6:1 | D6:1 Bb5:.5 D6:.5 G5:2 | Bb5:.5 A5:.5 G5:1 F#5:1 Eb5:1 | D5:1 F#5:1 A5:2','D D D D D D Gm D','Gm Gm Cm D D Gm Eb D',[68,104,25,48,46,32],[(0,'r',.5),(.5,'r',.3),(1.5,'q',.4),(2,'r',.5),(3,'q',.5)],[(1,.25,58),(2.5,.25,58),(3,.25,54)],{41:q(0,.5,2,v=104),37:q(1,1.5,3,v=78),70:q(0,.5,1,1.5,2,2.5,3,3.5,v=46),54:q(1,3,v=54),64:q(2.75,3.5,v=62)},rev=.5,altos=0,tr=2),
}
for n in sys.argv[1:] or M: M[n]()
