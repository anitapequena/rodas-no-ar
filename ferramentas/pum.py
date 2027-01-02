# efeito do fim da pista do intestino, feito de raiz
import numpy as np, wave, subprocess
R=44100; n=int(R*.75); t=np.arange(n)/R; rng=np.random.default_rng(4)
f=92+34*np.sin(t*9)-38*t+rng.normal(0,1,n).cumsum()/np.sqrt(n)*9
fase=np.cumsum(f)/R; x=np.tanh(4*(np.mod(fase,1)**3*2-.6))*(.75+.25*np.sin(2*np.pi*27*t))
k=np.hanning(36); k/=k.sum(); x=np.convolve(x,k,'same')+.05*rng.normal(0,1,n)
x*=np.minimum(1,t/.015)*np.clip((.75-t)/.25,0,1); x=x/abs(x).max()*.85
w=wave.open('/tmp/pum.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(R); w.writeframes((x*32767).astype('<i2').tobytes()); w.close()
subprocess.run(['ffmpeg','-loglevel','error','-y','-i','/tmp/pum.wav','-b:a','96k','../som/pum.mp3'],check=True)
