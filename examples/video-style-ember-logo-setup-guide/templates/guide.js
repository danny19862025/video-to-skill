// Timeline: ember intro, five numbered steps (a 3D prop, then real app recordings), privacy, end.
import {W,H,CORAL,INK,INK2,TEAL,cl,L,P,S,EO,EI,F,rr,cv,T,wrap,lift,logo,store,pill} from './ui.js';
import {stage,pullAt} from './stage.js';
export const REC=await(await fetch('rec.json')).json();const t0=REC.t0[0],MK=Object.fromEntries(REC.mk.map(([a,n])=>[n,a-t0]));
export const STEPS=['Install it','Connect your browser','Add a download','Set your pace','Check and tidy'];
// app scenes: [id, step, length, screen a|b, clip start, [[time,zoom,x,y]...] camera, [[time,headline,subline]...] captions, rings]
const FULL=[1,600,390],o=(n,d=0)=>MK[n]+d;
const list=[
{k:'3d',id:'intro',len:14},
{k:'3d',id:'install',step:1,len:4.8,h:'Free on Windows and Linux',s:'no account needed'},
{k:'card',id:'ways',step:1,len:10.5},
{k:'card',id:'linux',step:1,len:8.6},
{k:'app',id:'open',step:1,len:4.4,at_:o('open',.1),cam:[[0,...FULL]],cap:[[0,'This is the whole app','Your list, the file types, and one bar of buttons']]},
{k:'3d',id:'browser',step:2,len:4.8,h:'Browser to app',s:'one click, and the download moves over'},
{k:'app',id:'ext',step:2,len:9.6,at_:o('ext',.2),cam:[[0,1.15,760,500],[1.5,1.62,600,340],[4.4,1.75,600,420]],cap:[[0,'Settings, then Browser extension','Pick your browser and its store page opens'],[4.6,'Chrome, Edge or Firefox','Brave and Opera use the Chrome one']]},
{k:'app',id:'hand',step:2,len:5.6,scr:'b',at_:o('hand',.1),cam:[[0,1.12,640,330],[2.6,1.75,880,560]],cap:[[0,'Click Download as usual','A real browser, on a test page made for this video'],[2.7,'Sent to Download Fast','The extension hands it over']]},
{k:'app',id:'handapp',step:2,len:5,at_:o('handapp',.2),cam:[[0,1.39,760,280]],cap:[[0,'And it is already running','If the app can’t take it, your browser keeps the download']]},
{k:'3d',id:'connections',step:3,len:4.6,h:t=>`${cl(Math.ceil(P(.7,3.3,t)*8),1,8)} of 8`,s:'connections working on one file'},
{k:'app',id:'add',step:3,len:12.2,at_:o('add',.2),cam:[[0,1.1,560,420],[1.1,1.6,510,330],[4,1.7,640,440],[6.2,1.39,760,280]],cap:[[0,'Press + and paste a link','Or press Ctrl + N'],[4,'8 connections by default','You can choose from 1 to 32'],[6.7,'It starts right away','Name, size, speed and time left']]},
{k:'app',id:'race',step:3,len:12,at_:o('race',.3),cam:[[0,1.39,760,280]],cap:[[0,'Same file, 1 connection or 8','On our test server, each connection gets 1 MiB a second'],[6.4,'8 connections, 8 times the speed','Real gains depend on your line and the website']]},
{k:'app',id:'pause',step:3,len:8.8,at_:o('pause',.1),cam:[[0,1.39,760,280],[1.4,1.12,600,420],[5.6,1.39,760,280]],cap:[[0,'Pause when you like','It turns amber and keeps what it has'],[4.3,'Then carry on','No need to start again']]},
{k:'app',id:'reopen',step:3,len:5.6,at_:o('reopen',.1),cam:[[0,1.39,760,280]],cap:[[0,'Close it, open it, it continues','Progress is saved every second']]},
{k:'3d',id:'knob',step:4,len:4.6,h:'Your speed, your hours',s:'so other things online stay smooth'},
{k:'app',id:'many',step:4,len:7.8,at_:o('many',.2),cam:[[0,1.1,560,420],[1,1.6,500,300],[4,1.39,760,280]],cap:[[0,'Paste many links at once','One link on each line'],[4.2,'Three run, the rest wait','You choose how many run together']]},
{k:'app',id:'order',step:4,len:5.2,at_:o('order',.1),cam:[[0,1.3,660,360],[1.4,1.12,600,440]],cap:[[0,'Move one up the queue','Select it, then press the up arrow']]},
{k:'app',id:'limit',step:4,len:10.3,at_:o('limit',.1),cam:[[0,1.12,700,420],[1.1,1.75,640,350],[5,1.39,760,280]],cap:[[0,'Set a speed limit','2M means 2 MiB a second'],[5.2,'All downloads share it','The total settles at about 2 MiB a second']]},
{k:'app',id:'window',step:4,len:8.2,at_:o('window',.2),cam:[[0,1.12,700,420],[1,1.8,580,420]],cap:[[0,'Or download only at night','Pick the hours, and the queue waits for them']]},
{k:'3d',id:'check',step:5,len:4.9,h:'Is the file complete?',s:'a checksum tells you'},
{k:'app',id:'sha',step:5,len:8.4,at_:o('sha',.3),cam:[[0,1.12,560,420],[1,1.65,560,440],[6,1.39,760,280]],cap:[[0,'Paste the SHA-256','Many sites print it next to the download'],[6,'It is checked at the end','Done means every byte matched']]},
{k:'app',id:'bad',step:5,len:5.4,at_:o('bad',1.9),cam:[[0,1.39,760,280]],cap:[[0,'A changed file is stopped','The checksum did not match, so it says Failed']]},
{k:'app',id:'types',step:5,len:7.2,at_:o('types',.2),cam:[[0,1.3,480,300]],cap:[[0,'Find files by type','Video, music, documents and more']]},
{k:'app',id:'sort',step:5,len:4.8,at_:o('sort',.5),cam:[[0,1.12,700,420],[.7,1.8,600,290]],cap:[[0,'Or sort them into folders','One switch, and each type gets its own folder']]},
{k:'app',id:'themes',step:5,len:14.8,at_:o('themes',.1),cam:[[0,1.3,600,330],[11.7,1.05,600,390]],cap:[[0,'Make it yours','Dark, light, or your own colors'],[12.1,'Ready','That is all five steps']]},
{k:'card',id:'privacy',len:7.6},
{k:'3d',id:'end',len:9.5},
];
export const XF=.5;{let t=0;for(const s of list){s.at=t;t+=s.len-XF}}export const SC=list,TOTAL=list.at(-1).at+list.at(-1).len;
// ---- recorded frames
const IM=new Map,NM=(s,f)=>`cap/${s}${String(f).padStart(5,'0')}.jpg`;
const get=k=>{if(!IM.has(k))IM.set(k,fetch(k).then(r=>{if(!r.ok)throw Error(k);return r.blob()}).then(createImageBitmap).then(b=>{IM.set(k,b);return b}));return IM.get(k)};
const fr=(s,t)=>{const b=s.scr=='b';return NM(b?'b':'a',Math.floor((s.at0+t-(b?10:0))*30+1e-4)+1)};list.forEach(s=>s.at0=s.k=='app'?s.at_:0);
export const prep=async t=>{const ks=list.filter(s=>s.k=='app'&&t>=s.at-.05&&t<=s.at+s.len+.05).map(s=>fr(s,cl(t-s.at,0,s.len-.02)));await Promise.all(ks.map(get));for(const [k,v] of IM)if(IM.size>4&&!ks.includes(k)){v.close?.();IM.delete(k)}};
// ---- cursor and events from the recording
const EV=REC.ev.map(e=>({t:e[0]-t0,d:e[1],k:e[2],x:e[3],y:e[4],n:e[5],dl:e[6]})),PT={1:EV.filter(e=>e.d==1),2:EV.filter(e=>e.d==2)};
const curs=(d,t)=>{const a=PT[d];let i=a.findLastIndex(e=>e.t<=t);if(i<0)return[a[0].x,a[0].y];const n=a[i+1];if(!n||n.t-a[i].t>.2)return[a[i].x,a[i].y];const u=(t-a[i].t)/Math.max(.001,n.t-a[i].t);return[L(a[i].x,n.x,u),L(a[i].y,n.y,u)]};
for(const s of list)if(s.k=='app'){const d=s.scr=='b'?2:1;s.ev=EV.filter(e=>e.d==d&&e.t>=s.at0&&e.t<s.at0+s.len-.3&&/click|type|key/.test(e.k)).map(e=>[e.t-s.at0,e.k,0,e.n||0,e.dl||0])}
else s.ev={ways:[[.5,'pop'],[2.6,'pop']],linux:[[.5,'pop']],privacy:[[.5,'pop'],[1.2,'pop'],[1.9,'pop']]}[s.id]||[];
// ---- backdrop, monitor
const bg=cv(W,H);{const c=bg.getContext('2d');let g=c.createRadialGradient(960,760,40,960,560,1250);g.addColorStop(0,'#2b1c18');g.addColorStop(.5,'#150e0d');g.addColorStop(1,'#070505');c.fillStyle=g;c.fillRect(0,0,W,H);g=c.createRadialGradient(960,1000,10,960,1000,900);g.addColorStop(0,'rgba(222,114,90,.26)');g.addColorStop(1,'rgba(222,114,90,0)');c.fillStyle=g;c.fillRect(0,0,W,H)}
const MX=330,MY=118,MW=1260,MH=760; // the monitor's glass
const bezel=cv(W,H);{const c=bezel.getContext('2d'),b=16;c.save();c.shadowColor='rgba(0,0,0,.8)';c.shadowBlur=70;c.shadowOffsetY=30;let g=c.createLinearGradient(0,MY-b,0,MY+MH+b);for(const [a,k] of [[0,'#f1efec'],[.06,'#a9a6a3'],[.5,'#777370'],[.93,'#9b8f89'],[1,'#d98a73']])g.addColorStop(a,k);c.fillStyle=g;rr(c,MX-b,MY-b,MW+2*b,MH+2*b,34);c.fill();c.restore();c.fillStyle='#050505';rr(c,MX-5,MY-5,MW+10,MH+10,24);c.fill()}
const arrow=(c,x,y,s)=>{c.save();c.translate(x,y);c.scale(s,s);c.shadowColor='rgba(0,0,0,.5)';c.shadowBlur=8;c.beginPath();c.moveTo(0,0);c.lineTo(0,25);c.lineTo(6.5,19);c.lineTo(11,29);c.lineTo(15.5,27);c.lineTo(11,17.5);c.lineTo(19.5,17.5);c.closePath();c.fillStyle='#141210';c.fill();c.shadowBlur=0;c.strokeStyle='#fff';c.lineWidth=1.9;c.stroke();c.restore()};
const header=(c,n,a)=>{lift(c,a,()=>{c.fillStyle=INK;c.beginPath();c.arc(MX+20,56,27,0,7);c.fill();T(c,String(n),MX+20,58,F(800,34),'#140e0c','center');T(c,STEPS[n-1],MX+64,58,F(700,42),INK,'left',-.8);for(let i=0;i<5;i++){c.fillStyle=i<n?CORAL:'rgba(247,243,238,.18)';rr(c,MX+MW-420+i*62,52,52,8,4);c.fill()}T(c,`${n}/5`,MX+MW,58,F(600,36,'Mono'),INK2,'right')},0)};
const caps=(c,s,t)=>s.cap.forEach(([a,h,sub],i)=>{const b=s.cap[i+1]?.[0]??99,p=EO(a+.1,a+.7,t)*(1-S(b-.1,b+.12,t));if(p>0)lift(c,p,()=>{T(c,h,960,945,F(800,62),INK,'center',-1.4);T(c,sub,960,1008,F(500,36),INK2,'center')},22)});
const app=(c,s,t)=>{c.drawImage(bg,0,0);c.drawImage(bezel,0,0);let v=s.cam[0].slice(1);for(const k of s.cam.slice(1)){const e=S(k[0]-.1,k[0]+.95,t);if(e>0)v=v.map((q,i)=>L(q,k[i+1],e))}
 const z=v[0]*MH/780,vw=MW/z,vh=MH/z,x=vw>=1200?600:cl(v[1],vw/2,1200-vw/2),y=cl(v[2],vh/2,780-vh/2),X0=MX+MW/2-x*z,Y0=MY+MH/2-y*z,im=IM.get(fr(s,cl(t,0,s.len-.02)));
 c.save();rr(c,MX,MY,MW,MH,20);c.clip();c.fillStyle=s.scr=='b'?'#f6f4f1':'#000';c.fillRect(MX,MY,MW,MH);c.imageSmoothingQuality='high';if(im instanceof ImageBitmap)c.drawImage(im,X0,Y0,1200*z,780*z);
 if(s.scr!='b'&&x-vw/2>90&&x-vw/2<290){c.fillStyle='#000';c.fillRect(X0+90*z,Y0+18*z,202*z,58*z)} // the cropped window title
 const d=s.scr=='b'?2:1,q=curs(d,s.at0+t),px=X0+q[0]*z,py=Y0+q[1]*z;if(!['race','reopen','bad'].includes(s.id)){for(const e of PT[d])if(e.k=='click'){const u=P(e.t,e.t+.45,s.at0+t);if(u>0&&u<1){c.strokeStyle=CORAL;c.globalAlpha=1-u;c.lineWidth=5;c.beginPath();c.arc(X0+e.x*z,Y0+e.y*z,8+u*40,0,7);c.stroke();c.globalAlpha=1}}arrow(c,px,py,1.5)}
 c.restore();caps(c,s,t)};
// ---- cards
const tile=(c,x,y,w,h,a)=>{c.globalAlpha=a;c.fillStyle='rgba(40,30,27,.82)';rr(c,x,y,w,h,30);c.fill();c.strokeStyle='rgba(247,243,238,.2)';c.lineWidth=2;c.stroke()};
const CMD=['git clone https://github.com/danny19862025/download-fast.git','cd download-fast','cargo build --release --locked -p downloadfast'];
const CARD={
 ways(c,t){lift(c,EO(.1,.7,t),()=>T(c,'Windows: two easy ways',960,205,F(800,84),INK,'center',-2));
  lift(c,EO(.5,1.2,t),()=>{tile(c,170,300,770,560,1);T(c,'Microsoft Store',230,385,F(700,56),INK,'left',-1);store(c,555,500,.95);wrap(c,'Signed by the Store, so Windows shows no warning. It updates by itself.',230,630,650,54,F(500,40),INK2)},40);
  lift(c,EO(2.6,3.3,t),()=>{tile(c,980,300,770,560,1);T(c,'Setup file from GitHub',1040,385,F(700,56),INK,'left',-1);pill(c,'18.3 MB',1210,500,.8);wrap(c,'It is not signed yet, so Windows may warn you. Click More info, then Run anyway.',1040,630,650,54,F(500,40),INK2)},40)},
 linux(c,t){lift(c,EO(.1,.7,t),()=>T(c,'Linux: build it once',960,205,F(800,84),INK,'center',-2));lift(c,EO(.4,1,t),()=>{c.fillStyle='#0c0908';rr(c,250,300,1420,400,24);c.fill();c.strokeStyle='rgba(247,243,238,.2)';c.lineWidth=2;c.stroke();for(let i=0;i<3;i++){c.fillStyle='#5b4c46';c.beginPath();c.arc(292+i*34,338,9,0,7);c.fill()}
   let n=P(1,4.2,t)*CMD.join('').length;CMD.forEach((q,i)=>{const k=Math.floor(cl(n,0,q.length));n-=q.length;if(k>0||i==0){T(c,'$',300,430+i*88,F(600,36,'Mono'),CORAL);T(c,q.slice(0,k),340,430+i*88,F(500,35,'Mono'),INK)}})},30);
  lift(c,EO(4.3,4.9,t),()=>{T(c,'It takes about 5 minutes',960,790,F(700,54),INK,'center',-1);T(c,'The full guide for your distribution is linked in the description',960,860,F(500,38),INK2,'center')})},
 privacy(c,t){lift(c,EO(.1,.7,t),()=>T(c,'Nothing is collected',960,220,F(800,92),INK,'center',-2));[['No account','Install it and use it.'],['No tracking','No ads and no analytics, in the app or the extension.'],['Open source','MIT license. Anyone can read the code.']].forEach(([a,b],i)=>lift(c,EO(.5+i*.7,1.2+i*.7,t),()=>{const x=165+i*540;tile(c,x,370,510,400,1);c.strokeStyle=CORAL;c.lineWidth=8;c.lineCap=c.lineJoin='round';c.save();c.translate(x+255,470);c.beginPath();if(i==0){c.arc(0,-18,22,0,7);c.moveTo(-42,46);c.quadraticCurveTo(0,-2,42,46);c.moveTo(-56,-46);c.lineTo(56,52)}else if(i==1){c.ellipse(0,0,58,34,0,0,7);c.moveTo(16,0);c.arc(0,0,16,0,7);c.moveTo(-52,-44);c.lineTo(52,46)}else{c.moveTo(-26,-34);c.lineTo(-62,0);c.lineTo(-26,34);c.moveTo(26,-34);c.lineTo(62,0);c.lineTo(26,34);c.moveTo(12,-44);c.lineTo(-12,44)}c.stroke();c.restore();T(c,a,x+255,590,F(700,48),INK,'center',-1);wrap(c,b,x+255,655,430,44,F(500,34),INK2,'center')},40))}
};
// ---- words over the 3D scenes
const intro=(c,t)=>{const p=pullAt(t),h=(a,b,s,sub)=>{const q=(a?EO(a,a+.4,t):1)*(1-S(b-.15,b,t));lift(c,q,()=>{c.shadowColor='rgba(6,4,4,.9)';c.shadowBlur=40;T(c,s,960,120,F(800,104),INK,'center',-3);if(sub)lift(c,EO(5,5.5,t),()=>T(c,sub,960,204,F(500,40),INK2,'center'));c.shadowBlur=0},20)};
 h(0,3.35,'A 53 MB download manager');h(4.2,6.6,'in an 18 MB setup file','Version 0.1.7 for Windows: 52.7 MB installed files, 18.3 MB to download');
 const a=(1-S(6.3,6.65,t))*(t<.01?1:1),k=t>4.15&&t<4.6?1+.12*Math.exp(-(t-4.15)*9):1;if(a>0){c.globalAlpha=a;pill(c,(52.7+(18.3-52.7)*p**3).toFixed(1)+' MB',960,968,k);c.globalAlpha=1}
 const u=EO(7.1,7.8,t)*(1-S(10.7,11,t));lift(c,u,()=>{T(c,'Download Fast',830,395,F(800,142),INK,'left',-5);wrap(c,'A free download manager for Windows and Linux',838,520,860,62,F(500,50),INK2)});lift(c,EO(8.2,8.8,t)*(1-S(10.7,11,t)),()=>store(c,838+330*1.05,720,1.05));
 lift(c,EO(11,11.5,t),()=>T(c,'Set it up in 5 steps',830,250,F(800,88),INK,'left',-2));STEPS.forEach((s,i)=>lift(c,EO(11.2+i*.16,11.7+i*.16,t),()=>{const y=390+i*106;c.fillStyle=INK;c.beginPath();c.arc(862,y,30,0,7);c.fill();T(c,String(i+1),862,y+2,F(800,38),'#140e0c','center');T(c,s,920,y+2,F(600,54),INK,'left',-1)}))};
const end=(c,t)=>{lift(c,EO(.4,1,t),()=>T(c,'Download Fast',830,300,F(800,142),INK,'left',-5));lift(c,EO(.9,1.5,t),()=>T(c,'Free, with the source on GitHub',838,420,F(500,50),INK2));lift(c,EO(1.5,2.1,t),()=>store(c,838+330*1.05,560,1.05));lift(c,EO(2.1,2.7,t),()=>{T(c,'Extensions for Chrome, Edge and Firefox',838,700,F(600,44),INK,'left',-.5);T(c,'All links are in the description',838,768,F(500,42),INK2)})};
const three=(c,s,t)=>{c.drawImage(stage(s.id,t),0,0);if(s.id=='intro')return intro(c,t);if(s.id=='end')return end(c,t);const h=typeof s.h=='function'?s.h(t):s.h;c.shadowColor='rgba(6,4,4,.9)';c.shadowBlur=36;const d=s.id=='install'?1.35:0;lift(c,EO(.15+d,.7+d,t),()=>T(c,h,960,180,F(800,100),INK,'center',-3),24);lift(c,EO(.4+d,1+d,t),()=>T(c,s.s,960,266,F(500,44),INK2,'center'),24);c.shadowBlur=0};
const paint=(c,s,t)=>{c.save();if(s.k=='3d')three(c,s,t);else if(s.k=='app')app(c,s,t);else{c.drawImage(bg,0,0);CARD[s.id](c,t)}c.restore()};
// ---- a fast blurred push through one picture into the next
const O=cv(W,H),ox=O.getContext('2d'),push=(c,src,z,spread,al)=>{const n=spread>.004?9:1;for(let i=0;i<n;i++){const k=z*(1+spread*i/n);c.globalAlpha=al/(i+1);c.drawImage(src,960-960*k,540-540*k,W*k,H*k)}c.globalAlpha=1};
export function guide(c,t){const i=list.findLastIndex(s=>s.at<=t),s=list[i],u=t-s.at;
 if(i>0&&u<XF){const p=list[i-1],soft=p.k=='app'&&s.k=='app'&&p.scr==s.scr,x=u/XF,e=x*x*(3-2*x);paint(ox,p,t-p.at);if(soft){c.drawImage(O,0,0);const keep=e;paint(ox,s,u);c.globalAlpha=keep;c.drawImage(O,0,0);c.globalAlpha=1}
  else{const b=Math.sin(Math.PI*x)*.16;c.fillStyle='#070505';c.fillRect(0,0,W,H);push(c,O,1+e*.75,b,1);paint(ox,s,u);const a=S(.25,.75,x);if(a>0){TMP.clearRect(0,0,W,H);push(TMP,O,.8+.2*S(.25,1,x),b*.8,1);c.globalAlpha=a;c.drawImage(TMP.canvas,0,0);c.globalAlpha=1}}}
 else paint(c,s,u);
 if(s.step){const q=list[i-1],same=q?.step==s.step,nx=list[i+1],out=nx?.step!=s.step?1-S(s.len-XF,s.len-XF+.25,u):1;header(c,s.step,(same?1:EO(.12,.5,u))*out)}else if(i>0&&u<.25&&list[i-1].step)header(c,list[i-1].step,1-S(0,.25,u))}
const TMP=cv(W,H).getContext('2d');
