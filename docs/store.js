// Progress and voice clips. Kept in this browser, and also in the family's private space when the
// page is opened on claude.ai, so a laptop and an iPad share them.
const KEY='sound-theatre-v2',VKEY='sound-theatre-voice';
const dayNo=(d=new Date())=>Math.floor((d-d.getTimezoneOffset()*6e4)/864e5);
const GAP=[1,1,2,4,7,14];                  // days until a word comes back, by box
let PROG={words:{},letters:{},days:{},start:0,startT:0,reset:0};
let VOICE={};                              // sound key -> {b:base64, t:time}
const num=x=>Number.isFinite(+x)?+x:0;

function clean(o){
 const r={words:{},letters:{},days:{},start:Math.min(LESSONS.length-1,Math.max(0,num(o?.start)|0)),startT:num(o?.startT),reset:num(o?.reset)};
 for(const w of ALL){const x=o?.words?.[w];if(x)r.words[w]={b:num(x.b),d:num(x.d),m:num(x.m),t:num(x.t)}}
 for(const c in STROKES){const x=o?.letters?.[c];if(x)r.letters[c]={n:num(x.n),t:num(x.t)}}
 for(const k in o?.days||{})if(/^\d+$/.test(k))r.days[k]=num(o.days[k]);
 return r}
// Newest entry wins, item by item, so two devices never wipe each other
function merge(a,b){
 const r=clean({}),cut=r.reset=Math.max(a.reset,b.reset),s=a.startT>=b.startT?a:b;r.start=s.start;r.startT=s.startT;
 for(const k of['words','letters'])for(const o of[a,b])for(const i in o[k])if(o[k][i].t>cut&&!(r[k][i]?.t>=o[k][i].t))r[k][i]=o[k][i];
 for(const o of[a,b])if(o.reset===cut)for(const d in o.days)r.days[d]=Math.max(r.days[d]||0,o.days[d]);
 return r}
const read=k=>{try{return JSON.parse(localStorage.getItem(k))}catch{return null}};
const keep=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
PROG=clean(read(KEY));VOICE=read(VKEY)||{};

let cloud=null,ready=false,busy=false,dirty=false,timer,onSync=()=>{};
function save(){keep(KEY,PROG);dirty=true;clearTimeout(timer);timer=setTimeout(push,1200)}
async function push(){
 if(!cloud||!ready||busy||!dirty)return;
 busy=true;dirty=false;let ok=true;
 try{await cloud.doc('progress').set({k:'progress',json:JSON.stringify(PROG)})}catch{dirty=true;ok=false}
 busy=false;if(dirty){clearTimeout(timer);timer=setTimeout(push,ok?1200:15000)}}
async function saveVoice(key,b){
 VOICE[key]={b,t:Date.now()};keep(VKEY,VOICE);delete BUF[key];
 if(!cloud)return false;
 try{await cloud.doc('voice-'+key).set({k:key,b,t:VOICE[key].t});return true}catch{return false}}
(async()=>{
 try{
  const [db,user]=await Promise.all([window.claude?.use?.('db'),window.claude?.use?.('user')]);
  const id=await user?.id();if(!db||!id)return;
  const base='data/users/'+id;cloud={doc:n=>db.doc(base+'/'+n)};
  db.collection(base).onSnapshot(s=>{
   for(const d of s.docs){const v=d.data();
    if(v?.k==='progress'){let o;try{o=clean(JSON.parse(v.json))}catch{continue}
     const m=merge(PROG,o);if(JSON.stringify(m)!==JSON.stringify(o))dirty=true;PROG=m;keep(KEY,PROG)}
    else if(IPA[v?.k]&&typeof v.b==='string'&&num(v.t)>num(VOICE[v.k]?.t)){VOICE[v.k]={b:v.b,t:num(v.t)};delete BUF[v.k];keep(VKEY,VOICE)}}
   if(!s.metadata?.fromCache){if(!ready&&Object.keys(PROG.words).length)dirty=true;ready=true}
   push();onSync()},()=>{});
 }catch{}
})();

function mark(w,ok){
 const x=PROG.words[w]||{b:0,d:0,m:0,t:0},b=ok?Math.min(5,x.b+1):Math.min(1,x.b||1);
 PROG.words[w]={b,d:dayNo()+GAP[b],m:x.m+(ok?0:1),t:Date.now()};save()}
const known=w=>PROG.words[w]?.b>0;

/* sound */
let ac,src,seqN=0;const BUF={};
function wake(){try{ac??=new (window.AudioContext||window.webkitAudioContext)();if(ac.state!=='running')ac.resume()}catch{}}
for(const e of['pointerdown','touchend','keydown'])addEventListener(e,wake,true);
function buffer(k){
 if(BUF[k])return BUF[k];
 const b=VOICE[k]?.b||window.CLIP?.[k];if(!b||!ac)return null;
 const f=unpack(b),a=ac.createBuffer(1,f.length,RATE);a.getChannelData(0).set(f);return BUF[k]=a}
// Where there is no clip, the device's own voice speaks. It reads words and sentences well, but only
// comes close on single letter sounds, so a grown-up should record those.
const NEARLY={a:'ah',e:'eh',i:'ih',o:'o',u:'uh',b:'buh',k:'kuh',d:'duh',f:'fff',g:'guh',h:'huh',j:'juh',l:'ull',m:'mmm',n:'nnn',p:'puh',q:'kwuh',r:'ruh',s:'sss',t:'tuh',v:'vvv',w:'wuh',x:'ks',y:'yuh',z:'zzz',sh:'shh',th:'thh',ng:'ing',ur:'er',or:'or'};
const TTS=window.speechSynthesis,VOX='sound-theatre-device-voice';
const deviceVoices=()=>TTS?TTS.getVoices().filter(v=>/^en/i.test(v.lang)):[];
function deviceVoice(){
 const l=deviceVoices(),me=(navigator.language||'').replace('_','-');
 return l.find(v=>v.voiceURI===read(VOX))||l.find(v=>v.lang.replace('_','-')===me)||l.find(v=>/GB/.test(v.lang))||l[0]}
const lineFor=k=>k.startsWith('w-')?k.slice(2):k.startsWith('t-')?SAY[k.slice(2)]:NEARLY[k]||(CLIPS.find(c=>c[0]===k)||[])[2];
const lengthOf=k=>{const b=ac&&buffer(k);return b?b.duration*1000:k.startsWith('t-')||k==='bye'?600+lineFor(k).length*75:NEARLY[k]?600:950};
function speak(k){
 const t=lineFor(k);if(!TTS||!t)return 0;
 try{const u=new SpeechSynthesisUtterance(t),v=deviceVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=.8;speak.now=u;TTS.speak(u)}catch{return 0}
 return lengthOf(k)}
// Phones and tablets only let a page speak after a touch, so the first touch says nothing, silently
addEventListener('pointerup',()=>{if(TTS&&!window.CLIP)try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;TTS.speak(u)}catch{}},{once:true,capture:true});
function play1(k){
 wake();let b;try{b=buffer(k)}catch{}
 try{src?.stop()}catch{}
 try{if(TTS?.speaking||TTS?.pending)TTS.cancel()}catch{}
 if(!b)return speak(k);
 src=ac.createBufferSource();src.buffer=b;src.connect(ac.destination);src.start();return b.duration*1000}
// say('s') or say(['n','d']): plays in order, returns how long it takes in ms
function say(k){
 const n=++seqN,l=[].concat(k);let ms=0;
 l.forEach((x,i)=>{if(!i)ms=play1(x)+60;else{setTimeout(()=>n===seqN&&play1(x),ms);ms+=lengthOf(x)+60}});
 return ms}
function sayText(t){
 wake();try{src?.stop()}catch{}
 try{if(TTS?.speaking||TTS?.pending)TTS.cancel()}catch{}
 if(!TTS||!t)return 0;
 try{const u=new SpeechSynthesisUtterance(t),v=deviceVoice();if(v){u.voice=v;u.lang=v.lang}else u.lang='en-GB';u.rate=.9;speak.now=u;TTS.speak(u)}catch{return 0}
 return 600+t.length*75}
const toRecord=()=>window.CLIP?0:Object.keys(IPA).filter(s=>!VOICE[s]?.b).length;
