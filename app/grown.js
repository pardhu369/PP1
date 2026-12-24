// The grown-ups page: progress, starting lesson, own voice, reset. A small sum keeps children out.
let gate=null;
function grown(){
 if(!V.in){
  gate??=[6+rnd(4),6+rnd(4)];
  APP.innerHTML=`<div class="head val" style="background:var(--team)"><button class="round" id="back" aria-label="Back">${ICON.back}</button><h1>Grown-ups</h1></div><main class="wrap plain"><section><form id="gate"><p><label for="sum">Settings for parents. What is ${gate[0]} × ${gate[1]}?</label></p><div class="bar"><input id="sum" inputmode="numeric" autocomplete="off" size="5"><button class="big">Open</button></div><p id="h" role="status"></p></form></section></main>`;
  $('#back').onclick=()=>show({v:'home'});
  $('#gate').onsubmit=e=>{e.preventDefault();if(+$('#sum').value===gate[0]*gate[1]){gate=null;show({v:'grown',in:1})}else{hint('Not quite. Try again.');$('#sum').select()}};
  $('#sum').focus();return}
 const k=ALL.filter(known),days=Object.values(PROG.days).filter(Boolean).length,strong=k.filter(w=>PROG.words[w].b>=4).length;
 const hard=ALL.filter(w=>PROG.words[w]?.m).sort((a,b)=>PROG.words[b].m-PROG.words[a].m).slice(0,12);
 const like={a:'cat',e:'bed',i:'pin',o:'pot',u:'cup',k:'kid, cat',j:'jug',q:'queen',x:'box',y:'yum',z:'zip',sh:'ship',th:'thin',ng:'think',ur:'fur',or:'thorn'};
 const ex=s=>like[s]||ALL.find(w=>w[0]===s)||{v:'van'}[s]||'';
 APP.innerHTML=`<div class="head val" style="background:var(--team)"><button class="round" id="back" aria-label="Back">${ICON.back}</button><h1>Grown-ups</h1></div><main class="wrap plain">
 <section><h2>Progress</h2><div class="nums"><div><b>${k.length}</b>of ${ALL.length} words learned</div><div><b>${strong}</b>known well</div><div><b>${days}</b>${days===1?'day':'days'} played</div></div>
 ${hard.length?`<p>Words to practise together, most missed first:</p><div class="miss">${hard.map(w=>`<span>${w}</span>`).join('')}</div>`:'<p>Words your child finds hard will be listed here after a few shows.</p>'}</section>
 <section><h2>Daily show</h2><p>Each show has one letter to write, up to five old words, three new words and one game. New words come from this lesson onwards:</p><select id="from" aria-label="New words start from">${LESSONS.map((l,i)=>`<option value="${i}" ${i===PROG.start?'selected':''}>${i+1}. ${l.name}</option>`).join('')}</select></section>
 <section><h2>Use your own voice</h2><p>${toRecord()?`<b>${toRecord()} sounds still to record.</b> `:''}The letter sounds use a computer voice until you record them. Yours is better. Say only the sound, short and clean: “mmm”, not “muh”; “t”, not “tuh”. Press Record, say it, then press Stop.</p><p id="h" role="status"></p>
 <div class="voice">${Object.keys(IPA).map(s=>`<div><strong>${s==='k'?'c, k':s}<small>${ex(s)?'as in '+ex(s):''}</small></strong><button data-p="${s}" aria-label="Play ${s}">Play</button><button data-r="${s}" class="rec">${VOICE[s]?.b?'Redo':'Record'}</button>${VOICE[s]?.b?`<button data-x="${s}" aria-label="Remove your recording of ${s}">✕</button>`:''}</div>`).join('')}</div>
 <p id="upl" hidden style="margin-top:14px"><label for="file">Or choose a recording for </label><select id="fs">${Object.keys(IPA).map(s=>`<option>${s}</option>`).join('')}</select> <input type="file" id="file" accept="audio/*"></p></section>
 ${!window.CLIP&&deviceVoices().length?`<section><h2>Device voice</h2><p>This voice reads the words and sentences.</p><div class="bar"><select id="vox" aria-label="Device voice">${deviceVoices().map((v,i)=>`<option value="${i}"></option>`).join('')}</select><button class="quiet" id="try">Try it</button></div></section>`:''}
 <section><h2>Start over</h2><p>This clears all learned words ${cloud?'on every device':'on this device'}. Your voice recordings stay.</p><button class="quiet" id="reset">Clear progress</button></section>${window.claude?'<claude-share></claude-share>':''}</main>`;
 $('#back').onclick=()=>{stopRec?.();show({v:'home'})};
 $('#from').onchange=e=>{PROG.start=+e.target.value;PROG.startT=Date.now();save()};
 if($('#vox')){const l=deviceVoices(),x=$('#vox');[...x.options].forEach((o,i)=>o.textContent=`${l[i].name} (${l[i].lang})`);x.selectedIndex=Math.max(0,l.indexOf(deviceVoice()));x.onchange=()=>{keep(VOX,l[x.selectedIndex].voiceURI);say('t-think')};$('#try').onclick=()=>say('t-think')}
 let sure=false;$('#reset').onclick=()=>{if(!sure){sure=true;$('#reset').textContent='Tap again to clear everything';return}PROG=clean({start:PROG.start,startT:PROG.startT,reset:Date.now()});save();show(V)};
 $$('[data-p]').forEach(b=>b.onclick=()=>say(b.dataset.p));
 $$('[data-x]').forEach(b=>b.onclick=async()=>{await saveVoice(b.dataset.x,'');redraw()});
 $$('[data-r]').forEach(b=>b.onclick=()=>record(b));
 $('#file').onchange=async e=>{const f=e.target.files[0];if(f)await take($('#fs').value,f)};
}
const redraw=t=>{const y=scrollY;grown();scrollTo(0,y);if(t)hint(t)};
let stopRec=null;
async function take(key,blob){
 try{
  wake();const a=await ac.decodeAudioData(await blob.arrayBuffer()),n=Math.min(a.duration,3);
  const o=new OfflineAudioContext(1,Math.max(1,Math.ceil(n*RATE)),RATE),s=o.createBufferSource();s.buffer=a;s.connect(o.destination);s.start();
  const b=pack((await o.startRendering()).getChannelData(0),.06);
  if(!b)return redraw('That was silent. Try again, a little closer.');
  const shared=await saveVoice(key,b);redraw(shared?`Saved “${key}” for all your devices.`:`Saved “${key}” on this device.`);say(key);
 }catch{redraw('That recording could not be read. Please try again.')}}
async function record(b){
 if(stopRec)return stopRec();
 let st;
 try{st=await navigator.mediaDevices.getUserMedia({audio:true})}
 catch{hint('The microphone is not available here. Allow it in the browser settings for this page, or choose a sound file below the list.');$('#upl').hidden=false;$('#h').scrollIntoView({block:'center'});return}
 const m=new MediaRecorder(st),ch=[];b.textContent='Stop';b.classList.add('live');
 const t=setTimeout(()=>stopRec?.(),3000);
 m.ondataavailable=e=>ch.push(e.data);
 m.onstop=()=>{clearTimeout(t);stopRec=null;st.getTracks().forEach(x=>x.stop());if(b.isConnected)take(b.dataset.r,new Blob(ch,{type:m.mimeType}))};
 stopRec=()=>{if(m.state!=='inactive')m.stop()};m.start();
}

/* start, and come back to the same place after an update */
{
 onSync=()=>{if(V.v==='home'||V.v==='lesson'){const y=scrollY;show(V);scrollTo(0,y)}};
 const hot=window.claude?.hot;
 hot?.snapshot?.(()=>V);
 const go=d=>show(d&&['home','lesson','letters','game','grown'].includes(d.v)?d:{v:'home'});
 hot?.ready?hot.ready(go):go(hot?.data);
}
