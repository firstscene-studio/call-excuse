# 동네별 답변 모으기. 공개(published)된 동네·분야만 받는다. 요청 하나에 질문을 묶어 보낸다.
from api import get
LEAVES={'places-cafes':'카페·빵집','services-beauty-hair':'미용실','services-events-florists':'꽃집','services-health-oriental':'한의원'}
def main():
    n=0
    for r in get('/regions')['regions']:
        s=[k+'--'+r['slug'] for k in LEAVES if any(l['key']==k and l['published'] for l in r['leaves'])]
        if not s: continue
        j=get('/questions/results',slugs=','.join(s),region_id=r['slug'])
        n+=len(j['results']);print(r['slug'],len(j['results']),j.get('missing'),flush=True)
    print('합계',n)
if __name__=='__main__': main()
