// Keep the download self-contained. The hosted build additionally offers install and offline support.
const fs=require('node:fs');
const crypto=require('node:crypto');
const path=require('node:path');
const {version}=require('../package.json');
const out='build/web';
fs.mkdirSync(out,{recursive:true});
const html=fs.readFileSync('TypeForge.html','utf8');
const entry=fs.readFileSync('pwa/entry.html','utf8');
const extras=`<style>${fs.readFileSync('pwa/entry.css','utf8')}</style>
<meta name="typeforge-api" content="/api/tf/">
<link rel="manifest" href="./manifest.webmanifest">
<link rel="apple-touch-icon" href="./icon-192.png">
<link rel="icon" href="./icon-192.png">
<meta name="theme-color" content="#101113">
<meta name="apple-mobile-web-app-capable" content="yes">`;
const index=html.replace('<body>','<body>'+entry).replace('</head>',extras+'\n</head>');
const names=['manifest.webmanifest','icon-192.png','icon-512.png'];
const worker=fs.readFileSync('pwa/sw.js','utf8').replaceAll('__VERSION__',version);
const hash=crypto.createHash('sha256').update(index).update(worker);
fs.writeFileSync(path.join(out,'index.html'),index);
for(const name of names){
  const data=fs.readFileSync(path.join('pwa',name));
  fs.writeFileSync(path.join(out,name),data);
  hash.update(data);
}
fs.writeFileSync(path.join(out,'sw.js'),worker.replaceAll('__BUILD__',hash.digest('hex').slice(0,20)));
