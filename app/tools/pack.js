const fs=require('fs'),path=require('path'),{CLIPS}=require('../words.js'),{pack}=require('../codec.js');
const [,,cmd,arg]=process.argv;
if(cmd==='list')fs.writeFileSync(arg,JSON.stringify(CLIPS.map(([key,kind,text])=>({key,kind,text}))));
else{
 const out={sounds:[],talk:[]};let bad=[];
 for(const [key,kind] of CLIPS){
  const b=fs.readFileSync(path.join(arg,key+'.pcm')),f=new Float32Array(b.length>>1);
  for(let i=0;i<f.length;i++)f[i]=b.readInt16LE(2*i)/32768;
  const s=pack(f);if(!s||f.length<1500)bad.push(key);
  if(kind==='ipa')console.log(key.padEnd(3),(s.length*.75*2/16000).toFixed(2)+'s');
  out[kind==='talk'?'talk':'sounds'].push(`'${key}':'${s}'`);
 }
 for(const k in out){const p=path.join(__dirname,'..',k+'.js');fs.writeFileSync(p,`// Made by tools/make-sounds.ps1\nObject.assign(window.CLIP??={},{\n${out[k].join(',\n')}\n});\n`);console.log(k,out[k].length,'clips',(fs.statSync(p).size/1024|0)+' KB')}
 console.log('silent or too short:',bad.join(' ')||'none');
}
