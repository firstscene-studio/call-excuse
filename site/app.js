const $=s=>document.querySelector(s),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!=null)e.textContent=x;return e};
const store={get(k,d){try{return JSON.parse(localStorage.getItem('call.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('call.'+k,JSON.stringify(v))}catch{}}};
// 부르는 말: [이름, 조사, 존댓말인가]
const WHO={mom:['엄마','한테',0],dad:['아빠','한테',0],gma:['할머니','한테',0],gpa:['할아버지','한테',0],momin:['어머님','께',1],dadin:['아버님','께',1]};
const NUM=['','한','두','세','네','다섯','여섯'];
const GR='https://www.genrank.com/ko-kr/q/';
let D,who=store.get('who','mom'),{root,town:here}=document.body.dataset,town=here||store.get('town','mokpo'),T={},pick=[0,0,0],sky=null;

// 통화거리 한 줄: tag 갈래, say 할 말, then 이어서 물을 말, z 근거
const LOCAL={
 'places-cafes':(p,h,t,n,c,of)=>[`${p}, AI ${of} 곳에 ${t} 카페를 물어보니까 ${c===of?'하나같이':c+' 곳이'} ‘${n}’ 얘기를 ${h?'하던데요. 가 보셨어요?':'하더라. 가 봤어?'}`,h?'거기 말고 자주 가시는 데는 어디예요?':'거기 말고 진짜 맛있는 데는 어디야?','동네 카페'],
 'services-beauty-hair':(p,h,t,n,c)=>[`${p}, 머리는 어디서 ${h?'하세요':'해'}? AI ${c} 곳이 ${t} 미용실로 ‘${n}’을 ${h?'꼽던데요.':'꼽던데.'}`,h?'다니시는 데는 얼마나 되셨어요?':'다니는 데는 몇 년 됐어?','동네 미용실'],
 'services-events-florists':(p,h,t,n,c)=>[`${p}, ${t}에 ‘${n}’이라는 꽃집 ${h?'아세요':'알아'}? AI ${c} 곳이 거기를 ${h?'말하더라고요.':'말하더라.'}`,h?'무슨 꽃을 제일 좋아하세요?':'무슨 꽃이 제일 좋아?','동네 꽃집'],
 'services-health-oriental':(p,h,t,n,c)=>[`${p}, 요즘 허리는 좀 ${h?'어떠세요':'어때'}? 한의원은 어디 ${h?'다니세요':'다녀'}? AI ${c} 곳은 ‘${n}’을 ${h?'말하던데요.':'말하던데.'}`,h?'침 맞으시면 좀 나으세요?':'침 맞으면 좀 나아?','동네 한의원']};
const NATION={
 trot:(p,h,a,b)=>[`${p}, 트로트 가수를 물어보면 AI가 ‘${a}’하고 ‘${b}’을 제일 많이 ${h?'말한대요. 누구 편이세요?':'말한대. 누구 편이야?'}`,h?'제일 좋아하시는 노래는 뭐예요?':'제일 좋아하는 노래는 뭐야?','노래'],
 variety:(p,h,a,b)=>[`${p}, 가족끼리 볼 예능으로 AI가 ‘${a}’하고 ‘${b}’을 ${h?'꼽던데요. 요즘 뭐 재밌게 보세요?':'꼽던데. 요즘 뭐 재밌게 봐?'}`,h?'몇 시에 해요? 저도 볼게요.':'몇 시에 해? 나도 볼게.','텔레비전'],
 saguk:(p,h,a,b)=>[`${p}, 재밌는 사극을 물어보니까 AI가 ‘${a}’ 얘기를 제일 많이 ${h?'하던데요. 보셨어요?':'하더라. 봤어?'}`,h?'옛날에 보신 것 중에는 뭐가 제일 재밌었어요?':'옛날 사극 중에는 뭐가 제일 재밌었어?','드라마'],
 kimchi:(p,h,a,b)=>[`${p}, AI가 사 먹는 김치로 ‘${a}’을 많이 ${h?'말하던데요. 어머님 김치만 하겠어요?':'말하던데, 우리 집 김치만 하겠어?'}`,h?'이번 김장은 몇 포기나 하셨어요?':'올해 김장은 몇 포기 했어?','김치'],
 fest:(p,h,a,b)=>[`${p}, 겨울 축제 하면 AI가 ‘${a}’ 얘기를 제일 많이 ${h?'하던데요. 가 보신 적 있으세요?':'하더라. 가 본 적 있어?'}`,h?'날 잡으시면 제가 모시고 갈게요.':'날 잡으면 내가 데리고 갈게.','나들이']};
// 받침에 맞춰 조사 고치기: ‘이름’을/이라는
const bat=s=>{const c=s.replace(/[^가-힣0-9A-Za-z]/g,'').slice(-1);if(/[가-힣]/.test(c))return (c.charCodeAt(0)-44032)%28>0;if(/\d/.test(c))return '013678'.includes(c);return /[lmnLMNr]/.test(c)};
const josa=t=>t.replace(/‘([^’]+)’(을|이라는)/g,(m,n,j)=>`‘${n}’`+(bat(n)?j:{을:'를',이라는:'라는'}[j]));

const ETC={s:'etc',n:'목록에 없는 곳',p:null,g:null};
const region=()=>D.r.find(r=>r.s===town)||ETC,short=n=>n==='목록에 없는 곳'?'거기':({'성남시 분당구':'분당','안양시 동안구':'안양'})[n]||n.replace(/(특별자치시|특별자치도|광역시|시|군|구)$/,m=>n.length>3||m!=='구'?'':m);
// 고친 이름: 사람과 동네마다 따로 {갈래:{t:부모님이 말한 이름, ok:AI가 맞았나, at}}
const fixKey=()=>'fix.'+who+'.'+town,fixes=()=>store.get(fixKey(),{});
const ROWS=[['places-cafes','카페'],['services-beauty-hair','미용실'],['services-events-florists','꽃집'],['services-health-oriental','한의원'],['trot','가수'],['variety','예능'],['kimchi','김치']];
const src=k=>T[k]||D.nat[k];
function cards(){
  const [p,,h]=WHO[who],t=short(region().n),fx=fixes(),local=[],nat=[],done=[];
  for(const depth of [0,1])for(const k in LOCAL){const z=T[k],e=z&&z.top[depth];if(e){const [say,then,tag]=LOCAL[k](p,h,t,e.n,NUM[e.c],NUM[z.of]);(fx[k]?done:local).push({tag,say,then,z,e})}}
  local.push(...done);
  // 전에 알려 주신 이름은 두 번째로 꺼낸다
  const old=Object.values(fx).filter(x=>!x.ok&&Date.now()-x.at>432e5).sort((a,b)=>b.at-a.at)[0];
  if(old)local.splice(1,0,{tag:'지난번에 들은 말',say:`${p}, 지난번에 말${h?'씀하신':'한'} ‘${old.t}’ 있잖아${h?'요':''}. 그 얘기 또 해 ${h?'주세요':'줘'}.`,then:h?'잊을까 봐 적어 놨어요.':'잊을까 봐 적어 놨어.'});
  for(const k in NATION){const z=D.nat[k],[a,b]=z.top;if(a&&b){const [say,then,tag]=NATION[k](p,h,a.n,b.n);nat.push({tag,say,then,z,e:a})}}
  // 재지 않는 지역은 전국 이야기로 채운다
  if(!local.length)local.push(...nat.splice(0,3));
  return [local,nat,[weather(p,h,t)]];
}
// 부모님이 말한 이름을 이번 주 AI 답 전체에서 찾는다
const norm=x=>x.toLowerCase().replace(/[^가-힣0-9a-z]/g,'');
function known(k,name){const n=norm(name);if(n.length<2)return 0;for(const [a,c] of src(k).a){const m=norm(a);if(m===n||(n.length>2&&m.length>2&&(m.includes(n)||n.includes(m))))return c}return 0}
function verdict(k,x){const z=src(k),p=WHO[who][0];if(x.ok)return `${p}도 같은 이름을 말했어요. AI ${z.of}곳 중 ${z.top[0].c}곳과 같아요.`;
  const c=known(k,x.t);return c?`AI ${z.of}곳 중 ${c}곳도 이번 주에 말한 이름이에요.`:`이번 주 AI 답 ${z.of}개에 없는 이름. ${p}만 알아요.`}
function setFix(k,v){const f=fixes();if(v)f[k]={...v,at:Date.now()};else delete f[k];store.set(fixKey(),f);draw()}
function book(){
  const box=$('#rows'),fx=fixes(),L=ROWS.filter(([k])=>src(k)&&src(k).top[0]),n=L.filter(([k])=>fx[k]).length;box.textContent='';
  $('#left').textContent=n===0?'AI가 적은 이름을 부모님이 알려 준 진짜 이름으로 고칩니다.':n<L.length?`${L.length}칸 중 ${n}칸을 물어봤어요. ${L.length-n}번 더 전화할 핑계가 남았어요.`:`${L.length}칸을 다 물어봤어요. 새 측정이 나오면 AI가 따라왔는지 다시 봐 드려요.`;
  $('#send').hidden=!n;
  for(const [k,label] of L){const z=src(k),a=z.top[0],x=fx[k],row=el('div','row'+(x?x.ok?' ok':' fixed':'')),ln=el('p','entry');
    ln.append(el('span','k',label),el(x&&!x.ok?'del':'span','ai',a.n));row.append(ln);
    if(x){if(!x.ok)row.append(el('p','pen',x.t));const v=el('p','verdict',verdict(k,x)),u=el('button','','지우기');u.type='button';u.setAttribute('aria-label',label+' 지우기');u.onclick=()=>setFix(k);v.append(' ',u);row.append(v)}
    else{const f=el('form','fixer'),i=el('input'),b=el('button','','고치기'),y=el('button','same','맞대요');i.maxLength=24;i.placeholder='진짜 이름';i.setAttribute('aria-label',`부모님이 말한 ${label}`);y.type='button';y.onclick=()=>setFix(k,{ok:1,t:a.n});
      f.onsubmit=e=>{e.preventDefault();const t=i.value.trim();if(t)setFix(k,{t});else i.focus()};f.append(i,b,y);row.append(f)}
    box.append(row)}
}
// 고친 쪽을 그림 한 장으로
async function page(){
  await Promise.all([document.fonts.load("80px 'Nanum Pen Script'",'가'),document.fonts.load("900 90px 'Gothic A1'",'가'),document.fonts.load("700 40px 'Gowun Batang'",'가')]).catch(()=>{});
  const fx=fixes(),L=ROWS.filter(([k])=>fx[k]&&src(k)),c=el('canvas'),g=c.getContext('2d'),W=1080,H=430+L.length*150+110;c.width=W;c.height=H;
  const fit=(t,f,s,w)=>{do{g.font=f.replace('$',s);s-=2}while(g.measureText(t).width>w&&s>20)};
  g.fillStyle='#f6d23c';g.fillRect(0,0,W,H);g.fillStyle='#1b1a17';g.fillRect(60,60,W-120,5);g.textBaseline='alphabetic';
  const t=town==='etc'?`${WHO[who][0]} 전화번호부`:`${short(region().n)} 전화번호부`;fit(t,"900 $px 'Gothic A1'",132,W-120);g.fillText(t,56,210);
  g.font="600 36px 'Gothic A1'";g.fillText(`AI가 적고 ${WHO[who][0]}${WHO[who][2]?'이':'가'} 고침 · ${D.week} 주`.replace('엄마이','엄마가'),60,275);g.fillRect(60,310,W-120,16);
  L.forEach(([k,label],i)=>{const y=410+i*150,x=fx[k],a=src(k).top[0].n;g.fillStyle='#1b1a17';g.font="800 34px 'Gothic A1'";g.fillText(label,60,y);
    fit(a,"700 $px 'Gowun Batang'",42,W-300);g.fillText(a,230,y);const w=g.measureText(a).width;
    g.strokeStyle=g.fillStyle='#c22a1c';g.lineWidth=6;g.lineCap='round';
    if(x.ok){g.beginPath();g.ellipse(230+w/2,y-14,w/2+22,34,-.02,0,7);g.stroke()}
    else{g.beginPath();g.moveTo(222,y-10);g.quadraticCurveTo(230+w/2,y-24,240+w,y-14);g.stroke();fit(x.t,"400 $px 'Nanum Pen Script'",88,W-320);g.fillText(x.t,250,y+72)}});
  g.fillStyle='#1b1a17';g.fillRect(60,H-90,W-120,3);g.font="600 28px 'Gothic A1'";g.fillText('AI가 적은 이름 출처: GenRank.com   전화할 핑계',60,H-42);
  return new Promise(r=>c.toBlob(r,'image/png'));
}
async function send(){
  const f=new File([await page()],'전화번호부.png',{type:'image/png'});
  if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f]});return}catch(e){if(e.name==='AbortError')return}}
  const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();$('#left').textContent='그림을 내려받았어요. 가족 대화방에 붙여 보세요.';
}
function weather(p,h,t){
  if(!sky)return {tag:'날씨',say:`${p}, ${t}은 오늘 날이 ${h?'어때요? 따뜻하게 입으셨어요?':'어때? 따뜻하게 입었어?'}`.replace(/(\S+)은 오늘/,(m,n)=>n+(bat(n)?'은':'는')+' 오늘'),then:h?'보일러는 잘 돌아가요?':'보일러는 잘 돌아가?'};
  const {lo,hi,rain,snow,day}=sky,b=t+(bat(t)?'은':'는');
  const f=snow>=1?[`${day} 눈이 온다${h?'던데요. 나가실 때 미끄러우니까 조심하세요.':'던데. 나갈 때 미끄러우니까 조심해.'}`,h?'신발은 안 미끄러운 거 있으세요?':'신발은 안 미끄러운 거 있어?']
   :rain>=3?[`${day} 비가 온다${h?'던데요. 나가실 일 있으세요?':'던데. 나갈 일 있어?'}`,h?'비 오면 무릎은 괜찮으세요?':'비 오면 무릎은 괜찮아?']
   :lo<=-5?[`${day} 아침에 영하 ${-lo}도까지 떨어진${h?'대요. 보일러 아끼지 마세요.':'대. 보일러 아끼지 마.'}`,h?'수도는 안 얼었어요?':'수도는 안 얼었어?']
   :hi>=30?[`${day} ${hi}도까지 오른${h?'대요. 한낮에는 나가지 마세요.':'대. 한낮에는 나가지 마.'}`,h?'에어컨은 잘 나와요?':'에어컨은 잘 나와?']
   :[`${day} 낮에 ${hi}도${h?'래요. 산책하시기 괜찮겠어요.':'래. 산책하기 괜찮겠다.'}`,h?'요즘도 걸으러 나가세요?':'요즘도 걸으러 나가?'];
  return {tag:'날씨',say:`${p}, ${b} ${f[0]}`,then:f[1],wx:1};
}
function draw(){
  const L=$('#lines'),C=cards(),[,ke]=WHO[who];L.textContent='';$('#ke').textContent=ke;
  C.forEach((list,i)=>{if(!list.length)return;const c=list[pick[i]%list.length],li=el('li'),tag=el('p','tag',null);tag.append(el('span','',c.tag));
    if(list.length>1){const b=el('button','','다른 말로');b.type='button';b.onclick=()=>{pick[i]++;draw();L.children[i].querySelector('button').focus()};tag.append(b)}
    li.append(tag,el('p','say',josa(c.say)),el('p','then',c.then));
    if(c.z){const w=el('p','src'),a=el('a','',`AI ${c.z.of}곳 중 ${c.e.c}곳이 말함, ${c.z.w} 주 GenRank.com`);a.href=GR+c.z.s;a.target='_blank';a.rel='noopener';w.append(a);li.append(w);
      if(c.e.x){const d=el('details');d.append(el('summary','','AI가 한 말'),el('p','',`${c.e.x.m}: “${c.e.x.t}”`));li.append(d)}}
    L.append(li)});
  const tel=store.get('tel',{})[who],a=$('#dial');a.textContent=tel?`${WHO[who][0]}${ke} 전화 걸기`:`${WHO[who][0]} 전화번호 적기`;a.href=tel?'tel:'+tel:'#tel';
  book();
}
async function loadSky(){
  sky=null;const at=town,g=region().g;if(!g)return;
  try{const j=await(await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${g[0]}&longitude=${g[1]}&daily=temperature_2m_max,temperature_2m_min,precipitation_sum,snowfall_sum&timezone=Asia%2FSeoul&forecast_days=4`,{signal:AbortSignal.timeout(6000)})).json(),d=j.daily;
    if(at!==town)return;
    // 사흘 안에서 가장 말 꺼내기 좋은 날: 눈 > 비 > 추위 > 내일
    const v=[0,1,2].map(i=>({lo:Math.round(d.temperature_2m_min[i]),hi:Math.round(d.temperature_2m_max[i]),rain:d.precipitation_sum[i],snow:d.snowfall_sum[i],day:['오늘','내일','모레'][i]}));
    sky=v.find(x=>x.snow>=1)||v.find(x=>x.rain>=3)||v.find(x=>x.lo<=-5)||v[1];draw()}catch{if(at===town)$('#note').textContent='날씨를 불러오지 못해 안부로 대신했어요.'}
}
function ics(){
  const d=new Date();d.setDate(d.getDate()+((7-d.getDay())%7||7));const s=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,'0')}${String(d.getDate()).padStart(2,'0')}`;
  const t=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//call//KO','BEGIN:VEVENT',`UID:${Date.now()}@call`,`DTSTAMP:${new Date().toISOString().replace(/[-:]|\.\d+/g,'')}`,`DTSTART;TZID=Asia/Seoul:${s}T190000`,'DURATION:PT15M','RRULE:FREQ=WEEKLY;BYDAY=SU',`SUMMARY:${WHO[who][0]}${WHO[who][1]} 전화하기`,`DESCRIPTION:이번 주 할 말: ${location.href}`,'BEGIN:VALARM','TRIGGER:PT0M','ACTION:DISPLAY','DESCRIPTION:전화하기','END:VALARM','END:VEVENT','END:VCALENDAR'].join('\r\n');
  const a=el('a');a.href=URL.createObjectURL(new Blob([t],{type:'text/calendar'}));a.download='전화하기.ics';a.click();
}
(async()=>{
  const slow=setTimeout(()=>{$('#note').textContent='통화거리를 적는 중이에요. 신호가 약하면 조금 걸려요.'},2000);
  const load=async u=>{const r=await fetch(root+u,{signal:AbortSignal.timeout(15000)});if(!r.ok)throw 0;return r.json()};
  try{[D,T]=await Promise.all([load('data.json'),town==='etc'?{}:load('d/'+town+'.json')])}
  catch{clearTimeout(slow);const b=el('button','plain','다시 불러오기');b.type='button';b.onclick=()=>location.reload();$('#note').replaceChildren('통화거리를 불러오지 못했어요. 인터넷 연결을 확인해 주세요. ',b);if(!here)store.set('town','mokpo');return}
  clearTimeout(slow);$('#note').textContent=town==='etc'?'이 지역은 GenRank.com이 아직 재지 않아 전국 이야기로 채웠어요.':'';
  if(here)store.set('town',here);
  $('#week').textContent=D.week.replace(/^(\d+)-(\d+)-(\d+)$/,(m,y,a,b)=>`${y}년 ${+a}월 ${+b}일 주`);
  for(const k in WHO)$('#person').add(new Option(WHO[k][0],k,0,k===who));
  const G={};for(const r of D.r)(G[r.p||'광역시·도']??=[]).push(r);
  for(const g of Object.keys(G).sort((a,b)=>a.localeCompare(b,'ko'))){const o=el('optgroup');o.label=g;G[g].sort((a,b)=>a.n.localeCompare(b.n,'ko')).forEach(r=>o.append(new Option(r.n,r.s,0,r.s===town)));$('#town').append(o)}
  $('#town').append(new Option('목록에 없는 곳','etc',0,town==='etc'));
  $('#person').onchange=e=>{who=e.target.value;store.set('who',who);pick=[0,0,0];draw()};
  $('#town').onchange=e=>{town=e.target.value;store.set('town',town);location.href=root+(town==='etc'?'':'t/'+town+'/')};
  $('#dial').onclick=e=>{if(!store.get('tel',{})[who]){e.preventDefault();$('#telform').hidden=false;$('#tel').focus()}};
  $('#telform').onsubmit=e=>{e.preventDefault();const v=$('#tel').value.replace(/[^\d+]/g,'');if(v.length<8){$('#tel').focus();return}store.set('tel',{...store.get('tel',{}),[who]:v});$('#tel').value='';$('#telform').hidden=true;draw()};
  $('#send').onclick=send;
  $('#cal').onclick=ics;draw();loadSky();
})();
