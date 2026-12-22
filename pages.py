# data.json과 template.html로 첫 화면, 동네별 페이지, 공유 그림, sitemap을 만든다.
import json,os,re,sys
from html import escape as h
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'site')
URL=os.environ.get('SITE_URL') or open(os.path.join(D,'site-url.txt'),encoding='utf-8').read().strip()
URL=URL.rstrip('/')+'/'
GR='https://www.genrank.com/ko-kr/'
LEAF={'places-cafes':'카페','services-beauty-hair':'미용실','services-events-florists':'꽃집','services-health-oriental':'한의원'}
# 부모님께 보내는 질문 쪽: key [주소, 여는 말, 묻는 말]
ASK={'places-cafes':('cafe','{t} 카페 하면','자주 가시는 데가 여기 맞아요?'),'services-beauty-hair':('hair','{t} 미용실 하면','다니시는 데가 여기 맞아요?'),'services-events-florists':('flower','{t} 꽃집 하면','꽃 사시는 데가 여기 맞아요?'),'services-health-oriental':('clinic','{t} 한의원 하면','다니시는 데가 여기 맞아요?'),'trot':('singer','트로트 가수 하면','제일 좋아하시는 가수 맞아요?'),'variety':('show','요즘 예능 하면','제일 재밌게 보시는 거 맞아요?'),'kimchi':('kimchi','사 먹는 김치 하면','드셔 보니 제일 나은 거 맞아요?')}
LABEL={**LEAF,'trot':'가수','variety':'예능','kimchi':'김치'}
DO={'전라남도':'전남','경상남도':'경남','경상북도':'경북','충청남도':'충남','충청북도':'충북'}
def full(r): return r['n'] if not r['p'] else f"{DO.get(r['p']) or re.sub('(특별시|광역시|특별자치도|도)$','',r['p'])} {r['n']}"
import hashlib
V=hashlib.md5(b''.join(open(os.path.join(S,f),'rb').read() for f in ('app.js','ask.js','style.css'))).hexdigest()[:6] # 고치면 휴대폰이 새 파일을 받게
def write(path,s):
    if path.endswith('.html'): s=re.sub(r'((?:app|ask)\.js|style\.css)"',rf'\1?v={V}"',s)
    f=os.path.join(S,path);os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'w',encoding='utf-8').write(s)
def short(r):
    n=r['n'];m={'성남시 분당구':'분당','안양시 동안구':'안양'}.get(n)
    if m: return m
    if n.endswith('구'): return re.sub('(특별시|광역시)$','',r['p'] or '')+' '+n
    return re.sub('(특별자치시|특별자치도|광역시|시)$','',n)
def line(r):
    k,z=next(iter(r['t'].items()));e=z['top'][0];o=sum(c==1 for _,c in z['a'])
    v=z.get('v');fact=f"지난주에 나온 {h(short(r))} 카페 {v[0]}곳 중 {v[1]}곳은 이번 주 AI 답에서 사라졌어요." if v else f"이번에 나온 이름 {len(z['a'])}개 중 {o}개는 AI 한 곳만 말했어요."
    return f"<p class=\"say\">엄마, AI {z['of']}곳에 {h(short(r))} {LEAF[k]} 추천을 물어보니까 {e['c']}곳이 ‘{h(e['n'])}’ 얘기를 하더라. 가 봤어?</p><p class=\"src\">{fact} <a href=\"{GR}q/{z['s']}\">{z['w']} 주 GenRank.com</a></p>"
def names(r):
    out=f"<section id=\"names\"><h2>이번 주 AI가 말한 {h(full(r))}</h2><dl>"
    for k,z in r['t'].items():
        A=z['a'];one=sum(c==1 for _,c in A);L=', '.join(f"{h(e['n'])} ({z['of']}곳 중 {e['c']}곳)" for e in z['top'])
        out+=f"<dt>{LEAF[k]}</dt><dd>{L}<br>모두 {len(A)}개가 나왔고 {one}개는 AI 한 곳만 말했습니다. <a href=\"{GR}q/{z['s']}\">GenRank.com에서 답 보기</a>, {z['w']} 주 측정</dd>"
    return out+'</dl></section>'
def og(path,big,small,ai):
    f=os.path.join(S,path)
    if os.path.exists(f): return
    try: from PIL import Image,ImageDraw,ImageFont;ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',9)
    except (ImportError,OSError): return # 깃허브에서는 그림을 새로 그리지 않는다
    F=lambda n:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',n)
    m=Image.new('RGB',(1200,630),'#f6d23c');d=ImageDraw.Draw(m)
    d.rectangle((60,70,1140,76),'#1b1a17');d.text((52,90),big,font=F(170),fill='#1b1a17')
    d.rectangle((60,350,1140,372),'#1b1a17');n=60
    while d.textlength(small,font=F(n))>1080: n-=2
    d.text((60,400),small,font=F(n),fill='#1b1a17');d.text((60,500),ai,font=F(56),fill='#c22a1c')
    os.makedirs(os.path.dirname(f),exist_ok=True);m.quantize(16).save(f,optimize=True)
def main():
    J=json.load(open(os.path.join(D,'full.json'),encoding='utf-8'));R=J['r'];T=open(os.path.join(D,'template.html'),encoding='utf-8').read()
    f=J['f'];pc=round(100*f['one']/f['names'])
    dump=lambda p,o:write(p,json.dumps(o,ensure_ascii=False,separators=(',',':')))
    dump('data.json',{'week':J['week'],'nat':J['nat'],'r':[{k:r[k] for k in 'snpg'} for r in R]})
    for r in R: dump(f"d/{r['s']}.json",r['t'])
    moved=f"<li>지난주에 제일 많이 나온 카페가 이번 주에 바뀐 동네는 <b>{f['prev']}곳 중 {f['moved']}곳</b>입니다. 이번 주 이름의 {f['fresh']}%는 지난주 답에 없던 이름입니다.</li>" if f.get('prev') else ''
    lost=f"같은 AI가 지난주에 말한 카페의 {round(100-100*f['again']/f['said'])}%를 이번 주에는 말하지 않았습니다" if f.get('said') else 'AI는 우리 동네를 얼마나 알까'
    how=f"{f['towns']}개 동네 카페를 일주일 뒤 같은 AI에게 다시 물었습니다. 지난주에 말한 이름 {f['said']:,}번 가운데 {f['again']:,}번만 다시 나왔습니다." if f.get('said') else f"AI 여섯 곳에 {f['towns']}개 동네 카페를 물었습니다."
    found=f"<section id=\"found\"><h2>{lost}</h2><p>{how}</p><ul><li>나온 이름 {f['names']:,}개 중 <b>{pc}%는 AI 한 곳만</b> 말했습니다.</li><li>여섯 곳이 다 같은 카페를 말한 동네는 <b>{', '.join(f['all']) or '한 곳도 없습니다'}</b>{'뿐입니다.' if f['all'] else ''}</li>{moved}</ul><p>엄마가 다니는 집은 일주일 만에 바뀌지 않습니다. 그래서 엄마께 물어봅니다. <a href=\"{GR}c/places-cafes\">GenRank.com 카페 분야</a>, {J['week']} 주 측정. 이름은 GenRank.com이 같은 곳으로 묶은 기준입니다.</p></section>"
    y,a,b=J['week'].split('-');week=f'{y}년 {int(a)}월 {int(b)}일 주'
    def page(path,**v):
        s=re.sub(r'\{\{(\w+)\}\}',lambda m:v[m[1]],T);write(path,s)
    def towns(root):
        G={}
        for r in R: G.setdefault(r['p'] or '광역시·도',[]).append(r)
        return ''.join(f"<p><b>{h(g)}</b> "+' '.join(f"<a href=\"{root}t/{r['s']}/\">{h(r['n'])}</a>" for r in sorted(G[g],key=lambda r:r['n']))+'</p>' for g in sorted(G))
    og('og/home.png','전화할 핑계','AI가 모르는 엄마 단골집을 물어보세요','엄마, 진짜는 어디야?')
    og('og/ask.png','이거 맞아요?','누르고 답장만 하시면 됩니다','가입도 설치도 없어요')
    pic=lambda s:URL+('og/'+s if os.path.exists(os.path.join(S,'og',s)) else 'og/home.png')
    m=next(r for r in R if r['s']=='mokpo')
    page('index.html',title='전화할 핑계 | 부모님께 물어서 채우는 단골 수첩',desc='AI가 적은 동네 가게 이름을 핑계로 부모님께 카톡이나 전화로 묻고, 진짜 단골집을 수첩에 모읍니다. 답장 링크를 누르면 저절로 적힙니다.',url=URL,img=URL+'og/home.png',root='./',ai=h(m['t']['places-cafes']['top'][0]['n']),town='',week=week,first=line(m),names=found,towns=towns('./'))
    for r in R:
        n=full(r);e=next(iter(r['t'].values()))['top'][0]['n'];og(f"og/{r['s']}.png",'전화할 핑계',f'AI가 모르는 {n} 단골집을 물어보세요','엄마, 진짜는 어디야?')
        page(f"t/{r['s']}/index.html",title=f'{n} 사시는 부모님 단골집 물어보기 | 전화할 핑계',desc=h(f'AI가 많이 말한 이름은 ‘{e}’. {n} 사시는 부모님께 진짜 단골 카페, 미용실, 한의원, 꽃집을 물어서 수첩에 적어 두세요.'),url=f"{URL}t/{r['s']}/",img=pic(r['s']+'.png'),root='../../',ai=h(e),town=r['s'],week=week,first=line(r),names=found+names(r),towns=towns('../../'))
    A=open(os.path.join(D,'ask.html'),encoding='utf-8').read();Q=[]
    def ask(path,k,z,root,img,town='',t='',back=''):
        e=z['top'][0];o=sum(c==1 for _,c in z['a']);about=ASK[k][1].format(t=t)
        v=dict(title=h(f"{about} ‘{e['n']}’ 맞아요?"),desc=h(f"AI {z['of']}곳 중 {e['c']}곳이 말한 이름입니다. 진짜는 어디인지 누르고 답장으로 알려 주세요."),url=URL+path,img=img,root=root,town=town,k=ASK[k][0],label=h(f'{t} {LABEL[k]}'.strip()),ai=h(e['n']),about=h(about),of=str(z['of']),c=str(e['c']),asking=ASK[k][2],week=week,w=z['w'],gr=GR+'q/'+z['s'],back=back,
          fact=f"이번에 AI {z['of']}곳이 말한 이름 {len(z['a'])}개 가운데 {o}개는 한 곳만 말했습니다.")
        write(path+'index.html',re.sub(r'\{\{(\w+)\}\}',lambda m:v[m[1]],A));Q.append(URL+path)
    for r in R:
        for k,z in r['t'].items():
            if z['top']: ask(f"t/{r['s']}/{ASK[k][0]}/",k,z,'../../../',URL+'og/ask.png',r['s'],short(r),f"t/{r['s']}/")
    for k in ('trot','variety','kimchi'): ask(f'q/{ASK[k][0]}/',k,J['nat'][k],'../../',URL+'og/ask.png')
    write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc><lastmod>{J["week"]}</lastmod></url>' for u in [URL]+[f"{URL}t/{r['s']}/" for r in R]+Q)+'</urlset>')
    write('robots.txt',f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n');write('.nojekyll','')
    assert len(R)>=60,'동네가 너무 적다: 자료를 확인할 것'
    print(len(R)+1,'쪽, 질문',len(Q),'쪽')
if __name__=='__main__': main()
