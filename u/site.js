/* haunts public pages — profile (?n=username) and haunt (?h=placeId), live data from Supabase */
(function(){
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const SB_URL='https://uaorlwqiarejbemexhte.supabase.co',SB_KEY='sb_publishable_O1S8HwdylhsveeKXbVX3aQ_HRlvuq2R';
const sb=window.supabase?window.supabase.createClient(SB_URL,SB_KEY):null;
const APP=new URL('../',location.href).href, SITE=new URL('./',location.href).href;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safe=u=>u&&/^https:\/\/uaorlwqiarejbemexhte\.supabase\.co\/storage\/v1\/object\/public\/photos\/[\w\-\/.%]+$/.test(u)?u:null;
let RN;try{RN=new Intl.DisplayNames(['en'],{type:'region'})}catch(_){RN=null}
const cname=c=>/^[A-Z]{2}$/.test(c||'')?(RN?RN.of(c):c):'';
const root=$('#root');
const profileUrl=u=>SITE+'?n='+encodeURIComponent(u), hauntUrl=id=>SITE+'?h='+encodeURIComponent(id);
function toast(t){const e=$('#toast');e.textContent=t;e.style.opacity=1;e.style.transform='translate(-50%,0)';clearTimeout(e._t);e._t=setTimeout(()=>{e.style.opacity=0;e.style.transform='translate(-50%,20px)'},1700)}
async function share(url,title){try{if(navigator.share&&matchMedia('(pointer:coarse)').matches){await navigator.share({title,url});return}await navigator.clipboard.writeText(url);toast('Link copied')}catch(_){}}
function state(h,p,btn){root.innerHTML=`<div class="state"><h1>${h}</h1><p class="mut" style="max-width:420px;margin:0">${p}</p>${btn||''}</div>`}
const link=(kind,v)=>{v=String(v||'').trim();if(!v)return null;
  if(kind==='website'){const u=/^https?:\/\//i.test(v)?v:'https://'+v;try{const x=new URL(u);return{href:x.href,label:x.hostname.replace(/^www\./,'')}}catch(_){return null}}
  const h=v.replace(/^https?:\/\/(www\.)?(instagram\.com|t\.me|tiktok\.com)\/@?/i,'').replace(/^@/,'').replace(/\/.*$/,'');if(!/^[\w.]{1,40}$/.test(h))return null;
  return{href:{instagram:'https://instagram.com/',telegram:'https://t.me/',tiktok:'https://www.tiktok.com/@'}[kind]+h,label:{instagram:'Instagram',telegram:'Telegram',tiktok:'TikTok'}[kind]}};
const card=p=>{const ph=safe(p.photo_url);const line=String(p.note||'').split(/\n|\. /)[0].slice(0,90);
  return `<a class="hc" href="${hauntUrl(p.id)}"><div class="ph i ${ph?'':'nophoto'}" style="${ph?`background-image:url('${ph}')`:''}">${p.rating?`<span class="gp" style="left:12px;top:12px">★ ${esc(p.rating)}</span>`:''}</div>
  <div class="caps mut" style="margin-top:12px;font-size:10px">${esc(p.city||cname(p.country)||'')}</div><h3>${esc(p.name)}</h3>${line?`<div class="q">“${esc(line)}”</div>`:''}</a>`};
const ava=(pr,cls='ava')=>{const a=safe(pr&&pr.avatar_url);return a?`<img class="${cls}" src="${a}" alt="">`:`<div class="${cls}" style="display:grid;place-items:center;background:var(--moss);color:#fff;font-size:${cls==='ava'?44:18}px;font-weight:300">${esc(((pr&&(pr.name||pr.username))||'?')[0].toUpperCase())}</div>`};

async function profile(uname){
  const {data:pr,error}=await sb.from('profiles').select('*').eq('username',uname).maybeSingle();
  if(error)throw error;
  if(!pr)return state('No one here <span class="it">yet</span>',`There’s no haunts profile called @${esc(uname)}. Check the link, or start your own diary`,`<a class="btn moss" href="${APP}" style="margin-top:10px">Open haunts</a>`);
  const {data:pl}=await sb.from('places').select('*').eq('user_id',pr.id).order('created_at',{ascending:false}).limit(200);
  const P=pl||[];document.title=`${pr.name||pr.username} (@${pr.username}) · haunts`;
  const photos=P.map(p=>safe(p.photo_url)).filter(Boolean);
  const countries=[...new Set([...(pr.countries||[]),...P.map(p=>p.country)].filter(c=>/^[A-Z]{2}$/.test(c||'')))];
  const cities=new Set(P.map(p=>(p.city||'').split(',')[0].trim().toLowerCase()).filter(Boolean));
  const soc=['instagram','telegram','tiktok','website'].map(k=>link(k,pr[k])).filter(Boolean);
  const cov=[0,1,2].map(i=>photos[i]?`<div class="i" style="background-image:url('${photos[i]}')"></div>`:`<div class="i nophoto" style="opacity:${1-i*.15}"></div>`).join('');
  root.innerHTML=`<main>
  <div class="cover">${cov}</div>
  <div class="wrap">
   <div class="head">${ava(pr)}
    <div class="nm"><h1 class="name">${esc(pr.name||pr.username)} <span class="it">@${esc(pr.username)}</span></h1></div>
    <div class="acts" style="display:flex;gap:10px"><a class="btn dark" href="${APP}">Follow in haunts</a><button class="btn line" id="shareP">Share</button></div></div>
   ${pr.taste?`<div class="caps" style="color:#56683F;margin-top:16px">${esc(pr.taste)}</div>`:''}
   ${pr.bio?`<p style="max-width:600px;color:var(--ink2);margin:10px 0 0;font-size:17px">${esc(pr.bio)}</p>`:''}
   ${soc.length?`<div class="socials">${soc.map(s=>`<a href="${esc(s.href)}" target="_blank" rel="noopener">${esc(s.label)}</a>`).join('')}</div>`:''}
   <div class="stats"><div><b>${countries.length}</b><span>countries</span></div><div><b>${P.length}</b><span>haunts</span></div><div><b>${cities.size}</b><span>cities</span></div></div>
   <div class="tabs" role="tablist"><button class="on" data-pt="h">Haunts</button><button data-pt="c">Countries</button></div>
   <section id="pt-h" class="grid">${P.length?P.map(card).join(''):`<div class="empty">No haunts yet — ${esc(pr.name||pr.username)} is just getting started</div>`}</section>
   <section id="pt-c" hidden><div style="display:flex;gap:8px;flex-wrap:wrap">${countries.length?countries.map(c=>`<span class="tag" style="font-size:14px;padding:8px 14px">${esc(cname(c))}</span>`).join(''):'<div class="empty">No countries yet</div>'}</div></section>
  </div></main>`;
  $$('[data-pt]').forEach(b=>b.onclick=()=>{$$('[data-pt]').forEach(x=>x.classList.toggle('on',x===b));['h','c'].forEach(k=>$('#pt-'+k).hidden=k!==b.dataset.pt)});
  $('#shareP').onclick=()=>share(profileUrl(pr.username),`${pr.name||pr.username} on haunts`);
}

async function haunt(id){
  if(!/^\d{1,18}$|^[0-9a-f-]{36}$/i.test(id))return state('Haunt not found','This link looks broken');
  const {data:p,error}=await sb.from('places').select('*, profiles(username,name,avatar_url)').eq('id',id).maybeSingle();
  if(error)throw error;
  if(!p)return state('This haunt is <span class="it">gone</span>','It may have been deleted by its author',`<a class="btn moss" href="${APP}" style="margin-top:10px">Open haunts</a>`);
  const pr=p.profiles||{};const ph=safe(p.photo_url);document.title=`${p.name} · haunts`;
  const where=p.address||[p.city,cname(p.country)].filter(Boolean).join(', ');
  const q=p.gplace_id?`${p.name}, ${where}`:(p.lat!=null?`${p.lat},${p.lng}`:`${p.name}, ${where}`);
  const maps=`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}${p.gplace_id?'&query_place_id='+encodeURIComponent(p.gplace_id):''}`;
  const date=p.created_at?new Date(p.created_at).toLocaleDateString('en',{month:'short',day:'numeric',year:'numeric'}):'';
  let more=[];if(p.user_id){const r=await sb.from('places').select('*').eq('user_id',p.user_id).neq('id',p.id).order('created_at',{ascending:false}).limit(3);more=r.data||[]}
  root.innerHTML=`<main><div class="wrap"><section class="hp">
   <div class="hero1 ${ph?'':'nophoto'}" style="${ph?`background-image:url('${ph}')`:''}"></div>
   <div>
    ${pr.username?`<a class="author" href="${profileUrl(pr.username)}">${ava(pr,'aimg')}<div><div style="font-weight:600">${esc(pr.name||pr.username)}</div><div class="mut" style="font-size:13px">@${esc(pr.username)}${date?' · '+esc(date):''}</div></div></a>`:''}
    <div class="caps mut" style="margin-top:28px">${esc([p.city,cname(p.country)].filter(Boolean).join(' · '))}</div>
    <h1 class="gt" style="margin-top:8px">${esc(p.name)}</h1>
    ${p.rating?`<div class="caps" style="color:#56683F">★ ${esc(p.rating)} · ${p.rating>=4.5?'my haunt · would go back':p.rating>=3.5?'would go back':'tried it'}</div>`:''}
    ${p.note?`<p class="quote" style="margin-top:12px">“${esc(p.note)}”</p>`:''}
    ${(p.tags||[]).length?`<div style="display:flex;gap:6px;flex-wrap:wrap">${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}</div>`:''}
    ${where?`<dl class="meta"><dt>Where</dt><dd>${esc(where)} · <a href="${maps}" target="_blank" rel="noopener" style="text-decoration:underline">open in Maps</a></dd></dl>`:''}
    <div style="display:flex;gap:10px;margin-top:26px;flex-wrap:wrap"><a class="btn moss" href="${APP}?place=${encodeURIComponent(p.id)}">Save in haunts</a><a class="btn line" href="${maps}" target="_blank" rel="noopener">Directions</a><button class="btn line" id="shareH">Copy link</button></div>
   </div></section>
   ${more.length?`<div style="border-top:1px solid var(--line);padding-top:28px"><div class="caps mut" style="margin-bottom:18px">More from @${esc(pr.username||'')}</div><section class="grid">${more.map(card).join('')}</section>
     ${pr.username?`<a class="btn line" href="${profileUrl(pr.username)}" style="margin-top:22px">See all haunts</a>`:''}</div>`:''}
  </div></main>`;
  $('#shareH').onclick=()=>share(hauntUrl(p.id),`${p.name} on haunts`);
}

const style=document.createElement('style');style.textContent='.aimg{width:44px;height:44px;border-radius:22px;object-fit:cover;flex:none}';document.head.appendChild(style);
(async()=>{const sp=new URLSearchParams(location.search);
  const n=(sp.get('n')||'').replace(/^@/,'').trim(),h=(sp.get('h')||'').trim();
  if(!sb)return state('Can’t load right now','Check your connection and try again');
  try{if(h)await haunt(h);else if(n)await profile(n);
    else state('A diary of <span class="it">places</span>','Open someone’s haunts link to see their places — or start your own',`<a class="btn moss" href="${APP}" style="margin-top:10px">Open haunts</a>`)}
  catch(e){console.warn(e);state('Can’t load right now','Something went wrong on our side. Try again in a minute')}
})();
})();
