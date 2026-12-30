import numpy as np,json,wave
m_=json.load(open('meta.json'));TOTAL=m_['TOTAL'];START={q['id']:q['at'] for q in m_['sc']}
sr=44100;N=int(TOTAL*sr);out=np.zeros((N+sr*6,2));rng=np.random.default_rng(4)
beat=60/92;bar=4*beat;f=lambda m:440*2**((m-69)/12)
def lp(x,c):
  X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/np.sqrt(1+(q/c)**4),len(x))
def add(b,t,s,g=1,pan=0):
  i=int(t*sr)
  if i>=N:return
  s=s[:len(b)-i];b[i:i+len(s),0]+=s*g*(1-max(0,pan));b[i:i+len(s),1]+=s*g*(1+min(0,pan))
CH2=[(38,[57,60,65,69]),(45,[55,60,64,69]),(46,[58,62,65,69]),(43,[55,58,62,65])]
CH=[(41,[57,60,64,67]),(45,[55,60,64,69]),(38,[57,60,65,69]),(43,[55,59,62,69])]
pad=np.zeros_like(out);pl=np.zeros_like(out);dr=np.zeros_like(out);bs=np.zeros_like(out)
def padn(m,L):
  t=np.arange(int(L*sr))/sr;s=sum(np.sin(2*np.pi*f(m)*d*t+p)+.35*np.sin(4*np.pi*f(m)*d*t) for d,p in((1,0),(1.004,1),(.996,2)))
  return s*np.minimum(1,t/1.1)*np.minimum(1,(L-t)/1.3)
def pluck(m):
  t=np.arange(int(1.4*sr))/sr;return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(4*np.pi*f(m)*t)*np.exp(-t*9)+.15*np.sin(6*np.pi*f(m)*t)*np.exp(-t*16))*np.exp(-t*4.2)*np.minimum(1,t/.004)
t=np.arange(int(.35*sr))/sr;kick=np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*28))))*np.exp(-t*11)
h=rng.normal(size=int(.09*sr));hat=(h-lp(h,6500))*np.exp(-np.arange(len(h))/sr*60)
r=rng.normal(size=int(.2*sr));rim=(lp(r,3500)-lp(r,900))*np.exp(-np.arange(len(r))/sr*32)
M0=24.0;nb=int((TOTAL-M0)/bar)+1;pat=[0,2,1,3,2,1,3,2]
for b in range(-5,nb):
  T0=M0+b*bar;root,ch=(CH2 if (b//8)%3==2 else CH)[b%4];late=T0>TOTAL-11;brk=any(START[k]-1<T0<START[k]+5 for k in('warn','iso','check','open','stage','first','fix'))
  for i,m in enumerate(ch):add(pad,T0,padn(m,bar+1.2),.05,(-.4,.4,-.2,.2)[i])
  if b>=1 or b<0:
    for i in range(8):
      if late and i%2:continue
      add(pl,T0+i*beat/2,pluck(ch[pat[(i+b*3)%8]]+12),.085*(1 if i%2==0 else .7),(-.45,.45)[i%2])
  if (b>=2 or b<0) and not late:
    x=np.arange(int(beat*1.8*sr))/sr;note=lambda m:(np.sin(2*np.pi*f(m)*x)+.25*np.sin(4*np.pi*f(m)*x))*np.exp(-x*1.8)*np.minimum(1,x/.01)
    add(bs,T0,note(root),.17);add(bs,T0+2.5*beat,note(root),.12)
    if not brk:
      for i in(0,2.5):add(dr,T0+i*beat,kick,.3)
      for i in(1,3):add(dr,T0+i*beat,rim,.11)
      for i in range(8):add(dr,T0+(i/2+(.04 if i%2 else 0))*beat,hat,.035 if i%2 else .02,.25)
d=int(.75*beat*sr);e=pl.copy()
for k in range(1,5):e[d*k:]+=pl[:-d*k][:,::(-1)**k]*.42**k
out+=pad+e+bs+dr
c=lp(rng.normal(size=int(.03*sr)),4200)*np.exp(-np.arange(int(.03*sr))/sr*190)
# ---- swarm intro sound design
fx=np.zeros_like(out);z=lambda s:np.arange(int(s*sr))/sr;ns=lambda s:rng.normal(size=int(s*sr))
def whoosh(at,L,g,hi=2600,pan=0):
  q=z(L);n=ns(L);e=np.sin(np.pi*q/L)**2;m=q/L;add(fx,at,((lp(n,hi)-lp(n,300))*(1-m)+(lp(n,hi*.45)-lp(n,120))*m)*e,g,pan)
def bell(at,m,g,d=2.2,pan=0):
  q=z(d*2);add(fx,at,(np.sin(2*np.pi*f(m)*q)+.35*np.sin(2*np.pi*f(m)*2.756*q)*np.exp(-q*5))*np.exp(-q*3.2/d)*np.minimum(1,q/.003),g,pan)
add(fx,0,lp(ns(9),240)*np.minimum(1,z(9)/.5)*np.minimum(1,(9-z(9))/.15),.05)
add(fx,1.0,c,.35)
for i in range(26):t_=2.35+i*.215-max(0,i-12)*.035;add(fx,t_+.3,c,.3,((i*7)%9-4)/8);bell(t_+.3,(65,69,72,76,77,81,84,88)[(i*3)%8],.018,.35,((i*5)%9-4)/8)
for k in range(91):
  p=((k+1)/91)**(1/1.7);add(fx,2.3+5.8*p,c,.07,(k%7-3)/4)
q=z(6.6);u=q/6.6;add(fx,2.3,(sum(np.sin(2*np.pi*np.cumsum(f(m)*(1+.5*u**3))/sr) for m in(41,53,60))/3+lp(ns(6.6),1800)*u**2*1.5)*u**2.2*np.minimum(1,(6.6-q)/.05),.17)
q=z(1.6);add(fx,9.05,np.sin(2*np.pi*np.cumsum(34+75*np.exp(-q*9))/sr)*np.exp(-q*2.6),.75);add(fx,9.05,lp(ns(.9),5200)*np.exp(-z(.9)*6),.2)
for i in range(28):add(fx,9.45+i*1.35/28,lp(ns(.035),3200)*np.exp(-z(.035)*150),.3 if i%5 else .2,(i%5-2)/10)
add(fx,11.62,c,.5);whoosh(11.6,.9,.3);whoosh(14.0,1.1,.42)
for i in range(6):whoosh(14.9+i*.62,.7,.12,2000,(-.6,.6)[i%2])
q=z(1.2);add(fx,18.4,np.sin(2*np.pi*np.cumsum(38+60*np.exp(-q*10))/sr)*np.exp(-q*3.4),.55)
for i,m in enumerate((65,69,72,76,77,81,84,88,89,93)):bell(18.45+i*.12,m,.04,1.6,(i%5-2)/3)
whoosh(18.4,2.2,.2,5200);whoosh(20.65,.8,.2)
for i,m in enumerate((72,77,81,84)):bell(21.65+i*.07,m,.075,2.4,(i-1.5)/3)
bell(22.15,89,.05,1.4);whoosh(22.8,1.2,.14)
tap=lambda g_:lp(ns(.03),3000)*np.exp(-z(.03)*160)
for q_ in m_['sc']:
  A=q_['at'];whoosh(A-.15,.7,.05,1800)
  for e in q_['ev']:
    T_=A+e[0]
    if e[1]=='click':add(fx,T_,c,.3)
    elif e[1]=='pop':bell(T_,77,.035,.6)
    elif e[1]=='chime':[bell(T_+i*.09,m,.06,2.2) for i,m in enumerate((72,77,81,84))]
    elif e[1]=='warn':[bell(T_+i*.16,m,.05,.8) for i,m in enumerate((69,65))]
    elif e[1]=='key':
      for k in range(0,e[2],2):add(fx,T_+k/e[3]+rng.random()*.015,tap(1),.10+.05*rng.random(),(k%5-2)/12)
out[:int((M0+.5)*sr)]*=.62;out+=fx
out=out[:N];q=np.arange(N)/sr;out*=(np.minimum(1,q/1.2)*np.minimum(1,(TOTAL-q)/3.5))[:,None]
out=np.tanh(out/np.abs(out).max()*1.1)*.85
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes())
