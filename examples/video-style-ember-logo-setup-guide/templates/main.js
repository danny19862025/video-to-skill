import {W,H,fonts} from './ui.js';await fonts();const {guide,prep,SC,TOTAL}=await import('./guide.js');
const C=document.getElementById('c'),X=C.getContext('2d');
window.draw=async t=>{t=Math.min(t,TOTAL-.001);await prep(t);X.setTransform(1,0,0,1,0,0);X.globalAlpha=1;guide(X,t)};
window.META={TOTAL,sc:SC.map(({id,at,len,ev,k,step})=>({id,at,len,ev,k,step}))};
window.grab=(q=.95)=>C.toDataURL('image/jpeg',q).slice(23);window.ready=1;
