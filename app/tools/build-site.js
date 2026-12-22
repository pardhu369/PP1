// Builds ../docs, the folder that GitHub Pages shows:  node tools/build-site.js
// Only the files named here are copied. The Windows voice clips (sounds.js, talk.js) are left out on purpose.
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const app=path.join(__dirname,'..'),src=path.join(__dirname,'site'),out=path.join(app,'..','docs');
const APP=['app.css','words.js','codec.js','pics.js','store.js','app.js','grown.js'],EXTRA=['manifest.webmanifest','README.md','icon-180.png','icon-192.png','icon-512.png'];
fs.mkdirSync(out,{recursive:true});
for(const f of APP)fs.copyFileSync(path.join(app,f),path.join(out,f));
for(const f of EXTRA)fs.copyFileSync(path.join(src,f),path.join(out,f));
let h=fs.readFileSync(path.join(app,'index.html'),'utf8');
h=h.replace(/<meta name="claude:search"[^>]*>\n/,'').replace(/<script src="(sounds|talk)\.js" async><\/script>\n/g,'')
 .replace('<link rel="stylesheet" href="app.css">',`<link rel="stylesheet" href="app.css">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#b9202f">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Sound theatre">
<link rel="apple-touch-icon" href="icon-180.png">
<link rel="icon" href="icon-192.png">
<link rel="manifest" href="manifest.webmanifest">`)
 .replace('</body>',`<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js');navigator.storage?.persist?.()</script>\n</body>`);
if(/sounds\.js|talk\.js|claude:search/.test(h))throw Error('index.html was not cleaned');
fs.writeFileSync(path.join(out,'index.html'),h);fs.writeFileSync(path.join(out,'.nojekyll'),'');
const files=['./',...APP,...EXTRA.filter(f=>f!=='README.md')],sum=crypto.createHash('sha256');
sum.update(h);for(const f of files.slice(1))sum.update(fs.readFileSync(path.join(out,f)));
fs.writeFileSync(path.join(out,'sw.js'),fs.readFileSync(path.join(src,'sw.js'),'utf8').replace('__VERSION__','theatre-'+sum.digest('hex').slice(0,10)).replace('__FILES__',JSON.stringify(files)));
console.log(fs.readdirSync(out).map(f=>f+' '+fs.statSync(path.join(out,f)).size).join('\n'));
