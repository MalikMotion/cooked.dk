"""Laver bilhornet i /koer/. To toner som i et rigtigt horn, syntetiseret her.
Kør: python3 scripts/radio/dyt.py   (kræver numpy, scipy og ffmpeg). Tiderne er de samme som HORN i assets/koe.js."""
import numpy as np, subprocess
from scipy.signal import butter, sosfilt
SR=32000
HORN=[[(0,.16)],[(0,.13),(.24,.15)],[(0,.9)],[(0,.12),(.2,.12),(.4,.55)]]
def tryk(d):
    t=np.arange(int((d+.09)*SR))/SR; o=np.zeros_like(t)
    for f in(415,523):
        g=f*(1-.05*np.exp(-t*45)); ph=2*np.pi*np.cumsum(g)/SR
        o+=np.tanh(2.2*np.sin(ph)+.7*np.sin(2*ph+.5))+.25*np.sin(3*ph)
    return o*np.minimum(1,t/.012)*np.clip((d+.09-t)/.09,0,1)**1.5
for i,m in enumerate(HORN):
    b=np.zeros(int((m[-1][0]+m[-1][1]+.25)*SR))
    for s,d in m:
        k=tryk(d); a=int(s*SR); b[a:a+len(k)]+=k
    b=sosfilt(butter(2,[280,4200],'band',fs=SR,output='sos'),b); b*=.38/np.abs(b).max()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-f','f32le','-ar',str(SR),'-ac','1','-i','-','-b:a','56k',f'assets/radio/dyt{i+1}.mp3'],input=b.astype('f4').tobytes(),check=True)
