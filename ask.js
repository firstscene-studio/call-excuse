// 부모님이 받는 화면. 답은 주소의 # 뒤에만 담아 자식에게 돌려보낸다: 서버로 가지 않는다
const $=s=>document.querySelector(s),{root,town,k,label,ai}=document.body.dataset,home=new URL(root,location.href).href;
let [,who,at,tryit]=location.hash.match(/^#(mom|dad|gma|gpa|momin|dadin)(?:\.([\w-]+))?(~try)?$/)||[,'mom'],mine='',ok=false; // ~try: 자식이 미리 보거나 부모님 옆에서 같이 누를 때
at=town||at;
// 안드로이드 카카오톡 안에는 공유 창이 없다. 처음부터 늘 쓰는 브라우저로 넘긴다
if(/KAKAOTALK/i.test(navigator.userAgent)&&!navigator.share)location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href);
const back=()=>`${home}${at&&at!=='etc'?'t/'+at+'/':''}#a=${who}${at==='etc'?'.etc':''}~${k}${ok?'-ok':''}:${encodeURIComponent(mine)}`;
function show(){
  $('#q').hidden=!!mine;$('#done').hidden=!mine;$('#note').textContent='';if(!mine)return;
  $('.old').hidden=ok||!ai;$('#mine').textContent=mine;$('#put').href=back();$('#put').hidden=!tryit;$('#reply').hidden=$('#plain').hidden=!!tryit;$('#plain').textContent=`대화방에 “${mine}” 이렇게만 답하셔도 됩니다.`;
}
// 적은 이름을 이번 주 AI 답과 견주어 그 자리에서 보여 준다. 이름은 휴대폰 안에서만 견준다
const KEY={knee:'services-health-orthopedics',eye:'services-health-ophthalmology',teeth:'services-health-dental',clinic:'services-health-oriental'}[k];
const list=KEY&&at&&at!=='etc'?fetch(`${root}d/${at}.json`).then(r=>r.json()).then(d=>d[KEY]).catch(()=>null):Promise.resolve(null);
async function beat(){
  const box=$("#beat"),name=mine;box.hidden=true;$("#mine").hidden=false;const z=await list;if(!z||!name||name==='안 아파'||name!==mine)return;
  const i=Names.find(z.a,name),p=document.createElement('p'),g=document.createElement('a');
  p.textContent=i<0?`AI ${z.of}곳이 말한 이름 ${z.a.length}개에는 없습니다. AI가 말하지 못한 곳이에요. `:`AI ${z.of}곳 중 ${z.a[i][1]}곳도 말한 이름이에요. `;
  g.href='https://www.genrank.com/ko-kr/q/'+z.s;g.textContent=`${z.w} 주 GenRank.com`;p.append(g);
  box.replaceChildren(Names.bars(z.a,name),p);box.hidden=false;$("#mine").hidden=true;
}
const say=t=>{mine=t;show();beat();$(tryit?'#put':'#reply').focus()};
if($('#fine'))$('#fine').onclick=()=>say('안 아파');
if($('#yes'))$('#yes').onclick=()=>{ok=true;say(ai)};
if($('#no'))$('#no').onclick=()=>{$('#fix').hidden=false;$('#no').hidden=$('#yes').hidden=true;$('#real').focus()};
$('#fix').onsubmit=e=>{e.preventDefault();const v=$('#real').value.replace(/~/g,' ').trim();if(!v){$('#real').focus();return}ok=v===ai;say(v)};
$('#again').onclick=()=>{mine='';ok=false;if(ai){$('#fix').hidden=true;$('#no').hidden=$('#yes').hidden=false}show()};
$('#reply').onclick=async()=>{
  const text=`${label}: ${mine}${ok?' 맞아':''}\n${back()}`;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')$('#note').textContent='보내기가 열리지 않았어요. 아래처럼 답장해 주세요.'}return}
  try{await navigator.clipboard.writeText(text);$('#note').textContent='답을 복사했어요. 대화방에 붙여 넣으세요.'}catch{$('#note').textContent='복사하지 못했어요. 아래처럼 답장해 주세요.'}
};
show();
