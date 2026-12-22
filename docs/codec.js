// Small speech codec (IMA ADPCM, 4 bits a sample) shared by the app and the sound builder.
const RATE=16000;
const ST=[7,8,9,10,11,12,13,14,16,17,19,21,23,25,28,31,34,37,41,45,50,55,60,66,73,80,88,97,107,118,130,143,157,173,190,209,230,253,279,307,337,371,408,449,494,544,598,658,724,796,876,963,1060,1166,1282,1411,1552,1707,1878,2066,2272,2499,2749,3024,3327,3660,4026,4428,4871,5358,5894,6484,7132,7845,8630,9493,10442,11487,12635,13899,15289,16818,18500,20350,22385,24623,27086,29794,32767];
const IX=[-1,-1,-1,-1,2,4,6,8];
function adStep(s,c){const t=ST[s.i];let d=t>>3;if(c&4)d+=t;if(c&2)d+=t>>1;if(c&1)d+=t>>2;s.p=Math.max(-32768,Math.min(32767,s.p+(c&8?-d:d)));s.i=Math.max(0,Math.min(88,s.i+IX[c&7]));return s.p}
// Float samples in, base64 out. Trims silence and evens the volume.
function pack(f,floor=.02){
 let pk=0;for(const v of f)pk=Math.max(pk,Math.abs(v));if(pk<.002)return '';
 let a=0,b=f.length-1;while(a<b&&Math.abs(f[a])<pk*floor)a++;while(b>a&&Math.abs(f[b])<pk*floor)b--;
 a=Math.max(0,a-400);b=Math.min(f.length,b+900);
 const n=(b-a)&~1,o=new Uint8Array(n>>1),s={p:0,i:0},g=.85*32767/pk;
 for(let k=0;k<n;k++){const v=f[a+k]*g,t=ST[s.i];let d=v-s.p,c=0;if(d<0){c=8;d=-d}if(d>=t){c|=4;d-=t}if(d>=t>>1){c|=2;d-=t>>1}if(d>=t>>2)c|=1;adStep(s,c);o[k>>1]|=k&1?c<<4:c}
 let r='';for(const x of o)r+=String.fromCharCode(x);return btoa(r)}
function unpack(b64){const r=atob(b64),f=new Float32Array(r.length*2),s={p:0,i:0};for(let k=0;k<r.length;k++){const c=r.charCodeAt(k);f[2*k]=adStep(s,c&15)/32768;f[2*k+1]=adStep(s,c>>4)/32768}return f}
if(typeof module!=='undefined')module.exports={pack,unpack,RATE};
