const APP=document.getElementById('app'),$=q=>APP.querySelector(q),$$=q=>[...APP.querySelectorAll(q)];
const VOW='aeiou',COL=['#d8433a','#2457d6','#2f8f3c','#7a2fc0','#b85a12','#0f7f93','#b8306f'];
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd=n=>Math.random()*n|0,mix=a=>a.map(v=>[Math.random(),v]).sort((x,y)=>x[0]-y[0]).map(x=>x[1]);
const kind=u=>u.length>1?'t':VOW.includes(u)?'v':'';
const cap=w=>w[0].toUpperCase()+w.slice(1);
const lessonOf=w=>LESSONS.findIndex(l=>l.words.includes(w));
let V={v:'home'},round=0;                 // V: which screen is showing
const later=(f,ms)=>{const r=round;setTimeout(()=>r===round&&f(),ms)};
const pic=w=>`<svg class="pic" viewBox="0 0 200 200" aria-hidden="true">${PIC[w]}</svg>`;
const lion=()=>`<svg class="lion" viewBox="0 0 200 200" aria-hidden="true">${LION}</svg>`;
// Letters are drawn from the handwriting strokes, so reading and writing look the same
function glyph(t){let x=0,g='';for(const c of t){const [w,...p]=STROKES[c];g+=p.map(d=>`<path transform="translate(${x} 0)" d="${d}"/>`).join('');x+=w+12}return `<svg class="glyph" viewBox="-6 -10 ${x} 172" aria-hidden="true">${g}</svg>`}
const tile=(u,tag='button',x='')=>`<${tag} class="tile ${kind(u)} ${u.length>1?'w2':''}" data-u="${u}" ${tag==='button'?`aria-label="${u}"`:''} ${x}>${glyph(u)}</${tag}>`;
const ICON={back:'<svg viewBox="0 0 24 24"><path d="M14 5 7 12l7 7"/></svg>',ear:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l6 5V4L8 9zM17.5 9q2.5 3 0 6"/></svg>'};

function show(v){V=v;round++;document.querySelectorAll('.bit').forEach(b=>b.remove());APP.className='';scrollTo(0,0);({home,lesson,letters,game,grown:()=>grown()})[v.v]()}

/* ---- home ---- */
function home(){
 const done=PROG.days[dayNo()],left=toRecord();
 APP.innerHTML=`<div class="home"><div class="stage"><svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice"><path fill="#7a1420" d="M0 0h800v400H0z"/></svg><div class="curtain l"></div><div class="curtain r"></div>
 <div class="sign"><h1>Sound theatre</h1><button class="cast" id="leo" aria-label="Hear Leo the lion">${lion()}<span>Hello! Tap a lesson, or start today's show.</span></button>
 <button class="big" id="today">${done?'Play another show':"Start today's show"}</button></div></div>
 <main class="wrap"><h2>Menu</h2><div class="menu">
 <button class="menu-card" id="abc" style="background:var(--blue)">${glyph('a')}<b>Letters</b><span>a to z</span></button>
 <button class="menu-card" id="grown" style="background:var(--team)"><b>Grown-ups</b><span>${left?left+' sounds to record':'Settings for parents'}</span></button></div>
 <h2>English</h2><div class="lessons">${LESSONS.map((l,n)=>{const k=l.words.filter(known).length;return `<button class="lesson" id="l${n}" style="background:${COL[n%7]}">${pic(l.words.find(w=>PIC[w]))}<b>${l.name}</b><span>${k} of ${l.words.length} words</span><div class="meter"><i style="width:${k/l.words.length*100}%"></i></div></button>`}).join('')}</div></main></div>`;
 $('#today').onclick=()=>start(today(),{v:'home'},true);
 $('#leo').onclick=()=>sayText($('#leo span').textContent);
 $('#abc').onclick=()=>show({v:'letters'});$('#grown').onclick=()=>show({v:'grown'});
 LESSONS.forEach((_,n)=>$('#l'+n).onclick=()=>show({v:'lesson',n}));
}
// Three new words, up to five old ones, one letter to practise and one game
function today(){
 const d=dayNo(),old=ALL.filter(w=>known(w)&&PROG.words[w].d<=d).sort((a,b)=>PROG.words[a].b-PROG.words[b].b||PROG.words[a].d-PROG.words[b].d).slice(0,5);
 const order=[...LESSONS.slice(PROG.start),...LESSONS.slice(0,PROG.start)].flatMap(l=>l.words),fresh=order.filter(w=>!known(w)).slice(0,3);
 if(!fresh.length&&!old.length)old.push(...mix(ALL).slice(0,5));
 const q=[{g:'letter',c:TRICKY[(d+(PROG.days[d]||0))%TRICKY.length]}];
 old.forEach((w,i)=>q.push({g:PIC[w]&&i%2===0?'find':'build',w,mark:1}));
 fresh.forEach(w=>q.push(...learn(w)));
 const n=lessonOf(fresh[0]||old[0]);
 q.push(chain(n)&&d%2?{g:'chain',n}:{g:'sort',n});
 return q}
const learn=w=>[{g:'read',w},{g:'build',w},{g:'write',w,mark:1,win:1}];
function start(q,back,daily){show({v:'game',q,i:0,back,daily:!!daily})}

/* ---- lesson ---- */
function lesson(){
 const n=V.n,l=LESSONS[n];
 APP.innerHTML=`<div class="head val" style="background:${COL[n%7]}"><button class="round" id="back" aria-label="Back">${ICON.back}</button><h1>${l.name}</h1></div>
 <main class="wrap"><div class="bar"><button class="big" id="new">Learn the next word</button><button class="quiet" id="sort">Feed the monsters</button>${chain(n)?'<button class="quiet" id="chain">Change a letter</button>':''}<button class="quiet" id="find">Read and find</button></div>
 <h2>Words</h2><div class="words">${l.words.map(w=>`<button id="w-${w}" aria-label="${w}">${known(w)?PIC[w]?pic(w):'<span class="q star">★</span>':'<span class="q">?</span>'}${glyph(w)}</button>`).join('')}</div></main>`;
 const me={v:'lesson',n};
 $('#back').onclick=()=>show({v:'home'});
 $('#new').onclick=()=>start(learn(l.words.find(w=>!known(w))||l.words[rnd(l.words.length)]),me);
 $('#sort').onclick=()=>start([{g:'sort',n}],me);
 $('#find').onclick=()=>start(mix(l.words.filter(w=>PIC[w])).slice(0,5).map(w=>({g:'find',w})),me);
 if($('#chain'))$('#chain').onclick=()=>start([{g:'chain',n}],me);
 l.words.forEach(w=>$('#w-'+w).onclick=()=>start(learn(w),me));
}
function letters(){
 APP.innerHTML=`<div class="head val" style="background:var(--blue)"><button class="round" id="back" aria-label="Back">${ICON.back}</button><h1>Letters a to z</h1></div>
 <main class="wrap"><p style="margin-bottom:16px">Pick a letter to hear and write. The gold ones need the most practice.</p><div class="words abc">${Object.keys(STROKES).sort().map(c=>`<button id="c-${c}" class="${TRICKY.includes(c)?'hard':''}" aria-label="${c}">${glyph(c)}</button>`).join('')}</div></main>`;
 $('#back').onclick=()=>show({v:'home'});
 Object.keys(STROKES).forEach(c=>$('#c-'+c).onclick=()=>start([{g:'letter',c}],{v:'letters'}));
}

/* ---- one game screen: a stage above, a panel below ---- */
let miss=0;
function game(){
 const it=V.q[V.i];if(!it)return finale();
 miss=0;
 APP.innerHTML=`<div class="game"><div class="stage" id="stage"><svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" role="img" id="scene"></svg><button class="bubble" id="bub" hidden></button><div class="curtain l"></div><div class="curtain r"></div>
 <div class="top"><button class="round" id="back" aria-label="Stop and go back">${ICON.back}</button><div class="dots" role="img" aria-label="Step ${V.i+1} of ${V.q.length}">${V.q.map((_,i)=>`<i class="${i<V.i?'on':i===V.i?'now':''}"></i>`).join('')}</div><button class="round" id="hear" aria-label="Hear it" hidden>${ICON.ear}</button></div></div>
 <main class="panel"><button class="coach" id="leo" aria-label="Hear Leo the lion">${lion()}<span class="hint" id="h">You can do it!</span></button><div id="panel"></div></main></div>`;
 $('#back').onclick=()=>show(V.back);$('#leo').onclick=()=>sayText($('#h').textContent);
 if(it.w)scene(it.w,it.g==='build'&&V.q[V.i-1]?.w===it.w||it.g==='write');else scene(null,true);
 hint(({read:'Tap each letter. Then slide to read the word.',build:'Listen. Then drag the letters into the boxes.',write:'Start at the yellow dot. Follow it with your finger.',letter:'Start at the yellow dot. Follow it with your finger.',find:'Read the word. Then tap its picture.',sort:'Which sound can you hear? Feed the right monster.',chain:'Change one letter to make a new word. Listen!'})[it.g]);
 ({read:gRead,build:gBuild,write:gWrite,letter:gLetter,find:gFind,sort:gSort,chain:gChain})[it.g](it);
}
function scene(w,open){
 const p=w&&PIC[w],n=w?lessonOf(w):0,bg=!w?'room':SEA.includes(w)?'sea':w==='frog'||w==='pond'?'pond':w==='pig'?'farm':p?['meadow','room','farm'][(n+w.length+w.charCodeAt(0))%3]:'room';
 const s=p?230:190;
 $('#scene').innerHTML=BG[bg]+`<g class="hero"><svg x="${400-s/2}" y="${p?w==='sun'?104:SEA.includes(w)?110:138:176}" width="${s}" height="${s}" viewBox="0 0 200 200">${PIC[p?w:'frog']}</svg></g>`;
 const b=$('#bub');b.hidden=!w||!!p;
 if(w&&!p){b.innerHTML=SAY[w].replace(new RegExp(`\\b${w}\\b`,'i'),'<b>$&</b>');b.onclick=()=>say('t-'+w)}
 curtain(open,w);
}
function curtain(o,w){$('#stage').classList.toggle('open',!!o);$('#scene').setAttribute('aria-label',!o?'A closed curtain':PIC[w]?'A picture of: '+w:'A friendly frog')}
const hearWord=w=>{const h=$('#hear');h.hidden=false;h.onclick=()=>say('w-'+w)};
const hint=t=>{const h=$('#h');if(!h)return;h.textContent=t;const c=$('#leo');if(c){c.classList.remove('hop');void c.offsetWidth;c.classList.add('hop')}};
// Shows the button that moves on. `it.mark` steps record how the child did.
function done(it,text){
 if(it.mark)mark(it.w,miss<2);
 const last=V.i===V.q.length-1,nx=V.q[V.i+1];
 if(text)hint(text);
 $('#foot').innerHTML=`<button class="big" id="next">${last?'Finish':nx.w&&nx.w===it.w?({build:'Build it',write:'Write it'})[nx.g]||'Next':'Next'}</button>`;
 $('#next').onclick=()=>{V.i++;show(V)};
 if(it.win)party();
}
function party(){
 $('#stage').classList.add('party');
 for(let i=0;i<36;i++){const c=document.createElement('i');c.className='bit';c.style.cssText=`left:${Math.random()*98}%;background:${['#ffc52e','#d92f3c','#2457d6','#54bd4a'][i%4]};animation-delay:${Math.random()*.7}s`;document.body.append(c);setTimeout(()=>c.remove(),3200)}
}
function finale(){
 const ws=[...new Set(V.q.map(i=>i.w).filter(w=>w&&PIC[w]))].slice(0,3);while(ws.length<3)ws.push(['frog','cat','sun','pug'].find(w=>!ws.includes(w)));
 if(V.daily&&!V.counted){V.counted=true;PROG.days[dayNo()]=(PROG.days[dayNo()]||0)+1;save()}
 APP.innerHTML=`<div class="game"><div class="stage open" id="stage"><svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMax slice" role="img" aria-label="Your friends take a bow">${BG.meadow}${ws.map((w,i)=>`<g class="hero"><svg x="${[165,315,465][i]}" y="${[195,185,195][i]}" width="170" height="170" viewBox="0 0 200 200">${PIC[w]}</svg></g>`).join('')}</svg><div class="curtain l"></div><div class="curtain r"></div></div>
 <main class="panel"><h1 style="font-size:40px;line-height:1.05;text-align:center">${V.daily?'Great show!':'You did it!'}</h1><div class="foot"><button class="big" id="next">${V.daily?'Back to the theatre':'Done'}</button></div></main></div>`;
 $('#next').onclick=()=>show(V.back);say(V.daily?'bye':'yay');party();
}

/* ---- dragging, shared by the building and sorting games ---- */
function dragTap(el,spots,onDrop,onTap){
 let x,y,id=null,moved=false;
 el.onpointerdown=e=>{id=e.pointerId;x=e.clientX;y=e.clientY;moved=false;try{el.setPointerCapture(id)}catch{}};
 el.onpointermove=e=>{if(e.pointerId!==id)return;const a=e.clientX-x,b=e.clientY-y;if(Math.hypot(a,b)>8)moved=true;if(moved){el.classList.add('drag');el.style.translate=`${a}px ${b}px`}};
 const end=()=>{id=null;el.classList.remove('drag');el.style.translate=''};
 el.onpointerup=e=>{if(e.pointerId!==id)return;end();if(!moved)return;
  let best=-1,bd=1e9;spots().forEach((s,i)=>{const r=s.getBoundingClientRect(),dx=Math.max(0,Math.abs(e.clientX-r.x-r.width/2)-r.width/2),dy=Math.max(0,Math.abs(e.clientY-r.y-r.height/2)-r.height/2),d=Math.hypot(dx,dy);if(d<44&&d<bd){bd=d;best=i}});
  if(best>=0)onDrop(best)};
 el.onpointercancel=end;
 el.onclick=()=>{if(moved){moved=false;return}onTap()};
}
const shake=e=>{e.classList.remove('no');void e.offsetWidth;e.classList.add('no')};

/* 1 Read: slide through the sounds, then the curtain opens */
function gRead(it){
 const w=it.w,U=units(w);
 $('#panel').innerHTML=`<div class="row ${U.length>3?'long':''}">${U.map(u=>tile(u)).join('')}</div>
 <input type="range" id="slide" min="0" max="100" value="0" aria-label="Slide to read the word"><div class="foot" id="foot"></div>`;
 const T=$$('.tile'),R=$('#slide'),lit=i=>T.forEach((t,j)=>t.classList.toggle('lit',i===j));let at=-1,end=false,first=true;
 T.forEach((t,i)=>t.onclick=()=>{lit(i);say(sound(w,i));later(()=>lit(-1),600)});
 R.oninput=()=>{if(end)return;const v=+R.value,i=Math.min(T.length-1,Math.floor(v/92*T.length));
  if(v>2&&i>at){at=i;lit(i);say(sound(w,i))}
  if(v>=97){end=true;later(()=>{T.forEach(t=>t.classList.add('lit'));const m=say('w-'+w);curtain(true,w);hearWord(w);if(first){first=false;done(it,'You read it!')}if(!PIC[w])later(()=>say('t-'+w),m+500)},450)}};
 R.onchange=()=>later(()=>{R.value=0;at=-1;end=false;lit(-1)},end?1700:150);
}

/* 2 Build: drag or tap tiles into the boxes */
const NEAR={b:'dp',d:'bt',p:'bg',g:'kj',f:'vh',v:'fw',m:'nw',n:'mr',r:'ln',l:'rt',s:'zf',z:'sj',t:'dk',k:'gt',c:'gt',h:'nf',j:'gy',w:'vm',y:'jw',sh:'sj',th:'tf',ur:'or',or:'ur',er:'or',mb:'nb'};
function decoys(U){
 const snd=u=>SAME[u]||u,out=[],ok=x=>![...U,...out].some(u=>snd(u)===snd(x));
 const v=mix([...VOW]).find(ok);if(v)out.push(v);
 for(const u of mix(U.filter(u=>!VOW.includes(u)))){const n=NEAR[u];const c=mix(n==='or'||n==='ur'?[n]:[...n]).find(ok);if(c){out.push(c);break}}
 return out}
function gBuild(it){
 const w=it.w,U=units(w);let left=U.length;
 $('#panel').innerHTML=`<div class="row ${U.length>3?'long':''}">${U.map(u=>`<div class="slot ${u.length>1?'w2':''}"></div>`).join('')}</div><div class="row long" id="bank">${mix([...U,...decoys(U)]).map(u=>tile(u)).join('')}</div><div class="foot" id="foot"></div>`;
 const slots=$$('.slot');hearWord(w);later(()=>say('w-'+w),400);
 const drop=(t,i)=>{const u=t.dataset.u;
  if(i<0)return;
  if(U[i]!==u||slots[i].firstChild){miss++;say(SAME[u]||u);shake(t);hint('Listen to that sound. Try another one.');return}
  slots[i].classList.add('full');slots[i].innerHTML=tile(u,'div');t.classList.add('used');t.disabled=true;const ms=say(sound(w,i));hint('Yes!');
  if(!--left)later(()=>{say('w-'+w);curtain(true,w);$('#bank').hidden=true;done(it,'You built it!')},ms+250)};
 $$('#bank .tile').forEach(t=>dragTap(t,()=>slots,i=>drop(t,i),()=>drop(t,slots.findIndex(s=>!s.firstChild))));
}

/* 3 Write: follow each stroke in the right order and direction */
function gWrite(it){trace(units(it.w).map((u,i)=>[u,sound(it.w,i)]),()=>{const m=say('w-'+it.w);later(()=>say('yay'),m+200);done(it,'You did it!')});hearWord(it.w)}
function gLetter(it){
 const c=it.c;trace([c,c,c].map(u=>[u,SAME[u]||u]),()=>{PROG.letters[c]={n:(PROG.letters[c]?.n||0)+1,t:Date.now()};save();say('yay');done({...it,win:1},'Lovely writing!')},22);
 $('#hear').hidden=false;$('#hear').onclick=()=>say(SAME[c]||c);later(()=>say(SAME[c]||c),400);
}
function trace(U,finish,gap=16){
 let x=0,g='';const st=[];
 for(const [u,sd] of U)[...u].forEach((c,ci)=>{const [w,...ps]=STROKES[c];
  ps.forEach((d,i)=>{g+=`<g transform="translate(${x} 0)"><path class="gd" d="${d}"/><path class="ink ${kind(u)}" d="${d}" visibility="hidden"/></g>`;st.push({x,end:i===ps.length-1&&ci===u.length-1?sd:''})});x+=w+gap});
 x-=gap;
 $('#panel').innerHTML=`<svg id="paper" viewBox="-14 -14 ${x+28} 178" role="img" aria-label="Trace the letters" overflow="hidden">${[[0,'#e0566a'],[50,'#4d7fe8'],[100,'#4d7fe8'],[150,'#e0566a']].map(([y,c])=>`<path d="M-3000 ${y}H4000" stroke="${c}" stroke-width="1.6"/>`).join('')}${g}<circle id="dot" r="9" fill="#ffc52e" stroke="#221d4f" stroke-width="3"/></svg><div class="foot" id="foot"><button class="quiet" id="again">Start again</button></div>`;
 const Q=$('#paper'),D=$('#dot'),ink=$$('.ink'),my=round;
 st.forEach((s,i)=>{s.el=ink[i];s.len=s.el.getTotalLength();s.at=0;const n=Math.max(1,Math.round(s.len/2));s.pts=Array.from({length:n+1},(_,k)=>{const p=s.el.getPointAtLength(s.len*k/n);return[p.x+s.x,p.y]})});
 let cur=0,down=false,last,demo=0;
 const put=p=>{D.setAttribute('cx',p[0]);D.setAttribute('cy',p[1])};put(st[0].pts[0]);
 (function loop(){ // the dot shows the way until the child touches
  if(my!==round||!Q.isConnected||!st[cur])return;const s=st[cur];
  if(!down&&!calm){demo++;const k=Math.max(0,demo-40)*.8;put(s.pts[Math.min(s.pts.length-1,s.at+Math.floor(k))]);if(k>s.pts.length-s.at+25)demo=0}
  requestAnimationFrame(loop)})();
 const step=p=>{const s=st[cur];if(!s)return;let b=-1,bd=24;
  for(let i=s.at;i<=Math.min(s.pts.length-1,s.at+12);i++){const d=Math.hypot(s.pts[i][0]-p[0],s.pts[i][1]-p[1]);if(d<bd){bd=d;b=i}}
  if(b<0)return;
  s.at=b;s.el.setAttribute('visibility','visible');s.el.style.strokeDasharray=`${s.len*b/(s.pts.length-1)+.01} 9999`;put(s.pts[b]);
  if(s.pts.length<4||b>=s.pts.length-4){s.el.style.strokeDasharray='';down=false;demo=0;cur++;const ms=s.end?say(s.end):0;if(st[cur])put(st[cur].pts[0]);else{D.remove();later(finish,ms+250)}}};
 const pos=e=>{const q=new DOMPoint(e.clientX,e.clientY).matrixTransform(Q.getScreenCTM().inverse());return[q.x,q.y]};
 Q.onpointerdown=e=>{if(!st[cur])return;try{Q.setPointerCapture(e.pointerId)}catch{}down=true;last=pos(e);put(st[cur].pts[st[cur].at]);step(last)};
 Q.onpointermove=e=>{if(!down)return;const c=e.getCoalescedEvents?.();for(const v of c?.length?c:[e]){const q=pos(v),o=last,n=Math.ceil(Math.hypot(q[0]-o[0],q[1]-o[1])/5)||1;for(let i=1;i<=n&&down;i++)step([o[0]+(q[0]-o[0])*i/n,o[1]+(q[1]-o[1])*i/n]);last=q}};
 Q.onpointerup=Q.onpointercancel=()=>{down=false;demo=0};
 $('#again').onclick=()=>show(V);
}

/* 4 Read and find: read the word, then choose its picture */
function gFind(it){
 const w=it.w,like=new Set(ALIKE.filter(g=>g.includes(w)).flat()),others=Object.keys(PIC).filter(x=>x!==w&&!like.has(x));
 const near=mix(others.filter(x=>x[0]===w[0]||x.slice(-2)===w.slice(-2)))[0],pick=[w];if(near)pick.push(near);
 for(const x of mix(others)){if(pick.length>2)break;if(!pick.includes(x)&&!ALIKE.some(g=>g.includes(x)&&pick.some(y=>g.includes(y))))pick.push(x)}
 const U=units(w);
 $('#panel').innerHTML=`<div class="row ${U.length>3?'long':''}">${U.map(u=>tile(u)).join('')}</div><div class="pick">${mix(pick).map(x=>`<button data-w="${x}" aria-label="Picture of ${x}">${pic(x)}</button>`).join('')}</div><div class="foot" id="foot"></div>`;
 $$('.tile').forEach((t,i)=>t.onclick=()=>say(sound(w,i)));
 $$('.pick button').forEach(b=>b.onclick=()=>{if($('#next'))return say('w-'+b.dataset.w);
  if(b.dataset.w===w){say('w-'+w);curtain(true,w);b.classList.add('lit');hearWord(w);miss=miss?2:0;done(it,'Yes!')}
  else{miss++;shake(b);say('w-'+b.dataset.w);hint('Tap the letters and read it again.')}});
}

/* 5 Feed the monsters: sort words by their sound */
const fits=(w,k)=>{const u=units(w);return k==='l'||k==='r'?u.length>3&&u[1]===k:k.length>1&&!'sh th'.includes(k)?w.endsWith(k):u.includes(k)};
function sortWords(n){
 const [a,b]=LESSONS[n].sort,take=k=>{const o=k===a?b:a,l=ALL.filter(w=>fits(w,k)&&!fits(w,o)&&lessonOf(w)<=n+1).sort((x,y)=>Math.abs(lessonOf(x)-n)-Math.abs(lessonOf(y)-n));return mix(l.slice(0,9)).slice(0,4)};
 return mix([...take(a),...take(b)])}
const monster=(k,c,d)=>`<button data-k="${k}" aria-label="Monster that eats ${k} words"><svg viewBox="0 0 220 200"><path d="M42 58 30 12l40 26zM178 58l12-46-40 26z" fill="${d}"/><path d="M20 194V96q0-68 90-68t90 68v98q-18-18-36 0-18-18-36 0-18-18-36 0-18-18-36 0-18-18-36 0z" fill="${c}"/><circle cx="80" cy="62" r="17" fill="#fff"/><circle cx="140" cy="62" r="17" fill="#fff"/><circle cx="82" cy="65" r="9" fill="#221d4f"/><circle cx="138" cy="65" r="9" fill="#221d4f"/><rect x="42" y="88" width="136" height="82" rx="34" fill="#221d4f"/><path d="M64 88h18l-9 14zM138 88h18l-9 14z" fill="#fff"/><svg x="60" y="92" width="100" height="78" viewBox="-6 -4 ${[...k].reduce((s,c)=>s+STROKES[c][0]+12,0)} 160" style="color:#fff" class="glyph">${glyph(k).replace(/^<svg[^>]*>|<\/svg>$/g,'')}</svg></svg></button>`;
function gSort(it){
 const [a,b]=LESSONS[it.n].sort,Q=sortWords(it.n);let i=0;
 const ks=k=>k.length>1&&!IPA[k]?[...k].map(c=>SAME[c]||c):k;
 $('#panel').innerHTML=`<div class="row" id="plate" style="min-height:100px"></div><div class="mons">${monster(a,'#e8553f','#b9302a')}${monster(b,'#3f8fe8','#2457d6')}</div><div class="foot" id="foot"></div>`;
 const M=$$('.mons button');
 const next=()=>{const w=Q[i];if(!w){$('#hear').hidden=true;$('#plate').innerHTML='';say('yay');done({...it,win:1},'The monsters are full!');return}
  scene(w,true);hearWord(w);$('#plate').innerHTML=`<button class="card" aria-label="${w}">${glyph(w)}</button>`;later(()=>say('w-'+w),350);
  const c=$('.card');dragTap(c,()=>M,j=>feed(j),()=>say('w-'+w))};
 let wait=false;
 const feed=j=>{const w=Q[i];if(!w||wait)return;const m=M[j];
  if(fits(w,m.dataset.k)){wait=true;m.classList.remove('yum');void m.offsetWidth;m.classList.add('yum');$('#plate').innerHTML='';hint('Yum!');const ms=say(ks(m.dataset.k));i++;later(()=>{wait=false;next()},ms+350)}
  else{miss++;shake(m);say([].concat(ks(m.dataset.k),'w-'+w));hint('Listen again. Which sound is it?')}};
 M.forEach((m,j)=>m.onclick=()=>feed(j));next();
}

/* 6 Change a letter: pig, big, bin, bun */
const diff=(a,b)=>{const x=units(a),y=units(b);if(x.length!==y.length)return -1;const d=x.map((u,i)=>u!==y[i]?i:-1).filter(i=>i>=0);return d.length===1?d[0]:-1};
const CH={};
function chain(n){
 if(n in CH&&!CH[n])return null;
 const pool=ALL.filter(w=>lessonOf(w)<=n&&!TEAMS[w]&&!ODD[w]),home=LESSONS[n].words.filter(w=>pool.includes(w));let best=[],bs=0;
 for(let k=0;k<40;k++){const c=[home[rnd(home.length)]];while(c.length<6){const o=mix(pool.filter(w=>!c.includes(w)&&diff(c.at(-1),w)>=0)),x=o.find(w=>home.includes(w))||o[0];if(!x)break;c.push(x)}
  const s=c.length*2+c.filter(w=>home.includes(w)).length;if(s>bs){bs=s;best=c}}
 return CH[n]=best.length>=4?best:null}
function gChain(it){
 const C=chain(it.n);let i=0;
 const next=()=>{
  const w=C[i],to=C[i+1];
  if(!to){say('yay');$('#mid').innerHTML=units(w).map(u=>tile(u,'div')).join('');$('#bank').innerHTML='';done({...it,win:1},'You changed them all!');return}
  const at=diff(w,to),U=units(to),good=U[at],d=decoys(U).filter(x=>VOW.includes(x)===VOW.includes(good));
  const pool=mix(VOW.includes(good)?[...VOW]:[...'bdfghlmnprst']).filter(x=>x!==good&&x!==units(w)[at]&&!d.includes(x)&&!ALL.includes(U.map((u,j)=>j===at?x:u).join('')));
  hearWord(to);hint(i?'Now change one letter. Listen!':'Change one letter to make a new word. Listen!');
  $('#mid').innerHTML=units(w).map((u,j)=>j===at?`<div class="slot ${good.length>1?'w2':''}"></div>`:tile(u,'div')).join('');
  $('#bank').innerHTML=mix([good,...[...d,...pool].slice(0,2)]).map(u=>tile(u)).join('');
  later(()=>say('w-'+to),i?700:500);
  const s=$('#mid .slot'),drop=t=>{const u=t.dataset.u;
   if(u!==good){miss++;shake(t);say([SAME[u]||u,'w-'+to]);hint('Not that one. Listen again.');return}
   s.classList.add('full');s.innerHTML=tile(u,'div');$('#bank').innerHTML='';hint('Yes!');i++;const m=say(SAME[u]||u);later(()=>{const k=say('w-'+to);scene(to,true);later(next,k+900)},m+150)};
  $$('#bank .tile').forEach(t=>dragTap(t,()=>[s],()=>drop(t),()=>drop(t)))};
 $('#panel').innerHTML=`<div class="row" id="mid"></div><div class="row" id="bank" style="min-height:90px"></div><div class="foot" id="foot"></div>`;
 scene(C[0],true);next();
}
