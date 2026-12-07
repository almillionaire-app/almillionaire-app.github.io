export async function onRequest({request,env}){
  const h={'content-type':'application/json'};
  if(!env.LB)return new Response('[]',{status:503,headers:h});
  let list=JSON.parse(await env.LB.get('top')||'[]');
  if(request.method==='POST'){
    let b;try{b=await request.json()}catch(e){return new Response('{}',{status:400})}
    const name=String(b.name||'').trim().slice(0,20),score=+b.score;
    if(!name||!Number.isFinite(score)||score<0||score>1000000)return new Response('{}',{status:400});
    list.push({n:name,s:score,d:Date.now()});list.sort((a,b)=>b.s-a.s);list=list.slice(0,20);
    await env.LB.put('top',JSON.stringify(list));
  }
  return new Response(JSON.stringify(list.slice(0,10)),{headers:h});
}
