# data.json과 template.html로 첫 화면, 동네별 페이지, 공유 그림, sitemap을 만든다.
import json,os,re,sys
from html import escape as h
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'site')
URL=os.environ.get('SITE_URL') or open(os.path.join(D,'site-url.txt'),encoding='utf-8').read().strip()
URL=URL.rstrip('/')+'/'
GR='https://www.genrank.com/ko-kr/'
LEAF={'places-cafes':'카페','services-beauty-hair':'미용실','services-events-florists':'꽃집','services-health-oriental':'한의원'}
DO={'전라남도':'전남','경상남도':'경남','경상북도':'경북','충청남도':'충남','충청북도':'충북'}
def full(r): return r['n'] if not r['p'] else f"{DO.get(r['p']) or re.sub('(특별시|광역시|특별자치도|도)$','',r['p'])} {r['n']}"
def write(path,s):
    f=os.path.join(S,path);os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'w',encoding='utf-8').write(s)
def line(r):
    k,z=next(iter(r['t'].items()));e=z['top'][0]
    return f"<li><p class=\"say\">엄마, AI한테 {h(r['n'])} {LEAF[k]}을 물어보면 {e['c']}곳이 ‘{h(e['n'])}’ 얘기를 하더라. 알아?</p></li>".replace('카페을','카페를')
def names(r):
    out=f"<section id=\"names\"><h2>이번 주 AI가 말한 {h(full(r))}</h2><dl>"
    for k,z in r['t'].items():
        A=z['a'];one=sum(c==1 for _,c in A);L=', '.join(f"{h(e['n'])} ({z['of']}곳 중 {e['c']}곳)" for e in z['top'])
        out+=f"<dt>{LEAF[k]}</dt><dd>{L}<br>모두 {len(A)}개가 나왔고 {one}개는 AI 한 곳만 말했습니다. <a href=\"{GR}q/{z['s']}\">GenRank.com에서 답 보기</a>, {z['w']} 주 측정</dd>"
    return out+'</dl></section>'
def og(path,big,small,ai):
    f=os.path.join(S,path)
    if os.path.exists(f): return
    from PIL import Image,ImageDraw,ImageFont
    F=lambda n:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',n)
    m=Image.new('RGB',(1200,630),'#f6d23c');d=ImageDraw.Draw(m)
    d.rectangle((60,70,1140,76),'#1b1a17');d.text((52,90),big,font=F(170),fill='#1b1a17')
    d.rectangle((60,350,1140,372),'#1b1a17');n=60
    while d.textlength(small,font=F(n))>1080: n-=2
    d.text((60,400),small,font=F(n),fill='#1b1a17');f2=F(46);w=d.textlength(ai,font=f2);d.text((60,505),ai,font=f2,fill='#1b1a17');d.line((56,572,64+w,566),fill='#c22a1c',width=6);d.text((90+w,500),'엄마, 여기 맞아?',font=F(52),fill='#c22a1c')
    os.makedirs(os.path.dirname(f),exist_ok=True);m.quantize(16).save(f,optimize=True)
def main():
    J=json.load(open(os.path.join(D,'full.json'),encoding='utf-8'));R=J['r'];T=open(os.path.join(D,'template.html'),encoding='utf-8').read()
    f=J['f'];pc=round(100*f['one']/f['names'])
    dump=lambda p,o:write(p,json.dumps(o,ensure_ascii=False,separators=(',',':')))
    dump('data.json',{'week':J['week'],'nat':J['nat'],'r':[{k:r[k] for k in 'snpg'} for r in R]})
    for r in R: dump(f"d/{r['s']}.json",r['t'])
    moved=f"<li>지난주에 제일 많이 나온 카페가 이번 주에 바뀐 동네는 <b>{f['prev']}곳 중 {f['moved']}곳</b>입니다. 이번 주 이름의 {f['fresh']}%는 지난주 답에 없던 이름입니다.</li>" if f.get('prev') else ''
    found=f"<section id=\"found\"><h2>AI는 우리 동네를 얼마나 알까</h2><p>AI 여섯 곳에 {f['towns']}개 동네 카페를 물었습니다.</p><ul><li>나온 이름 {f['names']:,}개 중 <b>{pc}%는 AI 한 곳만</b> 말했습니다.</li><li>여섯 곳이 다 같은 카페를 말한 동네는 <b>{', '.join(f['all']) or '한 곳도 없습니다'}</b>{'뿐입니다.' if f['all'] else ''}</li>{moved}</ul><p>그래서 거기 사는 분께 물어봐야 합니다. <a href=\"{GR}c/places-cafes\">GenRank.com 카페 분야</a>, {J['week']} 주 측정. 이름은 GenRank.com이 같은 곳으로 묶은 기준입니다.</p></section>"
    y,a,b=J['week'].split('-');week=f'{y}년 {int(a)}월 {int(b)}일 주'
    def page(path,**v):
        s=re.sub(r'\{\{(\w+)\}\}',lambda m:v[m[1]],T);write(path,s)
    def towns(root):
        G={}
        for r in R: G.setdefault(r['p'] or '광역시·도',[]).append(r)
        return ''.join(f"<p><b>{h(g)}</b> "+' '.join(f"<a href=\"{root}t/{r['s']}/\">{h(r['n'])}</a>" for r in sorted(G[g],key=lambda r:r['n']))+'</p>' for g in sorted(G))
    og('og/home.png','전화할 핑계','AI가 적은 동네 이름, 엄마가 고쳐 줍니다',next(r for r in R if r['s']=='mokpo')['t']['places-cafes']['top'][0]['n'])
    m=next(r for r in R if r['s']=='mokpo')
    page('index.html',title='전화할 핑계 | 부모님께 전화할 말 세 가지',desc='AI가 적은 동네 가게 이름을 핑계로 부모님께 전화하고, 부모님이 알려 준 진짜 이름으로 고쳐 적습니다.',url=URL,img=URL+'og/home.png',root='./',ai=h(m['t']['places-cafes']['top'][0]['n']),town='',week=week,first=line(m),names=found,towns=towns('./'))
    for r in R:
        n=full(r);e=next(iter(r['t'].values()))['top'][0]['n'];og(f"og/{r['s']}.png",'전화할 핑계',f'{n} 사시는 부모님께 할 말 세 가지',e)
        page(f"t/{r['s']}/index.html",title=f'{n} 사시는 부모님께 전화할 말 | 전화할 핑계',desc=h(f'‘{e}’ 이야기부터 이번 주 날씨까지, {n} 사시는 부모님께 꺼낼 통화거리 세 가지.'),url=f"{URL}t/{r['s']}/",img=f"{URL}og/{r['s']}.png",root='../../',ai=h(e),town=r['s'],week=week,first=line(r),names=names(r)+found,towns=towns('../../'))
    write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc><lastmod>{J["week"]}</lastmod></url>' for u in [URL]+[f"{URL}t/{r['s']}/" for r in R])+'</urlset>')
    write('robots.txt',f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n');write('.nojekyll','')
    assert len(R)>=60,'동네가 너무 적다: 자료를 확인할 것'
    print(len(R)+1,'쪽')
if __name__=='__main__': main()
