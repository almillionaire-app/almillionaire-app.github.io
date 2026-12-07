// per-player seen-question history, keyed by the saved name. Free tier: one read at game start, one write after the game is built.
export async function onRequest({request,env}){
  const h={'content-type':'application/json','cache-control':'no-store'};
  if(!env.LB)return new Response('[]',{status:503,headers:h});
  const url=new URL(request.url);
  const key=n=>'seen:'+String(n||'').trim().toLowerCase().replace(/\s+/g,' ').slice(0,20);
  if(request.method==='POST'){
    let b;try{b=await request.json()}catch(e){return new Response('[]',{status:400,headers:h})}
    const k=key(b.n);if(k==='seen:'||!Array.isArray(b.q))return new Response('[]',{status:400,headers:h});
    let list=[];try{list=JSON.parse(await env.LB.get(k)||'[]')}catch(e){}
    const add=b.q.filter(x=>typeof x==='string').map(x=>x.slice(0,160)).slice(0,30);
    const set=new Set(add);list=list.filter(x=>!set.has(x)).concat(add).slice(-3000);
    await env.LB.put(k,JSON.stringify(list));
    return new Response('[]',{headers:h});
  }
  const k=key(url.searchParams.get('n'));if(k==='seen:')return new Response('[]',{headers:h});
  return new Response((await env.LB.get(k))||'[]',{headers:h});
}
