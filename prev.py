# 지난주 카페 답. 1위가 바뀐 동네를 세는 데 쓴다.
from datetime import date,timedelta
from api import get
def main():
    out={}
    for r in get('/regions')['regions']:
        if not any(l['key']=='places-cafes' and l['published'] for l in r['leaves']): continue
        s='places-cafes--'+r['slug'];now=get('/questions/results',slugs=','.join(k+'--'+r['slug'] for k in __import__('collect').LEAVES if any(l['key']==k and l['published'] for l in r['leaves'])),region_id=r['slug'])['results'][0]['week_start']
        w=str(date.fromisoformat(now)-timedelta(7))
        try: out[r['slug']]=get(f'/questions/{s}/results',region_id=r['slug'],week=w)
        except SystemExit as e: print(r['slug'],e)
    return out
if __name__=='__main__': print(len(main()))
