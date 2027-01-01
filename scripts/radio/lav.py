"""Laver de fem sange til bilradioen i /koer/. Alt er syntetiseret her: ingen optagelser.
Fire melodier er så gamle, at ophavsretten er udløbet (Beethoven, Chopin x 2, Auld Lang Syne). Bænkebluesen er skrevet til siden.
Kør: python3 scripts/radio/lav.py   (kræver numpy, scipy og ffmpeg)"""
import numpy as np, subprocess, sys
from scipy.signal import butter, sosfilt, fftconvolve
from multiprocessing import Pool
SR=32000; rng=np.random.default_rng(17)
N={n:i for i,n in enumerate(['C','C#','D','D#','E','F','F#','G','G#','A','A#','B'])}; N.update({'Db':1,'Eb':3,'Gb':6,'Ab':8,'Bb':10,'B#':0})
def hz(n): return 440*2**((N[n[:-1]]+12*(int(n[-1])+(n[:-1]=='B#'))-57)/12)
def klaver(f,d,v):
    d=min(d+1.6,7); t=np.arange(int(d*SR))/SR; o=np.zeros_like(t)
    for k in range(1,11):
        fk=f*k*np.sqrt(1+.00035*k*k)
        if fk>9000: break
        o+=np.sin(2*np.pi*fk*t+k)*k**-1.35*np.exp(-t*(.55+f/900)*(1+.35*k))
    a=np.minimum(1,t/.006); return o*a*np.minimum(1,(d-t)/.5)*v*.5
def stryger(f,d,v):
    d+=.5; t=np.arange(int(d*SR))/SR; o=np.zeros_like(t)
    for c in(-.003,.0,.0035):
        ph=2*np.pi*f*(1+c)*t+.05*f/440*np.sin(2*np.pi*5.1*t)*np.minimum(1,t/.6)*4
        for k in range(1,9): o+=np.sin(k*ph+c*900)*k**-1.5
    return o*np.minimum(1,t/.22)*np.minimum(1,(d-t)/.45)*v*.11
def harmonika(f,d,v):
    t=np.arange(int((d+.12)*SR))/SR; o=np.zeros_like(t); g=f*2**(-.6*np.exp(-t*14)/12)
    ph=2*np.pi*np.cumsum(g)/SR+.06*np.sin(2*np.pi*5.6*t)*np.clip((t-.25)*3,0,1)*3
    for k in range(1,12): o+=np.sin(k*ph)*k**-1.05*(1 if k%2 else .7)
    return o*np.minimum(1,t/.05)*np.minimum(1,(d+.12-t)/.11)*(1+.18*np.sin(2*np.pi*5.6*t))*v*.14
def guitar(f,d,v):
    n=round(SR/f+.5); m=int((d+1.2)*SR); b=np.convolve(rng.uniform(-1,1,n),[.3,.4,.3],'same'); o=np.empty(m); o[:n]=b; i=n
    while i<m:
        e=min(i+n-1,m); o[i:e]=.4975*(o[i-n:e-n]+o[i-n+1:e-n+1]); i=e
    return o*np.minimum(1,np.arange(m)[::-1]/SR/.4)*v*.8
def spilledaase(f,d,v):
    t=np.arange(int(3*SR))/SR; return sum(np.sin(2*np.pi*f*k*t)*a*np.exp(-t*q) for k,a,q in((1,1,1.6),(3.01,.22,4),(5.4,.1,9)))*np.minimum(1,t/.003)*np.minimum(1,(3-t)/.3)*v*.45
class Spor:
    def __init__(s,sek): s.L=int(sek*SR); s.b=np.zeros(s.L)
    def n(s,ins,note,t,d,v=1.):
        o=ins(hz(note),d,v*rng.uniform(.93,1.03)); i=int(max(0,t+rng.normal(0,.006))*SR)%s.L
        while len(o): # halen fortsætter i begyndelsen, så sangen kan gentages uden hul
            k=min(len(o),s.L-i); s.b[i:i+k]+=o[:k]; o=o[k:]; i=0
def maaneskin():
    q=1.16; s=Spor(9*4*q); T=[['G#3','C#4','E4']]*4,[['G#3','C#4','E4']]*4,[['A3','C#4','E4']]*2+[['A3','D4','F#4']]*2,[['G#3','B#3','F#4'],['G#3','C#4','E4'],['G#3','C#4','D#4'],['F#3','B#3','D#4']],[['E3','G#3','C#4']]*4,[['G#3','D#4','F#4']]*4,[['G#3','C#4','E4']]*2+[['A3','C#4','F#4']]*2,[['G#3','B3','E4']]*2+[['A3','B3','D#4']]*2,[['G#3','B3','E4']]*4
    B=[('C#',4,0)],[('B',4,-1)],[('A',2,-1),('F#',2,-1)],[('G#',4,-1)],[('C#',4,0)],[('B#',4,-1)],[('C#',2,0),('F#',2,-1)],[('B',4,-1)],[('E',4,0)]
    for m in range(9):
        for b in range(4):
            for k in range(3): s.n(klaver,T[m][b][k],(m*4+b+k/3)*q,q*.9,.34)
        t=m*4
        for n,d,o in B[m]: s.n(klaver,n+str(2+o),t*q,d*q,.6); s.n(klaver,n+str(3+o),t*q,d*q,.4); t+=d
    for n,t,d in[('G#4',19,.75),('G#4',19.75,.25),('G#4',20,3),('G#4',23,.75),('G#4',23.75,.25),('G#4',24,2),('A4',26,2),('G#4',28,2),('F#4',30,1),('B4',31,1),('E4',32,3)]: s.n(klaver,n,t*q,d*q*1.3,.95); s.n(stryger,n,t*q,d*q,.35)
    return s.b
def soergemarch():
    q=1.05; s=Spor(8*4*q)
    for m in range(8):
        for b in range(4):
            for n in(['Bb1','F2','Db3'] if b%2==0 else ['Bb1','Gb2','Bb2']): s.n(klaver,n,(m*4+b)*q,q*.9,.5)
    A=[('Bb3',0,1),('Bb3',1,.75),('Bb3',1.75,.25),('Bb3',2,2)]; B=[('Db4',0,.75),('C4',.75,.25),('C4',1,.75),('Bb3',1.75,.25),('Bb3',2,.75),('A3',2.75,.25),('Bb3',3,1)]
    for r,ins in((0,None),(4,stryger)):
        for m,p in enumerate((A,A,A,B)) if r==0 else enumerate((A,B,A,B)):
            for n,t,d in p:
                s.n(klaver,n,((r+m)*4+t)*q,d*q,.9)
                if ins: s.n(ins,n[:-1]+str(int(n[-1])+1),((r+m)*4+t)*q,d*q,.5)
    return s.b
def praeludium():
    q=.98; s=Spor(12*4*q); C=['G3 B3 E4','G3 B3 E4','F#3 B3 E4','F#3 A3 E4','F3 A3 E4','F3 A3 D#4','E3 A3 D#4','E3 A3 D4','E3 G#3 D4','E3 G3 D4','E3 G3 C#4','E3 F#3 C#4','E3 F#3 C4','D#3 F#3 C4','D3 F#3 C4','D3 F3 B3','D3 E3 B3','C3 E3 A3','C3 E3 A3','B2 E3 A3','B2 D#3 A3','B2 D#3 A3','E3 G3 B3','E3 G3 B3']
    for i,c in enumerate(C):
        for k in range(4):
            for n in c.split(): s.n(klaver,n,(i*2+k/2)*q,q*.5,.26)
    M=[('B4',3),('C5',1)]*3+[('B4',3),('Bb4',1)]+[('A4',3),('B4',1)]*3+[('A4',2),('G#4',1),('B4',1)]+[('F#4',3),('A4',1),('F#4',3),('E4',1),('F#4',3),('D#4',1),('E4',4)]
    t=0
    for n,d in M: s.n(klaver,n,t*q,d*q*1.2,.95); s.n(stryger,n,t*q,d*q,.42); t+=d
    assert t==48; return s.b
def nytaar():
    q=.74; s=Spor(64*q); F,C,Bb='F2 C3 A3','C2 G2 E3','A#1 F2 D3'
    M=[('F4',1.5),('F4',.5),('F4',1),('A4',1),('G4',1.5),('F4',.5),('G4',1),('A4',1),('F4',1.5),('F4',.5),('A4',1),('C5',1),('D5',3),('D5',1),('C5',1.5),('A4',.5),('A4',1),('F4',1),('G4',1.5),('F4',.5),('G4',1),('A4',1),('F4',1.5),('D4',.5),('D4',1),('C4',1),('F4',3),('D5',1)]
    M2=[('C5',1.5),('A4',.5),('A4',1),('F4',1),('G4',1.5),('F4',.5),('G4',1),('D5',1),('C5',1.5),('A4',.5),('A4',1),('C5',1),('D5',3),('D5',1),('C5',1.5),('A4',.5),('A4',1),('F4',1),('G4',1.5),('F4',.5),('G4',1),('A4',1),('F4',1.5),('D4',.5),('D4',1),('C4',1),('F4',3),('C4',1)]
    t=0
    for n,d in M+M2:
        s.n(spilledaase,n[:-1]+str(int(n[-1])+1),t*q,d*q,.8)
        if t>=32: s.n(stryger,n,t*q,d*q,.6)
        t+=d
    assert t==64
    for m,c in enumerate([F,C,F,Bb,F,C,Bb,F]*2):
        c=c.split()
        for b in range(4): s.n(spilledaase,c[[0,1,2,1][b]][:-1]+str(int(c[[0,1,2,1][b]][-1])+1),(m*4+b)*q,q,.34)
        for n in c: s.n(stryger,n,m*4*q,4*q,.28)
    return s.b
def baenk():
    q=.98; s=Spor(12*4*q); A,D,E=['A2','E3','A3','C4','E4'],['D2','A2','D3','F3','A3'],['E2','B2','E3','G#3','D4']
    for m,c in enumerate([A,D,A,A,D,D,A,A,E,D,A,E]):
        for b in range(4):
            s.n(guitar,c[0] if b%2==0 else c[1],(m*4+b)*q,q,.75); s.n(guitar,c[2+b%3],(m*4+b+1/3)*q,q*.6,.3); s.n(guitar,c[3],(m*4+b+2/3)*q,q*.6,.42)
    L=[('E4',0,1.6),('G4',1.67,.3),('A4',2,1.7),('G4',4,.6),('E4',4.67,.3),('D4',5,.6),('C4',5.67,.3),('A3',6,1.8),('C4',9,.6),('D4',9.67,.3),('E4',10,2),
       ('A4',16,1.6),('C5',17.67,.3),('A4',18,1.5),('G4',20,.6),('E4',20.67,.3),('D4',21,.9),('E4',22,1.8),('C4',25,.6),('D4',25.67,.3),('C4',26,.6),('A3',26.67,2.2),
       ('B4',32,1.6),('G#4',33.67,.3),('E4',34,1.6),('A4',36,.6),('F4',36.67,.3),('D4',37,2.2),('E4',40,.6),('D4',40.67,.3),('C4',41,.6),('B3',41.67,.3),('A3',42,1.9),('B3',45,.6),('G#3',45.67,.3),('E4',46,1.6)]
    for n,t,d in L: s.n(harmonika,n,t*q,d*q,.9)
    return s.b
def faerdig(a):
    navn,f,rum=a; b=globals()[f](); n=len(b); ir=rng.normal(size=int(1.9*SR))*np.exp(-np.arange(int(1.9*SR))/SR*3.4); ir=sosfilt(butter(1,2600,fs=SR,output='sos'),ir); ir/=np.sqrt((ir**2).sum())
    w=fftconvolve(np.tile(b,2),ir)[n:2*n]; b=b+w*rum
    b=sosfilt(butter(2,[130,6500],'band',fs=SR,output='sos'),np.tile(b,2))[n:]; b=np.tanh(b/np.percentile(np.abs(b),99.7)*1.1)*.8
    k=np.zeros(n); i=rng.integers(0,n,int(n/SR*5)); k[i]=rng.uniform(-.1,.1,len(i)); b+=sosfilt(butter(1,[500,4500],'band',fs=SR,output='sos'),k)+rng.normal(size=n)*.0018
    r=subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k',f'assets/radio/{navn}.mp3'],input=b.astype('f4').tobytes()); return navn,round(n/SR,1),r.returncode,round(float(np.sqrt((b**2).mean())),3),round(float(np.abs(b).max()),2)
if __name__=='__main__':
    with Pool(5) as p:
        for r in p.imap(faerdig,[('maaneskin','maaneskin',.35),('soergemarch','soergemarch',.45),('praeludium','praeludium',.35),('nytaar','nytaar',.4),('baenk','baenk',.3)]): print(*r)
