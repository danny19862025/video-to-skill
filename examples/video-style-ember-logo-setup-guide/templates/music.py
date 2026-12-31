import numpy as np,json,wave
m_=json.load(open('meta.json'));TOTAL=m_['TOTAL'];START={q['id']:q['at'] for q in m_['sc']}
sr=44100;N=int(TOTAL*sr);out=np.zeros((N+sr*6,2));rng=np.random.default_rng(9)
beat=60/100;bar=4*beat;f=lambda m:440*2**((m-69)/12)
def lp(x,c):
  X=np.fft.rfft(x);q=np.fft.rfftfreq(len(x),1/sr);return np.fft.irfft(X/np.sqrt(1+(q/c)**4),len(x))
def add(b,t,s,g=1,pan=0):
  i=int(t*sr)
  if i>=N:return
  s=s[:len(b)-i];b[i:i+len(s),0]+=s*g*(1-max(0,pan));b[i:i+len(s),1]+=s*g*(1+min(0,pan))
CH2=[(41,[57,60,64,69]),(43,[55,59,62,67]),(45,[57,60,64,67]),(40,[55,59,62,64])]
CH=[(45,[57,60,64,67]),(41,[57,60,64,69]),(36,[55,60,64,67]),(43,[55,59,62,69])]
pad=np.zeros_like(out);pl=np.zeros_like(out);dr=np.zeros_like(out);bs=np.zeros_like(out)
def padn(m,L):
  t=np.arange(int(L*sr))/sr;s=sum(np.sin(2*np.pi*f(m)*d*t+p)+.35*np.sin(4*np.pi*f(m)*d*t) for d,p in((1,0),(1.004,1),(.996,2)))
  return s*np.minimum(1,t/1.1)*np.minimum(1,(L-t)/1.3)
def pluck(m):
  t=np.arange(int(1.4*sr))/sr;return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(4*np.pi*f(m)*t)*np.exp(-t*9)+.15*np.sin(6*np.pi*f(m)*t)*np.exp(-t*16))*np.exp(-t*4.2)*np.minimum(1,t/.004)
t=np.arange(int(.35*sr))/sr;kick=np.sin(2*np.pi*(48*t+7*(1-np.exp(-t*28))))*np.exp(-t*11)
h=rng.normal(size=int(.09*sr));hat=(h-lp(h,6500))*np.exp(-np.arange(len(h))/sr*60)
r=rng.normal(size=int(.2*sr));rim=(lp(r,3500)-lp(r,900))*np.exp(-np.arange(len(r))/sr*32)
M0=4.4;nb=int((TOTAL-M0)/bar)+1;pat=[0,3,1,2,3,1,2,1]
for b in range(-1,nb):
  T0=M0+b*bar;root,ch=(CH2 if (b//8)%3==2 else CH)[b%4];late=T0>TOTAL-11;brk=any(START[k]-1<T0<START[k]+5 for k in('install','browser','connections','knob','check','privacy'))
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
# ---- ember intro sound: crackle, a rising pull, one metal click
fx=np.zeros_like(out);z=lambda s:np.arange(int(s*sr))/sr;ns=lambda s:rng.normal(size=int(s*sr))
def whoosh(at,L,g,hi=2600,pan=0):
  q=z(L);n=ns(L);e=np.sin(np.pi*q/L)**2;m=q/L;add(fx,max(0,at),((lp(n,hi)-lp(n,300))*(1-m)+(lp(n,hi*.45)-lp(n,120))*m)*e,g,pan)
def bell(at,m,g,d=2.2,pan=0):
  q=z(d*2);add(fx,at,(np.sin(2*np.pi*f(m)*q)+.35*np.sin(2*np.pi*f(m)*2.756*q)*np.exp(-q*5))*np.exp(-q*3.2/d)*np.minimum(1,q/.003),g,pan)
def crackle(a,b,rate,g):
  t=a
  while t<b:
    t+=rng.exponential(1/rate);n=int((.002+.006*rng.random())*sr);s=rng.normal(size=n)*np.exp(-np.arange(n)/n*5);add(fx,t,s,g*rng.random()**2,(rng.random()-.5)*1.4)
crackle(0,4.0,70,.5);crackle(3.2,4.1,160,.45)
q=z(4.1);add(fx,0,lp(ns(4.1),300)*np.minimum(1,q/.6)*np.minimum(1,(4.1-q)/.1),.07)
q=z(1.0);u=q;add(fx,3.15,(sum(np.sin(2*np.pi*np.cumsum(f(m)*(1+1.2*u**3))/sr) for m in(45,52,57))/3+lp(ns(1.0),2600)*u*1.6)*u**2*np.minimum(1,(1.0-q)/.02),.32)
def click3d(at,g):
  q=z(.5);add(fx,at,sum(np.sin(2*np.pi*k*q)*np.exp(-q*d) for k,d in((2140,34),(3370,46),(5230,60),(910,28)))*.25+lp(ns(.5),5200)*np.exp(-q*120)*.8,g)
  q=z(1.4);add(fx,at,np.sin(2*np.pi*np.cumsum(38+80*np.exp(-q*11))/sr)*np.exp(-q*3),g*1.3)
click3d(4.4,.55);whoosh(5.0,1.4,.1,5200);[bell(5.3+i*.08,m,.05,2.2,(i-1.5)/3) for i,m in enumerate((69,76,81,84))]
whoosh(6.5,1.1,.14);[bell(11.2+i*.16,m,.035,.8) for i,m in enumerate((69,72,76,79,81))]
at3={q_['id']:q_['at'] for q_ in m_['sc']}
click3d(at3['install']+1.75,.4);crackle(at3['browser']+.9,at3['browser']+4.4,60,.28);crackle(at3['connections']+.4,at3['connections']+3.4,60,.28)
for i in range(8):bell(at3['connections']+.7+(i+1)*2.6/8,(69,71,72,74,76,77,79,81)[i],.035,.6)
for i in range(14):add(fx,at3['knob']+.95+1.8*(.5-.5*np.cos(np.pi*(i+.5)/14)),c,.3)
whoosh(at3['check']+1,2,.09,4200);click3d(at3['check']+3.4,.36);[bell(at3['end']+.5+i*.09,m,.06,2.4) for i,m in enumerate((69,76,81,84))]
tap=lambda g_:lp(ns(.03),3000)*np.exp(-z(.03)*160)
for q_ in m_['sc']:
  A=q_['at'];q_['k']=='3d' and A>1 and whoosh(A-.2,1.0,.16,3000)
  for e in q_['ev']:
    T_=A+e[0]
    if e[1]=='click':add(fx,T_,c,.3)
    elif e[1] in('tap','key'):add(fx,T_,tap(1),.14,(rng.random()-.5)/3)
    elif e[1]=='type':
      for k in range(0,e[3]):add(fx,T_+k*e[4],tap(1),.10+.05*rng.random(),(k%5-2)/12)
    elif e[1]=='pop':bell(T_,77,.035,.6)
    elif e[1]=='chime':[bell(T_+i*.09,m,.06,2.2) for i,m in enumerate((72,77,81,84))]

out[:int(M0*sr)]*=.35;out+=fx
out=out[:N];q=np.arange(N)/sr;out*=(np.minimum(1,q/.25)*np.minimum(1,(TOTAL-q)/3.5))[:,None]
out=np.tanh(out/np.abs(out).max()*1.1)*.85
w=wave.open('music.wav','wb');w.setnchannels(2);w.setsampwidth(2);w.setframerate(sr);w.writeframes((out*32767).astype('<i2').tobytes())
