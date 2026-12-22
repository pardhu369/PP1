// Two pretend devices sharing one pretend cloud
const fs=require('fs'),path=require('path'),rd=f=>fs.readFileSync(path.join(__dirname,'..',f),'utf8');
const docs={},subs=[];const fire=()=>subs.forEach(f=>f({metadata:{fromCache:false},docs:Object.values(docs).map(v=>({data:()=>v}))}));
const db={doc:p=>({set:async v=>{docs[p]=v;setTimeout(fire,5)}}),collection:()=>({onSnapshot:f=>{subs.push(f);setTimeout(fire,5)}})};
const device=()=>{const ls={};return new Function('window','localStorage','addEventListener','setTimeout',rd('words.js')+rd('codec.js')+rd('store.js')+';return{mark,saveVoice,get P(){return PROG},get V(){return VOICE},set P(v){PROG=v},clean,save}')({claude:{use:async n=>n==='db'?db:{id:async()=>'u1'}}},{getItem:k=>ls[k]??null,setItem:(k,v)=>ls[k]=v},()=>{},(f,ms)=>setTimeout(f,ms/20))};
const nap=ms=>new Promise(r=>setTimeout(r,ms)),A=device(),B=device(),eq=(n,a,b)=>console.log(JSON.stringify(a)===JSON.stringify(b)?'ok  ':'FAIL',n,a);
(async()=>{
 A.mark('cat',true);B.mark('dog',true);await nap(400);
 eq('both devices have both words',[Object.keys(A.P.words).sort(),Object.keys(B.P.words).sort()],[['cat','dog'],['cat','dog']]);
 await A.saveVoice('s','QUJD');await nap(100);eq('voice reaches the other device',B.V.s?.b,'QUJD');
 await nap(5);B.P=B.clean({reset:Date.now()});B.save();await nap(400);eq('clearing clears both',[Object.keys(A.P.words).length,Object.keys(B.P.words).length],[0,0]);
 A.mark('sun',true);await nap(400);eq('learning goes on after clearing',Object.keys(B.P.words),['sun']);
 process.exit()})();
