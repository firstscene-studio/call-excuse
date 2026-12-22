# 지난주 정형외과 답. 일주일 만에 바뀐 이름을 세는 데 쓴다.
from datetime import date,timedelta
from api import get
from collect import LEAVES
K='services-health-orthopedics'
def main():
    out={}
    for r in get('/regions')['regions']:
        if not any(l['key']==K and l['published'] for l in r['leaves']): continue
        s=K+'--'+r['slug'];now=get('/questions/results',slugs=','.join(k+'--'+r['slug'] for k in LEAVES if any(l['key']==k and l['published'] for l in r['leaves'])),region_id=r['slug'])['results'][0]['week_start']
        w=str(date.fromisoformat(now)-timedelta(7))
        try: out[r['slug']]=get(f'/questions/{s}/results',region_id=r['slug'],week=w)
        except SystemExit as e: print(r['slug'],e)
    return out
if __name__=='__main__': print(len(main()))
