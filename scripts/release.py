"""Package the standalone app and complete, reproducible source tree."""
from pathlib import Path
import hashlib,json,shutil,subprocess,zipfile
from datetime import datetime,timezone
root=Path(__file__).resolve().parent.parent
version=json.loads((root/'package.json').read_text())['version']
assert all(c.isalnum() or c in '.-' for c in version)
name='TypeForge-'+version
out=Path('/workspace/outputs');out.mkdir(parents=True,exist_ok=True)
releases=root/'releases';releases.mkdir(exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
reports={n:json.loads((root/'docs'/n).read_text()) for n in ['smoke-results.json','training-results.json','refinement-results.json','story-options-results.json','library-results.json','story-case-results.json','typing-boundaries-results.json','v5-results.json','language-save-results.json']}
passed=sum(r['passed'] for r in reports.values());assert passed==115
inventory=json.loads((root/'docs/final-inventory.json').read_text());assert inventory['totalSourceCount']==816 and inventory['englishSourceCount']==240 and inventory['combinedSourceCount']==1056 and not inventory['errors']
html=(root/'TypeForge.html').read_bytes();assert ('TypeForge '+version+' —').encode() in html
local=subprocess.check_output(['git','rev-parse','HEAD'],cwd=root,text=True).strip()
remote=subprocess.check_output(['git','ls-remote','origin','refs/heads/main'],cwd=root,text=True).split()[0]
assert local==remote,'Push the verified source commit before packaging'
manifest={'release':version,'createdAt':datetime.now(timezone.utc).isoformat(),'sourceHtml':'TypeForge.html','htmlSha256':sha(html),'originalSources':336,'newStandardSources':240,'newAdaptiveSources':240,'totalSources':1056,'turkishSources':816,'englishSources':240,'englishGenres':24,'englishStoriesPerGenre':10,'normalPool':480,'adaptivePool':240,'preservedLegacyCustom':96,'interactiveAdventures':3,'interactiveScenes':21,'interactiveEndings':12,'chatStories':3,'interactiveLanguages':['tr','en'],'appearanceBundles':6,'checksPassed':passed,'reports':{n:{'passed':r['passed'],'executedAt':r['executedAt']} for n,r in reports.items()},'verifiedRemoteSourceCommit':remote,'validation':'Chromium over local HTTP; offline source library tested with external requests blocked. See docs/PROGRESS.md for limits.'}
(root/('docs/DELIVERY-'+version+'.json')).write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n')
files=[root/p for p in ['TypeForge.html','README.md','package.json','package-lock.json','.gitignore']]
for directory in ['src','content','scripts','tests','docs','originals']:
 files.extend(p for p in (root/directory).rglob('*') if p.is_file() and '__pycache__' not in p.parts)
files=sorted(files,key=lambda p:str(p.relative_to(root)))
sums=''.join(sha(p.read_bytes())+'  '+p.relative_to(root).as_posix()+'\n' for p in files)
archive=releases/(name+'.zip')
with zipfile.ZipFile(archive,'w',zipfile.ZIP_DEFLATED,compresslevel=9) as z:
 for p in files:z.write(p,name+'/'+p.relative_to(root).as_posix())
 z.writestr(name+'/SHA256SUMS.txt',sums)
with zipfile.ZipFile(archive) as z:
 assert z.testzip() is None
 assert z.read(name+'/TypeForge.html')==html
 for line in sums.splitlines():
  digest,path=line.split('  ',1);assert sha(z.read(name+'/'+path))==digest,path
shutil.copy2(root/'TypeForge.html',out/(name+'.html'));shutil.copy2(archive,out/archive.name)
(out/(name+'-SHA256SUMS.txt')).write_text(sha(html)+'  '+name+'.html\n'+sha(archive.read_bytes())+'  '+archive.name+'\n')
print(json.dumps({'html':str(out/(name+'.html')),'zip':str(out/archive.name),'files':len(files)+1,'interactiveAdventures':3,'interactiveScenes':21,'interactiveEndings':12,'chatStories':3,'interactiveLanguages':['tr','en'],'appearanceBundles':6,'checksPassed':passed,'htmlSha256':sha(html),'zipSha256':sha(archive.read_bytes())},ensure_ascii=False))
