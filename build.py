# 저장해 둔 GenRank 응답으로 화면 자료(site/data.json)를 만든다.
import concurrent.futures as cf,json,os,re,urllib.parse,urllib.request
from collections import defaultdict
from api import get,D
from collect import LEAVES,BODY
import prev
NAT={'trot':('content-music-trot','요즘 인기 있는 트로트 가수 누구야?'),'variety':('content-tv-variety','가족이랑 같이 보기 좋은 예능 뭐 있어?')}
# 광역시의 구는 시 좌표를 쓴다. 나머지는 이름으로 찾되 도 이름까지 맞아야 한다.
METRO={'서울특별시':[37.566,126.978],'부산광역시':[35.18,129.075],'대구광역시':[35.871,128.601],'대전광역시':[36.35,127.385],'인천광역시':[37.456,126.705],'광주광역시':[35.155,126.916],'울산광역시':[35.539,129.312],'세종특별자치시':[36.48,127.289],'제주특별자치도':[33.5,126.531]}
CITY={'진주시':[35.18,128.108],'성남시 분당구':[37.383,127.119],'안양시 동안구':[37.393,126.957],'김해시':[35.228,128.889],'시흥시':[37.38,126.803]}
do=lambda s:{'전라북도':'전북특별자치도','강원도':'강원특별자치도'}.get(s,s)
clean=lambda s:re.sub(r'\s*\([^)]*\)','',s).strip()
def quote(texts,name):
    # 답변 원문에서 그 이름이 든 문장 하나 (120자 안쪽, 전화번호가 든 문장은 뺀다)
    for m,t in texts:
        t=re.sub(r'\[강조 표시 (시작|끝)\]|\(\[[^\]]*\]\([^)]*\)\)|\[([\d, ]+)\]','',t);t=re.sub(r'\[([^\]]+)\]\([^)]*\)',r'\1',t)
        for line in re.split(r'\n+',t):
            if '|' in line or name not in line: continue
            s=re.sub(r'\s+',' ',re.sub(r'[*#`_<>]|^\s*[-•\d.]+\s','',line)).strip()
            if len(name)+12<len(s)<=120 and re.search(r'[다요죠][.!]?$',s) and not re.search(r'\d{2,4}[-.) ]\d{3,4}[-. ]\d{4}',s): return {'m':m,'t':s}
def top(q,n=3):
    seen=defaultdict(set);nm={};W={m['model_id']:m['name'] for m in q['models']}
    ok=[a for a in q['responses'] if a['status']=='ok']
    for a in ok:
        for e in a['entities']: seen[e['slug']].add(a['model_id']);nm[e['slug']]=clean(e['name'])
    first={}
    for a in ok:
        for i,e in enumerate(a['entities']): first[e['slug']]=min(first.get(e['slug'],99),i)
    L=sorted(seen,key=lambda s:(-len(seen[s]),first[s]))
    L=[s for s in L if len(seen[s])>=2 and not re.search(r'(거리|시장|동네|마을)$|네이버|카카오맵|구글',nm[s])][:n]
    A=[[nm[s],len(seen[s])] for s in sorted(seen,key=lambda s:-len(seen[s]))]
    T=[(W.get(a['model_id'],a['model_id']),a['response_text']) for a in ok]
    return {'q':q['question']['text'],'s':q['question']['slug'],'w':q['week_start'],'of':len(ok),'top':[{'n':nm[s],'s':s,'c':len(seen[s]),'x':quote(T,nm[s])} for s in L],'a':A}
def geo(en,p):
    f=os.path.join(D,'data','geo_'+re.sub(r'\W','_',en)+'.json')
    if not os.path.exists(f):
        u='https://geocoding-api.open-meteo.com/v1/search?'+urllib.parse.urlencode({'name':en,'count':5,'language':'ko','countryCode':'KR'})
        open(f,'wb').write(urllib.request.urlopen(u,timeout=20).read())
    r=json.load(open(f,encoding='utf-8')).get('results') or []
    r=[x for x in r if do(x.get('admin1',''))==do(p)]
    r.sort(key=lambda x:-(x.get('population') or 0));return [round(r[0]['latitude'],3),round(r[0]['longitude'],3)] if r else None
def names(q):
    # 답에 나온 이름: slug -> 말한 AI 수
    C=defaultdict(set)
    for a in q['responses']:
        if a['status']=='ok':
            for e in a['entities']: C[e['slug']].add(a['model_id'])
    return {s:len(m) for s,m in C.items()}
NAVER='serpapi/naver-ai-overview' # 네이버 검색 맨 위에 나오는 AI 브리핑
def loop(q):
    # 네이버 AI 브리핑이 댄 출처에 GenRank.com(AI 답을 센 순위표)이 있나: 1, 0, 답이 없으면 None. 둘째 값은 본문에도 적었나
    for a in q['responses']:
        if a['model_id']==NAVER and a['status']=='ok':
            return int(any(re.search(r'(^|\.)genrank\.com$',c.get('domain') or '') for c in a.get('citations') or [])),int(bool(re.search(r'genrank\.com[^\n]{0,12}순위',a['response_text'],re.I)))
    return None,0
def stairs(qs):
    # 병원을 묻는 답 가운데 [모두, 2층 이상이라고 적은 답, 엘리베이터나 계단을 말한 답]. "엘리트안과" 같은 이름은 세지 않는다
    T=[a['response_text'] for q in qs for a in q['responses'] if a['status']=='ok'];n=lambda r:sum(bool(re.search(r,t)) for t in T)
    return [len(T),n(r'(?<!\d)([2-9]|[1-9]\d)\s?(?:[~,·\-]\s?\d+\s?)?층'),n(r'엘리베이|엘레베이|엘베|승강기|계단|(?i:elevator)')]
def found(out,now):
    # 정형외과 답에서 찾은 사실. 이름은 GenRank.com이 같은 곳으로 묶은 기준으로 센다.
    k=prev.K;L=[r for r in out if k in now[r['s']]];C={r['s']:names(now[r['s']][k]) for r in L}
    n=sum(map(len,C.values()));one=sum(c==1 for x in C.values() for c in x.values())
    f={'towns':len(L),'names':n,'one':one,'all':[r['n'] for r in L if max(C[r['s']].values())==r['t'][k]['of']]}
    f['stairs']=stairs(q for s in now.values() for k,q in s.items() if k in BODY)
    try:
        Q=prev.main();P={s:names(q) for s,q in Q.items()};best=lambda x:{s for s,c in x.items() if c==max(x.values())}
        T=[r['s'] for r in L if P.get(r['s'])]
        f['prev']=len(T);f['moved']=sum(not best(C[s])&best(P[s]) for s in T)
        f['fresh']=round(100*sum(len(C[s].keys()-P[s].keys()) for s in T)/sum(len(C[s]) for s in T))
        # 같은 AI가 지난주에 말한 이름을 이번 주에 또 말했나
        by=lambda q:{a['model_id']:{e['slug'] for e in a['entities']} for a in q['responses'] if a['status']=='ok'}
        said=again=0
        for s in T:
            A,B=by(Q[s]),by(now[s][k])
            for m in A.keys()&B.keys(): said+=len(A[m]);again+=len(A[m]&B[m])
        f['said'],f['again']=said,again
        # AI가 AI 답을 센 표를 근거로 삼은 동네: [동네 수, 지난주, 이번 주, 이번 주 본문에 순위까지 적은 곳]
        X={s:(loop(Q[s]),loop(now[s][k])) for s in T};X={s:x for s,x in X.items() if None not in (x[0][0],x[1][0])}
        f['loop']=[len(X),sum(x[0][0] for x in X.values()),sum(x[1][0] for x in X.values()),sum(x[1][1] for x in X.values())]
        for r in L:
            if r['s'] in X: r['t'][k]['g']=[X[r['s']][0][0],X[r['s']][1][0]]
        for r in L:
            if r['s'] in T: r['t'][k]['v']=[len(P[r['s']]),len(P[r['s']].keys()-C[r['s']].keys())]
    except (Exception,SystemExit) as e: print('지난주 비교 생략',e)
    return f
def main():
    now={}
    R=get('/regions')['regions'];ids={r['id']:r for r in R};nat={}
    slug={}
    for k,(c,t) in NAT.items():
        slug[k]=next(x['slug'] for x in get(f'/categories/{c}/questions')['questions'] if x['text']==t)
    j=get('/questions/results',slugs=','.join(slug.values()));by={q['question']['slug']:q for q in j['results']}
    for k,s in slug.items(): nat[k]=top(by[s])
    out=[]
    for r in R:
        s=[k+'--'+r['slug'] for k in LEAVES if any(l['key']==k and l['published'] for l in r['leaves'])]
        if not s: continue
        j=get('/questions/results',slugs=','.join(s),region_id=r['slug']);T={};now[r['slug']]={q['question']['slug'].split('--')[0]:q for q in j['results']}
        for q in j['results']:
            z=top(q);k=q['question']['slug'].split('--')[0]
            if k in BODY: z['top']=[] # 병원은 이름을 내세우지 않는다. 센 수와 이름 찾기에만 쓴다
            if z['a'] if k in BODY else z['top']: T[k]=z
        p=ids.get(r['parent_id']);out.append({'s':r['slug'],'n':r['name_ko'],'p':p and p['name_ko'],'en':r['name_en'],'t':T})
    def g(r):
        c=METRO.get(r['p'] or r['n']) or CITY.get(r['n'])
        return c or geo(re.sub(r'[-\s]?(si|gu|gun|do)$','',r['en'],flags=re.I),r['p']) or geo(r['en'],r['p'])
    with cf.ThreadPoolExecutor(8) as x:
        for r,c in zip(out,x.map(g,out)): r['g']=c;del r['en']
    f=found(out,now);print(f)
    json.dump({'week':max(v['w'] for v in nat.values()),'nat':nat,'f':f,'r':out},open(os.path.join(D,'full.json'),'w',encoding='utf-8'),ensure_ascii=False,separators=(',',':'))
    print(len(out),'곳, 좌표 없음',[r['n'] for r in out if not r['g']],'화제 없음',[r['n'] for r in out if not r['t']])
if __name__=='__main__': main()
