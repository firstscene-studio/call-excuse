// AI가 말한 이름과 부모님이 말한 이름을 견준다. 자식 화면(app.js)과 부모님 화면(ask.js)이 같이 쓴다
const Names={
  norm(x){const a=x.toLowerCase().replace(/[^가-힣0-9a-z]/g,''),b=a.replace(/카페|커피|cafe|coffee|정형외과|한방병원|한의원|안과|치과|의원|병원/g,'');return b.length>1?b:a},
  // list: [[AI가 말한 이름, 말한 AI 수]...]. 같은 이름이 먼저, 없으면 한쪽이 다른 쪽을 품은 이름. 없으면 -1
  find(list,name){
    const n=Names.norm(name);if(n.length<2||/^(정형외과|한의원|안과|치과|의원|병원)$/.test(n))return -1;
    const L=list.map(x=>Names.norm(x[0])),i=L.indexOf(n);
    return i>=0?i:L.findIndex(m=>n.length>2&&m.length>2&&(m.includes(n)||n.includes(m)));
  },
  // 이름 하나가 막대 하나. 말한 AI가 많을수록 굵다. 병원 이름은 적지 않는다. 끝의 빨간 칸이 부모님 자리
  bars(list,name,empty){
    const hit=name?Names.find(list,name):-1,box=document.createElement('p');box.className='bars';
    list.forEach(([a,c],i)=>{const b=document.createElement('i');b.style.cssText=`width:${Math.min(a.length,12)*5}px;height:${3+c*2}px`;if(i===hit)b.className='hit';box.append(b)});
    const s=document.createElement('b');s.textContent=name||empty;s.className=name?'pen':'';box.append(s);
    return box;
  }
};
