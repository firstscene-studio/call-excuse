// 부모님이 받는 화면. 답은 주소의 # 뒤에만 담아 자식에게 돌려보낸다: 서버로 가지 않는다
const $=s=>document.querySelector(s),{root,town,k,label,ai}=document.body.dataset,home=new URL(root,location.href).href;
let [who,mine]=location.hash.slice(1).split('~'),ok=mine==='ok',tryit=mine==='try'; // try: 자식이 미리 보거나 부모님 옆에서 같이 누를 때
if(tryit)mine='';
if(!/^(mom|dad|gma|gpa|momin|dadin)$/.test(who))who='mom';
try{mine=ok?ai:mine&&decodeURIComponent(mine).slice(0,24)}catch{mine=''}
const back=()=>`${home}${town?'t/'+town+'/':''}#a=${who}~${k}${ok?'-ok':''}:${encodeURIComponent(mine)}`;
const enc=()=>ok?'ok':encodeURIComponent(mine);
function show(){
  $('#q').hidden=!!mine;$('#done').hidden=!mine;$('#note').textContent='';if(!mine)return;
  $('.old').hidden=ok;$('#mine').textContent=mine;$('#put').href=back();$('#put').hidden=!tryit;$('#reply').hidden=$('#plain').hidden=tryit;$('#plain').textContent=`대화방에 “${mine}”이라고만 답하셔도 됩니다.`.replace(/([가-힣])”이라고/,(m,c)=>(c.charCodeAt(0)-44032)%28?m:c+'”라고');
}
$('#yes').onclick=()=>{ok=true;mine=ai;show();$(tryit?'#put':'#reply').focus()};
$('#no').onclick=()=>{$('#fix').hidden=false;$('#no').hidden=$('#yes').hidden=true;$('#real').focus()};
$('#fix').onsubmit=e=>{e.preventDefault();const v=$('#real').value.replace(/~/g,' ').trim();if(!v){$('#real').focus();return}ok=v===ai;mine=v;show();$(tryit?'#put':'#reply').focus()};
$('#again').onclick=()=>{mine='';ok=false;$('#fix').hidden=true;$('#no').hidden=$('#yes').hidden=false;show()};
$('#reply').onclick=async()=>{
  const text=`${label}: ${mine}${ok?' 맞아':''}\n${back()}`;
  if(navigator.share&&matchMedia('(pointer:coarse)').matches){try{await navigator.share({text})}catch(e){if(e.name!=='AbortError')$('#note').textContent='보내기가 열리지 않았어요. 아래처럼 답장해 주세요.'}return}
  try{await navigator.clipboard.writeText(text);$('#note').textContent='답을 복사했어요. 대화방에 붙여 넣으세요.'}catch{$('#note').textContent='복사하지 못했어요. 아래처럼 답장해 주세요.'}
  // 안드로이드 카카오톡 안에서는 공유 창이 없어 기본 브라우저로 넘긴다
  if(/KAKAOTALK/i.test(navigator.userAgent))location.href='kakaotalk://web/openExternal?url='+encodeURIComponent(location.href.split('#')[0]+'#'+who+'~'+enc());
};
show();
