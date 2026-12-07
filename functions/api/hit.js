// silent load counter: build number plus a random per-device id, no personal data. One write per game start; clip and audio-engine counters add to the same record.
export async function onRequest({request,env}){
  const h={'content-type':'application/json','cache-control':'no-store'};
  if(!env.LB||request.method!=='POST')return new Response('{}',{status:204,headers:h});
  let b;try{b=await request.json()}catch(e){return new Response('{}',{status:400,headers:h})}
  const d=String(b.d||'').replace(/[^a-z0-9]/gi,'').slice(0,16),v=String(b.b||'').replace(/[^0-9a-z.]/gi,'').slice(0,8);
  if(!d||!v)return new Response('{}',{status:400,headers:h});
  const k='hit:'+d;let o={};try{o=JSON.parse(await env.LB.get(k)||'{}')}catch(e){}
  o.build=v;o.last=Date.now();o.first=o.first||o.last;
  o.bl=Array.isArray(o.bl)?o.bl:[];if(o.bl[o.bl.length-1]!==v){o.bl.push(v);o.bl=o.bl.slice(-6)}
  if(b.ld&&typeof b.ld==='object'){
    const clean=(x,dep)=>{if(typeof x==='number')return Number.isFinite(x)?Math.round(x):0;if(typeof x==='string')return x.replace(/[^a-zA-Z0-9.]/g,'').slice(0,16);if(x&&typeof x==='object'&&dep<2){const r={};Object.keys(x).slice(0,24).forEach(k=>{r[k.replace(/[^a-z0-9]/gi,'').slice(0,4)]=clean(x[k],dep+1)});return r}return 0};
    o.ld=clean(b.ld,0);o.ldt=Date.now();await env.LB.put(k,JSON.stringify(o));return new Response('{}',{headers:h});
  }
  const ev=['rf','rr','rs','as','ah'].filter(x=>b[x]);
  if(ev.length){ev.forEach(x=>{o[x]=(o[x]||0)+1})}else{o.n=(o.n||0)+1;o.ar=b.a?1:0}
  await env.LB.put(k,JSON.stringify(o));
  return new Response('{}',{headers:h});
}
