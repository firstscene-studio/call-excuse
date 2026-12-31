const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('call.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('call.'+k,JSON.stringify(v))}catch{}}};
// 부르는 말: [이름, 한테/께, 존댓말인가, 가/이]
const WHO={mom:['엄마','한테',0,'가'],dad:['아빠','한테',0,'가'],gma:['할머니','한테',0,'가'],gpa:['할아버지','한테',0,'가'],momin:['어머님','께',1,'이'],dadin:['아버님','께',1,'이']};
const NUM=['','한','두','세','네','다섯','여섯'];
const GR='https://www.genrank.com/ko-kr/q/';
const map=(n,t)=>'https://map.naver.com/p/search/'+encodeURIComponent(t+' '+n),tube=n=>'https://www.youtube.com/results?search_query='+encodeURIComponent(n);
// 물어볼 것: key [주소, 수첩 이름, 수첩에서 이어서 할 일, 여는 곳, 무엇을 물었나]. 다섯째가 있으면 병원 칸
const ROWS={'services-health-orthopedics':['knee','무릎','지도와 전화번호',map,'정형외과'],'services-health-ophthalmology':['eye','눈','지도와 전화번호',map,'안과'],'services-health-dental':['teeth','이','지도와 전화번호',map,'치과'],'services-health-oriental':['clinic','침','지도와 전화번호',map,'한의원'],
'services-beauty-hair':['hair','미용실','지도',map],'places-cafes':['cafe','카페','지도',map],trot:['singer','가수','노래 틀기',tube],variety:['show','예능','찾아 보기',tube]};
const body=k=>!!ROWS[k][4],WELL='안 아파';
const KEY=Object.fromEntries(Object.entries(ROWS).map(([k,v])=>[v[0],k]));
// 묻는 말: [꺼내는 말, 진짜 이름을 묻는 말]
// 병원 칸은 이름을 말하지 않고 나온 수만 말한다
const cnt=n=>`${n}개${n>9?'나':''}`,ai=(t,w,n,h)=>n?` AI는 ${t} ${w} 이름을 ${cnt(n)} 말하${h?'던데요':'더라'}.`:'';
const SAY={
 'services-health-orthopedics':(p,h,t,n)=>[n?`${p}, ${t} 정형외과를 AI한테 물어보니까 이름이 ${cnt(n)} 나오${h?'던데요':'더라'}.`:`${p}, 요즘 무릎은 좀 ${h?'어떠세요':'어떠셔'}?`,`${p}${bat(p)?'은':'는'} 무릎 아프면 어디로 ${h?'가세요':'가셔'}?`],
 'services-health-ophthalmology':(p,h,t,n)=>[`${p}, 요즘 글씨는 잘 보이${h?'세요':'셔'}?`+ai(t,'안과',n,h),`${p}${bat(p)?'은':'는'} 눈 불편하면 어디로 ${h?'가세요':'가셔'}?`],
 'services-health-dental':(p,h,t,n)=>[`${p}, 씹을 때 불편한 데는 없으${h?'세요':'셔'}?`+ai(t,'치과',n,h),`치과는 어디로 다니${h?'세요':'셔'}?`],
 'services-health-oriental':(p,h,t,n)=>[`${p}, 요즘 허리는 좀 ${h?'어떠세요':'어떠셔'}?`+ai(t,'한의원',n,h),`침은 어디서 맞으${h?'세요':'셔'}?`],
 'places-cafes':(p,h,t,n,c,of)=>[`${p}, AI ${of} 곳에 ${t} 카페를 물어보니까 ${c===of?'하나같이':c+' 곳이'} ‘${n}’ 얘기를 ${h?'하던데요. 가 보셨어요?':'하더라. 가 보셨어?'}`,h?'자주 가시는 데는 어디예요?':'자주 가시는 데는 어디야?'],
 'services-beauty-hair':(p,h,t,n,c)=>[`${p}, 머리는 어디서 ${h?'하세요':'하셔'}? AI ${c} 곳이 ${t} 미용실로 ‘${n}’을 ${h?'꼽던데요.':'꼽던데.'}`,h?'다니시는 데는 이름이 뭐예요?':'다니시는 데는 이름이 뭐야?'],
 trot:(p,h,t,n,c,of)=>[`${p}, AI ${of} 곳에 트로트 가수를 물어보니까 ${c===of?'하나같이':c+' 곳이'} ‘${n}’을 ${h?'말하던데요.':'말하더라.'}`,h?'제일 좋아하시는 가수는 누구예요?':'제일 좋아하시는 가수는 누구야?'],
 variety:(p,h,t,n,c,of)=>[`${p}, 가족끼리 볼 예능을 물어보니까 AI ${of} 곳 중 ${c} 곳이 ‘${n}’을 ${h?'꼽던데요.':'꼽더라.'}`,h?'요즘 제일 재밌게 보시는 건 뭐예요?':'요즘 제일 재밌게 보시는 건 뭐야?']};
let D,who=store.get('who','mom'),{root,town:here}=document.body.dataset,town=here||store.get('town','mokpo'),T={},cur=null,sky=null;

// 받침에 맞춰 조사 고치기: ‘이름’을/이라는
const bat=s=>{const c=s.replace(/[^가-힣0-9A-Za-z]/g,'').slice(-1);if(/[가-힣]/.test(c))return (c.charCodeAt(0)-44032)%28>0;if(/\d/.test(c))return '013678'.includes(c);return /[lmnLMNr]/.test(c)};
const josa=t=>t.replace(/‘([^’]+)’(을|이라는)/g,(m,n,j)=>`‘${n}’`+(bat(n)?j:{을:'를',이라는:'라는'}[j]));

const ETC={s:'etc',n:'목록에 없는 곳',p:null,g:null};
const region=()=>D.r.find(r=>r.s===town)||ETC,short=({n,p})=>n===ETC.n?'거기':({'성남시 분당구':'분당','안양시 동안구':'안양'})[n]||(n.endsWith('구')?(p||'').replace(/(특별시|광역시)$/,'')+' '+n:n.replace(/(특별자치시|특별자치도|광역시|시)$/,''));
// 고친 이름: 사람과 동네마다 따로 {갈래:{t:부모님이 말한 이름, ok:AI가 맞았나, at}}
const fixKey=()=>'fix.'+who+'.'+town,fixes=()=>store.get(fixKey(),{});
const src=k=>T[k]||D.nat[k];
const live=()=>Object.keys(ROWS).filter(k=>body(k)||src(k)&&src(k).top[0]);
const home=()=>new URL(root,location.href).href,here_=()=>town==='etc'?'':'t/'+town+'/';
// 부모님이 말한 이름을 이번 주 AI 답 전체에서 찾는다
function known(k,name){const z=src(k),i=z?Names.find(z.a,name):-1;return i<0?0:z.a[i][1]}
function verdict(k,x){
  const [p,ke]=WHO[who];
  if(x.t===WELL)return `${new Date(x.at).getMonth()+1}월 ${new Date(x.at).getDate()}일에 들은 말이에요.`;
  if(!src(k))return `${p}${ke} 들은 이름이에요.`;
  const of=src(k).of,c=known(k,x.t);
  if(body(k))return c?`AI ${of}곳 중 ${c}곳도 말한 이름이에요.`:`이번 주 AI ${of}곳이 말한 ${src(k).a.length}개 가운데 없는 이름이에요.`;
  if(x.ok)return c?`${p}도 AI도 같은 이름을 말했어요. 이번 주 AI ${of}곳 중 ${c}곳.`:'지난번에는 AI도 말했는데 이번 주 AI 답에는 없어요.';
  if(c)return x.c===0?`이번 주에는 AI ${c}곳도 이 이름을 말했어요. 전에는 ${p}${ke}만 들은 이름이에요.`:`AI ${of}곳 중 ${c}곳도 이번 주에 말한 이름이에요.`;
  return `이번 주 AI 답 ${of}개를 다 찾아도 없어요. ${p}${ke}만 들은 이름이에요.`}
function setFix(k,v){const f=fixes();if(v)f[k]={...v,c:known(k,v.t),at:Date.now()};else delete f[k];store.set(fixKey(),f);cur=null;draw()}
// 답장 링크 #a=mom~cafe:이름~hair-ok:이름 을 받아 수첩에 적는다
function take(){
  const m=location.hash.match(/^#a=(\w+)(\.etc)?~(.+)/);if(!m||!WHO[m[1]])return 0;
  if(m[2]&&!here){town='etc';T={};store.set('town',town);$('#town').value=town}
  who=m[1];store.set('who',who);const f=fixes();let n=0;
  for(const x of m[3].split('~')){const [,s,ok,v]=x.match(/^(\w+?)(-ok)?:(.+)$/)||[];try{const t=decodeURIComponent(v||'').trim().slice(0,24);const was=f[KEY[s]];if(t&&was&&was.t!==t&&!confirm(`${ROWS[KEY[s]][1]} 칸에 이미 적힌 이름: ${was.t}\n새로 온 이름: ${t}\n새 이름으로 바꿀까요?`)) continue;if(t&&KEY[s]){f[KEY[s]]={t,...(ok&&{ok:1}),c:src(KEY[s])?known(KEY[s],t):0,at:Date.now()};n++}}catch{}}
  if(n)store.set(fixKey(),f);history.replaceState(null,'',location.pathname+location.search);return n;
}
async function out(text){
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text});return true}catch(e){if(e.name==='AbortError')return false}}
  try{await navigator.clipboard.writeText(text);tell('복사했어요. 카톡 대화방에 붙여 넣으세요.')}catch{prompt('이 글을 복사해서 보내세요.',text)}return true;
}
const tell=x=>{$('#note').textContent=x};
const kfor=k=>ROWS[k][1]+(bat(ROWS[k][1])?'을':'를');
function book(){
  const box=$('#rows'),fx=fixes(),L=live(),B=L.filter(body),n=B.filter(k=>fx[k]).length,[p]=WHO[who];box.textContent='';
  $('#booktitle').textContent=p+' 병원 수첩';
  $('#left').textContent=n===0?'전화할 때마다 한 칸씩 채우고, 급할 때 형제와 같이 봅니다.':n<B.length?`${B.length}칸 중 ${n}칸을 채웠어요. 다음 전화에는 ${kfor(B.find(k=>!fx[k]))} 물어보세요.`:`${B.length}칸을 다 채웠어요. 형제에게 보내 두면 급할 때 누구든 찾을 수 있어요.`;
  const only=B.filter(k=>fx[k]&&fx[k].t!==WELL&&src(k)&&!known(k,fx[k].t)).length;$('#beat').hidden=!only;$('#beat').textContent=`AI 여섯 곳이 말하지 못한 병원 ${only}곳을 ${p}${WHO[who][3]} 알려 ${WHO[who][2]?'주셨어요':'줬어요'}.`;
  $('#give').hidden=!L.some(k=>fx[k]);
  // 수첩이 비었을 때만 보기 한 칸을 보여 준다(pages.py의 sample()과 같은 말)
  const z0=src(B[0]);$('#sample').hidden=!z0||L.some(k=>fx[k]);
  if(z0&&!$('#sample').hidden){const [n0,c0]=z0.a[0],bx=Names.bars(z0.a,n0),t=short(region());bx.lastChild.className='';bx.lastChild.textContent=`${z0.of}곳 중 ${c0}곳`;
    $('#samplebars').replaceChildren(bx);$('#sample .tag span').textContent=`${p}${WHO[who][3]} 말한 이름이 AI 답에 있으면`;
    $('#samplesay').textContent=`그 막대가 빨갛게 켜져요. 켜진 것은 이번 주 ${t}에서 제일 많이 나온 이름이고, AI ${z0.of}곳 중 ${c0}곳이 말했어요. ${p} 병원이 ${z0.a.length}개에 없으면 AI가 말하지 못한 곳이라고 적어 둡니다.`;
    const g=$('#sample .src a');if(g){g.href=GR+z0.s;g.textContent=`GenRank.com ${short(region())} 정형외과`}}
  for(const k of L){const [,label,act,url,what]=ROWS[k],z=src(k),x=fx[k],row=el('div','row'+(x?x.ok?' ok':' fixed':' empty')),ln=el('p','entry');
    if(!what&&body(L[L.indexOf(k)-1]||k))box.append(el('h3','','병원 말고 다른 얘기'));
    ln.append(el('span','k',label));row.append(ln);
    if(!x){ln.append(btn('plain','물어보기',()=>{cur=k;draw();$('#ask').scrollIntoView({behavior:'smooth',block:'center'})}));box.append(row);continue}
    if(what&&z&&x.t!==WELL)row.append(Names.bars(z.a,x.t));else ln.append(el('span','pen',x.t));
    if(!what&&!x.ok){const w=el('p','was','AI는 ');w.append(el('del','ai',z.top[0].n));row.append(w)}
    const v=el('p','verdict',verdict(k,x)+' ');if(z&&x.t!==WELL){const g=el('a','',`${z.w} 주 GenRank.com`);g.href=GR+z.s;g.target='_blank';g.rel='noopener';v.append(g)}row.append(v);
    const u=el('p','acts');if(url&&x.t!==WELL){const a=el('a','',act);a.href=url(x.t,town==='etc'?'':short(region()));a.target='_blank';a.rel='noopener';u.append(a)}
    const d=btn('',x.t===WELL?'다시 물어보기':'지우기',()=>{setFix(k);if(x.t===WELL){cur=k;draw();$('#ask').scrollIntoView({behavior:'smooth',block:'center'})}});d.setAttribute('aria-label',label+' '+d.textContent);u.append(d);row.append(u);box.append(row)}
}
// 물어볼 말 아래의 네 칸: 채운 이름, 오늘 물을 칸, 다음 전화에 물을 칸. 며칠 뒤 다시 열 이유가 된다
function calls(){
  const fx=fixes(),L=live().filter(body),rest=L.filter(k=>!fx[k]&&k!==cur),when=['다음 전화','그다음','마지막'];
  $('#calls').replaceChildren(...L.map(k=>{const x=fx[k],li=el('li'),b=btn(x?'done':'',ROWS[k][1],()=>{cur=k;draw();$('#ask').scrollIntoView({behavior:'smooth',block:'center'})});b.append(el('small','',x?x.t:k===cur?'오늘':when[rest.indexOf(k)]));if(k===cur)b.setAttribute('aria-current','step');li.append(b);return li}));
}
// 냉장고 종이: 위는 다니시는 병원, 아래는 부모님이 떼어서 자식에게 거는 쪽지. pages.py의 fridge()와 같은 모양
function strips(){
  const c=src('places-cafes'),k=T['services-health-orthopedics'],n=x=>x.top[0].n;
  return [c&&c.top[0]&&`AI가 꼽은 카페 ‘${n(c)}’. 갈래?`,'밥은 먹었니?',`AI가 꼽은 가수 ‘${n(D.nat.trot)}’. 너는?`,'반찬 해 놨다. 가져가라.',k&&`AI가 정형외과를 ${cnt(k.a.length)} 대더라.`,'텔레비전이 안 나온다.',`AI가 꼽은 예능 ‘${n(D.nat.variety)}’. 봤니?`,'그냥 했다.'].filter(Boolean);
}
function fridge(){
  const fx=fixes(),p=WHO[who][0],me=store.get('mine','');
  $('#fridgetitle').textContent=p+' 냉장고에 붙이는 종이';$('#sheet .top b').textContent=p+' 병원';
  $('#sheetrows').replaceChildren(...Object.keys(ROWS).filter(body).map(k=>{const d=el('div'),x=fx[k];d.append(el('dt','',ROWS[k][1]),Object.assign(el('dd','pen',x&&x.t!==WELL?x.t:''),{style:x&&x.t.length>9?`font-size:${85/x.t.length}cqw`:''}),el('dd','','전화'));return d}));
  $('#strips').replaceChildren(...strips().map(s=>{const l=el('li');l.append(Object.assign(el('span','',s),{style:s.length>21?`font-size:${62/s.length}cqw`:''}),el('i','',me||'전화'));if(me)l.className='num';return l}));
}
// 고친 쪽을 그림 한 장으로
async function page(){
  await Promise.all([document.fonts.load("80px 'Nanum Pen Script'",'가'),document.fonts.load("900 90px 'Gothic A1'",'가'),document.fonts.load("700 40px 'Gowun Batang'",'가')]).catch(()=>{});
  const fx=fixes(),L=live().filter(k=>fx[k]),c=el('canvas'),g=c.getContext('2d'),W=1080,H=400+L.length*140+110;c.width=W;c.height=H;
  const fit=(t,f,s,w)=>{do{g.font=f.replace('$',s);s-=2}while(g.measureText(t).width>w&&s>20)};
  g.fillStyle='#f6d23c';g.fillRect(0,0,W,H);g.fillStyle='#1b1a17';g.fillRect(60,60,W-120,5);g.textBaseline='alphabetic';
  fit(WHO[who][0]+' 병원 수첩',"900 $px 'Gothic A1'",132,W-120);g.fillText(WHO[who][0]+' 병원 수첩',56,210);
  g.font="600 36px 'Gothic A1'";const d=new Date;g.fillText(`${town==='etc'?'':short(region())+' · '}${d.getFullYear()}년 ${d.getMonth()+1}월 ${d.getDate()}일`,60,275);g.fillRect(60,310,W-120,16);
  L.forEach((k,i)=>{const y=425+i*140;g.fillStyle='#1b1a17';g.font="800 38px 'Gothic A1'";g.fillText(ROWS[k][1],60,y);g.fillStyle='#c22a1c';fit(fx[k].t,"400 $px 'Nanum Pen Script'",96,W-320);g.fillText(fx[k].t,250,y+8);g.fillStyle='#1b1a17';g.fillRect(60,y+44,W-120,2)});
  g.font="600 28px 'Gothic A1'";g.fillText('전화할 핑계',60,H-42);
  return new Promise(r=>c.toBlob(r,'image/png'));
}
async function send(){
  const f=new File([await page()],'병원수첩.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();tell('그림을 내려받았어요. 가족 대화방에 붙여 보세요.');
}
function weather(p,h,t){
  if(!sky)return {tag:'날씨',say:`${p}, ${t}은 오늘 날이 ${h?'어때요? 따뜻하게 입으셨어요?':'어때? 따뜻하게 입었어?'}`.replace(/(\S+)은 오늘/,(m,n)=>n+(bat(n)?'은':'는')+' 오늘'),then:h?'보일러는 잘 돌아가요?':'보일러는 잘 돌아가?'};
  const {lo,hi,rain,snow,day,dust}=sky,b=t+(bat(t)?'은':'는');
  const f=snow>=1?[`${day} 눈이 온다${h?'던데요. 나가실 때 미끄러우니까 조심하세요.':'던데. 나갈 때 미끄러우니까 조심해.'}`,h?'신발은 안 미끄러운 거 있으세요?':'신발은 안 미끄러운 거 있어?']
   :rain>=3?[`${day} 비가 온다${h?'던데요. 나가실 일 있으세요?':'던데. 나갈 일 있어?'}`,h?'비 오면 무릎은 괜찮으세요?':'비 오면 무릎은 괜찮아?']
   :dust?[`오늘 먼지가 많다${h?'던데요. 나가실 때 마스크 쓰세요.':'던데. 나갈 때 마스크 써.'}`,h?'목은 안 칼칼하세요?':'목은 안 칼칼하셔?']
   :lo<=-5?[`${day} 아침에 영하 ${-lo}도까지 떨어진${h?'대요. 보일러 아끼지 마세요.':'대. 보일러 아끼지 마.'}`,h?'수도는 안 얼었어요?':'수도는 안 얼었어?']
   :hi>=30?[`${day} ${hi}도까지 오른${h?'대요. 한낮에는 나가지 마세요.':'대. 한낮에는 나가지 마.'}`,h?'에어컨은 잘 나와요?':'에어컨은 잘 나와?']
   :hi<10?[`${day} 낮에도 ${hi<0?'영하 '+-hi:hi}도${h?'래요. 따뜻하게 입고 나가세요.':'래. 따뜻하게 입고 나가.'}`,h?'보일러는 잘 돌아가요?':'보일러는 잘 돌아가?']
   :[`${day} 낮에 ${hi}도${h?'래요. 산책하시기 괜찮겠어요.':'래. 산책하기 괜찮겠다.'}`,h?'요즘도 걸으러 나가세요?':'요즘도 걸으러 나가?'];
  return {tag:'날씨',say:`${p}, ${b} ${f[0]}`,then:f[1],wx:1};
}
// 고른 동네와 칸에 맞춰, 이번 주 AI 답을 따져 본 표. 첫 HTML에는 pages.py의 proof()가 같은 표를 넣는다
function proof(k){
  const z=T[k],what=ROWS[k][4],box=$('#proof');box.hidden=!z||!what;if(box.hidden)return;
  const n=x=>x+'개',R=[['AI 여섯 곳이 말한 이름',n(z.a.length)],['그중 한 곳만 말한 이름',n(z.a.filter(x=>x[1]===1).length)],[`${NUM[z.of]} 곳이 다 말한 이름`,n(z.a.filter(x=>x[1]===z.of).length)]];
  if(z.v)R.push(['이번 주에 빠진 지난주 이름',n(z.v[1])]);
  if(z.g)R.push(['네이버 AI가 댄 출처',z.g[1]?'AI 답을 센 순위표':'순위표 없음',z.g[1]]);
  $('#prooftitle').textContent=`AI가 말한 ${short(region())} ${what}`;
  $('#prooflist').replaceChildren(...R.map(([a,b,red])=>{const d=el('div');d.append(el('dt','',a),el('dd',red?'red':'',b));return d}));
  const g=$('#prooflink');g.href=GR+z.s;g.textContent=`${z.w} 주 GenRank.com에서 답 보기`;
}
function draw(){
  const A=$('#ask'),L=live(),fx=fixes(),[p,ke,h,ga]=WHO[who];$('#ga').textContent=ga;$('#real').placeholder=`${p}${ga} 말한 이름`;$('#gotlabel').textContent=`${p}${ga} 뭐래요?`;
  if(h)$('#gotlabel').textContent=`${p}이 뭐라고 하세요?`;
  A.textContent='';fridge();
  const open=L.filter(k=>!fx[k]),k=cur&&L.includes(cur)?cur:open[0];$('#got').hidden=!k;book();
  if(!k){A.append(el('p','say','다 물어봤어요. 이제 수첩을 꺼내 쓰세요.'));cur=null;calls();return}
  proof(k);cur=k;calls();const z=src(k),[sl,label,,,what]=ROWS[k],t=short(region()),e=what?null:z.top[0],[a,b]=what?SAY[k](p,h,t,z?z.a.length:0):SAY[k](p,h,t,e.n,NUM[e.c],NUM[z.of]),say=josa(a);
  $('#same').textContent=what?h?'안 아프시대요':'안 아프대요':'AI가 맞대요';$('#real').placeholder=what?'병원 이름':`${p}${ga} 말한 이름`;
  const tag=el('p','tag');tag.append(el('span','',label));if(L.length>1)tag.append(btn('','다른 걸 물을래요',()=>{const P=open.length>1?open:L;cur=P[(P.indexOf(k)+1)%P.length];draw()}));
  const w=el('p','src');if(z){const one=z.a.filter(x=>x[1]===1).length,g=el('a','',`${z.w} 주 GenRank.com`);g.href=GR+z.s;g.target='_blank';g.rel='noopener';
    if(z.g&&z.g[1]){const l=el('a','loop',`네이버 AI가 ${t} 정형외과를 말하며 댄 출처에, AI들의 답을 센 순위표가 있었어요.`);l.href='#found';w.append(l,' ')}
    w.append(what?`막대 하나가 AI가 말한 이름 하나예요. ${z.a.length}개 중 ${one}개는 AI 한 곳만 말했어요. 병원을 권하는 게 아니라 말을 꺼내는 데만 써요. `:`AI ${z.of}곳 중 ${e.c}곳이 말한 이름이에요. `,g)}
  const link=`${home()}${T[k]?here_()+sl:'q/'+sl}/#${who}.${town}`;
  const talk=btn('dial','카톡으로 묻기',async()=>{if(await out(`${say} ${b}\n${h?'여기 누르시면 바로 답하실 수 있어요.':'여기 누르면 바로 답할 수 있어.'}\n${link}`)&&!$('#note').textContent)tell('답장에 있는 링크를 누르면 수첩에 저절로 적혀요.')});
  const tel=store.get('tel',{})[who],call=el('a','dial line','전화로 묻기');call.href=tel?'tel:'+tel:'#tel';call.onclick=ev=>{if(!tel){ev.preventDefault();$('#telform').hidden=false;$('#tel').focus()}};
  const two=el('div','two');two.append(talk,call);
  const f=el('form');f.id='telform';f.hidden=true;f.innerHTML='<label for="tel">번호는 이 휴대폰에만 저장돼요</label><div><input id="tel" type="tel" autocomplete="off" inputmode="tel" placeholder="010-0000-0000"><button>저장</button></div>';
  f.onsubmit=ev=>{ev.preventDefault();const v=$('#tel').value.replace(/[^\d+]/g,'');if(v.length<8){$('#tel').focus();return}store.set('tel',{...store.get('tel',{}),[who]:v});draw()};
  const wx=weather(p,h,t),d=el('details');d.open=true;d.append(el('summary','',`${t} 날씨로 말 꺼내기`),el('p','more',wx.say+' '+wx.then));
  const pre=el('a','plain see',`${p}${ga} 받는 화면 먼저 보기`);pre.href=link+'~try';
  const bars=what&&z?[Names.bars(z.a,'',`${p}${bat(p)?'은':'는'}?`)]:[];if(bars[0])bars[0].title=`막대 하나가 AI가 말한 이름 하나`;
  A.append(tag,el('p','say',say),...bars,el('p','then',b),two,f,pre,w,d);
  const last=Math.max(0,...Object.values(fx).map(x=>x.at)),day=Math.floor((Date.now()-last)/864e5);$('.lead').textContent=!L.some(k=>body(k)&&!fx[k])?`네 칸을 다 채웠어요. 오늘은 ${kfor(k)} 물어보세요.`:!(last&&day>0)?`AI 여섯 곳도 모르는 ${p} 병원, 이렇게 물어보세요.`:`${p}${ke} 물어본 지 ${day}일 됐어요. 오늘은 ${kfor(k)} 물어보세요.`;
  if(e&&e.x){const q=el('details');q.append(el('summary','','AI가 한 말'),el('p','',`${e.x.m}: “${e.x.t}”`));A.append(q)}
}
async function loadSky(){
  sky=null;const at=town,g=region().g;if(!g)return;
  // 먼지는 따로 받는다. 실패해도 날씨는 그대로 쓴다. 기준은 환경부 '나쁨'(PM10 81, PM2.5 36 이상)
  const air=fetch(`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${g[0]}&longitude=${g[1]}&current=pm10,pm2_5&timezone=Asia%2FSeoul`,{signal:AbortSignal.timeout(6000)}).then(r=>r.json()).then(j=>j.current.pm10>=81||j.current.pm2_5>=36).catch(()=>false);
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g[0]}&longitude=${g[1]}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=Asia%2FSeoul&forecast_days=4`,{signal:AbortSignal.timeout(6000)})).json(),d=j.daily,dust=await air;
    if(at!==town)return;
    // 사흘 안에서 가장 말 꺼내기 좋은 날: 눈 > 비 > 먼지 > 추위 > 내일
    const v=[0,1,2].map(i=>({lo:Math.round(d.temperature_2m_min[i]),hi:Math.round(d.temperature_2m_max[i]),rain:d.precipitation_sum[i],snow:d.snowfall_sum[i],day:['오늘','내일','모레'][i]}));
    sky=v.find(x=>x.snow>=1)||v.find(x=>x.rain>=3)||(dust&&{...v[0],dust})||v.find(x=>x.lo<=-5)||v[1];const [p,,h]=WHO[who],m=$('.more'),x=weather(p,h,short(region()));if(m)m.textContent=x.say+' '+x.then}catch{const m=$('.more');if(m&&at===town)m.textContent+=' (날씨를 받지 못해 안부만 적었어요)'}
}
// 카카오톡 안 브라우저는 저장소가 따로라 수첩이 둘로 갈린다. 늘 쓰는 브라우저로 넘긴다
if(/KAKAOTALK/i.test(navigator.userAgent))location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);
(async()=>{
  const got_=await Status.load([root+'data.json',town!=='etc'&&root+'d/'+town+'.json']);
  if(!got_){if(!here)store.set('town','mokpo');return}
  [D,T]=got_;
  if(town==='etc')Status.empty();else if(!T['services-health-orthopedics'])Status.empty(short(region()),'정형외과');
  if(here)store.set('town',here);
  $('#week').textContent=D.week.replace(/^(\d+)-(\d+)-(\d+)$/,(m,y,a,b)=>`${y}년 ${+a}월 ${+b}일 주`);
  for(const k in WHO)$('#person').add(new Option(WHO[k][0],k,0,k===who));
  const G={};for(const r of D.r)(G[r.p||'광역시·도']??=[]).push(r);
  for(const g of Object.keys(G).sort((a,b)=>a.localeCompare(b,'ko'))){const o=el('optgroup');o.label=g;G[g].sort((a,b)=>a.n.localeCompare(b.n,'ko')).forEach(r=>o.append(new Option(r.n,r.s,0,r.s===town)));$('#town').append(o)}
  $('#town').append(new Option('목록에 없는 곳','etc',0,town==='etc'));
  $('#person').onchange=e=>{who=e.target.value;store.set('who',who);cur=null;draw()};
  $('#town').onchange=e=>{town=e.target.value;store.set('town',town);location.href=root+(town==='etc'?'':'t/'+town+'/')};
  $('#fix').onsubmit=e=>{e.preventDefault();const t=$('#real').value.replace(/~/g,' ').trim();if(!t){$('#real').focus();return}$('#real').value='';setFix(cur,{t});$('#book').scrollIntoView({behavior:'smooth'})};
  $('#same').onclick=()=>{setFix(cur,body(cur)?{t:WELL}:{ok:1,t:src(cur).top[0].n});$('#book').scrollIntoView({behavior:'smooth'})};
  $('#share').onclick=()=>{const fx=fixes(),L=live().filter(k=>fx[k]);out(`${WHO[who][0]} 병원 수첩\n${L.map(k=>ROWS[k][1]+': '+fx[k].t).join('\n')}\n급할 때 여기서 찾아.\n${home()}${here_()}#a=${who}${town==='etc'?'.etc':''}~${L.map(k=>ROWS[k][0]+(fx[k].ok?'-ok':'')+':'+encodeURIComponent(fx[k].t)).join('~')}`)};
  $('#send').onclick=send;$('#print').onclick=()=>print();$('#minetel').value=store.get('mine','');
  $('#minef').onsubmit=e=>{e.preventDefault();store.set('mine',$('#minetel').value.replace(/[^\d+-]/g,'').slice(0,16));fridge();$('#sheet').scrollIntoView({behavior:'smooth',block:'end'})};
  const got=()=>{const n=take();draw();if(n){$('#left').textContent=(n>1?`${WHO[who][0]} 수첩을 받았어요. ${n}칸을 적었어요.`:`${WHO[who][0]} 답이 왔어요. 수첩에 적었어요.`);$('#person').value=who;$('#book').scrollIntoView()}};
  got();addEventListener('hashchange',got);loadSky();
})();
