// Embed the same self-contained application in a single Sites Worker ES module.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const out=path.resolve(root,process.argv[2]||'build/worker');
const files={};
for(const [name,type] of Object.entries({
  'index.html':'text/html; charset=utf-8','sw.js':'text/javascript; charset=utf-8',
  'manifest.webmanifest':'application/manifest+json','icon-192.png':'image/png','icon-512.png':'image/png'
})){
  files['/'+name]=[type,fs.readFileSync(path.join(root,'build/web',name),type==='image/png'?'base64':'utf8')];
}
fs.mkdirSync(path.join(out,'server'),{recursive:true});
const worker=fs.readFileSync(path.join(__dirname,'worker.mjs'),'utf8');
const source=worker.replace('/*TYPEFORGE_FILES*/{}',()=>JSON.stringify(files));
fs.writeFileSync(path.join(out,'server/index.js'),source);
fs.cpSync(path.join(root,'drizzle'),path.join(out,'drizzle'),{recursive:true});
if(fs.existsSync(path.join(root,'.openai/hosting.json'))){
  fs.mkdirSync(path.join(out,'.openai'),{recursive:true});
  fs.copyFileSync(path.join(root,'.openai/hosting.json'),path.join(out,'.openai/hosting.json'));
}
