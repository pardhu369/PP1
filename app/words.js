// The lessons, in teaching order. To add words: add them to a lesson here,
// give each one a picture in pics.js or a sentence in SAY, then run tools/make-sounds.ps1.
const LESSONS=[
 {name:'Short a',sort:['a','o'],words:'cat bag fan gap dam mad tap'},
 {name:'Short o',sort:['o','a'],words:'top pot dog pop rod pod lot not tot sob rob tod'},
 {name:'Short i, part 1',sort:['i','a'],words:'big bin dig bid bit dim fit fig'},
 {name:'Short i, part 2',sort:['i','o'],words:'kid lid lip hit hid him hip his kit'},
 {name:'Short i, part 3',sort:['i','a'],words:'pig pin sip nib tip mid min pit rim sin mim'},
 {name:'Short u, part 1',sort:['u','o'],words:'bug cup bun cub cut hut jug fun fur hug'},
 {name:'Short u, part 2',sort:['u','i'],words:'sun nut pug rug tub sub sum pup rub yum'},
 {name:'Short e',sort:['e','i'],words:'bed jet leg men bet den fed get led let met'},
 {name:'Blends with l',sort:['l','r'],words:'flag clip plum clap glad slap plan slot'},
 {name:'Blends with r',sort:['r','l'],words:'frog crab drum drop trap trip'},
 {name:'Blends with st',sort:['e','u'],words:'step stop stem nest best cast cost fest must just rust'},
 {name:'Endings nd, nt, mp',sort:['nd','nt'],words:'hand land pond wind mint pump bent sent fund font bond'},
 {name:'The sh sound',sort:['sh','th'],words:'fish ship shop shed dish brush trash shut shot wish rash crash'},
 {name:'The th sound',sort:['th','sh'],words:'thumb thorn cloth sloth math thin think thank berth theft with'}
].map(l=>({...l,words:l.words.split(' ')}));

// Words whose letters team up in other ways than sh and th
const TEAMS={fur:['f','ur'],thorn:['th','or','n'],berth:['b','er','th'],thumb:['th','u','mb']};
// Letters that make a different sound in one word
const ODD={his:{2:'z'},think:{2:'ng'},thank:{2:'ng'}};
const SAME={c:'k',mb:'m',er:'ur'};
const units=w=>TEAMS[w]||w.match(/sh|th|./g);
const sound=(w,i)=>{const u=units(w)[i];return ODD[w]?.[i]||SAME[u]||u};

// One short sentence for each word that is hard to draw
const SAY={
 gap:'Mind the gap!',dam:'The dam stops the water.',mad:'The cat is mad.',
 lot:'I have a lot of pens.',not:'I am not sad.',tot:'A tot is a small child.',sob:'Do not sob.',rob:'It is bad to rob.',tod:'Tod is a boy.',
 big:'An elephant is big.',bid:'I bid ten for the hat.',bit:'I had a bit of bun.',dim:'The lamp is dim.',fit:'The hat is a good fit.',fig:'A fig is a sweet fruit.',
 hit:'I hit the ball.',hid:'The cat hid in a box.',him:'I like him.',hip:'My hand is on my hip.',his:'It is his hat.',kit:'I have a kit bag.',
 tip:'The tip of the pen is red.',mid:'I am in the mid row.',min:'Wait a min!',pit:'The dog dug a pit.',rim:'The rim is the edge of the cup.',sin:'A sin is a bad act.',mim:'Mim is a name.',
 fun:'We had fun.',fur:'The cat has soft fur.',hug:'Give me a hug!',pup:'A pup is a baby dog.',rub:'Rub the dog on its back.',yum:'Yum! It is a bun.',
 men:'Ten men ran.',bet:'I bet I can win.',den:'The fox is in its den.',fed:'I fed the pig.',get:'I can get it.',led:'Dad led me to bed.',let:'Let me in!',met:'I met a pup.',
 clap:'Clap your hands!',glad:'I am glad.',slap:'Do not slap.',plan:'I have a plan.',slot:'The coin fits in the slot.',trip:'We went on a trip.',
 cast:'I cast a net to get fish.',cost:'The hat cost ten.',fest:'The fest was fun.',must:'I must go to bed.',just:'It is just me.',rust:'The old lock has rust.',
 bent:'The pin is bent.',sent:'I sent a card.',fund:'We fund the trip.',font:'I like the font.',bond:'We have a strong bond.',
 shut:'Shut the lid.',shot:'It was a good shot!',wish:'I wish I had a pup.',rash:'I have a red rash.',crash:'The cars went crash!',
 thin:'The stick is thin.',think:'I think it is fun.',thank:'I thank you.',berth:'I sleep in the top berth.',theft:'Theft is when a man robs.',with:'Come with me!'};

// Letters that need the most writing practice
const TRICKY=['r','p','g','j','f'];

// Handwriting strokes. Top line 0, middle 50, base 100, bottom 150. First item is the width.
const STROKES={
 a:[60,'M48 60C40 44 8 46 8 75 8 106 42 106 48 84','M48 50V100'],
 b:[60,'M10 0V100','M10 68C16 44 50 44 50 75 50 106 16 106 10 84'],
 c:[52,'M46 60C36 42 8 48 8 75 8 102 36 108 46 90'],
 d:[60,'M48 60C40 44 8 46 8 75 8 106 42 106 48 84','M48 0V100'],
 e:[56,'M8 74H48C48 40 8 42 8 75 8 106 38 108 47 91'],
 f:[48,'M44 12C36-3 20 0 20 24V100','M5 50H39'],
 g:[58,'M46 62C38 44 8 46 8 75 8 106 40 106 46 84','M46 50V126C46 154 14 153 8 137'],
 h:[60,'M10 0V100V70C12 44 48 44 48 72V100'],
 i:[26,'M12 50V100','M12 26h.1'],
 j:[36,'M25 50V128C25 150 11 154 4 142','M25 26h.1'],
 k:[54,'M10 0V100','M42 50 12 78 45 100'],
 l:[24,'M12 0V100'],
 m:[88,'M10 50V100V70C12 44 44 44 44 72V100','M44 72C46 44 78 44 78 72V100'],
 n:[60,'M10 50V100V70C12 44 48 44 48 72V100'],
 o:[60,'M42 56C30 44 8 50 8 75 8 107 50 107 50 75 50 66 47 60 42 56'],
 p:[60,'M10 50V150','M10 68C16 44 50 44 50 75 50 106 16 106 10 84'],
 q:[62,'M46 62C38 44 8 46 8 75 8 106 40 106 46 84','M46 50V148L57 138'],
 r:[48,'M12 50V100V72C14 54 26 47 42 53'],
 s:[56,'M48 60C40 46 12 47 12 63 12 78 49 73 49 88 49 104 16 104 8 91'],
 t:[48,'M22 14V84C22 102 36 104 43 94','M5 50H40'],
 u:[60,'M10 50V80C10 106 48 106 48 78V50V100'],
 v:[52,'M6 50 26 100 46 50'],
 w:[78,'M6 50 22 100 39 56 56 100 72 50'],
 x:[50,'M6 50 44 100','M44 50 6 100'],
 y:[56,'M8 50 28 98','M48 50 20 146'],
 z:[52,'M8 50H44L8 100H44']};

// Every spoken clip: [key, kind, text]
const IPA={a:'æ',e:'ɛ',i:'ɪ',o:'ɑ',u:'ʌ',b:'b',k:'k',d:'d',f:'f',g:'ɡ',h:'h',j:'dʒ',l:'l',m:'m',n:'n',p:'p',q:'kw',r:'ɹ',s:'s',t:'t',v:'v',w:'w',x:'ks',y:'j',z:'z',sh:'ʃ',th:'θ',ng:'ŋ',ur:'ɝ',or:'ɔɹ'};
const ALL=LESSONS.flatMap(l=>l.words);
const CLIPS=[...Object.entries(IPA).map(([k,v])=>[k,'ipa',v]),...ALL.map(w=>['w-'+w,'word',w]),...Object.entries(SAY).map(([w,s])=>['t-'+w,'talk',s]),['yay','talk','You did it!'],['bye','talk','Great show! See you tomorrow.']];
if(typeof module!=='undefined')module.exports={LESSONS,units,sound,SAY,ALL,CLIPS,STROKES,IPA};
