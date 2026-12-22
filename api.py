# GenRank API 호출. 받은 응답은 data/에 저장해 다시 쓴다. 키는 화면에 찍지 않는다.
import hashlib,json,os,re,time,urllib.error,urllib.parse,urllib.request
D=os.path.dirname(os.path.abspath(__file__));C=os.path.join(D,'data');BASE='https://www.genrank.com/api/v2'
def key():
    k=os.environ.get('GENRANK_API_KEY')
    if not k:
        m=re.search(r'grk_[A-Za-z0-9_\-]+',open(os.path.join(D,'API키.txt'),encoding='utf-8-sig').read())
        k=m and m.group(0)
    if not k: raise SystemExit('키가 없습니다')
    return k
def get(path,fresh=False,**q):
    q.setdefault('language','ko');u=path+'?'+urllib.parse.urlencode(sorted(q.items()))
    f=os.path.join(C,re.sub(r'[^\w\-]+','_',path).strip('_')[:80]+'_'+hashlib.md5(u.encode()).hexdigest()[:8]+'.json')
    if not fresh and os.path.exists(f): return json.load(open(f,encoding='utf-8'))
    for _ in range(4):
        try:
            r=urllib.request.urlopen(urllib.request.Request(BASE+u,headers={'Authorization':'Bearer '+key(),'User-Agent':'python'}),timeout=40)
            j=json.load(r);os.makedirs(C,exist_ok=True);json.dump(j,open(f,'w',encoding='utf-8'),ensure_ascii=False);time.sleep(2.1);return j
        except urllib.error.HTTPError as e:
            b=e.read().decode('utf-8','replace')
            if e.code==429 and 'RATE_LIMITED' in b: time.sleep(int(e.headers.get('Retry-After') or 30)+1);continue
            if e.code==503: time.sleep(5);continue
            raise SystemExit(f'{e.code} {b[:300]}')
    raise SystemExit('재시도 실패 '+u)
