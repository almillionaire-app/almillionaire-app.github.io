const BUILD='58';const AV='50';const AM='55';
const OH=s=>{s=String(s).replace(/[\u064B-\u0652\u0640]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\s+/g,' ').trim();let a=2166136261,b=5381;for(const c of s){const k=c.codePointAt(0);a=Math.imul(a^k,16777619)>>>0;b=(Math.imul(b,33)+k)>>>0}return a.toString(36)+'-'+b.toString(36)};
const $=id=>document.getElementById(id);
const LEVELS=[100,200,300,500,1000,2000,4000,8000,16000,32000,64000,125000,250000,500000,1000000];
const N=LEVELS.length;
const CHECK=[4,9]; // safe stages: after Q5 (1000) and Q10 (32000)
const M=n=>n>=1000000?'مليون ريال':n.toLocaleString('en-US')+' ريال';
const safeScore=i=>{let v=0;CHECK.forEach(c=>{if(i>c)v=LEVELS[c]});return v};
const LV=i=>i<5?1:i<10?2:3;
const stageOf=i=>i<5?'q':i<10?'mid':i<13?'hard':'last';
const bedOf=i=>'b'+(i<3?1:i<6?2:i<9?3:i<12?4:i<14?5:6);
function loadS(){let d={};try{d=JSON.parse(localStorage.getItem('mg_settings')||'{}')||{}}catch(e){}return Object.assign({music:1,comm:1,time:60,conf:0},d)}
let S=loadS();
let G=null,tmr=null,prev='home',cur='home',manifest={};
const save=()=>localStorage.setItem('mg_settings',JSON.stringify(S));
const sleep=t=>new Promise(r=>setTimeout(r,t));
function say(t){const l=$('live');l.textContent='';setTimeout(()=>{l.textContent=t;setTimeout(()=>{if(l.textContent===t)l.textContent=''},9000)},60)}
function aidShow(t){const a=$('aid');a.hidden=false;a.textContent=t;a.setAttribute('tabindex','-1');a.setAttribute('role','group');a.setAttribute('aria-label','نتيجة وسيلة المساعدة');setTimeout(()=>{try{a.focus({preventScroll:false})}catch(e){a.focus()}},80)}
function aidAfter(clipKey,t,extra){let d=false;const go=()=>{if(d)return;d=true;aidShow(t);extra&&extra()};if(S.comm&&unlocked&&Object.keys(manifest).some(i=>manifest[i]===clipKey)){comm(clipKey,go);setTimeout(go,9000)}else go()}
function sayP(t){const l=$('livep');l.textContent='';setTimeout(()=>{l.textContent=t;setTimeout(()=>{if(l.textContent===t)l.textContent=''},4000)},60)}
function show(id,focusId,noFocus){navPush(id);if(id==='home'&&!popping)navHome();try{if(id==='home'&&window.__stale&&window.__chkv)setTimeout(window.__chkv,50)}catch(e){}
 try{const ae=document.activeElement;if(ae&&ae.closest){const h=ae.closest('#s-home,#s-game,#s-result,#s-end,#s-board,#s-set,#s-help');if(h&&h.id!=='s-'+id)ae.blur()}}catch(e){}
 ['home','game','result','end','board','set','help'].forEach(s=>$('s-'+s).hidden=s!==id);prev=cur==='board'||cur==='set'||cur==='help'?prev:cur;cur=id;
 const f=$(focusId||('h-'+id));if(f&&!noFocus)setTimeout(()=>f.focus(),80);try{window.scrollTo(0,0)}catch(e){}}

// history: Android Back moves inside the game; only the home screen lets the browser leave
let hd=0,popping=false;const SUBS=['board','set','help'];
function navPush(id){if(popping||id==='home')return;try{if(SUBS.includes(id)||cur==='home'){history.pushState({s:id},'');hd++}else history.replaceState({s:id},'')}catch(e){}}
function navHome(){if(hd>0){const n=hd;hd=0;popping=true;try{history.go(-n)}catch(e){}setTimeout(()=>{popping=false},400)}}
try{history.replaceState({s:'home'},'')}catch(e){}
window.addEventListener('popstate',()=>{if(popping)return;hd=Math.max(0,hd-1);
 if(cur==='game'||cur==='result'||cur==='end'){try{clearInterval(tmr);hbStop();crowd(null);stopVoice();recStop();if(G)G.over=true;G.rvTok=(window.__tokSeq=(window.__tokSeq||0)+1)}catch(e){}hd=0;popping=true;show('home');popping=false;music('menu')}
 else if(SUBS.includes(cur)){popping=true;show(prev&&prev!==cur&&!SUBS.includes(prev)?prev:'home');popping=false}
 else if(cur==='home'){}});
const ANDROID=/Android/i.test(navigator.userAgent||'');let PLAIN=false;if(ANDROID){try{document.documentElement.classList.add('andr');const lv=document.getElementById('live');if(lv)lv.setAttribute('role','alert')}catch(e){}}
const LOWMEM=(navigator.deviceMemory&&navigator.deviceMemory<=3)||(navigator.hardwareConcurrency&&navigator.hardwareConcurrency<=4&&ANDROID)||/itel|go edition|KAIOS/i.test(navigator.userAgent||'');
const AC=window.AudioContext||window.webkitAudioContext;
const ac=new AC();
const master=ac.createGain();master.connect(ac.destination);
const musicBus=ac.createGain();musicBus.gain.value=.4;musicBus.connect(master);
const voiceBus=ac.createGain();voiceBus.gain.value=1;voiceBus.connect(master);
const sfxBus=ac.createGain();sfxBus.gain.value=1;sfxBus.connect(master);
const hbBus=ac.createGain();hbBus.gain.value=1;hbBus.connect(master);window.__hbBus=hbBus;window.__musicBus=musicBus;
let mus=new Audio();mus.loop=true;mus.preload='auto';mus.setAttribute('playsinline','');
// bed goes through a Web Audio gain (iPhone ignores audio.volume, so fades and ducks only work this way)
const musGain=ac.createGain();musGain.gain.value=1;let musNode=null;try{musNode=ac.createMediaElementSource(mus);musNode.connect(musGain);musGain.connect(musicBus)}catch(e){musNode=null}
// recitation has its own plain element: unprocessed, never routed, never faded, never cut
const rec=new Audio();rec.preload='auto';rec.setAttribute('playsinline','');window.__musGain=musGain;window.__rec=rec;
['menu','b1'].forEach(n=>{try{fetch('a/'+n+'.mp3?v='+AM).catch(()=>{})}catch(e){}});
const pre=n=>{try{fetch('a/'+n+'.mp3?v='+AM).catch(()=>{})}catch(e){}};
try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
const bufs={};
function decode(ab){return new Promise((res,rej)=>{const p=ac.decodeAudioData(ab,res,rej);if(p&&p.catch)p.catch(rej)})}
const LD={sc:{o:0,f:0,d:0,b:0},sr:{o:0,f:0,d:0,b:0},vi:{o:0,f:0,d:0,b:0},vr:{o:0,f:0,d:0,b:0},e:'',cp:0,cm:0,hp:0,hm:0,el:0,ce:0,sp:0,sm:0};window.__ld=LD;
const CRITV=new Set();
const clsOf=k=>k.slice(0,2)==='s/'?(CRIT_SFX.indexOf(k.slice(2))>=0?'sc':'sr'):((CRITV.has(k.slice(2))||manifest[k.slice(2)]==='intro'||manifest[k.slice(2)]==='intro_L1')?'vi':'vr');
const VR=[];
async function loadBuf(key,url){
 if(bufs[key])return bufs[key];if(PLAIN)return;const L=LD[clsOf(key)];
 for(let t=0;t<2;t++){
  try{const ctl=new AbortController();const to=setTimeout(()=>ctl.abort(),20000);let r;try{r=await fetch(url,{signal:ctl.signal})}finally{clearTimeout(to)}
   if(!r.ok){L.f++;if(!LD.e)LD.e='h'+r.status}
   else{const ab=await r.arrayBuffer();try{const b=await decode(ab);bufs[key]=b;L.o++;L.b+=b.length*b.numberOfChannels*4;if(key.slice(0,2)==='v/'&&clsOf(key)==='vr')VR.push(key);return b}catch(e){L.d++;if(!LD.e)LD.e='d'+String((e&&e.name)||'x').slice(0,12)}}
  }catch(e){L.f++;if(!LD.e)LD.e='f'+String((e&&e.name)||'x').slice(0,12)}
  await sleep(1500);
 }
}
// memory: decoded host clips outside the critical set are capped; on-demand loads evict the oldest of them
const CAPV=LOWMEM?8e6:20e6;
function evictV(){while(LD.vr.b>CAPV+12e6&&VR.length){const k=VR.shift(),b=bufs[k];if(b){LD.vr.b-=b.length*b.numberOfChannels*4;delete bufs[k]}}}
const SFX=['st_correct','st_wrong','st_safe','cv1','cv2','cv3','cv4','cv5','tick','tock','st_lock','st_million','st_vote','ap_big','ap_med','applause','applause2','cheer','cheer2','aww','ooh','ooh2','ouch','gasp1','gasp2','murmur','wh1','wh2','wh3','hb1','hb2','hb3','gp','rs','st_hit','fw','roar','phone_ring','phone_pick','real_a150','real_a300','real_a600','real_c1','real_c2'];
// Loading is prioritised: music first (already requested above), then what the first question needs, then the rest in the background.
let loadGate=null;
function pool(jobs,n){let i=0;return Promise.all(Array.from({length:n},async()=>{while(i<jobs.length){const j=jobs[i++];await j()}}))}
const CRIT_SFX=['st_correct','st_wrong','tick','tock','st_lock','cv1','murmur','hb1','hb2','hb3','gp','st_hit','rs'];
let ready=(async()=>{
 try{const m=await (await fetch('v/manifest.json?'+Date.now(),{cache:'no-store'})).json();m.forEach(x=>manifest[x.id]=x.kind)}catch(e){}
 const vj=id=>()=>loadBuf('v/'+id,'v/'+id+'.mp3?v='+BUILD),sj=n=>()=>loadBuf('s/'+n,'s/'+n+'.mp3?v='+AV);
 const ids=Object.keys(manifest);
 ['correct','wrong','timeout','safe','correct_L1'].forEach(k=>ids.filter(i=>manifest[i]===k).slice(0,3).forEach(i=>CRITV.add(i)));
 const hostCrit=[...ids.filter(i=>manifest[i]==='intro').slice(0,3),...ids.filter(i=>manifest[i]==='intro_L1').slice(0,3),...ids.filter(i=>CRITV.has(i))];hostCrit.forEach(i=>CRITV.add(i));const critical=[...CRIT_SFX.map(sj),...hostCrit.map(vj)];
 const byK={};ids.filter(i=>!CRITV.has(i)).forEach(i=>{(byK[manifest[i]]=byK[manifest[i]]||[]).push(i)});
 const il=[];for(let r=0;il.length<ids.length+5;r++){let any=false;Object.keys(byK).forEach(k=>{if(byK[k][r]){il.push(byK[k][r]);any=true}});if(!any)break}
 const vjc=id=>async()=>{if(LD.vr.b>=CAPV)return;await vj(id)()};
 const rest=[...(LOWMEM?[]:SFX.filter(n=>!CRIT_SFX.includes(n)).map(sj)),...il.map(vjc)];
 window.__restLoaded=false;
 const introIds=ids.filter(i=>manifest[i]==='intro');
 const critP=pool(critical,3);
 window.__restP=(async()=>{await critP;const t0=Date.now();await new Promise(r=>{const t=setInterval(()=>{if((unlocked&&mus.readyState>=3&&!mus.paused&&mus.currentTime>1)||Date.now()-t0>14000){clearInterval(t);r()}},200)});await pool(rest,LOWMEM?1:3);window.__restLoaded=true})();
 await critP;
})();
function hitLd(tag){try{const o={d:devId(),b:BUILD,a:0,ld:Object.assign({t:tag,hz:ac.sampleRate,st:ac.state,mn:(typeof musNode!=='undefined'&&musNode)?1:0,nb:Object.keys(bufs).length,rl:window.__restLoaded?1:0},LD)};fetch('api/hit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(()=>{})}catch(e){}}
let unlocked=false,wantTrack=null,curTrack=null,fadeT=null,musVol=1,duckOn=false;
function setMusVol(v){v=Math.max(0,Math.min(1,v));musVol=v;if(musNode){try{musGain.gain.setTargetAtTime(v,ac.currentTime,.05)}catch(e){musGain.gain.value=v}}else{try{mus.volume=v}catch(e){}}}
function fadeTo(v,ms,done){clearInterval(fadeT);const s=musVol,t0=performance.now();fadeT=setInterval(()=>{const k=Math.min(1,(performance.now()-t0)/ms);setMusVol(s+(v-s)*k);if(k>=1){clearInterval(fadeT);done&&done()}},40)}
function enterPlain(){if(PLAIN)return;PLAIN=true;try{const lc=window.__lastComm;if(lc&&lc.kind==='intro'&&performance.now()-lc.t<9000)setTimeout(()=>comm('intro'),400)}catch(e){}window.__plain=1;try{const old=mus,wasPlaying=!old.paused,src=old.src;const n=new Audio();n.loop=true;n.preload='auto';n.setAttribute('playsinline','');mus=n;musNode=null;try{old.pause()}catch(e){}if(wasPlaying&&src){n.src=src;n.volume=Math.max(0,Math.min(1,musVol||.6));const p=n.play();if(p&&p.catch)p.catch(()=>{})}}catch(e){}
 try{if(G&&!G.locked&&G.cur&&!G.over&&!bed)!G.cur[7]&&crowd('murmur',CRD(G.i))}catch(e){}}
document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!PLAIN){try{ac.resume()}catch(e){}}});
let acChk=0;function acWatch(){if(acChk||PLAIN)return;acChk=1;const t0=performance.now();let c0=-1;const step=n=>{try{ac.resume()}catch(e){}if(ac.state==='running'&&ac.currentTime>0.15){acChk=2;return}if(n<=0){enterPlain();return}setTimeout(()=>step(n-1),300)};setTimeout(()=>step(3),700)}
function unlock(){acWatch();
 try{ac.resume()}catch(e){}
 try{if(navigator.audioSession)navigator.audioSession.type='playback'}catch(e){}
 if(unlocked)return;unlocked=true;
 // everything below runs synchronously inside the user's tap/key
 try{rec.muted=true;rec.src='data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';const up=rec.play();const ud=()=>{try{rec.pause()}catch(e){}rec.muted=false};if(up&&up.then)up.then(ud).catch(ud);else setTimeout(ud,400)}catch(e){try{rec.muted=false}catch(x){}}
 try{vel.muted=true;vel.src='data:audio/wav;base64,UklGRmQGAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YUAGAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA';const vp=vel.play();const vd=()=>{try{vel.pause()}catch(e){}vel.muted=false};if(vp&&vp.then)vp.then(vd).catch(vd);else setTimeout(vd,400)}catch(e){try{vel.muted=false}catch(x){}}
 music(wantTrack||'menu',true);setTimeout(()=>hitLd('25'),25000);setTimeout(()=>hitLd('70'),70000);
}
['pointerdown','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,unlock,{passive:true}));
function music(name,force){
 wantTrack=name;if(!unlocked)return;
 if(!S.music){stopMusic();return}
 if(curTrack===name&&!force&&!mus.paused)return;
 const first=!curTrack||mus.paused;
 curTrack=name;
 const go=()=>{mus.src='a/'+name+'.mp3?v='+AM;mus.loop=true;setMusVol(first?.0001:0);const p=mus.play();if(p&&p.catch)p.catch(()=>{});fadeTo(duckOn?.45:1,first?1200:1300)};
 if(first){go()}else{fadeTo(0,1000);setTimeout(()=>{if(curTrack===name)go()},1020)}
}
function stopMusic(){clearInterval(fadeT);try{mus.pause()}catch(e){}recStop();curTrack=null}
const REC_CAP=15;let recIv=null;
function recFrag(u){const m=/#r=(\d+)-(\d+)$/.exec(u||'');return m?{st:+m[1]/1000,en:+m[2]/1000}:null}
function recCap(u){rec.ontimeupdate=null;clearInterval(recIv);recIv=null;const fr=recFrag(u);
 const stop=()=>{clearInterval(recIv);recIv=null;try{rec.pause()}catch(e){}if(rec.onended)rec.onended()};
 if(fr){const seek=()=>{try{rec.currentTime=fr.st}catch(e){}};if(rec.readyState>=1)seek();else rec.addEventListener('loadedmetadata',seek,{once:true});
  recIv=setInterval(()=>{if(rec.currentTime>=fr.en-0.03&&rec.currentTime>fr.st+1)stop()},25)}
 else if(/mp3quran\.net\//.test(u||'')){rec.ontimeupdate=()=>{if(rec.currentTime>=REC_CAP){rec.ontimeupdate=null;stop()}}}}
function recChain(u){const m=/#n=([\d,]+)$/.exec(u||'');if(!m)return;const base=u.replace(/#.*$/,'').replace(/\d{6}\.mp3$/,''),list=m[1].split(','),fin=rec.onended;let i=0;window.__chain=[];list.forEach(n=>{try{fetch(base+n+'.mp3').catch(()=>{})}catch(e){}});
 rec.onended=()=>{if(i<list.length){const t0=performance.now();rec.src=base+list[i++]+'.mp3';rec.onplaying=()=>{rec.onplaying=null;window.__chain.push(Math.round(performance.now()-t0))};const p=rec.play();if(p&&p.catch)p.catch(()=>{});return}rec.onended=fin;if(fin)fin()}}
function recPlay(u){const fr=recFrag(u);if(!fr)return rec.play();
 return new Promise((res,rej)=>{let done=false;const go=()=>{if(done)return;done=true;rec.removeEventListener('seeked',go);clearTimeout(to);rec.play().then(()=>{setTimeout(()=>{try{if(rec.src&&!rec.paused&&rec.currentTime<fr.st-0.5)rec.currentTime=fr.st}catch(e){}},500);res()},rej)};
  const to=setTimeout(go,4000);
  const seek=()=>{if(Math.abs(rec.currentTime-fr.st)<0.02){if(rec.seeking)rec.addEventListener('seeked',go);else setTimeout(go,30);return}rec.addEventListener('seeked',go);try{rec.currentTime=fr.st}catch(e){go()}};
  if(rec.readyState>=1)seek();else rec.addEventListener('loadedmetadata',seek,{once:true})})}
let recAC=null;
function chainList(u){const m=/#n=([\d,]+)$/.exec(u||'');if(!m)return null;const base=u.replace(/#.*$/,'');return [base].concat(m[1].split(',').map(n=>base.replace(/\d{6}\.mp3$/,n+'.mp3')))}
async function playChainAC(u,tok,onend){
 const urls=chainList(u);if(!urls||!unlocked)return false;
 const bs=[];try{for(const x of urls){if(!G||G.clipTok!==tok)return true;const r=await fetch(x);if(!r.ok)return false;const b=await ac.decodeAudioData(await r.arrayBuffer());bs.push(b)}}catch(e){return false}
 if(!G||G.clipTok!==tok||G.clipDone)return true;
 let i=0;const step=()=>{if(!G||G.clipTok!==tok||G.clipDone){recAC=null;return}if(i>=bs.length){recAC=null;if(onend)onend();return}const s=ac.createBufferSource();s.buffer=bs[i++];s.connect(voiceBus);recAC=s;s.onended=()=>{if(recAC===s)step()};s.start()};
 step();return true;
}
function recStop(){try{clearInterval(recIv);recIv=null;rec.ontimeupdate=null;rec.onended=null;rec.onerror=null;rec.pause()}catch(e){}if(recAC){try{recAC.onended=null;recAC.stop()}catch(e){}recAC=null}}
function duck(on){try{const t=ac.currentTime;sfxBus.gain.cancelScheduledValues(t);sfxBus.gain.setTargetAtTime(on?.35:1,t,.1)}catch(e){}if(duckOn===on)return;duckOn=on;if(mus.paused)return;fadeTo(on?.45:1,on?900:1400)}
let vq=[],vplaying=false,vsrc=null,lastId={};
function playVoice(id,after){vq.push({id,after,el:PLAIN});pump()}
function pump(){
 if(vplaying)return;
 if(!vq.length){duck(false);return}
 const {id,after,el}=vq.shift();if(el||PLAIN){if(!S.comm||!unlocked){after&&after();return pump()}elVoice(id,after);return}const b=bufs['v/'+id];
 if(!b||!S.comm||!unlocked){after&&after();return pump()}
 vplaying=true;duck(true);
 const src=ac.createBufferSource();src.buffer=b;src.connect(voiceBus);vsrc=src;
 src.onended=()=>{vplaying=false;vsrc=null;setTimeout(()=>{try{after&&after()}catch(e){}pump()},300)};
 src.start();
}
const vel=new Audio();vel.preload='auto';
function elVoice(id,after){LD.el++;vplaying=true;duck(true);let done=false;const fin=()=>{if(done)return;done=true;clearTimeout(tm);vel.onended=vel.onerror=null;vplaying=false;setTimeout(()=>{try{after&&after()}catch(e){}pump()},300)};const tm=setTimeout(fin,20000);vel.onended=fin;vel.onerror=fin;vel.src='v/'+id+'.mp3?v='+BUILD;try{const p=vel.play();if(p&&p.catch)p.catch(fin)}catch(e){fin()}}
const cel=new Audio();cel.loop=true;cel.preload='auto';let celGain=null;try{const cn=ac.createMediaElementSource(cel);celGain=ac.createGain();cn.connect(celGain);celGain.connect(sfxBus)}catch(e){celGain=null}
function topUp(all){const miss=all.filter(i=>!bufs['v/'+i]);miss.sort(()=>Math.random()-.5).slice(0,2).forEach(i=>loadBuf('v/'+i,'v/'+i+'.mp3?v='+BUILD).then(evictV))}
function stopVoice(){try{vel.onended=vel.onerror=null;vel.pause()}catch(e){}vq=[];if(vsrc){try{vsrc.onended=null;vsrc.stop()}catch(e){}vsrc=null}vplaying=false;duck(false)}
const bag={};const LOCKMS=3000;
function comm(kind,after){
 const lvK=(kind==='intro'||kind==='correct')?kind+'_L'+EN(G?G.i:0):null;
 const allIds=Object.keys(manifest).filter(i=>(manifest[i]===kind||(lvK&&manifest[i]===lvK)));const ids=PLAIN?allIds:allIds.filter(i=>bufs['v/'+i]);
 const wOf=i=>/_L\d_[d-g]$/.test(i)?4:1;
 if(S.comm&&unlocked)LD.hp++;
 if(S.comm&&unlocked&&allIds.length&&!PLAIN)topUp(allIds);
 if(!S.comm||!unlocked||!allIds.length){after&&setTimeout(after,0);return}
 if(!ids.length){LD.hm++;const fid=allIds[Math.floor(Math.random()*allIds.length)];window.__lastVoice={kind,key:'el',id:fid};elVoice(fid,after);return}
 const PK=/^correct_L\d$/.test(kind)?'win'+kind.slice(-1):{correct:'win',safe:'safe',wrong:'lose',timeout:'lose',million:'mil',tense:'tense'}[kind];
 const key=PK||kind,vr=i=>i.replace(/t$/,'');
 let st={};try{st=JSON.parse(localStorage.getItem('mg_vbag')||'{}')||{}}catch(e){}
 let e=st[key]||{rem:[],all:[],last:''};const roots=[...new Set(ids.map(vr))];
 const exp=r=>{const a=[];for(let w=0;w<(lvK?wOf(r):1);w++)a.push(r);return a};
 roots.forEach(r=>{if(!e.all.includes(r)){e.all.push(r);exp(r).forEach(x=>e.rem.push(x))}});
 let cand=ids.filter(i=>e.rem.includes(vr(i)));
 if(!cand.length){e.rem=[].concat(...roots.map(exp));cand=ids.slice()}
 const c2=cand.filter(i=>vr(i)!==e.last);if(c2.length)cand=c2;
 const wc=[];cand.forEach(i=>{for(let w=0;w<(lvK?wOf(i):1);w++)wc.push(i)});const id=wc[Math.floor(Math.random()*wc.length)];
 const rix=e.rem.indexOf(vr(id));if(rix>=0)e.rem.splice(rix,1);e.last=vr(id);st[key]=e;try{localStorage.setItem('mg_vbag',JSON.stringify(st))}catch(x){}
 lastId[kind]=id;window.__lastVoice={kind,key,id};window.__lastComm={kind,t:performance.now()};playVoice(id,after);
}
function playId(id,after){if(!manifest[id]||!S.comm||!unlocked){after&&setTimeout(after,0);return}if(bufs['v/'+id])playVoice(id,after);else{LD.hm++;elVoice(id,after)}}
function tierKind(n){return n<=0?'rz':n<=4?'rl':n<=7?'rm':n<=11?'rh':'rt'}
function cntTier(after){const n=Math.max(0,Math.min(14,(G&&G.right)||0));playId('cnt_'+String(n).padStart(2,'0'),()=>comm(tierKind(n),after))}
function preEnd(){try{const n=Math.max(0,Math.min(14,(G&&G.right)||0));[ 'cnt_'+String(n).padStart(2,'0')].forEach(i=>{if(manifest[i]&&!bufs['v/'+i])loadBuf('v/'+i,'v/'+i+'.mp3?v='+BUILD)});const ids=Object.keys(manifest).filter(i=>manifest[i]===tierKind(n)||manifest[i]==='sad');topUp(ids)}catch(e){}}
function sfxHb(n,vol,rate){if(PLAIN)return;if(!S.music||!unlocked||!bufs['s/'+n])return;const s=ac.createBufferSource();s.buffer=bufs['s/'+n];s.playbackRate.value=rate||1;const g=ac.createGain();g.gain.value=vol;s.connect(g);g.connect(hbBus);s.start();return s}
function sfxPlain(n,vol){try{if(!S.music||!unlocked)return;const a=new Audio('s/'+n+'.mp3?v='+AV);a.volume=Math.max(0,Math.min(1,vol));const p=a.play();if(p&&p.catch)p.catch(()=>{});setTimeout(()=>{try{a.pause();a.src=''}catch(e){}},16000)}catch(e){}}
function sfx(n,vol=1){if(PLAIN){sfxPlain(n,vol*.9);return}if(S.music&&unlocked){LD.sp++;if(!bufs['s/'+n]){LD.sm++;loadBuf('s/'+n,'s/'+n+'.mp3?v='+AV);if(LOWMEM||(LD.sc.d+LD.sr.d)>0)sfxPlain(n,vol*.9);return}}if(!S.music||!unlocked||!bufs['s/'+n])return;const s=ac.createBufferSource();s.buffer=bufs['s/'+n];const g=ac.createGain();g.gain.value=vol;s.connect(g);g.connect(sfxBus);s.start();return s}
let bed=null;
const CRD=i=>i<2?.2:i<5?.35:i<8?.5:i<11?.7:.9;const EN=i=>i<3?1:i<6?2:i<10?3:4;

const celP=new Audio();celP.loop=true;celP.preload='auto';
function crowd(n,vol,ramp){if(bed){try{bed.s.stop()}catch(e){}bed=null}if(!n||!S.music||!unlocked)return;if(PLAIN){try{celP.src='s/'+n+'.mp3?v='+AV;celP.loop=true;celP.volume=Math.max(0,Math.min(1,vol));const p=celP.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}bed={s:{stop(){try{celP.pause()}catch(e){}}}};return}LD.cp++;if(!bufs['s/'+n]){LD.cm++;loadBuf('s/'+n,'s/'+n+'.mp3?v='+AV);if(celGain){LD.ce++;const t=ac.currentTime;celGain.gain.cancelScheduledValues(t);celGain.gain.setValueAtTime(ramp?0.0001:vol,t);if(ramp)celGain.gain.linearRampToValueAtTime(vol,t+ramp);cel.src='s/'+n+'.mp3?v='+AV;try{const p=cel.play();if(p&&p.catch)p.catch(()=>{})}catch(e){}bed={s:{stop(){try{cel.pause()}catch(e){}}}}}return}const s=ac.createBufferSource();s.buffer=bufs['s/'+n];s.loop=true;const g=ac.createGain();g.gain.value=ramp?0.0001:vol;if(ramp){g.gain.setValueAtTime(0.0001,ac.currentTime);g.gain.linearRampToValueAtTime(vol,ac.currentTime+ramp)}s.connect(g);g.connect(sfxBus);s.start();bed={s}}
function tone(f,t0,d,type='sine',v=.12){const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;o.connect(g);g.connect(sfxBus);const t=ac.currentTime+t0;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.02);g.gain.exponentialRampToValueAtTime(.001,t+d);o.start(t);o.stop(t+d+.05)}
function chord(fs,t0,d,type,v){fs.forEach(f=>tone(f,t0,d,type,v))}
let lastCv=0;
function sting(ok,big){if(!S.music||!unlocked)return;
 if(ok){if(G.i===N-1)sfx('st_million',.55);else if(CHECK.includes(G.i))sfx('st_safe',.6);else{let c;do{c=1+Math.floor(Math.random()*5)}while(c===lastCv);lastCv=c;sfx('cv'+c,.55)}}else sfx('st_wrong',1)}
function stageSting(){}
function lockTone(){if(!S.music||!unlocked)return;sfx('st_lock',.8);sfx('st_hit',1)}
function tick(){if(S.music&&unlocked){tone(900,0,.08,'square',.04);if(G&&G.i>=9)tone(55,0,.25,'sine',.25)}}
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const NK=t=>String(t).replace(/[\u064B-\u0652\u0640\u061F?!.,\u060C:\u061B]/g,'').replace(/[\u0623\u0625\u0622]/g,'\u0627').replace(/\u0649/g,'\u064A').replace(/\u0629/g,'\u0647').replace(/\s+/g,' ').trim();
let _qu=null,_ql=-1;const KQ=q=>q[8]?NK(q[2])+'|'+q[8]:q[7]?NK(q[2])+'|'+q[3]+'|'+q[7].split('/').slice(-2).join('/'):NK(q[2]);
function QSU(){const LV_=(typeof LIVE!=='undefined')?LIVE:[];const sig=QS.length+'|'+LV_.length+'|'+(LV_[0]?LV_[0][2].length:0)+'|'+(window.__liveGen||0);if(_ql!==sig){const k=new Set();_qu=LV_.concat(QS).filter(q=>{if(q[0]==='مسرحيات')return false;if(window.__bad&&q[0]!=='إسلاميات'&&q.slice(2,7).some(x=>typeof x==='string'&&!/^https?:/.test(x)&&window.__bad(x)))return false;const n=KQ(q);if(k.has(n))return false;k.add(n);return true});_ql=sig}return _qu}
function getSeen(){let a=[];try{a=JSON.parse(localStorage.getItem('mg_seen2')||'null')}catch(e){}if(!Array.isArray(a)){a=[];try{a=JSON.parse(localStorage.getItem('mg_seen')||'[]').map(NK)}catch(e){}}return a}
function getBuilt(){try{const a=JSON.parse(localStorage.getItem('mg_built')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function getRec(){try{const a=JSON.parse(localStorage.getItem('mg_rec')||'[]');return Array.isArray(a)?a:[]}catch(e){return[]}}
function markSeen(t){if(Array.isArray(t)&&t[7]){const r=getRec().filter(x=>x!==t[3]);r.push(t[3]);try{localStorage.setItem('mg_rec',JSON.stringify(r.slice(-12)))}catch(e){}}
const n=typeof t==='string'?NK(t):KQ(t);let a=getSeen().filter(x=>x!==n);a.push(n);localStorage.setItem('mg_seen2',JSON.stringify(a.slice(-6000)))}
// choose a question for level lv: never in this game; prefer unseen in category, then unseen anywhere, then least recently seen
function pickQ(lv,cat,game,only){
 const seen=getSeen(),rank=new Map(seen.map((x,i)=>[x,i])),inGame=new Set(game.filter(Boolean).map(q=>KQ(q)));
 const P=only?QSU().filter(q=>q[7]):QSU().filter(q=>!q[7]);
 const ok=q=>q[1]===lv&&!inGame.has(KQ(q));
 const recent=new Set(getBuilt().flat()),recRec=new Set(getRec()),gameRec=new Set(game.filter(Boolean).filter(x=>x[7]).map(x=>x[3]));
 const inCat=q=>only||cat==='all'||q[0]===cat;
 const seenCat=P.filter(q=>ok(q)&&inCat(q)&&rank.has(KQ(q))).sort((x,y)=>rank.get(KQ(x))-rank.get(KQ(y))).slice(0,6);
 const tiers=[P.filter(q=>ok(q)&&inCat(q)&&!rank.has(KQ(q))&&!recent.has(KQ(q))),P.filter(q=>ok(q)&&!rank.has(KQ(q))&&!recent.has(KQ(q))&&game.filter(x=>x&&x[0]===q[0]).length<2),P.filter(q=>ok(q)&&inCat(q)&&!rank.has(KQ(q))),seenCat,P.filter(q=>ok(q)&&!rank.has(KQ(q))&&game.filter(x=>x&&x[0]===q[0]).length<2),P.filter(q=>ok(q)&&!rank.has(KQ(q)))];
 if(only)tiers.push(P.filter(ok),P.filter(q=>!inGame.has(KQ(q))&&!rank.has(KQ(q))),P.filter(q=>!inGame.has(KQ(q))));
 const lastT=(()=>{for(let i=game.length-1;i>=0;i--)if(game[i])return qType(game[i]);return ''})(),prevT=(()=>{let c=0;for(let i=game.length-1;i>=0;i--)if(game[i]){c++;if(c===2)return qType(game[i])}return ''})();
 for(let t of tiers)if(t.length){if(!only){const d=t.filter(q=>qType(q)!==lastT&&qType(q)!==prevT),d1=t.filter(q=>qType(q)!==lastT);t=d.length>=3?d:d1.length>=3?d1:t}if(only){const v=t.filter(q=>!gameRec.has(q[3])&&!recRec.has(q[3]));const v2=t.filter(q=>!gameRec.has(q[3]));t=v.length?v:v2.length?v2:t}return t[Math.floor(Math.random()*t.length)]}
 const old=P.filter(ok).sort((x,y)=>rank.get(KQ(x))-rank.get(KQ(y)));
 const k=Math.min(old.length,6);return old[Math.floor(Math.random()*k)]||P.find(q=>q[1]===lv)||P[0];
}
const LISTEN_SLOTS=[];
function fairSplit(){
 const all=[...new Set(QSU().map(q=>q[0]))],oth=all.filter(c=>c!=='استماع'),hasL=all.includes('استماع');
 let best=null;
 for(let tr=0;tr<300&&!best;tr++){
  const l=[...oth];if(hasL)l.push('استماع');
  const ex=shuffle(oth.slice());let extra=[];if(hasL)extra.push('استماع');
  while(l.length+extra.length<N)extra.push(ex[extra.length%ex.length]);
  if(hasL&&extra.length>=3&&Math.random()<.35)extra[extra.length-1]='استماع';
  const arr=shuffle(l.concat(extra)).slice(0,N);
  let ok=arr.length===N;for(let i=1;i<N&&ok;i++)if(arr[i]===arr[i-1])ok=false;
  if(ok)best=arr}
 if(!best){best=shuffle([...oth,...oth]).slice(0,N)}
 return best}
const qType=q=>!q?'':q[7]?'L':/دولة|بلد/.test(q[2]||'')?'country':/^من /.test(q[2]||'')?'who':/[0-9\u0660-\u0669]|كم |ناتج|احسب|ترتيب/.test(q[2]||'')?'num':/سورة|آية|الآية/.test(q[2]||'')?'quran':/ما اسم|ما هو|ما هي|ما لون/.test(q[2]||'')?'name':'other';
function build(cat,keep){const out=[];const fs=cat==='all'?fairSplit():null;window.__split=fs;for(let i=0;i<N;i++){const c=fs?fs[i]:cat;const only=c==='استماع';out.push(pickQ(LV(i),c,out,only))}
 try{const isOwn=q=>!!(q&&q[7]&&q[7].indexOf('own/')===0);
  let li=out.map((q,i)=>i).filter(i=>out[i]&&out[i][7]);
  const org=out.find(isOwn);
  if(org){try{const f=(org[7].match(/own\/(\w+)\.mp3/)||[])[1];if(f){let bg=[],hs=[];try{bg=JSON.parse(localStorage.getItem('mg_own')||'[]')}catch(e){}try{hs=JSON.parse(localStorage.getItem('mg_own_h')||'[]')}catch(e){}bg=bg.filter(x=>x!==f);hs.push(f);localStorage.setItem('mg_own',JSON.stringify(bg));localStorage.setItem('mg_own_h',JSON.stringify(hs.slice(-7)))}}catch(e){}}
  if(li.length&&!org){
   let elig=li.filter(i=>LV(i)>=2);
   if(!elig.length&&fs){const cat_=k=>out[k]?out[k][0]:'';const pairs=[];for(const i of li)for(let j=0;j<N;j++){if(LV(j)<2||(out[j]&&out[j][7]))continue;const nj=[j-1,j+1].filter(k=>k>=0&&k<N&&k!==i).some(k=>cat_(k)==='استماع');const ni=[i-1,i+1].filter(k=>k>=0&&k<N&&k!==j).some(k=>cat_(k)===fs[j]);if(!nj&&!ni)pairs.push([i,j])}
    if(pairs.length){const [i,j]=pairs[Math.floor(Math.random()*pairs.length)];const targets=[j];
     const moved=pickQ(LV(j),'استماع',out,true),repl=pickQ(LV(i),fs[j],out,false);
     if(moved&&repl){out[j]=moved;out[i]=repl;elig=[j];li=out.map((q,k)=>k).filter(k=>out[k]&&out[k][7])}}}
   if(elig.length){
    const all=['furqan_1','furqan_2','furqan_3','furqan_4','furqan_5','isra_1','isra_2','isra_3'];
    let bag=[];try{bag=JSON.parse(localStorage.getItem('mg_own')||'[]')}catch(e){}
    let hist=[];try{hist=JSON.parse(localStorage.getItem('mg_own_h')||'[]')}catch(e){}
    if(!Array.isArray(bag)||!bag.some(b=>all.includes(b))){
     const order=[],pool2=all.slice();
     for(let p=0;p<all.length&&pool2.length;p++){const ban=new Set(hist.slice(-(7-p)).concat(order));
      const cs=pool2.filter(x=>!ban.has(x));const pk=cs.length?cs[Math.floor(Math.random()*cs.length)]:pool2[Math.floor(Math.random()*pool2.length)];
      order.push(pk);pool2.splice(pool2.indexOf(pk),1)}
     bag=order.reverse().concat(pool2);
    }
    const f=bag.pop();hist.push(f);
    try{localStorage.setItem('mg_own',JSON.stringify(bag.filter(b=>all.includes(b))));localStorage.setItem('mg_own_h',JSON.stringify(hist.slice(-7)))}catch(e){}
    const idx=elig[Math.floor(Math.random()*elig.length)];
    const cand=LIVE.filter(q=>isOwn(q)&&q[7].indexOf(f)>=0);
    const ex=cand.find(q=>q[1]===LV(idx))||cand[0];
    if(ex&&!out.some((q,i)=>i!==idx&&KQ(q)===KQ(ex)))out[idx]=ex;
    window.__ownPicked=f;
   }else window.__ownSkipped=(window.__ownSkipped||0)+1;
  }}catch(e){}if(keep!==false){try{const b=getBuilt();b.push(out.filter(Boolean).map(q=>KQ(q)));localStorage.setItem('mg_built',JSON.stringify(b.slice(-4)))}catch(e){}}return out}
function nameOk(n){if(typeof n!=='string')return false;n=n.trim();if(n.length<2||n.length>20)return false;if(!/^[\u0621-\u064A\u0671-\u06D3A-Za-z]+(?: [\u0621-\u064A\u0671-\u06D3A-Za-z]+)*$/.test(n))return false;const L=n.replace(/ /g,'');if(L.length<2)return false;if(/(.)\1\1/.test(L))return false;if(new Set(L.toLowerCase()).size<2)return false;return true}
window.nameOk=nameOk;
function devId(){let d='';try{d=localStorage.getItem('mg_dev')||''}catch(e){}if(!d){d=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);try{localStorage.setItem('mg_dev',d)}catch(e){}}return d}
async function syncSeen(nm){try{const c=new AbortController();const t=setTimeout(()=>c.abort(),1500);const r=await fetch('api/seen?n='+encodeURIComponent(nm),{cache:'no-store',signal:c.signal});clearTimeout(t);if(!r.ok)return;const a=await r.json();if(!Array.isArray(a)||!a.length)return;const loc=getSeen();const set=new Set(loc);const m=loc.concat(a.filter(x=>typeof x==='string'&&!set.has(x)));localStorage.setItem('mg_seen2',JSON.stringify(m.slice(-6000)))}catch(e){}}
function pushSeen(nm,qs){try{const q=qs.filter(Boolean).map(x=>KQ(x));fetch('api/seen',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({n:nm,q:q}),keepalive:true}).catch(()=>{});fetch('api/hit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({d:devId(),b:BUILD,a:0}),keepalive:true}).catch(()=>{})}catch(e){}}
function hitClip(k){try{const o={d:devId(),b:BUILD,a:0};o[k]=1;fetch('api/hit',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(o),keepalive:true}).catch(()=>{})}catch(e){}}
async function start(){
 const nm=$('name').value.trim().replace(/\s+/g,' ');if(!nm){say('اكتب اسمك أولا');$('name').focus();return}
 if(!nameOk(nm)){say('اكتب اسمك الحقيقي بحروف فقط، من حرفين إلى عشرين حرفا');$('name').focus();return}
 localStorage.setItem('mg_name',nm);unlock();music('b1',true);
 try{await syncSeen(nm)}catch(e){}
 try{if(typeof refreshLive==='function')await Promise.race([window.__livep||refreshLive(),sleep(2000)])}catch(e){}
 G={right:0,name:nm,qs:build($('cat').value),i:0,fifty:false,aud:false,phone:false,swap:false,time2:false,hint:false,dbl:false,dblArmed:false,score:0,over:false,hidden:[],paused:false};
 try{pushSeen(nm,G.qs)}catch(e){}
 await Promise.race([ready,sleep(9000)]);
 music('b1');
 let go=false;const myG=G;const once=()=>{if(!go&&G===myG&&!G.over){go=true;ask()}};const hasIntro=S.comm&&unlocked&&Object.keys(manifest).some(i=>manifest[i]==='intro'&&bufs['v/'+i]);
 // the question waits for the intro clip's real end (+ the 300 ms pump gap + 100 ms), never a fixed delay; 25 s is only a safety net if audio never starts
 setTimeout(once,hasIntro?25000:7000);comm('intro',()=>setTimeout(once,100));
}
function ask(){
 const kind=(G.qs[G.i]&&G.qs[G.i][7])?null:G.i===14?'last':[9,11,13].includes(G.i)?'high':(G.i>=3&&G.i<=8&&Math.random()<.4)?'mid':null;
 ask2();
 if(kind&&S.comm&&unlocked)comm(kind);
}
let lastWh=0;
function ask2(){setTimeout(()=>{G.noNext=0},0);
 stopVoice();recStop();
 if(G.i>0&&S.music&&unlocked){let w;do{w=1+Math.floor(Math.random()*3)}while(w===lastWh);lastWh=w;window.__wh=(window.__wh||[]);window.__wh.push('wh'+w);sfx('wh'+w,.5)}
 let q=G.qs[G.i];
 if(q&&q[8]&&!PLAY_IDS(q).every(i=>bufs['v/'+i])){let n=null;for(let t=0;t<12&&!n;t++){const c=pickQ(LV(G.i),'all',G.qs.filter(x=>x!==q),false);if(c&&!c[8]&&!c[7])n=c}if(n){G.qs[G.i]=n;q=n}}
 G.cur=q;G.locked=false;G.hidden=[];G.pending=null;G.paused=false;G.dblArmed=false;
 G.opts=shuffle([q[3],q[4],q[5],q[6]]);
 markSeen(q);
 G.stage=stageOf(G.i);G.clipTok=(window.__tokSeq=(window.__tokSeq||0)+1);G.clipDone=false;
 if(q[7]){fadeTo(0,1000);crowd(null);try{rec.src=q[7];rec.load()}catch(e){}}else{music(bedOf(G.i));crowd('murmur',CRD(G.i),2)}
 if(G.i<14)pre(bedOf(G.i+1));
 show('game',null,true);
 $('aid').hidden=true;$('aid').textContent='';
 const qline=`السؤال ${ORDQ[G.i]}: ${q[2]}`;
 const box=$('opts');box.innerHTML='';
 G.opts.forEach((o,k)=>{const b=document.createElement('button');b.dataset.k=k;b.textContent=`${k+1}. ${o}`;b.setAttribute('aria-label',`الخيار ${k+1}: ${o}`);b.type='button';let lt=0;const act=()=>{const t=Date.now();if(t-lt<400)return;lt=t;pick(k)};b.onclick=act;b.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act()}};box.appendChild(b)});
 setLife();
 $('l-replay').hidden=!(q[7]||q[8]);
 const spoken=false;
 if(q[7])startClip(q);else if(q[8])startPlay(q);else startTimer();
 setTimeout(()=>{if(G&&G.cur===q&&!G.locked){const e=$('h-q');if(e){if(e.textContent!==qline)e.textContent=qline;e.removeAttribute('aria-label');e.focus()}}},500);
}
function resumeBed(tok,after){
 if(!G||G.clipTok!==tok||G.clipDone)return;G.clipDone=true;
 const bed=bedOf(G.i);mus.onended=null;mus.onerror=null;mus.loop=true;curTrack=bed;mus.src='a/'+bed+'.mp3?v='+AM;setMusVol(0);const p=mus.play();if(p&&p.catch)p.catch(()=>{});fadeTo(1,3500);
 crowd('murmur',CRD(G.i),3.5);after&&after();
}
function startClip(q){
 const tok=G.clipTok,el=$('timer');el.textContent='استمع إلى المقطع';G.left=0;clearInterval(tmr);G.clipRetried=false;
 const done=()=>{rec.onended=null;rec.onerror=null;G.clipFails=0;window.__recEnd=performance.now();resumeBed(tok,startTimer)};
 const fail=()=>{if(!G||G.clipTok!==tok||G.clipDone)return;
  if(!G.clipRetried){G.clipRetried=true;hitClip('rf');attempt();return}
  hitClip('rs');
  recStop();say('تعذر تشغيل المقطع، سنبدل السؤال');G.clipFails=(G.clipFails||0)+1;const Lm=($('cat').value==='استماع'||$('cat').value==='all')&&G.clipFails<=3;let n=null;for(let t=0;t<12&&!n;t++){const c=pickQ(LV(G.i),$('cat').value,G.qs,Lm);if(c&&(Lm?(c[7]&&c!==q):!c[7]))n=c}if(n){G.qs[G.i]=n;ask2()}else{resumeBed(tok,startTimer)}};
 const attempt=()=>{
  setTimeout(()=>{
   if(!G||G.clipTok!==tok||G.locked)return;
   clearInterval(fadeT);
   if(chainList(q[7])){playChainAC(q[7],tok,()=>{if(G&&G.clipRetried)hitClip('rr');done()}).then(ok=>{if(ok===false&&G&&G.clipTok===tok&&!G.clipDone)fail()});return}
   rec.onended=done;
   rec.onerror=()=>{if(rec.error)fail()};
   const go2=(wait)=>{
   try{if(!recFrag(q[7]))rec.currentTime=0}catch(e){}recCap(q[7]);recChain(q[7]);
   const t0=performance.now();window.__recCall=t0;rec.onplaying=()=>{rec.onplaying=null;window.__recLat=performance.now()-t0;if(G.clipRetried)hitClip('rr')};
   const p=recPlay(q[7]);if(p&&p.catch)p.catch(e=>{if(e&&e.name==='AbortError')return;fail()});
   setTimeout(()=>{if(G&&G.clipTok===tok&&!G.clipDone&&rec.currentTime<=0&&!rec.ended)fail()},wait||9000);
   };
   if(G.clipRetried&&!/^blob:/.test(rec.src||'')&&window.fetch&&window.URL&&URL.createObjectURL){
    try{rec.onended=done;rec.onerror=null}catch(e){}
    fetch(q[7].replace(/#.*$/,'')).then(r=>{if(!r.ok)throw new Error('http');return r.blob()}).then(bl=>{if(!G||G.clipTok!==tok||G.locked||G.clipDone)return;try{if(window.__recBlob)URL.revokeObjectURL(window.__recBlob)}catch(e){}window.__recBlob=URL.createObjectURL(bl);rec.src=window.__recBlob;rec.onerror=()=>{if(rec.error)fail()};go2(12000)}).catch(()=>{if(G&&G.clipTok===tok)fail()});
    return;
   }
   if(rec.src!==q[7]){rec.src=q[7]}else if(rec.error){fail();return}
   go2();
  },3200);
 };
 attempt();
}

const PLAY_IDS=q=>{const m=/^play:(.+)$/.exec(q[8]||'');return m?Object.keys(manifest).filter(i=>manifest[i]==='playline'&&i.indexOf(m[1]+'_')===0).sort():[]};
function playScene(q,tok,after){
 const ids=PLAY_IDS(q);if(!ids.length){after&&after();return}
 const fin=()=>{if(!G||G.clipTok!==tok)return;crowd(null);sfx('applause2',.45);setTimeout(()=>{if(!G||G.clipTok!==tok)return;comm('pl_outro',()=>{if(G&&G.clipTok===tok)after&&after()})},900)};
 ids.forEach((id,n)=>playVoice(id,n===ids.length-1?fin:null));
}
function startPlay(q){
 const tok=G.clipTok,el=$('timer');el.textContent='استمع إلى المشهد';G.left=0;clearInterval(tmr);fadeTo(.15,600);crowd('murmur',.3,1.5);
 setTimeout(()=>{
  if(!G||G.clipTok!==tok||G.locked)return;
  const go=()=>{if(!G||G.clipTok!==tok||G.locked)return;playScene(q,tok,()=>{if(!G||G.clipTok!==tok||G.clipDone)return;G.clipDone=true;fadeTo(1,1500);crowd('murmur',CRD(G.i),2);startTimer()})};
  let once=false;comm('pl_intro',()=>{if(!once){once=true;go()}});
 },4500);
}
function replayPlay(){
 if(!G||!G.cur||!G.cur[8]||G.locked||G.paused)return;const tok=G.clipTok;G.paused=true;clearInterval(fadeT);fadeTo(.15,400);
 playScene(G.cur,tok,()=>{G.paused=false;fadeTo(1,1200)});
}
function replayClip(){
 if(!G||!G.cur||!G.cur[7]||G.locked||G.paused)return;const tok=G.clipTok;G.paused=true;G.clipDone=false;clearInterval(fadeT);crowd(null);fadeTo(0,800);
 recStop();
 if(chainList(G.cur[7])){playChainAC(G.cur[7],tok,()=>{if(!G||G.clipTok!==tok)return;G.paused=false;resumeBed(tok)}).then(ok=>{if(ok===false&&G&&G.clipTok===tok){G.paused=false;resumeBed(tok)}});return}
 rec.onended=()=>{rec.onended=null;G.paused=false;resumeBed(tok)};if(rec.src!==G.cur[7])rec.src=G.cur[7];try{if(!recFrag(G.cur[7]))rec.currentTime=0}catch(e){}recCap(G.cur[7]);recChain(G.cur[7]);const p=recPlay(G.cur[7]);if(p&&p.catch)p.catch(()=>{G.paused=false;resumeBed(tok)});
}
function setLife(){
 [['l-fifty','fifty','حذف إجابتين (خمسين بالمئة)'],['l-aud','aud','رأي الجمهور'],['l-phone','phone','الاتصال بصديق'],['l-swap','swap','تبديل السؤال'],['l-time','time2','ثلاثون ثانية إضافية'],['l-hint','hint','تلميح الحرف الأول'],['l-dbl','dbl','فرصة ثانية']].forEach(([id,k,t])=>{const b=$(id);b.disabled=false;b.setAttribute('aria-disabled',!!G[k]);b.classList.toggle('used',!!G[k]);b.textContent=G[k]?`وسيلة المساعدة: ${t}، مستخدمة`:`وسيلة المساعدة: ${t}، متاحة`});
}
const ORDQ=['الأول','الثاني','الثالث','الرابع','الخامس','السادس','السابع','الثامن','التاسع','العاشر','الحادي عشر','الثاني عشر','الثالث عشر','الرابع عشر','الخامس عشر'];
function info(){return `السؤال ${G.i+1} من ${N}. القيمة: ${M(LEVELS[G.i])}. الفئة: ${G.cur[0]}. رصيدك الآن: ${M(G.score)}.`}
function qText(){const q=G.cur;return `السؤال ${ORDQ[G.i]}. ${q[2]} `+G.opts.map((o,k)=>G.hidden.includes(k)?'':`الخيار ${k+1}: ${o}.`).join(' ')}
function announceQ(){if(!G||!G.cur||G.locked)return;const l=$('live');l.textContent='';setTimeout(()=>{if(G&&G.cur&&!G.locked){const t=qText();l.textContent=t;setTimeout(()=>{if(l.textContent===t)l.textContent=''},9000)}},350)}

const hostHas=k=>S.comm&&unlocked&&Object.keys(manifest).some(i=>manifest[i]===k&&bufs['v/'+i]);
// host timer callouts: at 30 only if the timer was longer (never over the question reading), 20/15/10/5 always; one pressure line per question between 24 and 12 s left, never over another voice
function hostCall(left,tok){
 if(!G||G.clipTok!==tok||!S.comm||!unlocked)return;
 const st=G._tlStart||0;
 if([30,20,15,10,5].includes(left)&&left<G._tlFrom){if(hostHas('tl'+left))comm('tl'+left);return}
 if(!G.pressDone&&left<=G._pressAt&&left>=11&&!vplaying&&!vq.length&&hostHas('press')){G.pressDone=true;comm('press')}
}
let hbTok=0,hbLast=0;window.__hb=[];
function hbBpm(l,tot){return l>20?60:Math.min(140,60+(20-l)*4)}
function hbBeat(vol,bpm){let k;do{k=1+Math.floor(Math.random()*3)}while(k===hbLast);hbLast=k;sfxHb('hb'+k,vol,bpm>100?Math.min(1.2,1+(bpm-100)/200):1)}
function hbStart(){const tok=++hbTok;window.__hb=[];if(!(G&&G.left>0))return;const step=()=>{if(tok!==hbTok||!G||G.locked)return;if(!G.paused&&G.left>0&&S.music&&unlocked){const l=G.left,b=hbBpm(l);window.__hb.push({t:performance.now(),left:l,bpm:b});hbBeat(l>20?.5:l>10?.75:1,b);setTimeout(step,60000/b)}else setTimeout(step,300)};step()}
function hbStop(){hbTok++}
function hbFlurry(ms){const tok=++hbTok;window.__hbL=[];const t0=performance.now();const step=()=>{if(tok!==hbTok)return;const e=performance.now()-t0;if(e>ms)return;const b=100+25*e/ms;window.__hbL.push({t:e,bpm:b});hbBeat(1,b);setTimeout(step,60000/b)};step()}

function startTimer(){
 clearInterval(tmr);G.left=+S.time?+S.time:0;G._tlFrom=G.left;G._pressAt=24-Math.floor(Math.random()*9);const el=$('timer');
 if(!G.left){el.textContent='بدون وقت';return}
 const draw=()=>{el.textContent=`الوقت: ${G.left} ثانية`;el.classList.toggle('low',G.left<=10)};draw();
 let q=0,tk=0;const tok0=G.clipTok,pressAt=24-Math.floor(Math.random()*13),startLeft=G.left;G.pressDone=false;
 const clk=()=>{if(!S.music||!unlocked)return;const v=G.left>15?.32:G.left>8?.5:.75;sfx((tk++%2)?'tock':'tick',v)};
 clk();hbStart();
 clearInterval(tmr);tmr=setInterval(()=>{if(G.paused||G.locked)return;q++;
  const every=G.left>15?4:G.left>8?2:1;if(q%4!==0&&q%every===0)clk();
  if(q%4===0){G.left--;draw();if(G.left>0)clk();hostCall(G.left,tok0);if([30,15,10].includes(G.left)&&!hostHas('tl'+G.left))sayP(`باقي ${G.left} ثانية`);if(G.left<=5&&G.left>0&&!(G.left===5&&hostHas('tl5')))sayP(`${G.left}`);if(G.left<=0){clearInterval(tmr);resolve(-1)}}
 },250);
}
function pick(k){
 if(G.locked||G.hidden.includes(k))return;
 if(+S.conf&&G.pending!==k){G.pending=k;say(`الخيار ${k+1}: ${G.opts[k]}. اضغط مرة ثانية للتأكيد`);return}
 G.pending=null;
 if(G.dblArmed&&G.opts[k]!==G.cur[3]){
  G.dblArmed=false;G.hidden.push(k);const b=$('opts').children[k];b.disabled=true;b.hidden=true;sfx('ouch',.8);
  const left=[...$('opts').children].filter(x=>!x.hidden).map(x=>x.getAttribute('aria-label')).join('. ');
  say(`إجابة خاطئة، لكن لديك فرصة ثانية. اختر مرة أخرى. المتبقي: ${left}`);
  const first=[...$('opts').children].find(x=>!x.hidden);if(first)first.focus();return}
 resolve(k);
}
function resolve(k){
 if(G&&G.cur&&G.cur[7]&&!G.clipDone)resumeBed(G.clipTok);
 if(G.locked)return;G.locked=true;clearInterval(tmr);hbStop();crowd(null);stopVoice();try{recStop()}catch(e){}window.__lockAt=performance.now();
 if(k>=0){const b=$('opts').children[k];if(b)b.classList.add('sel');lockTone();duck(true);hbFlurry(LOCKMS);setTimeout(()=>sfxHb('gp',.9,1),150);{const rb=bufs['s/rs'];if(rb&&S.music&&unlocked){const sr=ac.createBufferSource();sr.buffer=rb;const g=ac.createGain();g.gain.value=.9;sr.connect(g);g.connect(hbBus);sr.start(0,Math.max(0,rb.duration-LOCKMS/1000));window.__rsAt=performance.now()}}setTimeout(()=>{duck(false);reveal(k)},LOCKMS)}else reveal(k);
}
function reveal(k){hbStop();window.__revAt=performance.now();
 const q=G.cur,ok=k>=0&&G.opts[k]===q[3];
 [...$('opts').children].forEach((b,i)=>{b.setAttribute('aria-disabled','true');if(G.opts[i]===q[3])b.classList.add('good');else if(i===k)b.classList.add('bad')});
 sting(ok,ok&&(CHECK.includes(G.i)||G.i===N-1));
 let head,msg;const last=ok&&G.i===N-1;
 if(ok){G.score=LEVELS[G.i];G.right=(G.right||0)+1;head='إجابة صحيحة';msg=`رصيدك الآن ${M(G.score)}.`;if(CHECK.includes(G.i))msg+=` وصلت إلى مرحلة أمان: لن ينزل رصيدك عن ${M(G.score)}.`}
 else{G.score=safeScore(G.i);head=(k<0?'انتهى الوقت. ':'إجابة خاطئة. ')+`الجواب الصحيح: ${q[3]}`;msg=`تخرج بـ ${M(G.score)}.`+(G.score?' هذه آخر مرحلة أمان وصلت إليها.':' لم تصل إلى مرحلة أمان.');G.over=true}
 $('h-res').textContent=head;$('res-text').textContent=msg;$('h-res').setAttribute('aria-label',head+'. '+msg);
 $('next').textContent=G.over||last?'عرض النتيجة النهائية':'السؤال التالي';
 G.finish=G.over||last;
 if(ok){if(last){sfx('real_a600',1);sfx('real_c1',.8);setTimeout(()=>sfx('fw',.9),500);setTimeout(()=>{sfx('real_c2',.9);sfx('real_a300',.8)},5000);setTimeout(()=>sfx('real_a600',.9),9500)}else if(CHECK.includes(G.i)){sfx(G.i>=9?'real_a300':'real_a150',1);sfx(G.i>=9?'real_c2':'real_c1',.7)}else if(G.i>=6){sfx(G.i>=10?'real_a300':'real_a150',G.i>=10?1:.85);if(G.i>=10)sfx('real_c1',.7)}else{sfx('real_a150',G.i<2?.3:G.i<4?.4:.6)}}
 else{if(k<0){sfx('ooh',1);sfx('aww',.9)}else{sfx('ouch',1);sfx('gasp'+(1+Math.floor(Math.random()*2)),1);setTimeout(()=>sfx('aww',.9),500)}}
 const rvTok=G.rvTok=(window.__tokSeq=(window.__tokSeq||0)+1);let shown=false,hostDone=false,timeDone=false;
 const settle=ok?(last?14000:CHECK.includes(G.i)?10000:G.i>=6?8000:5000):6000;
 const finishReveal=()=>{if(shown||G.rvTok!==rvTok)return;shown=true;show('result')};
 const tryFin=()=>{if(hostDone&&timeDone)setTimeout(finishReveal,500)};
 const hostEnd=()=>{hostDone=true;tryFin()};
 setTimeout(()=>{timeDone=true;tryFin()},settle);
 setTimeout(finishReveal,ok?24000:34000);
 if(ok){setTimeout(()=>comm(last?'million':(CHECK.includes(G.i)?'safe':'correct'),hostEnd),1200)}else{preEnd();setTimeout(()=>comm(k<0?'timeout':'sad',()=>{say('الجواب الصحيح هو '+q[3]);setTimeout(()=>cntTier(hostEnd),2600+String(q[3]).length*110)}),900)}
}
function lifeline(k,fn){
 if(G.locked||G[k]||G.paused)return;G[k]=true;G.paused=true;setLife();
 const done=()=>{G.paused=false};
 fn(done);
}
const LTR={'ا':'ألف','أ':'ألف','إ':'ألف','آ':'ألف','ء':'همزة','ب':'باء','ت':'تاء','ث':'ثاء','ج':'جيم','ح':'حاء','خ':'خاء','د':'دال','ذ':'ذال','ر':'راء','ز':'زاي','س':'سين','ش':'شين','ص':'صاد','ض':'ضاد','ط':'طاء','ظ':'ظاء','ع':'عين','غ':'غين','ف':'فاء','ق':'قاف','ك':'كاف','ل':'لام','م':'ميم','ن':'نون','ه':'هاء','ة':'هاء','و':'واو','ي':'ياء','ى':'ياء','ؤ':'همزة','ئ':'همزة'};
function firstLetterHint(ans){
 let a=String(ans).replace(/[\u064B-\u0652\u0640]/g,'').trim();
 let pre='';if(/^ال.{3,}/.test(a)){a=a.slice(2);pre=' بعد أل التعريف'}
 const c=a[0];
 if(/[0-9\u0660-\u0669]/.test(c))return `الإجابة تبدأ بالرقم ${c}`;
 if(/[A-Za-z]/.test(c))return `الإجابة تبدأ بالحرف ${c.toUpperCase()} بالإنجليزية`;
 return `الإجابة تبدأ بحرف ${LTR[c]||c}${pre}`;
}
function hintLife(){
 lifeline('hint',done=>{
  const t=firstLetterHint(G.cur[3]);sfx('st_lock',.4);aidShow('تلميح: '+t);done();
 });
}
function dblLife(){
 lifeline('dbl',done=>{
  G.dblArmed=true;sfx('st_lock',.4);aidShow('فرصة ثانية مفعّلة. إذا اخترت إجابة خاطئة تُحذف ويمكنك الاختيار مرة أخرى.');done();
 });
}
function visible(){return G.opts.map((o,i)=>i).filter(i=>!G.hidden.includes(i))}
function fifty(){
 if(G.fifty||G.locked||G.paused)return;G.fifty=true;
 const wrong=G.opts.map((o,i)=>i).filter(i=>G.opts[i]!==G.cur[3]);
 G.hidden=shuffle(wrong).slice(0,2);
 G.hidden.forEach(i=>{const b=$('opts').children[i];b.disabled=true;b.hidden=true});
 const left=[...$('opts').children].filter(b=>!b.hidden).map(b=>b.getAttribute('aria-label')).join('. ');
 setLife();sfx('gasp'+(1+Math.floor(Math.random()*2)),.7);aidAfter('fifty',`تم حذف إجابتين. المتبقي خياران: ${left}`);
}
function audience(){
 lifeline('aud',done=>{
  const vis=visible(),ci=G.opts.indexOf(G.cur[3]),lv=LV(G.i);
  let top=ci;if(lv===3&&Math.random()<.15){const w=vis.filter(i=>i!==ci);top=w[Math.floor(Math.random()*w.length)]}
  let p=(lv===1?.72:lv===2?.56:.44)+(Math.random()-.5)*.16;p=Math.round(p*100);
  const others=vis.filter(i=>i!==top);const pc={};
  for(let tries=0;tries<200;tries++){const rest=100-p;const sh=others.map(()=>Math.random()+.15),sum=sh.reduce((a,b)=>a+b,0);let used=0;pc[top]=p;
   others.forEach((i,j)=>{const v=j===others.length-1?rest-used:Math.round(rest*sh[j]/sum);pc[i]=v;used+=v});
   if(others.every(i=>pc[i]>=0&&pc[i]<p))break;if(tries===199){const e=Math.floor(rest/others.length);let u=0;others.forEach((i,j)=>{pc[i]=j===others.length-1?rest-u:e;u+=e})}}
  const text='نتيجة تصويت الجمهور. '+vis.map(i=>`الخيار ${ORD[i]}، ${G.opts[i]}، ${pc[i]} بالمئة.`).join(' ');
  const go=()=>{aidShow(text);setTimeout(done,2500)};
  sfx('st_vote',1);setTimeout(()=>{comm('poll',go);if(!S.comm||!Object.keys(manifest).some(i=>manifest[i]==='poll'))go()},3600);
 });
}
const ORD=['الأول','الثاني','الثالث','الرابع'];
const FRT={a:o=>`همم... خليني أفكر شوية... أنا أرجّح الخيار ${o}، بس مش متأكد قوي.`,b:o=>`آه، دي أعرفها تقريبا. الخيار ${o}، أنا واثق إلى حد كبير.`,
 s1:o=>`أكيد! الخيار ${o}، مفيش شك عندي.`,s2:o=>`دي أعرفها كويس. الخيار ${o}، أنا متأكد تماما.`,
 u1:o=>`همم... مش متأكد، بس أميل للخيار ${o}.`,u2:o=>`صعبة شوية... أظن الخيار ${o}، لكن مش واثق.`,
 g1:o=>`والله ما أعرف... بخمّن الخيار ${o}.`,g2:o=>`مش عارف خالص... خليك على الخيار ${o}، تخمين بس.`};
function friendText(i,v){return FRT[v](ORD[i])}
function friendTag(correct,has){const r=Math.random(),t=correct?(r<.55?'s':r<.85?'u':'g'):(r<.15?'s':r<.6?'u':'g');const v=t+(1+Math.floor(Math.random()*2));return has(v)?v:(t==='s'?'b':'a')}
function swapQ(){
 lifeline('swap',done=>{
  const nq=pickQ(LV(G.i),$('cat').value,G.qs,!!G.cur[7]);
  if(!nq||G.qs.some(q=>KQ(q)===KQ(nq))){G.swap=false;G.paused=false;setLife();say('لا يوجد سؤال بديل');return}
  const arm=G.dblArmed;G.qs[G.i]=nq;G.paused=false;sfx('ooh2',.7);comm('swap');ask2();G.dblArmed=arm;
 });
}
function moreTime(){
 lifeline('time2',done=>{
  if(!+S.time){G.time2=false;G.paused=false;setLife();say('لا يوجد مؤقت في هذه اللعبة');return}
  G.left+=30;$('timer').textContent=`الوقت: ${G.left} ثانية`;sfx('st_lock',.4);comm('time');say('أضفنا ثلاثين ثانية');done();
 });
}
function phone(){
 lifeline('phone',done=>{
  const vis=visible(),ci=G.opts.indexOf(G.cur[3]);
  let pick=ci;if(Math.random()>=.75){const w=vis.filter(i=>i!==ci);pick=w[Math.floor(Math.random()*w.length)]}
  const v=friendTag(pick===ci,x=>S.comm&&unlocked&&bufs['v/fr'+(pick+1)+x]),text='صديقك يقول: '+friendText(pick,v);
  const FRIEND_MS=30000;let ft0=Date.now();let ended=false;const fin=()=>{if(ended)return;ended=true;aidShow(text);setTimeout(done,Math.max(2500,FRIEND_MS-(Date.now()-ft0)))};
  const id='fr'+(pick+1)+v;
  const answer=()=>{ft0=Date.now();window.__frStart=ft0;[15000,25000].forEach(t=>setTimeout(()=>{if(!ended||Date.now()-ft0<FRIEND_MS-300)if(G&&!G.locked&&G.paused)say(t===15000?'باقي خمس عشرة ثانية':'باقي خمس ثوان')},t));setTimeout(fin,FRIEND_MS);if(S.comm&&unlocked&&bufs['v/'+id]){comm('friendhello');playVoice(id,fin)}else fin()};
  const q=G.cur,qtxt=q[2]+'. '+vis.map(i=>`الخيار ${ORD[i]}، ${G.opts[i]}`).join('. ');
  const readMs=Math.min(14000,Math.max(4500,qtxt.length*85));
  const readQ=next=>{say(qtxt);setTimeout(next,readMs)};
  const hostCall=()=>{if(!(S.comm&&unlocked)){readQ(answer);return}comm('pcopen',()=>comm('pclisten',()=>readQ(()=>comm('pcwait',answer))))};
  if(S.music&&unlocked&&bufs['s/phone_ring']){sfx('phone_ring',.9);setTimeout(()=>{sfx('phone_pick',1);setTimeout(hostCall,500)},4300)}else hostCall();
 });
}
function walk(){if(G.locked||G.paused)return;G.locked=true;clearInterval(tmr);G.over=true;stopVoice();window.__sayEnd=null;end(true);comm('walk',()=>cntTier(()=>{const f=window.__sayEnd;window.__sayEnd=null;f&&f()}))}
function end(walked){
 try{setTimeout(()=>{if(typeof refreshLive==='function')refreshLive(true)},800)}catch(e){}
 clearInterval(tmr);crowd(null);music('win');
 const win=!walked&&G.score===LEVELS[N-1];
 const head=win?`مبروك! ربحت مليون ريال!`:`${walked?'انسحبت بمكسبك.':'انتهت اللعبة.'} مكسبك النهائي ${M(G.score)}.`;
 const right=G.right||0;
 show('end',null,true);$('h-end').textContent=head;
 $('end-text').textContent=`أجبت إجابة صحيحة على ${right} من ${N} سؤالا. `+(walked?'اخترت الانسحاب فاحتفظت بمكسبك الحالي.':G.score?'احتفظت بآخر مرحلة أمان وصلت إليها.':'لم تصل إلى مرحلة أمان.')+' مرحلتا الأمان: بعد السؤال 5 (1000 ريال) وبعد السؤال 10 (32000 ريال).';
 if(win){sfx('real_a600',.9);sfx('real_c2',.7)}
 {const sayEnd=()=>say(head+' '+$('end-text').textContent);if(walked){window.__sayEnd=sayEnd;setTimeout(()=>{const f=window.__sayEnd;window.__sayEnd=null;f&&f()},20000)}else setTimeout(sayEnd,900)}
 let lb=[];try{lb=JSON.parse(localStorage.getItem('mg_lb')||'[]')}catch(e){}lb.push({n:G.name,s:G.score,d:Date.now()});lb.sort((a,b)=>b.s-a.s);localStorage.setItem('mg_lb',JSON.stringify(lb.slice(0,10)));
 fetch('api/lb',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({name:G.name,score:G.score})}).catch(()=>{});
}
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function board(){
 show('board');
 let lb=[];try{lb=JSON.parse(localStorage.getItem('mg_lb')||'[]')}catch(e){}
 $('lb-local').innerHTML=lb.map(x=>`<li>${esc(x.n)}: ${M(x.s)}</li>`).join('')||'<li>لا توجد نتائج بعد</li>';
 $('lb-online').innerHTML='';$('lb-status').textContent='جاري التحميل';
 try{const r=await fetch('api/lb');if(!r.ok)throw 0;const d=await r.json();$('lb-status').textContent=d.length?'':'لا توجد نتائج بعد';$('lb-online').innerHTML=d.map(x=>`<li>${esc(x.n)}: ${M(x.s)}</li>`).join('')}
 catch(e){$('lb-status').textContent='الترتيب على الإنترنت غير متاح حاليا.'}
}
function refreshCats(){let sv=null;try{sv=localStorage.getItem('mg_cat')}catch(e){}const cur=$('cat').value&&$('cat').value!=='all'?$('cat').value:(sv||'all');$('cat').innerHTML=['all','استماع',...new Set(QSU().map(q=>q[0]).filter(c=>c!=='استماع'))].map(c=>`<option value="${c}">${c==='all'?'كل الفئات':c==='استماع'?'الاستماع: من هذا القارئ؟':c}</option>`).join('');$('cat').value=[...$('cat').options].some(o=>o.value===cur)?cur:'all'}
fetch('questions.json?'+Date.now(),{cache:'no-store'}).then(r=>r.ok?r.json():null).then(j=>{if(Array.isArray(j)&&j.length>=40&&j.every(q=>Array.isArray(q)&&q.length===7)){const keep=QS.filter(q=>q[8]);QS.length=0;j.forEach(q=>QS.push(q));keep.forEach(q=>QS.push(q));refreshCats()}}).catch(()=>{});
refreshCats();$('cat').onchange=()=>{try{localStorage.setItem('mg_cat',$('cat').value)}catch(e){}}
$('name').value=localStorage.getItem('mg_name')||'';
$('set-music').value=S.music;$('set-comm').value=S.comm;$('set-time').value=S.time;$('set-conf').value=S.conf;
for(const [id,k] of [['set-music','music'],['set-comm','comm'],['set-time','time'],['set-conf','conf']])$(id).onchange=e=>{S[k]=+e.target.value;save();if(k==='music'){S.music?music(wantTrack||'menu',true):stopMusic()}};
$('lb-del').onclick=()=>{$('lb-confirm').hidden=false;$('lb-del').hidden=true;setTimeout(()=>$('lb-ask').focus(),80)};
$('lb-no').onclick=()=>{$('lb-confirm').hidden=true;$('lb-del').hidden=false;setTimeout(()=>$('lb-del').focus(),80)};
$('lb-yes').onclick=async()=>{localStorage.removeItem('mg_lb');let ok=true;try{const r=await fetch('api/lb',{method:'DELETE',headers:{'content-type':'application/json'},body:JSON.stringify({confirm:true})});ok=r.ok}catch(e){ok=false}
 $('lb-confirm').hidden=true;$('lb-del').hidden=false;await board();say(ok?'تم حذف لوحة المتصدرين':'تم حذف النتائج على هذا الجهاز، وتعذر حذف الترتيب على الإنترنت');setTimeout(()=>$('lb-del').focus(),150)};
$('start').onclick=start;$('btn-board').onclick=board;$('end-board').onclick=board;
$('btn-set').onclick=()=>show('set');$('btn-help').onclick=()=>show('help');
document.querySelectorAll('.back').forEach(b=>b.onclick=()=>{if(hd>0)history.back();else show('home')});
$('l-fifty').onclick=fifty;$('l-aud').onclick=audience;$('l-phone').onclick=phone;$('l-replay').onclick=()=>{G&&G.cur&&G.cur[8]?replayPlay():replayClip()};$('l-swap').onclick=swapQ;$('l-time').onclick=moreTime;$('l-hint').onclick=hintLife;$('l-dbl').onclick=dblLife;$('l-repeat').onclick=announceQ;$('l-info').onclick=()=>{if(G&&G.cur)say(info())};$('walk').onclick=walk;
$('next').onclick=()=>{stopVoice();if(G.finish)end(false);else{G.i++;ask()}};
$('again').onclick=()=>{music('menu');show('home')};
document.addEventListener('keydown',e=>{
 if(['INPUT','SELECT'].includes(document.activeElement.tagName))return;
 if(cur==='game'&&G&&!G.locked){
  if('1234'.includes(e.key)&&e.key)pick(+e.key-1);
  else if(e.key==='t'||e.key==='T')say(S.time?`باقي ${G.left} ثانية`:'بدون وقت');
  else if(e.key==='f'||e.key==='F')fifty();
  else if(e.key==='i'||e.key==='I')say(info());
 }
});
try{if(typeof refreshLive==='function')refreshLive()}catch(e){}
music('menu');

// audio self-heal: iOS can suspend or interrupt the Web Audio engine (calls, other audio, lock). Crowd, host and effects all run on it,
// so re-resume it on every tap, on return to the page, and in a light 1.5s watch. Counts only (as = seen not running, ah = back to running).
(function(){let bad=false;
 const heal=()=>{try{if(!unlocked)return;if(ac.state!=='running'){if(!bad){bad=true;hitClip('as')}ac.resume().then(()=>{if(ac.state==='running'&&bad){bad=false;hitClip('ah')}}).catch(()=>{})}else if(bad){bad=false;hitClip('ah')}}catch(e){}};
 try{ac.addEventListener('statechange',heal)}catch(e){}
 ['pointerdown','touchend','click','keydown'].forEach(ev=>document.addEventListener(ev,heal,{passive:true,capture:true}));
 ['visibilitychange','focus','pageshow'].forEach(ev=>{(ev==='focus'||ev==='pageshow'?window:document).addEventListener(ev,()=>{if(document.visibilityState!=='hidden')heal()})});
 setInterval(heal,1500);window.__heal=heal;let lastLd=0;document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden'&&unlocked&&Date.now()-lastLd>30000){lastLd=Date.now();hitLd('h')}});
})();

document.addEventListener('click',e=>{const b=e.target&&e.target.closest&&e.target.closest('#l-fifty,#l-aud,#l-phone,#l-swap,#l-time,#l-hint,#l-dbl');if(!b||!G)return;const k={'l-fifty':'fifty','l-aud':'aud','l-phone':'phone','l-swap':'swap','l-time':'time2','l-hint':'hint','l-dbl':'dbl'}[b.id];if(G[k]&&!G.over){e.stopImmediatePropagation();e.preventDefault();if(!G.locked&&!G.paused)say('هذه الوسيلة مستخدمة')}},true);
