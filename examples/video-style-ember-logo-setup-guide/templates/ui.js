// Shared numbers, easing and flat drawing.
export const W=1920,H=1080,CORAL='#de725a',INK='#f7f3ee',INK2='#c4bab2',TEAL='#2dd4bf';
export const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),L=(a,b,t)=>a+(b-a)*t,P=(a,b,t)=>cl((t-a)/(b-a)),S=(a,b,t)=>{t=P(a,b,t);return t*t*t*(t*(6*t-15)+10)},EO=(a,b,t)=>{t=P(a,b,t);return t>=1?1:1-2**(-10*t)},EI=(a,b,t)=>P(a,b,t)**3;
export const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const F=(w,s,f='Tight')=>`${w} ${s}px ${f}`,rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)},cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
export const T=(c,s,x,y,f,col,al='left',sp=0)=>{c.font=f;c.letterSpacing=sp+'px';c.fillStyle=col;c.textAlign=al;c.textBaseline='middle';c.fillText(s,x,y);c.textAlign='left';c.letterSpacing='0px'};
export const wrap=(c,s,x,y,w,lh,f,col,al)=>{c.font=f;let l='';for(const q of s.split(' ')){c.font=f;if(l&&c.measureText(l+' '+q).width>w){T(c,l,x,y,f,col,al);y+=lh;l=q}else l=l?l+' '+q:q}T(c,l,x,y,f,col,al);return y};
export const lift=(c,a,f,d=30)=>{if(a<=0)return;c.save();c.globalAlpha*=a;c.translate(0,(1-a)*d);f();c.restore()};
// the real icon, from packaging/downloadfast.svg
export function logo(c,x,y,z){c.save();c.translate(x-32*z,y-32*z);c.scale(z,z);const g=c.createLinearGradient(2,2,62,62);g.addColorStop(0,'#2dd4bf');g.addColorStop(1,'#0f766e');c.fillStyle=g;rr(c,2,2,60,60,15);c.fill();c.strokeStyle='#ecfeff';c.lineWidth=5;c.lineCap=c.lineJoin='round';c.stroke(new Path2D('M13 16C25 16 27 32 38 32M13 48C25 48 27 32 38 32M38 32H51M46 25L53 32L46 39'));c.restore()}
export function store(c,x,y,z=1){c.save();c.translate(x,y);c.scale(z,z);c.fillStyle='#f7f3ee';rr(c,-330,-50,660,100,50);c.fill();[['#F25022',0,0],['#7FBA00',1,0],['#00A4EF',0,1],['#FFB900',1,1]].forEach(([k,i,j])=>{c.fillStyle=k;c.fillRect(-286+i*24,-23+j*24,22,22)});T(c,'Available on Microsoft Store',-222,2,F(700,41),'#1b1513');c.restore()}
export const pill=(c,s,x,y,z=1)=>{c.save();c.translate(x,y);c.scale(z,z);c.font=F(800,78);const w=Math.max(330,c.measureText(s).width+96);c.shadowColor='rgba(222,114,90,.45)';c.shadowBlur=50;c.fillStyle=CORAL;rr(c,-w/2,-62,w,124,62);c.fill();c.shadowBlur=0;T(c,s,0,4,F(800,78),'#fff','center',-2);c.restore()};
export const fonts=()=>Promise.all([500,600,700,800].flatMap(w=>[document.fonts.load(F(w,20)),document.fonts.load(F(w,20,'Mono'))]));
