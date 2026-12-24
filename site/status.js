// 느린 응답, API·네트워크 오류, 빈 결과를 화면(#note, role=status)에 알린다. app.js보다 먼저 읽는다.
const Status={
  SLOW:2000,LIMIT:15000,
  show(text,label,act){
    const n=document.querySelector('#note');n.textContent=text;
    if(label){const b=document.createElement('button');b.type='button';b.className='plain';b.textContent=label;b.onclick=act;n.append(' ',b)}
  },
  // 자료를 받는다. 2초가 넘으면 기다리는 중이라고 알리고, 실패하면 지난번에 받아 둔 자료를 쓴다
  async load(urls){
    const slow=setTimeout(()=>Status.show('물어볼 말을 적는 중이에요. 신호가 약하면 조금 걸려요.'),Status.SLOW);
    let old=false;
    const one=async u=>{
      if(!u)return {};
      try{
        const r=await fetch(u,{signal:AbortSignal.timeout(Status.LIMIT)});if(!r.ok)throw new Error(r.status);
        const j=await r.json();try{localStorage.setItem('call.last.'+new URL(u,location.href).pathname,JSON.stringify(j))}catch{/* 저장 공간이 없어도 화면은 나온다 */}
        return j;
      }catch(e){const j=localStorage.getItem('call.last.'+new URL(u,location.href).pathname);if(!j)throw e;old=true;return JSON.parse(j)}
    };
    try{const out=await Promise.all(urls.map(one));Status.show('');if(old)Status.show('인터넷이 끊겨 지난번에 받아 둔 자료로 보여 드려요.','다시 불러오기',()=>location.reload());return out}
    catch{Status.show('물어볼 말을 불러오지 못했어요. 인터넷 연결을 확인해 주세요.','다시 불러오기',()=>location.reload());return null}
    finally{clearTimeout(slow)}
  },
  // 빈 결과: 재지 않는 지역이거나, 이번 주에 그 분야 답이 없을 때
  empty(town,what){Status.show(town?`이번 주에는 ${town} ${what} 답이 없어서 AI가 말한 이름 없이 물어볼 말만 적었어요.`:'이 지역은 GenRank.com이 아직 재지 않아 AI가 말한 이름 없이 물어볼 말만 적었어요.')}
};
