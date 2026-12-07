"""Flag similar wording for editorial review; this is not an originality proof."""
import json,re,heapq
from pathlib import Path
from datetime import datetime,timezone
html=Path('TypeForge.html').read_text()
old=json.loads(re.search(r'const TF_STORY_PACK = (\[.*\]);',html)[1])
new=json.loads(Path('build/story-library.json').read_text())
all_entries=old+new

def grams(text,n):
    words=re.findall(r'[^\W\d_]+',text.lower().replace('{{details}}',''))
    return set(tuple(words[i:i+n]) for i in range(len(words)-n+1))
sets=[grams(e['text'],2) for e in all_entries]
closest=[]
for i in range(len(old),len(all_entries)):
    for j in range(i):
        shared=len(sets[i]&sets[j]);union=len(sets[i]|sets[j]);score=shared/union if union else 0
        row=(score,i,j,shared)
        if len(closest)<20:heapq.heappush(closest,row)
        elif score>closest[0][0]:heapq.heapreplace(closest,row)
report={'executedAt':datetime.now(timezone.utc).isoformat(),'method':'Word bigram Jaccard; twenty closest pairs involving new stories. Editorial aid, not a proof of originality.','totalSources':len(all_entries),'uniqueTexts':len({e['text'] for e in all_entries}),'closestPairs':[{'similarity':round(score,4),'sharedBigrams':shared,'a':{'id':all_entries[i]['id'],'title':all_entries[i]['title']},'b':{'id':all_entries[j]['id'],'title':all_entries[j]['title']}} for score,i,j,shared in sorted(closest,reverse=True)]}
Path('build/content-audit.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n')
for p in report['closestPairs']: print(p['similarity'],p['a']['title'],' / ',p['b']['title'])
