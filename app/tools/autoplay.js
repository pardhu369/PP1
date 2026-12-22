// Test helper: plays any game by itself. In the browser console: load this file, then `await playAll()`.
window.errs=[];addEventListener('error',e=>errs.push(e.message));addEventListener('unhandledrejection',e=>errs.push('promise '+e.reason));
const T0=window.setTimeout.bind(window),nap=ms=>new Promise(r=>T0(r,ms));
let fast=true;window.setTimeout=(f,ms,...a)=>T0(f,fast?ms/40:ms,...a);
const until=async(f,n=300)=>{for(let i=0;i<n;i++){const r=f();if(r)return r;await nap(10)}throw Error('stuck: '+JSON.stringify(V.q?.[V.i])+' '+$('#h')?.textContent)};
const byU=u=>$$('#bank .tile').find(t=>t.dataset.u===u&&!t.disabled);
async function solve(){
 const it=V.q[V.i];
 if(it.g==='read'){const R=$('#slide');for(let v=0;v<=100;v+=10){R.value=v;R.dispatchEvent(new Event('input'));await nap(1)}R.dispatchEvent(new Event('change'))}
 if(it.g==='build')for(const u of units(it.w))byU(u).click();
 if(it.g==='find')$$('.pick button').find(b=>b.dataset.w===it.w).click();
 if(it.g==='write'||it.g==='letter')await pen();
 if(it.g==='sort'){for(let i=0;i<20&&!$('#next');i++){const c=await until(()=>$('.card')||$('#next'));if($('#next'))break;const w=c.getAttribute('aria-label');$$('.mons button').find(b=>fits(w,b.dataset.k)).click();await until(()=>$('.card')!==c)}}
 if(it.g==='chain'){const C=CH[it.n];for(let i=0;i<C.length-1;i++){const g=units(C[i+1])[diff(C[i],C[i+1])];(await until(()=>byU(g))).click();await nap(15);await until(()=>$('#next')||$('#mid .slot:not(.full)'))}}
 await until(()=>$('#next'));
}
async function pen(max=99){const Q=$('#paper');let k=0;for(const el of $$('.ink')){if(k++>=max)break;const m=Q.getScreenCTM(),tx=el.parentNode.transform.baseVal[0].matrix.e,n=el.getTotalLength();const ev=(t,d)=>{const p=el.getPointAtLength(d);Q.dispatchEvent(new PointerEvent(t,{pointerId:1,clientX:(p.x+tx+3)*m.a+m.e,clientY:(p.y+3)*m.d+m.f,bubbles:true}))};ev('pointerdown',0);for(let d=0;d<=n;d+=6)ev('pointermove',d);ev('pointermove',n);ev('pointerup',n)}}
async function playAll(list){
 const bad=[];let n=0;
 for(const q of list||[...ALL.map(learn),...LESSONS.flatMap((_,n)=>[[{g:'sort',n}],...(chain(n)?[[{g:'chain',n}]]:[])]),...Object.keys(PIC).map(w=>[{g:'find',w}]),...Object.keys(STROKES).map(c=>[{g:'letter',c}])]){
  start(q,{v:'home'});
  try{while(V.i<q.length){await solve();n++;if(document.documentElement.scrollWidth>innerWidth)bad.push('wide '+JSON.stringify(q[V.i]));$('#next').click()}}catch(e){bad.push(String(e.message))}}
 return{steps:n,bad,errs}}
