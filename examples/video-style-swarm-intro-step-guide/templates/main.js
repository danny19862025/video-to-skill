import * as THREE from 'three';
import {wall,logo,panel,fonts,desk,PG,arrow as _a} from './ui.js';import {guide,SC,TOTAL,G0,XF} from './guide.js';
const W=1920,H=1080,C=document.getElementById('c'),X=C.getContext('2d');
const cl=(x,a=0,b=1)=>Math.min(b,Math.max(a,x)),L=(a,b,t)=>a+(b-a)*t,P=(a,b,t)=>cl((t-a)/(b-a)),S=(a,b,t)=>{t=P(a,b,t);return t*t*t*(t*(6*t-15)+10)},EO=(a,b,t)=>{t=P(a,b,t);return t>=1?1:1-2**(-10*t)};
const back=(a,b,t)=>{t=P(a,b,t)-1;return 1+2.4*t*t*t+1.4*t*t};
const R=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const F=(w,s)=>`${w} ${s}px Archivo`,rr=(c,x,y,w,h,r)=>{c.beginPath();c.roundRect(x,y,w,h,r)};
const cv=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const img=u=>new Promise((o,e)=>{const i=new Image;i.onload=()=>o(i);i.onerror=()=>e(u);i.src=u});
const BLUE='#86D6B4',LAV='#9db4e8';
export const FS=9.05,END=24;               // film start, loop length
// ------------------------------------------------ assets
await fonts();
const names=['desk','term','stage','disk','users','sum'],TEX={};for(const n of names)TEX[n]=panel(n);
let TH=[];if(!location.hash.includes('film'))TH=await Promise.all([...Array(150)].map((_,i)=>img(`th/${i}.jpg`)));
const thumb=f=>TH[cl(Math.round(f*10),0,149)];
// ------------------------------------------------ logo
const pill=(c,x,y,s,sx=1)=>logo(c,x,y,s*.85,sx);
function card(c,f){c.drawImage(wall,0,0);const sp=S(0,.75,f),sl=EO(.55,1.25,f),px=L(960,300,sl);
  pill(c,px,455,L(1.7,1.2,sl),Math.cos((1-sp)*Math.PI*3));
  c.save();c.beginPath();c.rect(px+110,300,1500,300);c.clip();c.font=F(700,132);c.letterSpacing='-4px';c.fillStyle='#fff';c.textBaseline='middle';c.globalAlpha=sl;c.fillText('Gentoo GUI Installer',L(px-700,440,sl),462);c.restore();
  const b=EO(1.0,1.6,f);if(b>0){c.save();c.globalAlpha=b;c.translate(0,(1-b)*40);c.fillStyle='#F0F3F8';rr(c,610,660,700,112,56);c.fill();c.fillStyle='#090B0F';c.font=F(700,44);c.textBaseline='middle';c.textAlign='center';c.fillText('Free and open source',960,718);
    c.font=F(500,38);c.fillStyle='rgba(255,255,255,.85)';c.fillText('Links in the description',960,836);c.restore()}}
// ------------------------------------------------ 3D
const gl=new THREE.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});gl.setSize(W,H,false);gl.outputColorSpace=THREE.SRGBColorSpace;
const cam=new THREE.PerspectiveCamera(52,W/H,.1,900);
const tex=c=>{const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const roundShape=(w,h,r)=>{const s=new THREE.Shape(),x=-w/2,y=-h/2;s.moveTo(x+r,y);s.lineTo(x+w-r,y);s.absarc(x+w-r,y+r,r,-Math.PI/2,0);s.lineTo(x+w,y+h-r);s.absarc(x+w-r,y+h-r,r,0,Math.PI/2);s.lineTo(x+r,y+h);s.absarc(x+r,y+h-r,r,Math.PI/2,Math.PI);s.lineTo(x,y+r);s.absarc(x+r,y+r,r,Math.PI,Math.PI*1.5);return s};
// scene A: the monitor
const A=new THREE.Scene();A.background=new THREE.Color('#05061c');
const scr=new THREE.CanvasTexture(cv(1280,720));scr.colorSpace=THREE.SRGBColorSpace;
{const g=new THREE.Group();const b=new THREE.Mesh(new THREE.ExtrudeGeometry(roundShape(16.7,9.7,.45),{depth:.35,bevelSize:.05,bevelThickness:.05,curveSegments:10}),new THREE.MeshStandardMaterial({color:'#24243a',metalness:.6,roughness:.35}));b.position.z=-.42;
 const s=new THREE.Mesh(new THREE.PlaneGeometry(16,9),new THREE.MeshBasicMaterial({map:scr,toneMapped:false}));s.position.z=.03;
 const st=new THREE.Mesh(new THREE.BoxGeometry(2.2,3,.3),b.material);st.position.set(0,-6,-.5);const ft=new THREE.Mesh(new THREE.BoxGeometry(6,.2,3),b.material);ft.position.set(0,-7.4,-.2);g.add(b,s,st,ft);A.add(g);
 const k=new THREE.DirectionalLight('#9fb4ff',3);k.position.set(-6,8,10);const k2=new THREE.PointLight('#c04c9a',300);k2.position.set(12,-4,8);A.add(k,k2,new THREE.AmbientLight('#445',2));
 const r=R(5),p=[];for(let i=0;i<700;i++)p.push((r()-.5)*140,(r()-.5)*80,-10-r()*70);const q=new THREE.BufferGeometry();q.setAttribute('position',new THREE.Float32BufferAttribute(p,3));A.add(new THREE.Points(q,new THREE.PointsMaterial({color:'#7f86d8',size:.22,transparent:true,opacity:.8})))}
// scene B: the city
const PL=[['desk',.10,-1],['term',.21,1],['stage',.33,-1],['disk',.44,1],['users',.55,-1],['sum',.65,1]];
const B=new THREE.Scene();B.background=new THREE.Color('#0a0830');
const U={wave:{value:-1},amp:{value:0},time:{value:0},hero:{value:new THREE.Vector3(0,0,-250)}};
const COMMON=`uniform float wave,amp,time;uniform vec3 hero;vec3 hue(float h){return .55+.45*cos(6.2832*(h+vec3(0.,.33,.67)));}
 vec3 finish(vec3 c,vec3 w){float d=distance(w.xz,hero.xz);float e=wave-d;float band=smoothstep(-3.,4.,e)*smoothstep(75.,12.,e)*amp;c=mix(c,hue(d*.012-wave*.006)*(.28+dot(c,vec3(.6))*1.35),band*.85);c+=vec3(1.)*exp(-e*e*.05)*amp*.28;
 float f=smoothstep(45.,235.,distance(cameraPosition,w));return mix(c,vec3(.055,.04,.21),f);}`;
{const r=R(11),curve=u=>14*Math.sin(u*Math.PI*2.2)*(1-u*u);window.curve=curve;const M=[],m=new THREE.Matrix4();
 for(let z=20;z>-400;z-=9)for(let x=-135;x<=135;x+=9){const u=cl(-z/250),d=Math.abs(x-curve(u)),dh=Math.hypot(x,z+250);if(d<11&&z>-262||dh<26)continue;if(PL.some(([,q,k])=>{const X0=curve(q)+k*12.5,Z0=-q*250-14;return Math.abs(x-X0)<15&&z>Z0-9&&z<Z0+34}))continue;if(r()<.12)continue;
  const h=(3+r()**3*30+(d>50?r()*18:0))*(dh<60?.45:1),w=5+r()*2.6;m.makeScale(w,h,5+r()*2.6);m.setPosition(x+(r()-.5)*2,h/2,z+(r()-.5)*2);M.push(m.clone())}
 const im=new THREE.InstancedMesh(new THREE.BoxGeometry(1,1,1),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w,n,s,l;varying float id;void main(){vec4 p=instanceMatrix*vec4(position,1.);w=p.xyz;n=normal;l=position;s=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));id=fract(sin(float(gl_InstanceID)*12.98)*43758.5);gl_Position=projectionMatrix*viewMatrix*p;}`,
 fragmentShader:COMMON+`varying vec3 w,n,s,l;varying float id;float h2(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);}
 void main(){vec3 b=mix(vec3(.13,.11,.42),vec3(.10,.24,.52),id);b=mix(b,vec3(.36,.16,.44),step(.8,id));float lit=n.y>.5?1.25:(abs(n.x)>.5?.62:.9);vec3 c=b*lit*(.45+.75*smoothstep(0.,26.,w.y));
 if(n.y<.5){vec2 q=vec2(abs(n.x)>.5?l.z*s.z:l.x*s.x,w.y);vec2 g=vec2(1.,1.5);vec2 k=floor(q/g),f=fract(q/g);float on=step(.72,h2(k+id*91.));float a=step(.25,f.x)*step(f.x,.75)*step(.3,f.y)*step(f.y,.7);float fd=smoothstep(110.,30.,distance(cameraPosition,w));c+=on*a*fd*mix(vec3(.49,.83,.99),vec3(1.,.75,.5),step(.6,h2(k+3.)))*.75;}
 float top=smoothstep(.5-.18/s.y,.5,l.y)*(n.y<.5?1.:0.);c+=top*vec3(.35,.45,.95)*.7;gl_FragColor=vec4(finish(c,w),1.);}`}),M.length);
 M.forEach((q,i)=>im.setMatrixAt(i,q));im.frustumCulled=false;B.add(im);
 const gr=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.ShaderMaterial({uniforms:U,vertexShader:`varying vec3 w;void main(){vec4 p=modelMatrix*vec4(position,1.);w=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,fragmentShader:COMMON+`varying vec3 w;void main(){vec2 g=abs(fract(w.xz/9.)-.5);float a=smoothstep(.46,.5,max(g.x,g.y))*smoothstep(150.,30.,distance(cameraPosition,w));vec3 c=vec3(.05,.045,.19)+a*vec3(.12,.16,.5);gl_FragColor=vec4(finish(c,w),1.);}`}));gr.rotation.x=-Math.PI/2;gr.position.set(0,0,-200);B.add(gr);
 const pts=[];for(let i=0;i<=60;i++){const u=-.08+i/60*1.045;pts.push(new THREE.Vector3(curve(cl(u)),.5,-u*250))}
 const cr=new THREE.CatmullRomCurve3(pts),rt=(rad,op,blend)=>new THREE.Mesh(new THREE.TubeGeometry(cr,240,rad,8),new THREE.ShaderMaterial({uniforms:{...U,op:{value:op}},transparent:true,depthWrite:false,blending:blend?THREE.AdditiveBlending:THREE.NormalBlending,vertexShader:`varying float z;void main(){z=position.z;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`uniform float time,op;varying float z;void main(){float p=pow(.5+.5*sin(z*.16+time*14.),6.);gl_FragColor=vec4(mix(vec3(.35,.78,1.),vec3(.85,.8,1.),p)*(.85+p*.9),op);}`}));
 const g2=rt(1.5,.22,true);g2.scale.y=.4;B.add(g2,rt(.42,1,false))}
const PAN=PL.map(([n,u,s])=>{const g=new THREE.Group(),m=new THREE.Mesh(new THREE.PlaneGeometry(18,8.76),new THREE.MeshBasicMaterial({map:tex(TEX[n]),transparent:true,toneMapped:false}));
 const hc=cv(512,220),x=hc.getContext('2d');x.filter='blur(26px)';x.fillStyle=s<0?'#7dd3fc':'#aaa3ff';rr(x,60,50,392,120,40);x.fill();const h=new THREE.Mesh(new THREE.PlaneGeometry(26,15),new THREE.MeshBasicMaterial({map:tex(hc),transparent:true,opacity:.6,depthWrite:false,blending:THREE.AdditiveBlending}));h.position.z=-.3;g.add(h,m);g.position.set(window.curve(u)+s*12.5,8.6,-u*250-14);g.rotation.y=-s*.42;B.add(g);return{g,u}});
const HERO=new THREE.Group();{const mk=(w,h,r,d,c,z)=>{const m=new THREE.Mesh(new THREE.ExtrudeGeometry(roundShape(w,h,r),{depth:d,bevelEnabled:true,bevelSize:.12,bevelThickness:.12,curveSegments:28}),new THREE.MeshStandardMaterial({color:c,roughness:.35,metalness:.2,emissive:c,emissiveIntensity:.35}));m.position.z=z;return m};
 HERO.add(mk(15,15,3.9,2.2,'#5d6878',-1.4),mk(14,14,3.4,.5,'#12141A',.9));const bar=(w,h,x,y,r=0)=>{const m=mk(w,h,Math.min(w,h)/2-.01,.5,BLUE,1.6);m.position.x=x;m.position.y=y;m.rotation.z=r;HERO.add(m)};bar(.9,8.4,-3.6,-.0);bar(.9,8.4,3.6,-.0);bar(8.1,.9,0,3.9);bar(8.1,.9,0,-3.9);bar(8.1,.9,0,1.6);bar(.9,2.2,-.95,-1.35,.785);bar(.9,3.6,.65,-.95,-.785);const l=new THREE.DirectionalLight('#fff',2.6);l.position.set(5,14,12);B.add(HERO,l,new THREE.AmbientLight('#99a',1.3));}
const glow=cv(480,270),gx=glow.getContext('2d');
function draw3(c,sc,bloom=.55){gl.render(sc,cam);c.drawImage(gl.domElement,0,0);if(bloom){gx.filter='blur(7px) brightness(1.1)';gx.drawImage(gl.domElement,0,0,480,270);c.save();c.globalCompositeOperation='screen';c.globalAlpha=bloom*.6;c.imageSmoothingQuality='high';c.drawImage(glow,0,0,W,H);c.restore()}}
function words(c,s,t,a,b,y=940,size=112){c.save();c.font=F(600,size);c.letterSpacing=-size*.035+'px';c.textBaseline='alphabetic';c.fillStyle='#fff';c.shadowColor='rgba(4,3,24,.75)';c.shadowBlur=34;const w=s.split(' '),sp=size*.25,ws=w.map(q=>c.measureText(q).width),tot=ws.reduce((p,q)=>p+q)+sp*(w.length-1);let x=(W-tot)/2;const out=1-S(b-.25,b,t);
 w.forEach((q,i)=>{const p=EO(a+i*.11,a+i*.11+.6,t);if(p>0){c.globalAlpha=p*out;c.fillText(q,x,y+(1-p)*70)}x+=ws[i]+sp});c.restore()}
function vign(c,a=.5){const g=c.createRadialGradient(960,520,420,960,540,1180);g.addColorStop(0,'rgba(3,2,16,0)');g.addColorStop(1,`rgba(3,2,16,${a})`);c.fillStyle=g;c.fillRect(0,0,W,H)}
const arrow=(c,x,y,s,col)=>{c.save();c.translate(x,y);c.scale(s,s);c.beginPath();c.moveTo(0,0);c.lineTo(0,25);c.lineTo(6.5,19);c.lineTo(11,29);c.lineTo(15.5,27);c.lineTo(11,17.5);c.lineTo(19.5,17.5);c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#fff';c.lineWidth=1.6;c.stroke();c.restore()};
// ------------------------------------------------ film (f = seconds since FS)
const Q='install gentoo with a gui';
function search(c,f){c.drawImage(wall,0,0);c.fillStyle='rgba(3,3,22,.45)';c.fillRect(0,0,W,H);
 const n=Math.floor(P(.4,1.75,f)*Q.length),big=c=>{c.font=F(500,150);c.letterSpacing='-5px'};c.save();big(c);const caret=250+c.measureText(Q.slice(0,n)).width;
 c.save();big(c);let sm=0;for(let k=0;k<8;k++){const nn=P(.4,1.75,f-k*.045)*Q.length,i=Math.floor(nn);const a=c.measureText(Q.slice(0,i)).width,b=c.measureText(Q.slice(0,i+1)).width;sm+=250+L(a,b,nn-i)}sm/=8;c.restore();
 const o=S(1.75,2.25,f),dive=P(2.75,3.12,f)**3,full=2380,z=L(L(1.22,1,S(0,.6,f)),.66,o)*(1+dive*26);
 let fx=L(Math.max(sm-330,560),full/2,o),fy=L(0,150,o);const ix=212,iy=323;const dd=S(2.72,2.95,f);fx=L(fx,ix,dd);fy=L(fy,iy,dd);
 c.translate(960,540);c.rotate(L(-.12,-.045,o)*(1-dd));c.scale(z,z);c.translate(-fx,-fy);
 c.shadowColor='rgba(2,2,30,.6)';c.shadowBlur=60;c.shadowOffsetY=24;c.fillStyle='#fff';rr(c,0,-125,full,250,o>0?L(125,90,o):125);c.fill();
 if(o>0){c.save();c.globalAlpha=o;c.fillStyle='#f3f2fa';rr(c,40,185,full-80,276,80);c.fill();c.shadowColor='transparent';if(f>2.55){c.fillStyle='#dcd8ff';c.globalAlpha=o*P(2.55,2.65,f);rr(c,40,185,full-80,276,80);c.fill();c.globalAlpha=o}
  c.fillStyle='#17142b';c.font=F(600,112);c.letterSpacing='-3px';c.textBaseline='middle';c.fillText('Gentoo GUI Installer',340,322);c.font=F(500,76);c.fillStyle='#6b6787';c.fillText('Open source',1790,326);c.restore();c.shadowColor='transparent';c.save();c.globalAlpha=o;pill(c,ix,iy,.98);c.restore()}
 c.shadowColor='transparent';c.strokeStyle='#6a5cf0';c.lineWidth=17;c.lineCap='round';c.beginPath();c.arc(120,-8,40,0,7);c.moveTo(150,22);c.lineTo(182,54);c.stroke();
 big(c);c.textBaseline='middle';if(n){c.fillStyle='#17142b';c.fillText(Q.slice(0,n),250,4)}else{c.fillStyle='#a9a6bd';c.fillText('Search',262,4)}
 if(f<2&&(n<Q.length||f%.6<.3)){c.fillStyle='#6a5cf0';c.fillRect(caret+4,-72,9,146)}
 if(o>.2&&dd<.6){const p=EO(1.95,2.5,f),k=1-.18*Math.sin(P(2.5,2.7,f)*Math.PI);c.globalAlpha=1-dd;arrow(c,L(1900,900,p),L(900,340,p),5.4*k,'#17142b')}
 c.restore();vign(c,.35)}
function device(c,f){const g=f-3.0,x=scr.image.getContext('2d');x.save();x.scale(1280/1500,720/730);desk(x,{menu:EO(.5,.9,g)*(1-S(1.15,1.3,g)),hot:g>.8});const q=EO(1.2,1.7,g);if(q>0){x.globalAlpha=q;x.translate(750,335);x.scale(.84*q+.05,.84*q+.05);x.translate(-750,-365);PG.progress(x,0,{p:.1+g*.2})}x.restore();scr.needsUpdate=true;
 const pull=EO(0,1.1,g),push=P(2.0,2.62,g)**3;cam.fov=52;cam.position.set(L(0,-6.5,pull)*(1-push)+Math.sin(g)*.5*(1-push),L(2.5,1.8,pull)*(1-push)+2.4*push,L(L(4.5,19.5,pull),1.0,push));cam.lookAt(0,L(2.4*(1-pull)-1.6*pull,2.4,push),0);cam.updateProjectionMatrix();draw3(c,A,.5);
 if(g<.2){c.fillStyle=`rgba(16,16,18,${1-g/.2})`;c.fillRect(0,0,W,H)}words(c,'Boot the USB stick,',f,3.55,5.35,985);}
function city(c,f){const g=f-5.6,arr=S(3.0,4.5,g),u=L(.0,.80,S(-.9,4.1,g)**.95);U.time.value=f;const px=window.curve(cl(u)),pz=-u*250,la=cl(u+.13);
 const ang=(g-4)*.16;cam.fov=L(66,50,arr);cam.position.set(L(px,Math.sin(ang)*50,arr),L(7.2,30,arr),L(pz,-250+Math.cos(ang)*52,arr));cam.up.set(0,1,0);const lk=new THREE.Vector3(L(window.curve(la),0,arr),L(6.6,9.5,arr),L(-la*250-8,-250,arr));cam.lookAt(lk);cam.rotateZ(-Math.cos(u*Math.PI*2.2)*.07*(1-arr));cam.updateProjectionMatrix();
 const d=P(3.35,4.0,g),fall=d<.62?1-(d/.62)**2:.09*Math.sin((d-.62)/.38*Math.PI);HERO.visible=d>0;HERO.position.set(0,8.6+fall*70,-250);HERO.rotation.y=(1-S(3.35,4.6,g))*2.6;
 const wv=P(3.74,5.9,g);U.wave.value=wv<=0?-50:230*wv**1.25;U.amp.value=wv<=0?0:1-S(5.7,6.35,g);
 for(const p of PAN){const v=S(p.u-.36,p.u-.2,u);p.g.scale.setScalar(Math.max(.001,v));p.g.visible=v>0&&arr<.5;}
 draw3(c,B,.8);vign(c,.45);words(c,'run one script,',f,5.95,8.55,990);words(c,'then click through the install',f,9.35,11.75,990)}
function film(c,f){c.save();
 if(f<3.0)search(c,f);else if(f<5.6)device(c,f);else if(f<12.05)city(c,f);
 if(f>=5.45&&f<5.6){c.save();c.globalAlpha=(f-5.45)/.15;const t=c.canvas;city(c,f);c.restore()}
 if(f>=11.65&&f<12.05){const r=1200*(1-S(11.65,12.03,f));c.save();c.fillStyle='#050410';c.beginPath();c.rect(0,0,W,H);c.moveTo(960+r,470);c.arc(960,470,r,0,Math.PI*2,true);c.fill();c.restore()}
 if(f>=12.05){card(c,f-12.05);const k=1-S(12.05,12.6,f);if(k>0){c.fillStyle=`rgba(5,4,16,${k})`;c.fillRect(0,0,W,H);pill(c,960,455,1.7,Math.cos((1-S(0,.75,f-12.05))*Math.PI*3))}}
 c.restore()}
// ------------------------------------------------ editor (1600x900 space)
const LEAD=[['Boot agent','#2e9bff',150,300],['Script agent','#52ad61',1345,480],['Stage agent','#f9732f',1360,130],['Disk agent','#e8ac1b',430,640],['Titles agent','#8b7bf0',900,690],['Music agent','#ec4899',1180,800]];
const HN=['trim','fade','cut','sync','text','blur','mask','key','grade','loop','snap','mix'],HC=['#2e9bff','#52ad61','#f9732f','#e8ac1b','#8b7bf0','#ec4899','#7dd3fc','#2dd4bf'];
const hr=R(77),HELP=[...Array(91)].map((_,i)=>({x:60+hr()*1480,y:hr()<.62?560+hr()*320:60+hr()*480,a:60+hr()*170,b:30+hr()*110,w:1.4+hr()*2.6,v:1.2+hr()*2.4,p:hr()*7,q:hr()*7,n:HN[i%12],c:HC[Math.floor(hr()*8)],s:.6+hr()*.35}));
const count=t=>t<1.15?0:t<2.3?Math.min(6,1+Math.floor((t-1.15)/.19)):6+Math.round(91*P(2.3,8.1,t)**1.7);
const HUB=[785,520];
const pos=(k,t)=>{let x,y;if(k<6){const l=LEAD[k];x=l[2]+Math.sin(t*1.7+k*2)*62+Math.sin(t*3.1+k)*22;y=l[3]+Math.cos(t*2.1+k)*38}else{const h=HELP[k-6];x=h.x+Math.sin(t*h.w+h.p)*h.a+Math.sin(t*h.w*2.3+h.q)*h.a*.3;y=h.y+Math.cos(t*h.v+h.q)*h.b}
 const e=P(8.45,8.8,t+(k%7)*.012)**2.2;return[L(cl(x,10,1560),HUB[0]+((k*37)%19-9)*2.2,e),L(cl(y,20,880),HUB[1]+((k*53)%17-8)*1.9,e)]};
const tr=R(9),CLIPS=[];[['#6252bb',.7],['#e8ac1b',.62],['#3e83e4',.7],['#24243a',1],['#3f9a55',.8],['#1f8f83',1]].forEach(([c,d],r)=>{let x=0;while(x<1){const w=r==5?.25:.045+tr()*.085;if(tr()<d+.1)CLIPS.push({r,x,w:Math.min(w,1-x)-.003,c,j:tr()});x+=w}});
const PANELS=[...Array(26)].map((_,i)=>({t:2.35+i*.215-(i>12?(i-12)*.035:0),r:(tr()-.5)*.42,x:(tr()-.5)*420,y:(tr()-.5)*190,k:i%6,f:[1.2,3.9,6.6,7.4,4.6,8.1,10.4,2.5,6.1,13.5,9.9,8.6][i%12],c:HC[i%8]}));
function editor(c,t){const pr=P(2.3,8.2,t);c.save();c.scale(W/1600,H/900);c.textBaseline='middle';const tx=(s,x,y,w,z,k,al='left')=>{c.font=F(w,z);c.fillStyle=k;c.textAlign=al;c.fillText(s,x,y);c.textAlign='left'};
 c.fillStyle='#1d1e23';c.fillRect(0,0,1600,900);c.fillStyle='#2b2733';c.fillRect(0,0,1600,46);pill(c,40,23,.13);tx('Gentoo GUI Installer intro',66,24,600,17,'#e8e7ee');const n=count(t);
 c.fillStyle='#17161c';rr(c,690,6,220,34,17);c.fill();c.fillStyle='#4de134';c.beginPath();c.arc(716,23,5.5,0,7);c.fill();tx(`${n} agents`,734,24,600,21,'#fff');const tc=Math.max(0,pr*15);tx(`00:00:${String(Math.floor(tc)).padStart(2,'0')}:${String(Math.floor(tc%1*60)).padStart(2,'0')}`,1570,24,500,17,'#b9b7c4','right');
 // left: media + effects
 c.fillStyle='#17181c';c.fillRect(0,48,270,502);tx('Media',18,70,600,15,'#b9b7c4');for(let i=0;i<9;i++){const a=back(1.7+i*.3,2.1+i*.3,t),x=16+(i%3)*81,y=88+Math.floor(i/3)*62;c.fillStyle='#26272e';rr(c,x,y,75,46,5);c.fill();if(a>0){c.save();rr(c,x,y,75,46,5);c.clip();c.globalAlpha=cl(a);c.drawImage(thumb([1.3,2.4,4,4.7,6.4,7.2,8,10.6,13.8][i]),x,y,75,46);c.restore()}}
 tx('Effects',18,296,600,15,'#b9b7c4');['Window pop','Path glow','Rainbow wave','Word rise','Iris','Logo spin'].forEach((s,i)=>{const y=314+i*38,on=Math.floor(t*3.1)%6==i&&t>1.8;c.fillStyle=on?'#3a3650':'#22232a';rr(c,16,y,238,32,6);c.fill();c.fillStyle=HC[i];rr(c,23,y+7,18,18,4);c.fill();tx(s,52,y+17,500,14,'#d5d3de')});
 // right: wheels, scope, mixer
 c.fillStyle='#17181c';c.fillRect(1302,48,298,502);tx('Color',1320,70,600,15,'#b9b7c4');for(let i=0;i<3;i++){const x=1355+i*96,y=130,g=c.createConicGradient(0,x,y);for(let k=0;k<=6;k++)g.addColorStop(k/6,`hsl(${k*60} 85% 58%)`);c.strokeStyle=g;c.lineWidth=7;c.beginPath();c.arc(x,y,34,0,7);c.stroke();const m=t>1.6?1:0;c.fillStyle='#fff';c.beginPath();c.arc(x+m*Math.sin(t*2.3+i*2)*16,y+m*Math.cos(t*1.9+i)*16,4.5,0,7);c.fill()}
 c.fillStyle='#0d0d10';c.fillRect(1318,190,266,110);c.globalCompositeOperation='lighter';['#f04','#0d6','#28f'].forEach((k,j)=>{c.strokeStyle=k;c.globalAlpha=.75*S(1.8,3.5,t);c.lineWidth=2;c.beginPath();for(let i=0;i<=66;i++){const v=Math.abs(Math.sin(i*.31+j+t*2)*Math.sin(i*.13+t*1.3+j*2))*(20+70*pr);c.lineTo(1318+i*4,296-v)}c.stroke()});c.globalAlpha=1;c.globalCompositeOperation='source-over';
 tx('Mixer',1320,322,600,15,'#b9b7c4');for(let i=0;i<6;i++){const x=1326+i*44;c.fillStyle='#0d0d10';rr(c,x,342,26,190,5);c.fill();const v=S(1.9,3,t)*(.25+.65*pr)*(.55+.45*Math.abs(Math.sin(t*(6+i)+i*1.7)));for(let k=0;k<18;k++)if(k/18<v){c.fillStyle=k>14?'#f0443a':k>10?'#e8ac1b':'#52ad61';c.fillRect(x+4,522-k*10,18,7)}}
 // viewer
 c.fillStyle='#000';c.fillRect(278,54,1016,490);c.save();c.beginPath();c.rect(278,54,1016,490);c.clip();const live=S(6.7,7.5,t);const vw=870,vh=490,vx=351;
 for(const p of PANELS){const q=EO(p.t,p.t+.55,t);if(t<p.t)continue;const o=pos(p.k,p.t),age=t-p.t,sz=L(.12,.5,q),x=L(o[0],786+p.x,q),y=L(o[1],299+p.y,q);c.save();c.globalAlpha=(1-S(1.5,2,age))*(1-live);if(c.globalAlpha>0){c.translate(x,y);c.rotate(p.r+(1-q)*(p.r>0?1.6:-1.6));c.drawImage(thumb(p.f+age*.4),-vw*sz/2,-vh*sz/2,vw*sz,vh*sz);c.strokeStyle=p.c;c.lineWidth=5;c.strokeRect(-vw*sz/2,-vh*sz/2,vw*sz,vh*sz)}c.restore()}
 if(live>0){c.globalAlpha=live;c.drawImage(thumb((t-6.7)*6.2),vx,54,vw,vh);c.globalAlpha=1}c.restore();
 // timeline
 c.fillStyle='#16171b';c.fillRect(0,556,1600,344);const TX=92,TW=1490;for(let i=0;i<=15;i++){c.fillStyle='#4b4a56';c.fillRect(TX+i*TW/15,562,1.5,i%5?7:13);if(i<15)tx(`0:${String(i).padStart(2,'0')}`,TX+i*TW/15+5,570,500,12,'#85838f')}
 const RY=[588,624,660,696,776,816],RH=[30,30,30,72,34,56];['Titles','Light','Graphics','Video','Sound','Music'].forEach((s,i)=>{c.fillStyle='#1f2026';c.fillRect(TX,RY[i],TW,RH[i]);tx(s,14,RY[i]+RH[i]/2,500,14,'#a5a3b0')});
 const head=pr;for(const k of CLIPS){const a=t<2.3?0:cl((head*1.04-k.x)*14+(k.j-.5)*.5);if(a<=0)continue;const x=TX+k.x*TW,w=k.w*TW,y=RY[k.r]-(1-EO(0,1,a))*46,h=RH[k.r];c.save();c.globalAlpha=a;rr(c,x,y,w,h,5);c.fillStyle=k.c;c.fill();c.clip();
  if(k.r==3)for(let q=0;q<w;q+=126)c.drawImage(thumb((k.x+q/TW)*14.5),x+q,y,128,72);else if(k.r>3){c.fillStyle='rgba(255,255,255,.55)';for(let q=3;q<w;q+=5){const v=(.2+.8*Math.abs(Math.sin(q*.21+k.x*50)*Math.sin(q*.077+k.j*9)))*h*.4;c.fillRect(x+q,y+h/2-v,2.6,v*2)}}else{c.fillStyle='rgba(255,255,255,.35)';c.fillRect(x+8,y+h/2-2,Math.max(0,w*.5),4)}c.restore()}
 const hx=TX+head*TW,g=c.createLinearGradient(hx-90,0,hx,0);g.addColorStop(0,'rgba(134,214,180,0)');g.addColorStop(1,'rgba(134,214,180,.4)');if(pr>0&&pr<1){c.fillStyle=g;c.fillRect(Math.max(TX,hx-90),584,Math.min(90,hx-TX),292)}c.fillStyle='#ff4d4f';c.fillRect(hx-1.2,562,2.6,316);
 // sweeping rings: slow, thin, never a flash
 for(const [a,x,y] of [[4.6,1100,700],[6.2,420,640],[7.5,785,520]]){const q=P(a,a+1.15,t);if(q<=0||q>=1)continue;const r=60+q*1250;c.save();c.globalCompositeOperation='screen';for(let k=0;k<7;k++){c.strokeStyle=`hsl(${k*50} 95% 62%)`;c.globalAlpha=.5*(1-q)*Math.min(1,q*6);c.lineWidth=7;c.beginPath();c.arc(x,y,r+k*7,0,7);c.stroke()}c.restore()}
 // agents: helpers first, leads on top
 for(let k=n-1;k>=0;k--){const lead=k<6,col=lead?LEAD[k][1]:HELP[k-6].c,s=lead?1.25:HELP[k-6].s,p=pos(k,t);c.save();c.globalCompositeOperation='screen';c.strokeStyle=col;c.lineCap='round';let q=p;for(let j=1;j<=9;j++){const z=pos(k,t-j*.022);c.globalAlpha=(1-j/10)*(lead?.55:.42);c.lineWidth=(lead?6:4)*(1-j/11);c.beginPath();c.moveTo(q[0],q[1]);c.lineTo(z[0],z[1]);c.stroke();q=z}c.restore();
  const nm=lead?LEAD[k][0]:HELP[k-6].n,fz=lead?21:12;const hide=S(8.5,8.75,t);c.save();c.globalAlpha=(1-hide)*(lead?1:.9);c.font=F(600,fz);const w=c.measureText(nm).width+(lead?26:14);c.shadowColor=col;c.shadowBlur=lead?18:0;c.fillStyle=col;rr(c,p[0]+20*s,p[1]+22*s,w,lead?36:19,lead?10:6);c.fill();c.shadowBlur=0;c.fillStyle='#fff';c.fillText(nm,p[0]+20*s+(lead?13:7),p[1]+22*s+(lead?19:10));c.restore();arrow(c,p[0],p[1],s,col)}
 const h=S(8.6,8.9,t);if(h>0){const g=c.createRadialGradient(...HUB,0,...HUB,150*h+10);g.addColorStop(0,`rgba(255,255,255,${h})`);g.addColorStop(.3,`rgba(170,200,255,${h*.7})`);g.addColorStop(1,'rgba(125,160,255,0)');c.fillStyle=g;c.fillRect(HUB[0]-200,HUB[1]-200,400,400)}
 c.restore()}
// ------------------------------------------------ room and laptop
const ROOM=cv(W,H);{const c=ROOM.getContext('2d'),g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#0d2a26');g.addColorStop(.55,'#154a45');g.addColorStop(1,'#0b1a20');c.fillStyle=g;c.fillRect(0,0,W,H);c.filter='blur(40px)';c.fillStyle='#2f8f7a';c.fillRect(1500,-50,260,900);c.fillStyle='#0a1d20';c.fillRect(120,60,330,700);c.filter='blur(9px)';const r=R(3);for(let i=0;i<70;i++){c.globalAlpha=.12+r()*.4;c.fillStyle=['#86d6b4','#9db4e8','#d9f5e9','#f0b866'][i%4];c.beginPath();c.arc(r()*W,r()*620,8+r()*26,0,7);c.fill()}c.filter='none';c.globalAlpha=1;const d=c.createLinearGradient(0,620,0,H);d.addColorStop(0,'rgba(5,9,11,0)');d.addColorStop(.35,'rgba(5,9,11,.93)');d.addColorStop(1,'#050708');c.fillStyle=d;c.fillRect(0,620,W,460);vign(c,.55)}
const SW=1216,SH=684,SX=352,SY=176;    // screen rect at rest
const DECK=cv(W,H+500);{const c=DECK.getContext('2d');c.fillStyle='#0c0c0f';rr(c,SX-26,SY-26,SW+52,SH+60,26);c.fill();c.strokeStyle='#3a3a42';c.lineWidth=2;c.stroke();c.fillStyle='#17171b';c.beginPath();c.moveTo(SX-30,SY+SH+34);c.lineTo(SX+SW+30,SY+SH+34);c.lineTo(SX+SW+190,1420);c.lineTo(SX-190,1420);c.fill();c.fillStyle='#2c2c33';c.fillRect(SX-30,SY+SH+32,SW+60,4);
 const y0=SY+SH+58;let y=y0;for(let r=0;r<6;r++){const h=r?34+r*5:20,g=(y-y0)/560*160,x0=SX+40-g,w=SW-80+2*g,n=[14,14,14,13,12,9][r];for(let i=0;i<n;i++){const kw=w/n;c.fillStyle='#08080a';let a=x0+i*kw,b=kw-7;if(r==5){const q=[1,1,1,1.2,4.4,1.2,1,1,1],s=q.reduce((p,v)=>p+v);a=x0+q.slice(0,i).reduce((p,v)=>p+v,0)/s*w;b=q[i]/s*w-7}rr(c,a,y,b,h-6,6);c.fill();c.fillStyle='rgba(225,235,255,.20)';if(!(r==5&&i==4))c.fillRect(a+b/2-5,y+h/2-5,10,2.5)}y+=h}}
const SCR=cv(W,H),sx=SCR.getContext('2d');
function laptop(z,cx,cy,t,paint){ // zoom about the screen centre, which sits at cx,cy
 const m=(z-1)*.35+1;X.save();X.translate(960,540);X.scale(m*1.03,m*1.03);X.translate(-960+Math.sin(t/END*Math.PI*2)*8,-540);X.drawImage(ROOM,0,0);X.restore();
 sx.save();paint(sx);sx.restore();const hx=SX+SW/2,hy=SY+SH/2;X.save();X.translate(cx,cy);X.scale(z,z);X.translate(-hx,-hy);X.drawImage(DECK,0,0);
 X.imageSmoothingQuality='high';rr(X,SX,SY,SW,SH,L(8,0,P(1,1.5,z)));X.clip();X.drawImage(SCR,SX,SY,SW,SH);X.restore();
 X.save();X.globalCompositeOperation='screen';const g=X.createRadialGradient(cx,cy+SH*.62*z,20,cx,cy+SH*.62*z,700*z);g.addColorStop(0,'rgba(90,110,220,.10)');g.addColorStop(1,'rgba(90,110,220,0)');X.fillStyle=g;X.fillRect(0,0,W,H);X.restore()}
const by=SY+SH/2;
// ------------------------------------------------ burst
const br=R(41),PATHS=[...Array(30)].map((_,i)=>{const a=i/30*6.283,p=[[0,0]];let x=0,y=0,h=i%2;for(let k=0;k<8;k++){const l=70+br()*230;if(h)x+=l*Math.sign(Math.cos(a)||1)*(br()<.85?1:-1);else y+=l*.72*Math.sign(Math.sin(a)||1)*(br()<.85?1:-1);h=!h;p.push([x,y])}return{p,c:HC[i%8],w:5+br()*6}}),SHARD=[...Array(80)].map((_,i)=>({a:br()*6.283,v:500+br()*1700,r:(br()-.5)*14,s:.12+br()*.3,c:HC[i%8],pill:i%5==0}));
function burst(t){const q=t-FS;if(q<0||q>.72)return;const g=EO(0,.34,q),fade=1-S(.26,.6,q);X.save();X.translate(HUB[0]*1.2,HUB[1]*1.2);X.globalCompositeOperation='screen';X.lineJoin='miter';
 for(const pa of PATHS){let tot=0;const sg=pa.p.slice(1).map((b,i)=>{const d=Math.abs(b[0]-pa.p[i][0])+Math.abs(b[1]-pa.p[i][1]);tot+=d;return d});let left=tot*g;X.beginPath();X.moveTo(0,0);for(let i=0;i<sg.length&&left>0;i++){const k=Math.min(1,left/sg[i]);X.lineTo(L(pa.p[i][0],pa.p[i+1][0],k),L(pa.p[i][1],pa.p[i+1][1],k));left-=sg[i]}
  for(const [w,a] of [[pa.w*5,.16],[pa.w*2.4,.35],[pa.w,1]]){X.lineWidth=w;X.globalAlpha=a*fade;X.strokeStyle=pa.c;X.stroke()}X.lineWidth=pa.w*.35;X.globalAlpha=.9*fade;X.strokeStyle='#fff';X.stroke()}
 X.globalCompositeOperation='source-over';for(const s of SHARD){const d=s.v*q*1.5;X.save();X.globalAlpha=1-S(.35,.7,q);X.translate(Math.cos(s.a)*d,Math.sin(s.a)*d*.7);X.rotate(s.r*q);const k=s.s*(1+q*5);if(s.pill)pill(X,0,0,k*1.3);else{X.fillStyle=s.c;X.fillRect(-26*k,-13*k,52*k,26*k)}X.restore()}X.restore()}
function headline(t){const a=EO(1.3,1.9,t)*(1-S(8.3,8.6,t)),b=EO(4.4,5,t)*(1-S(8.3,8.6,t));X.save();X.textAlign='center';X.fillStyle='#fff';X.shadowColor='rgba(0,0,0,.55)';X.shadowBlur=22;X.letterSpacing='-1.6px';const w1='From an empty timeline',w2='to the finished film';X.font=F(500,58);const A=X.measureText(w1+' ').width;X.font=F(700,58);const Bw=X.measureText(w2).width,x0=960-(A+Bw)/2;X.textAlign='left';const sh=(1-S(3.9,4.42,t))*Bw/2;X.globalAlpha=a;X.font=F(500,58);X.fillText(w1,x0+sh,94+(1-a)*20);X.globalAlpha=b;X.font=F(700,58);X.fillText(w2,x0+A,94+(1-b)*20);X.restore()}
const intro=t=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;
 if(t<FS){const z=1+S(1.0,8.8,t)*.1;laptop(z,960,by+S(1,8.8,t)*18,t,c=>{if(t<1.0)card(c,9);else{editor(c,t);const k=1-P(1.0,1.12,t);if(k>0){c.globalAlpha=k;card(c,9)}}});headline(t);
  const k=P(FS-.035,FS,t);if(k){X.fillStyle=`rgba(255,255,255,${k})`;X.fillRect(0,0,W,H)}}
 else{const f=t-FS,o=S(13.9,14.85,f);if(o<=0){film(X,f)}else{const z=Math.exp(L(Math.log(W/SW),0,o));laptop(z,960,L(540,by,o),t,c=>card(c,9))}
  burst(t);const k=1-P(FS+.05,FS+.11,t);if(k>0){X.fillStyle=`rgba(255,255,255,${k})`;X.fillRect(0,0,W,H)}}};
window.draw=t=>{if(t<G0)return intro(t);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;const u=t-G0;if(u<XF){intro(END-1/60);HO.getContext('2d').drawImage(C,0,0);guide(X,t);X.globalAlpha=1-S(0,XF,u);X.drawImage(HO,0,0);X.globalAlpha=1}else guide(X,t)};const HO=cv(W,H);window.META={TOTAL,sc:SC.map(({id,at,len,ev,part})=>({id,at,len,ev,part}))};
window.filmOnly=f=>{X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;film(X,f)};
window.grab=(q=.95,w=W)=>{if(w==W)return C.toDataURL('image/jpeg',q).slice(23);const s=cv(w,w*9/16);const x=s.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(C,0,0,s.width,s.height);return s.toDataURL('image/jpeg',q).slice(23)};
window.ready=1;
