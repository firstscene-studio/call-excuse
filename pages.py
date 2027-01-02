# data.json과 template.html로 첫 화면, 동네별 페이지, 공유 그림, sitemap을 만든다.
import json,os,re,sys
from html import escape as h
D=os.path.dirname(os.path.abspath(__file__));S=os.path.join(D,'site')
URL=os.environ.get('SITE_URL') or open(os.path.join(D,'site-url.txt'),encoding='utf-8').read().strip()
URL=URL.rstrip('/')+'/'
GR='https://www.genrank.com/ko-kr/'
LEAF={'services-health-orthopedics':'정형외과','services-health-ophthalmology':'안과','services-health-dental':'치과','services-health-oriental':'한의원','services-beauty-hair':'미용실','places-cafes':'카페'}
# 몸을 짚어 묻는 칸: key [주소, 수첩 이름, 묻는 말]. 병원 이름은 보여 주지 않는다
BODY={'services-health-orthopedics':('knee','무릎','무릎 아프면 어디로 가세요?'),'services-health-ophthalmology':('eye','눈','눈 불편하면 어디로 가세요?'),'services-health-dental':('teeth','이','치과는 어디로 다니세요?'),'services-health-oriental':('clinic','침','침은 어디서 맞으세요?')}
KNEE='services-health-orthopedics'
# AI가 말한 이름이 맞는지 묻는 칸: key [주소, 여는 말, 묻는 말]
ASK={'places-cafes':('cafe','{t} 카페 하면','자주 가시는 데가 여기 맞아요?'),'services-beauty-hair':('hair','{t} 미용실 하면','다니시는 데가 여기 맞아요?'),'trot':('singer','트로트 가수 하면','제일 좋아하시는 가수 맞아요?'),'variety':('show','요즘 예능 하면','제일 재밌게 보시는 거 맞아요?')}
LABEL={**LEAF,'trot':'가수','variety':'예능'}
many=lambda n:f"{n}개{'나' if n>9 else ''}"
DO={'전라남도':'전남','경상남도':'경남','경상북도':'경북','충청남도':'충남','충청북도':'충북'}
def full(r): return r['n'] if not r['p'] else f"{DO.get(r['p']) or re.sub('(특별시|광역시|특별자치도|도)$','',r['p'])} {r['n']}"
import hashlib,shutil
for x in ('app.js','ask.js','names.js','status.js','style.css'): shutil.copyfile(os.path.join(D,'src',x),os.path.join(S,x)) # 원본은 src/, 올리는 것은 site/
V=hashlib.md5(b''.join(open(os.path.join(S,f),'rb').read() for f in ('app.js','ask.js','names.js','status.js','style.css'))).hexdigest()[:6] # 고치면 휴대폰이 새 파일을 받게
def write(path,s):
    if path.endswith('.html'): s=re.sub(r'((?:app|ask|names|status)\.js|style\.css)"',rf'\1?v={V}"',s)
    f=os.path.join(S,path);os.makedirs(os.path.dirname(f),exist_ok=True);open(f,'w',encoding='utf-8',newline='\n').write(s)
def short(r):
    n=r['n'];m={'성남시 분당구':'분당','안양시 동안구':'안양'}.get(n)
    if m: return m
    if n.endswith('구'): return re.sub('(특별시|광역시)$','',r['p'] or '')+' '+n
    return re.sub('(특별자치시|특별자치도|광역시|시)$','',n)
def bars(A,end='엄마는?',lit=False):
    # src/names.js의 bars()와 같은 막대. lit이면 첫 막대(제일 많이 나온 이름)를 켠다
    return '<p class="bars">'+''.join(f'<i{" class=hit" if lit and k==0 else ""} style="width:{min(len(n),12)*5}px;height:{3+c*2}px"></i>' for k,(n,c) in enumerate(A))+f'<b>{end}</b></p>'
def line(r):
    z=r['t'].get(KNEE)
    if not z: return '<p class="say">엄마, 요즘 무릎은 좀 어떠셔?</p><p class="then">엄마는 무릎 아프면 어디로 가셔?</p>'
    return f"<p class=\"say\">엄마, {h(short(r))} 정형외과를 AI한테 물어보니까 이름이 {many(len(z['a']))} 나오더라.</p>{bars(z['a'])}<p class=\"then\">엄마는 무릎 아프면 어디로 가셔?</p><p class=\"src\">막대 하나가 AI가 말한 이름 하나. 이름을 센 답: <a href=\"{GR}q/{z['s']}\">GenRank.com {h(short(r))} 정형외과</a>, {z['w']} 주</p>"
def sample(r):
    # 부모님이 말한 이름을 견준 결과를 이번 주 자료로 미리 보여 준다. 병원 이름은 적지 않는다. 수첩에 하나라도 적으면 app.js가 숨긴다
    z=r['t'].get(KNEE)
    if not z: return '<div id="sample" hidden><div id="samplebars"></div><p id="samplesay"></p></div>'
    n,c=z['a'][0]
    return f"<div id=\"sample\"><p class=\"tag\"><span>엄마가 말한 이름이 AI 답에 있으면</span></p><div id=\"samplebars\">{bars(z['a'],f"{z['of']}곳 중 {c}곳",True)}</div><p id=\"samplesay\">그 막대가 빨갛게 켜져요. 켜진 것은 이번 주 {h(short(r))}에서 제일 많이 나온 이름이고, AI {z['of']}곳 중 {c}곳이 말했어요. 엄마 병원이 {len(z['a'])}개에 없으면 AI가 말하지 못한 곳이라고 적어 둡니다.</p><p class=\"src\">{z['w']} 주 <a href=\"{GR}q/{z['s']}\">GenRank.com {h(short(r))} 정형외과</a> 답에서 셌습니다.</p></div>"
def names(r):
    out=f"<section id=\"names\"><h2>이번 주 AI에게 물은 {h(full(r))}</h2><dl>"
    for k in LEAF:
        z=r['t'].get(k)
        if not z: continue
        A=z['a'];one=sum(c==1 for _,c in A);L='' if k in BODY else ', '.join(f"{h(e['n'])} ({z['of']}곳 중 {e['c']}곳)" for e in z['top'])+'<br>'
        out+=f"<dt>{LEAF[k]}</dt><dd>{L}이름 {len(A)}개가 나왔고 {one}개는 AI 한 곳만 말했습니다. <a href=\"{GR}q/{z['s']}\">GenRank.com에서 답 보기</a>, {z['w']} 주 측정</dd>"
    return out+'</dl></section>'
def proof(r):
    # 고른 동네의 이번 주 AI 답을 따져 본 표. app.js의 proof()와 같은 줄을 쓴다
    z=r['t'].get(KNEE)
    if not z: return '<section id="proof" hidden><h2 id="prooftitle"></h2><dl id="prooflist"></dl><p>엄마가 다니시는 데는 AI가 모릅니다. <a id="prooflink"></a></p></section>'
    c=[n for _,n in z['a']];L=[('AI 여섯 곳이 말한 이름',f'{len(c)}개',''),('그중 한 곳만 말한 이름',f'{c.count(1)}개',''),(f"{' 한 두 세 네 다섯 여섯'.split(' ')[z['of']]} 곳이 다 말한 이름",f"{c.count(z['of'])}개",'')]
    if z.get('v'): L.append(('이번 주에 빠진 지난주 이름',f"{z['v'][1]}개",''))
    if z.get('g'): L.append(('네이버 AI가 댄 출처','AI 답을 센 순위표' if z['g'][1] else '순위표 없음',' class="red"' if z['g'][1] else ''))
    return f"<section id=\"proof\"><h2 id=\"prooftitle\">AI가 말한 {h(short(r))} 정형외과</h2><dl id=\"prooflist\">"+''.join(f'<div><dt>{a}</dt><dd{x}>{b}</dd></div>' for a,b,x in L)+f"</dl><p>엄마가 다니시는 데는 AI가 모릅니다. <a id=\"prooflink\" href=\"{GR}q/{z['s']}\">{z['w']} 주 GenRank.com에서 답 보기</a></p></section>"
def strips(r,nat):
    # 냉장고 종이 아래의 떼어 가는 쪽지. 부모님이 자식에게 걸 때 할 말이다. src/app.js의 strips()와 같은 말
    c=r['t'].get('places-cafes');k=r['t'].get(KNEE);e=lambda z:h(z['top'][0]['n'])
    L=[f'AI가 꼽은 카페 ‘{e(c)}’. 갈래?'] if c and c['top'] else []
    L+=['밥은 먹었니?',f"AI가 꼽은 가수 ‘{e(nat['trot'])}’. 너는?",'반찬 해 놨다. 가져가라.']
    if k: L.append(f"AI가 정형외과를 {many(len(k['a']))} 대더라.")
    return L+['텔레비전이 안 나온다.',f"AI가 꼽은 예능 ‘{e(nat['variety'])}’. 봤니?",'그냥 했다.']
def fridge(r,nat,week):
    # 부모님 댁 냉장고에 붙이는 A4 한 장. 빈칸은 뽑아서 펜으로 적는다
    rows=''.join(f'<div><dt>{v[1]}</dt><dd class="pen"></dd><dd>전화</dd></div>' for v in BODY.values())
    return ('<section id="fridge"><h2 id="fridgetitle">엄마 냉장고에 붙이는 종이</h2><p>위에는 다니시는 병원, 아래에는 떼어 가는 쪽지. 심심하실 때 하나 떼서 거시면 됩니다. 무슨 말을 할지 적혀 있으니까요.</p>'
     f'<div id="sheet"><p class="top"><b>엄마 병원</b><span>급하면 <strong>119</strong></span></p><dl id="sheetrows">{rows}</dl><p class="addr">119에 말할 주소</p><p class="tear">하나 떼서 전화하세요</p><ol id="strips">'
     +''.join(f'<li><span{f" style=font-size:{62/len(x):.2f}cqw" if len(x)>21 else ""}>{x}</span><i>전화</i></li>' for x in strips(r,nat))
     +f'</ol><p class="cred">‘ ’ 속 이름과 개수는 AI 여섯 곳의 답에서 셈. 출처: GenRank.com {week}</p></div>'
     '<form id="minef"><label for="minetel">쪽지에 넣을 내 전화번호. 이 휴대폰에만 저장돼요</label><div><input id="minetel" type="tel" inputmode="tel" autocomplete="off" placeholder="비워 두면 펜으로 적는 줄"><button>넣기</button></div></form>'
     '<button id="print" class="dial ink" type="button">종이로 뽑기</button></section>')
def cell(r):
    # 72칸 표에 넣을 짧은 이름: 강남, 해운대, 목포. 서구·중구는 시 이름을 붙인다
    return r['n'][:-1] if r['n'].endswith('구') and len(r['n'])>2 and ' ' not in r['n'] else short(r)
def grid(R,root):
    # 동네 한 칸씩: 지난주부터 순위표를 댄 곳(검정), 이번 주에 새로 댄 곳(빨강), 대지 않은 곳(빈칸)
    X=[(r,r['t'][KNEE]['g']) for r in R if r['t'].get(KNEE,{}).get('g')]
    say=lambda g:'지난주에도 이번 주에도 댔음' if g[0] and g[1] else '이번 주에 새로 댔음' if g[1] else '이번 주에는 대지 않음'
    n=[sum(bool(g[0] and g[1]) for _,g in X),sum(bool(g[1] and not g[0]) for _,g in X),sum(not g[1] for _,g in X)]
    return f"<ul class=\"key\"><li class=\"old\">지난주부터 {n[0]}곳</li><li class=\"new\">이번 주 새로 {n[1]}곳</li><li>대지 않음 {n[2]}곳</li></ul><ol id=\"grid\">"+''.join(f"<li class=\"{('old' if g[0] else 'new') if g[1] else ''}\"><a href=\"{root}t/{r['s']}/\" title=\"{h(full(r))}: {say(g)}\">{h(cell(r))}</a></li>" for r,g in X)+'</ol><details class="src"><summary>동네마다 GenRank.com에서 답 보기</summary><p>'+' '.join(f"<a href=\"{GR}q/{r['t'][KNEE]['s']}\">{h(cell(r))}</a>" for r,_ in X)+'</p></details>'
def weeks(W):
    # 네이버 AI가 순위표를 출처로 댄 동네 수를 주마다 한 줄씩. 숫자가 처음 나온 주부터 빨간 막대
    day=lambda w:f"{int(w[5:7])}월 {int(w[8:])}일"
    return '<ol id="weeks" aria-label="주마다 순위표를 출처로 댄 동네 수">'+''.join(f'<li><span>{day(w)} 주</span><i style="width:{100*b/n:.0f}%"></i><b>{b}곳</b></li>' for w,(n,b,_) in sorted(W.items())[-8:])+'</ol>'
def since(W):
    # 막대가 시작하는 주와 이번 주를 견준다
    L=sorted(W.items())[-8:];n,b,_=L[-1][1];w,(m,a,_)=L[0]
    if len(L)<2: return f"{n}곳 중 이번 주 <b>{b}곳</b>입니다."
    return f"{int(w[5:7])}월 {int(w[8:])}일 주에는 {f'{m}곳 중 {a}곳이었는데' if a else '한 곳도 없었는데'}, 이번 주에는 <b>{n}곳 중 {b}곳</b>입니다."
def og(path,big,small,ai):
    f=os.path.join(S,path)
    if os.path.exists(f): return
    try: from PIL import Image,ImageDraw,ImageFont;ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',9)
    except (ImportError,OSError): return # 깃허브에서는 그림을 새로 그리지 않는다
    F=lambda n:ImageFont.truetype('C:/Windows/Fonts/malgunbd.ttf',n)
    m=Image.new('RGB',(1200,630),'#f6d23c');d=ImageDraw.Draw(m)
    L=big.split('\n');b=170 if len(L)==1 else 106
    while max(d.textlength(x,font=F(b)) for x in L)>1080: b-=2
    d.rectangle((60,70,1140,76),'#1b1a17')
    for i,x in enumerate(L): d.text((56,(90 if len(L)==1 else 84)+i*120),x,font=F(b),fill='#1b1a17')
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
    moved=f"<li>지난주에 제일 많이 나온 정형외과가 이번 주에 바뀐 동네는 <b>{f['prev']}곳 중 {f['moved']}곳</b>입니다.</li>" if f.get('prev') else ''
    lost=f"같은 AI가 지난주에 말한 정형외과의 {round(100-100*f['again']/f['said'])}%를 이번 주에는 말하지 않았습니다" if f.get('said') else 'AI는 엄마가 다니는 병원을 모릅니다'
    how=f"{f['towns']}개 동네의 정형외과를 일주일 뒤 같은 AI에게 다시 물었습니다. 지난주에 말한 이름 {f['said']:,}번 가운데 {f['again']:,}번만 다시 나왔습니다." if f.get('said') else f"AI 여섯 곳에 {f['towns']}개 동네 정형외과를 물었습니다."
    lp=f.get('loop');st=f.get('stairs')
    # 주마다 센 수는 site 가지의 weeks.json에 쌓는다. 매주 월요일 한 줄씩 늘어난다
    wf=os.path.join(S,'weeks.json');W=json.load(open(wf,encoding='utf-8')) if os.path.exists(wf) else {}
    if lp: W[J['week']]=[lp[0],lp[2],lp[3]];dump('weeks.json',W)
    def climb():
        # AI가 빠뜨린 것: 층은 적으면서 엘리베이터와 계단은 말하지 않는다
        if not st or not st[1] or st[2]*20>st[1]: return ''
        a,b,c=st;none='한 번도 없었습니다' if not c else f'{c}번뿐이었습니다'
        return f"<section id=\"stairs\"><h2>AI는 “4층”이라고 적고 엘리베이터가 있는지는 말하지 않습니다</h2><p>이번 주 AI 여섯 곳이 정형외과, 안과, 치과, 한의원을 묻는 말에 {a:,}번 답했습니다. 2층 이상이라고 적은 답이 {b}번인데, <b>엘리베이터나 계단 이야기는 {none}.</b></p><p>무릎 아픈 엄마한테는 그게 먼저입니다. 전화 끊기 전에 하나만 더 물어보세요.</p><p class=\"say\">“엄마, 거기 엘리베이터는 있어?”</p><p class=\"src\"><a href=\"{GR}c/services-health-orthopedics\">GenRank.com</a> 답 원문에서 셈, {J['week']} 주 측정.</p></section>"
    def found(root):
        # 이 서비스가 찾은 사실. 숫자는 build.py의 found()가 매주 다시 센다
        src=f"<a href=\"{GR}c/services-health-orthopedics\">GenRank.com 정형외과 분야</a>, {J['week']} 주 측정."
        rest=f"<h3>같은 AI도 일주일 뒤엔 딴 병원을 말합니다</h3><p>{how}</p><ul><li>나온 이름 {f['names']:,}개 중 <b>{pc}%는 AI 한 곳만</b> 말했습니다.</li><li>여섯 곳이 다 같은 이름을 말한 동네는 <b>{f['towns']}곳 중 {len(f['all'])}곳</b>입니다.</li>{moved}</ul>"
        end=f"<p>엄마가 다니는 병원은 엄마만 압니다. 그래서 엄마께 물어봅니다.</p><p class=\"src\">{src} 이름은 GenRank.com이 같은 곳으로 묶은 기준이며, 병원을 권하거나 견주는 숫자가 아닙니다.</p></section>"
        if not lp or not lp[2]: return climb()+f"<section id=\"found\"><h2>{lost}</h2>{rest}{end}"
        n,a,b,c=lp;grew=since(W)
        return climb()+f"<section id=\"found\"><h2>AI가 AI한테 듣고 병원을 말합니다</h2><p>네이버 검색 맨 위에 나오는 AI 브리핑에 정형외과를 묻고, 무엇을 보고 답했는지 출처를 열어 봤습니다. <b>AI들의 답을 세어 만든 순위표</b>를 출처로 댄 동네는 {grew}</p>{weeks(W)}{grid(R,root)}<p>그중 {c}곳에서는 답에도 “GenRank.com 순위”라고 적고 병원을 소개했습니다. 그 순위는 진료가 아니라 AI가 말한 횟수입니다.</p>{rest}{end}"
    y,a,b=J['week'].split('-');week=f'{y}년 {int(a)}월 {int(b)}일 주'
    def page(path,**v):
        s=re.sub(r'\{\{(\w+)\}\}',lambda m:v[m[1]],T);write(path,s)
    def towns(root):
        G={}
        for r in R: G.setdefault(r['p'] or '광역시·도',[]).append(r)
        return ''.join(f"<p><b>{h(g)}</b> "+' '.join(f"<a href=\"{root}t/{r['s']}/\">{h(r['n'])}</a>" for r in sorted(G[g],key=lambda r:r['n']))+'</p>' for g in sorted(G))
    og('og/home.png','전화할 핑계','무릎 아프면 어디로 가셔?','엄마 병원 수첩을 채워 보세요')
    # 카톡에 뜨는 그림도 동네와 질문마다 따로 둔다. 새로 생긴 동네는 그림을 그리기 전까지 전국 질문 그림을 쓴다
    pic=lambda *L:URL+next('og/'+x for x in (*L,'home.png') if os.path.exists(os.path.join(S,'og',x)))
    def askpic(town,t,k):
        # 이름은 매주 바뀌니 그림에는 적지 않는다
        sl=(BODY.get(k) or ASK[k])[0];f=f"{town or 'q'}-{sl}.png"
        if k in BODY: a,b=BODY[k][2].split(' 어디');big=f'{a}\n어디{b}';small=f'{t}에서 다니시는 데 이름만 적어 주세요' if t else '다니시는 데 이름만 적어 주세요'
        else: big=ASK[k][1].format(t=t).strip()+'\n'+{'singer':'누구예요?','show':'뭐예요?'}.get(sl,'어디예요?');small='이름만 적어서 답장하시면 됩니다'
        og('og/'+f,big,small,'가입도 설치도 없어요');return pic(f,f'q-{sl}.png')
    m=next(r for r in R if r['s']=='mokpo')
    page('index.html',title='전화할 핑계 | 부모님께 물어서 채우는 병원 수첩',desc='따로 사는 부모님이 어느 병원에 다니시는지, 무릎부터 하나씩 카톡이나 전화로 물어보고 수첩에 모읍니다. 급할 때 형제가 같이 봅니다.',url=URL,img=URL+'og/home.png',root='./',town='',week=week,first=line(m),sample=sample(m),proof=proof(m),fridge=fridge(m,J['nat'],week),names=found('./'),towns=towns('./'))
    for r in R:
        n=full(r);og(f"og/{r['s']}.png",'전화할 핑계',f'{n} 엄마는 무릎 아프면 어디로 가셔?','엄마 병원 수첩을 채워 보세요')
        page(f"t/{r['s']}/index.html",title=f'{n} 사시는 부모님 병원 수첩 | 전화할 핑계',desc=h(f'{n} 사시는 부모님이 다니시는 정형외과, 안과, 치과, 한의원을 하나씩 물어서 적어 두고, 급할 때 형제와 같이 보세요.'),url=f"{URL}t/{r['s']}/",img=pic(r['s']+'.png'),root='../../',town=r['s'],week=week,first=line(r),sample=sample(r),proof=proof(r),fridge=fridge(r,J['nat'],week),names=found('../../')+names(r),towns=towns('../../'))
    A=open(os.path.join(D,'ask.html'),encoding='utf-8').read();Q=[]
    FIX='<label for="real">{l}</label><input id="real" maxlength="24" autocomplete="off"><button class="dial{c}">다 적었어요</button></form>'
    def ask(path,k,z,root,town='',t='',back=''):
        A6=f"이번에 AI {z['of']}곳이 말한 이름 {len(z['a'])}개 가운데 {sum(c==1 for _,c in z['a'])}개는 한 곳만 말했습니다. <a href=\"{GR}q/{z['s']}\">GenRank.com에서 AI 답 보기</a>, {z['w']} 주 측정." if z else ''
        if k in BODY:
            sl,label,q=BODY[k];place=f'{t} {LEAF[k]}'.strip();ai='';about=place;title=q;desc='다니시는 데 이름만 적어서 답장해 주세요. 가입도 설치도 없습니다.'
            meta=f"{place}: AI {z['of']}곳에 물으니 이름이 {len(z['a'])}개 나왔고 그중 {sum(c==1 for _,c in z['a'])}개는 한 곳만 말했습니다. 부모님이 다니시는 곳은 여기에 적어 자식에게 답장합니다." if z else f'부모님이 다니시는 {place} 이름을 적어 자식에게 답장하는 쪽입니다. 가입도 설치도 없습니다.'
            n=f"AI에게 {h(place)}를 물어보니 이름이 {many(len(z['a']))} 나왔어요. 다니시는 데는 AI가 몰라요.".replace('한의원를','한의원을') if z else '다니시는 데 이름만 알려 주세요.'
            sec=f'<h1 class="ask">{q}</h1><p class="many">{n}</p><form id="fix">'+FIX.format(l='병원 이름',c=' ink')+'<button id="fine" class="dial line" type="button">요즘은 안 아파</button>'
            fact=A6+' 병원을 권하는 것이 아닙니다. 어디로 가실지는 다니시는 병원이나 의사와 정하세요.'
        else:
            e=z['top'][0];ai=e['n'];about=ASK[k][1].format(t=t);sl=ASK[k][0];label=f'{t} {LABEL[k]}'.strip();title=f'{about} ‘{ai}’ 맞아요?';desc=f"AI {z['of']}곳 중 {e['c']}곳이 말한 이름입니다. 진짜는 어디인지 누르고 답장으로 알려 주세요.";meta=f"{label}: AI {z['of']}곳 중 {e['c']}곳이 말한 이름은 ‘{ai}’입니다. 맞는지 부모님이 누르고, 아니면 진짜 이름을 적어 답장합니다."
            sec=f'<p class="about">{h(about)}</p><h1 class="name">{h(ai)}</h1><p class="many">AI {z["of"]}곳 가운데 {e["c"]}곳이 이렇게 말했어요.</p><h2>{ASK[k][2]}</h2><button id="yes" class="dial ink" type="button">네, 맞아요</button><button id="no" class="dial" type="button">아니요, 따로 있어요</button><form id="fix" hidden>'+FIX.format(l='그럼 이름이 뭐예요?',c='')
            fact=A6+' 많이 말한 순서이며 품질 순위가 아닙니다.'
        # 검색에는 동네와 분야가 든 제목과 설명을, 카톡으로 받는 부모님께는 묻는 말(og)을 보여 준다
        v=dict(title=h(title),desc=h(desc),page=h(f'{title} {place} | 전화할 핑계' if k in BODY else f'{title} | 전화할 핑계'),meta=h(meta),url=URL+path,img=askpic(town,t,k),root=root,town=town,k=sl,label=h(label),ai=h(ai),about=h(about),q=sec,week=week,back=back,fact=fact)
        write(path+'index.html',re.sub(r'\{\{(\w+)\}\}',lambda m:v[m[1]],A));Q.append(URL+path)
    for k in BODY: askpic('','',k)
    for r in R:
        for k,z in r['t'].items(): ask(f"t/{r['s']}/{(BODY.get(k) or ASK[k])[0]}/",k,z,'../../../',r['s'],short(r),f"t/{r['s']}/")
    for k in ('trot','variety'): ask(f'q/{ASK[k][0]}/',k,J['nat'][k],'../../')
    for k in BODY: ask(f'q/{BODY[k][0]}/',k,None,'../../') # 재지 않은 동네에서도 물어볼 수 있게
    write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join(f'<url><loc>{u}</loc><lastmod>{J["week"]}</lastmod></url>' for u in [URL]+[f"{URL}t/{r['s']}/" for r in R]+Q)+'</urlset>')
    write('robots.txt',f'User-agent: *\nAllow: /\nSitemap: {URL}sitemap.xml\n');write('.nojekyll','')
    for x in ('<title>','name="description" content="'): # 쪽마다 제목과 설명이 달라야 검색에 따로 실린다
        L=[open(os.path.join(S,u[len(URL):],'index.html'),encoding='utf-8').read().split(x)[1][:300].split('<' if x[0]=='<' else '"')[0] for u in [URL]+[f"{URL}t/{r['s']}/" for r in R]+Q]
        assert len(set(L))==len(L),'제목이나 설명이 같은 쪽이 있다'
    I=[open(os.path.join(S,u[len(URL):],'index.html'),encoding='utf-8').read().split('og:image" content="')[1].split('"')[0] for u in [URL]+[f"{URL}t/{r['s']}/" for r in R]+Q]
    assert all(os.path.exists(os.path.join(S,i[len(URL):])) for i in I),'없는 공유 그림을 가리키는 쪽이 있다'
    print('공유 그림',len(set(I)),'장 /',len(I),'쪽')
    assert len(R)>=60,'동네가 너무 적다: 자료를 확인할 것'
    print(len(R)+1,'쪽, 질문',len(Q),'쪽')
if __name__=='__main__': main()
