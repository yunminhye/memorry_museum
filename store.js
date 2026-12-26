/* 추억 미술관 저장소: 비밀 QR의 열쇠(?k=)로 열고, 방과 작품, 방명록을 두 사람이 함께 씀 */
(()=>{
const keep={get(){try{return localStorage.getItem('museum-key')}catch{return null}},set(v){try{localStorage.setItem('museum-key',v)}catch{}}};
const url=new URL(location.href),key=url.searchParams.get('k')||keep.get();
// 홈 화면 아이콘으로 열면 언제나 미술관 건물부터 시작함
if((navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&url.hash){url.hash='';history.replaceState(null,'',url.pathname+url.search)}
// 홈 화면에 추가해도 바로 열리도록 주소에 열쇠를 남겨 둠
if(key&&!url.searchParams.get('k')){url.searchParams.set('k',key);history.replaceState(history.state,'',url)}
// 사진과 방명록은 저장소(Netlify)에 있고, 화면은 어디에 있어도 됨
const HOME=location.hostname.endsWith('.netlify.app')?'':'https://startling-pavlova-bd1a5f.netlify.app';
// 지난번에 본 내용을 이 휴대폰에 기억해 두었다가 먼저 보여 주고, 그동안 새 내용을 확인함
const memo={get(){try{const m=JSON.parse(localStorage.getItem('museum-state'));return m?.home===HOME?m.state:null}catch{return null}},set(v){try{v?localStorage.setItem('museum-state',JSON.stringify({home:HOME,state:v})):localStorage.removeItem('museum-state')}catch{}}};
const subs=[];let state=key?memo.get():null,busy=null;const quick=!!state;
const call=async(path,opt={})=>{
  const r=await fetch(HOME+'/api/'+path,{...opt,headers:{...(key?{'x-museum-key':key}:{}),...opt.headers}});
  if(!(r.headers.get('content-type')||'').includes('json'))throw Object.assign(new Error('setup'),{setup:true});
  const j=await r.json();if(!r.ok)throw Object.assign(new Error(j.error||r.status),{status:r.status});return j};
const wall=(t,d)=>{const f=()=>{const e=document.createElement('div');e.style.cssText='position:fixed;inset:0;z-index:99;background:var(--bg);display:grid;place-content:center;justify-items:center;gap:14px;padding:32px;text-align:center';e.innerHTML='<img src="icon-192.png" alt="" width="96" height="96" style="border-radius:22px"><h1 style="font-size:24px"></h1><p style="color:var(--sub);max-width:22em"></p>';e.querySelector('h1').textContent=t;e.querySelector('p').textContent=d;document.getElementById('load')?.remove();document.getElementById('app').inert=true;document.body.append(e)};document.getElementById('app')?f():addEventListener('DOMContentLoaded',f)};
const snap=c=>({metadata:{fromCache:false},docs:Object.entries(state.docs[c]).map(([id,d])=>({id,exists:true,data:()=>structuredClone(d)}))});
function take(n){
  if(n.same||state&&n.rev<state.rev)return;const old=state;state=n;memo.set(n);
  for(const s of subs)if(!old||JSON.stringify(old.docs[s.c])!==JSON.stringify(n.docs[s.c]))try{s.f(snap(s.c))}catch(e){console.error(e)}
}
const sync=()=>busy||=call('state'+(state?'?rev='+state.rev:'')).then(take).finally(()=>busy=null);
const doc=path=>{const[c,id]=path.split('/'),send=(op,data)=>call('doc',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({op,c,id,data})}).then(take);return{set:d=>send('set',d),delete:()=>send('delete')}};
const photo=id=>HOME+'/api/photo/'+id+(state?.pass?'?t='+state.pass:'');
window.museumPhoto=photo;
// 두 사람 이름. 공개된 코드에 그대로 보이지 않도록 열쇠가 있어야 읽히게 해 둠
window.museumNames=[];
if(key)crypto.subtle.digest('SHA-256',new TextEncoder().encode('names:'+key)).then(b=>{const h=new Uint8Array(b),n=new TextDecoder().decode(Uint8Array.from('9f56602b493bfb618e72155eed'.match(/../g),(x,i)=>parseInt(x,16)^h[i])).split(',');if(n.length===2)window.museumNames=n}).catch(console.error);
const db={doc,collection:c=>({onSnapshot(f){const s={c,f};subs.push(s);if(state)f(snap(c));return()=>subs.splice(subs.indexOf(s),1)}})};
const assets={upload:async b=>{const{id}=await call('photo',{method:'POST',headers:{'content-type':b.type},body:b});return{id,url:photo(id)}},delete:id=>call('photo/'+id,{method:'DELETE'})};
const begin=(async()=>{
  try{await call('open',{method:'POST'});if(key)keep.set(key);await sync()}
  catch(e){console.error(e);if(e.status===401)memo.set(null);
    if(e.setup)wall('저장 기능이 아직 없어요','Netlify에 로그인한 상태로 압축 파일을 다시 올려주세요.');
    else if(e.status===401)wall('추억 미술관','받은 QR 코드로 열어주세요.');
    else if(!quick)throw e;
    if(e.setup||e.status===401)return new Promise(()=>{})}
  // 상대가 남긴 것이 곧 보이도록, 화면을 보고 있을 때만 확인
  let left=20;setInterval(()=>{if(!document.hidden&&--left<=0){left=20;sync().catch(()=>{})}},1000);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden){left=20;sync().catch(()=>{})}});
})();
const ready=quick?Promise.resolve():begin;
window.claude={use:async n=>{await ready;return n==='db'?db:n==='assets'?assets:null}};
})();
