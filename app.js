'use strict';
/* Cleo Studio: private, offline planner for Cleo's TikTok. All data stays in this browser (localStorage). No login, no posting, no tracking. */
const KEY='cleoStudio.v1';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const pad=n=>String(n).padStart(2,'0');
const ymd=d=>`${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const nowLocal=()=>{const d=new Date();return `${ymd(d)}T${pad(d.getHours())}:${pad(d.getMinutes())}`};
const parseLocal=s=>{if(!s)return null;const[a,b='00:00']=s.split('T');const[y,m,d]=a.split('-').map(Number);const[h,mi]=b.split(':').map(Number);return new Date(y,m-1,d,h||0,mi||0)};
const DAYS=['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
const fmtDate=s=>{const d=parseLocal(s);if(!d)return 'No date';return d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})+(s.includes('T')?' · '+d.toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'}):'')};
const num=v=>{if(v===''||v==null)return null;const n=Number(String(v).replace(/,/g,''));return isFinite(n)?n:null};
const fmtN=(n,d=0)=>n==null||!isFinite(n)?'–':Number(n).toLocaleString('en-US',{maximumFractionDigits:d,minimumFractionDigits:0});
const median=a=>{const b=a.filter(x=>x!=null&&isFinite(x)).sort((x,y)=>x-y);if(!b.length)return null;const m=b.length>>1;return b.length%2?b[m]:(b[m-1]+b[m])/2};

const SERIES=['Cleo Talks Back','One Calico Three Meows','Taste Test','Remake','Squad','Royalty','Rescue to Royalty'];
const FORMATS=['ASMR meow','Crunch','POV','Trend sound','Compilation','B-roll','Other'];
const THEME_DAYS={'1':['Mew Monday','Cleo Talks Back, her real meows answer a question on screen'],'2':['Toe Bean Tuesday','close-up paws and beans, with ASMR kneading or tapping sounds'],'3':['Wiggle Wednesday','the butt wiggle right before a pounce, in slow motion'],'4':['Purrsday Thursday','close-up purring ASMR with your new mic'],'5':['Fan Friday','a follower\'s request or a fan cat feature'],'6':['Sneaky Saturday','stalking, hiding, and surprise pounces'],'0':['Sleepy Sunday','naps, soft kneading, and a cozy wind-down']};
const THEMES=['1','2','3','4','5','6','0'].map(d=>THEME_DAYS[d][0]);
const THEME_PROMPTS={'Mew Monday':['Ask Cleo a yes/no question on screen; her real meow is the answer','Cleo Talks Back: “Do you want breakfast?”','Answer a follower\'s question with one of Cleo\'s meows'],
 'Toe Bean Tuesday':['Macro toe beans while she kneads a soft blanket (kneading ASMR)','Toe beans tapping on a cardboard box (tapping ASMR)','Toe bean close-up: which calico beans are pink, which are dark?'],
 'Wiggle Wednesday':['Slow-mo butt wiggle right before she pounces on the wand toy','Wiggle, wiggle… POUNCE (0.5x slow motion)','Rate the wiggle 1–10 before the pounce'],
 'Purrsday Thursday':['New mic close-up: purring while she naps on a lap','Headphones on: 30 seconds of pure purr ASMR','Purring plus a slow blink, extra close'],
 'Fan Friday':['Act out a follower\'s request from the comments','Fan cat feature: Cleo watches a follower\'s cat video (ask permission first)','Reply-with-video to the best comment of the week'],
 'Sneaky Saturday':['Stalking a toy from behind the couch','Hide and seek: where\'s Cleo? Surprise pounce at the end','Sneak attack on a sibling\'s tail (dogs approved)'],
 'Sleepy Sunday':['Sleepy kneading on a soft blanket before nap','Cozy wind-down: yawns, stretches, and a curl-up','Nap ASMR: tiny snores and twitchy paws']};
const OLD_THEME_MAP={'Toothy Tuesday ASMR':'Toe Bean Tuesday','Talks Back Wednesday':'Mew Monday','Funny Friday':'Fan Friday','Weekend Squad':''};
const themeDesc=name=>{const e=Object.values(THEME_DAYS).find(x=>x[0]===name);return e?e[1]:''};
const STATUSES=['Idea','Filmed','Edited','Posted'];
const HOOK_STYLES=['POV','Question','Sound-up','Series counter','Royalty','Wrong answers only','Wait for it','Rating','Squad','Search phrase'];
const VARIABLES=['None','Time','Hook','Length','Sound','Cover'];
const SEARCH=['kitten ASMR','calico meowing','rescue kitten','cat ASMR','calico kitten'];
const QUESTIONS=['What should Cleo answer next?','Translate this meow 👇','Does your cat do this?','Rate her meow 1–10 👇','Ask Cleo anything 👇'];
const TAGS=['#kittenasmr','#calico','#calicocat','#catasmr','#rescuekitten','#cattok','#kitten','#catsoftiktok','#asmr','#calicokitten'];
const TEMPLATES={
 'POV':['POV: you asked a calico {x}','POV: your kitten heard {x}','POV: {x} at 2 a.m.','POV: the rescue kitten finds {x}'],
 'Question':['Ever heard a cat {x}?','Why does she meow at {x}?','Is this the crispiest meow ever?','What is Cleo saying about {x}?'],
 'Sound-up':['Turn your sound UP 🔊','Headphones on 🎧 crispy meows','Sound on for {x} 🔊','🎧 Headphones on for this one'],
 'Series counter':['Cleo Talks Back #{n}: {x}','Day {n} of asking Cleo {x}','One calico, three meows #{n}','Taste Test #{n}: {x}'],
 'Royalty':['Her Majesty has a complaint 👑','Royal decree: {x} 👑','The queen has spoken 👑','Her Majesty requests {x}'],
 'Wrong answers only':['Translate this meow, wrong answers only','What did she say? Wrong answers only','Wrong answers only: {x}'],
 'Wait for it':['Wait for the second meow…','Wait for it… {x}','Watch till the end 👀','Don\'t blink: {x}'],
 'Rating':['Rating {x} by how loud Cleo crunches','Cleo rates {x}: 1 to 10 meows','Crunch score: {x}','{x}: meow rating'],
 'Squad':['Your cat could never {x} (dogs approved)','The dogs vs. Cleo: {x}','When the kitten runs the squad','Big dogs, tiny boss: {x}'],
 'Search phrase':['Kitten ASMR: {x}','Calico meowing ASMR: {x}','Rescue kitten ASMR: {x}','Calico kitten {x} ASMR']};
const CHECKS=[
 ['frame','Mid-action macro first frame',12],['sound','Sound starts in the first second',12],['text','Text hook ≤ 8 words, top-middle safe zone',10],
 ['hold','Something happens by 2 seconds',10],['len','Length 15–30 s (or on-purpose 60 s+)',8],['loop','Loop ending (last frame flows to first)',9],
 ['search','Search words in text or caption (kitten ASMR, calico meowing)',7],['q','Comment question in caption',6],['tags','3–5 hashtags',4],
 ['rename','Original sound renamed (e.g. “Cleo crispy meows”)',5],['cover','Series cover mark on the cover',7],['clean','Clean audio (noise reduction done)',10]];
const MIC=['New mic charged and connected','Mic 6–12 in from Cleo','Quiet, soft room (blanket or rug)','Fan, TV, dishwasher off','Recorded 10 s of room tone first','Plain cream or gray background','Phone vertical, lens wiped','Nothing shows address, school, car plates, or mail'];
const SHOTS=['Macro first frame, mid-action','Sound in the first second','Main action 15–30 s (or 60 s+ long ASMR)','Loop ending: end on a frame that matches the start','B-roll extra #1','B-roll extra #2','B-roll extra #3'];
const EDITS=['CapCut: noise reduction on','Cut any silence at the start','Text hook top-middle, not in the bottom 20% or right-side icons','Same series cover mark as last time','Rename the original sound (e.g. “Cleo crispy meows”)','Search words in on-screen text or caption'];
const SLOT_PRESETS=[['Weekday 6–9 PM','19:00'],['11 AM–1 PM','12:00'],['Weekend 9–11 AM','10:00']];
const BLOCKS=[['Night',0,6,'Night'],['Morning',6,11,'Morn'],['Midday',11,14,'Mid'],['Afternoon',14,18,'Aft'],['Evening',18,21,'Eve'],['Late',21,24,'Late']];
const MILESTONES=[2500,5000,10000,100000,1000000];

function defaults(){
 const id=uid;
 const ideas=[
  ['Remake the old 25K meow video: change the angle','Remake','ASMR meow'],['Remake the old 25K meow video: change the length','Remake','ASMR meow'],['Remake the old 25K meow video: change the hook','Remake','ASMR meow'],
  ['Headphones on, crispy meows','One Calico Three Meows','ASMR meow'],['Christmas “It\'s time” cut to wrapping-paper crinkle','','Trend sound'],['One calico, three meows','One Calico Three Meows','ASMR meow'],
  ['Pinned “Ask Cleo anything” video','Cleo Talks Back','ASMR meow'],['Green toy follow-up (2,561 views standout)','','Other'],['Bunny Kicks part 2 (766 views standout)','','Other'],
  ['Taste test with a meow rating','Taste Test','Crunch'],['Squad clip with the dogs or the gummy cat','Squad','Other'],['Monthly growth clip: same spot, same toy','Rescue to Royalty','Other']
 ].map(([text,series,format],i)=>({id:id()+i,text,series,format,theme:'',status:'Idea',star:i<3,created:nowLocal(),photo:null,hook:'',check:null}));
 return {v:1,ideas,videos:[],series:SERIES.map((n,i)=>({id:'s'+i,name:n,mark:['💬','🎧','🍽️','🔁','🐶','👑','🌱'][i],next:1})),
  trends:[{id:id(),name:'Christmas “It\'s time” cut',where:'For You',twist:'Cut to Cleo + wrapping-paper crinkle ASMR',expires:'2026-12-26',created:ymd(new Date())}],
  products:[],followers:[],reviews:[],asks:[],plan:[],mic:{},shots:{},cr:{},active:{},
  settings:{postsPerWeek:5,medianWindow:15,themes:Object.fromEntries(Object.entries(THEME_DAYS).map(([d,v])=>[d,v[0]]))},
  lastBackup:null,starterAdded:false};
}
/* migration v2: Angie's final theme days + 3 starter prompts per theme. Keeps every saved idea, video, plan and setting. */
function migrate(s){s.settings=Object.assign({postsPerWeek:5,medianWindow:15},s.settings||{});
 if((s.themesV||1)<2){s.settings.themes=Object.fromEntries(Object.entries(THEME_DAYS).map(([d,v])=>[d,v[0]]));
  (s.ideas||[]).forEach(i=>{if(i.theme&&i.theme in OLD_THEME_MAP)i.theme=OLD_THEME_MAP[i.theme]});
  const have=new Set((s.ideas||[]).map(i=>i.text));let k=0;
  Object.entries(THEME_PROMPTS).forEach(([th,arr])=>arr.forEach(t=>{if(!have.has(t))(s.ideas=s.ideas||[]).push({id:uid()+'p'+(k++),text:t,series:th==='Mew Monday'?'Cleo Talks Back':'',format:/ASMR|purr|knead|tap/i.test(t)?'ASMR meow':'Other',theme:th,status:'Idea',star:false,created:nowLocal(),photo:null,hook:'',check:null,prompt:true})}));
  s.themesV=2}
 return s}
const fresh=()=>migrate(defaults());
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s&&s.v===1)return migrate(Object.assign(defaults(),s))}catch(e){}return fresh()}
let S=load();try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));return true}catch(e){toast('Phone storage is full. Remove some idea photos or export a backup.');return false}}
function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('show');clearTimeout(t._h);t._h=setTimeout(()=>t.classList.remove('show'),2600)}

/* privacy guard: only "Colorado" is OK for location */
const PRIV=[/\b\d{2,6}\s+[A-Za-z0-9.' ]{2,30}\s(st|street|ave|avenue|rd|road|dr|drive|ln|lane|blvd|ct|court|way|pl|place|cir|circle|pkwy|trl|trail)\b/i,/\b(elementary|middle school|high school|school district)\b/i,/\b\d{5}(-\d{4})?\b(?=.*\b(co|colorado)\b)/i,/\b\d{3}-\d{2}-\d{4}\b/,/\b(routing|account number|ssn|password|passcode)\b/i];
function privacyOK(...texts){const t=texts.join(' ');if(PRIV.some(r=>r.test(t)))return confirm('Privacy check: this looks like an address, a school, or private info. Cleo Studio only keeps "Colorado" as a location, and never passwords or bank/tax info. Save anyway?');return true}

/* ---------- metrics ---------- */
function metrics(v){const views=num(v.views),len=num(v.length),aw=num(v.avgWatch);
 return {views,full:num(v.fullPct),fy:num(v.fyPct),watchRatio:(aw!=null&&len)?aw/len*100:null,
  shares1k:(views&&num(v.shares)!=null)?num(v.shares)/views*1000:null,follows1k:(views&&num(v.follows)!=null)?num(v.follows)/views*1000:null}}
const sortedVideos=()=>[...S.videos].sort((a,b)=>(b.posted||b.created||'').localeCompare(a.posted||a.created||''));
function windowVideos(excludeId){return sortedVideos().filter(v=>num(v.views)!=null&&v.id!==excludeId).slice(0,S.settings.medianWindow)}
function medians(excludeId){const w=windowVideos(excludeId).map(metrics);return {n:w.length,views:median(w.map(m=>m.views)),full:median(w.map(m=>m.full)),follows1k:median(w.map(m=>m.follows1k)),shares1k:median(w.map(m=>m.shares1k)),fy:median(w.map(m=>m.fy)),watchRatio:median(w.map(m=>m.watchRatio))}}
const KEYM=[['views','Views'],['full','Completion %'],['follows1k','Follows/1K']];
function compare(v){const m=metrics(v),md=medians(v.id);if(md.n<3||m.views==null)return {ready:false,m,md};
 const res=KEYM.map(([k,l])=>({k,l,val:m[k],med:md[k],up:(m[k]!=null&&md[k]!=null)?m[k]>md[k]:null}));
 const avail=res.filter(r=>r.up!==null),ups=avail.filter(r=>r.up).length;
 return {ready:true,m,md,res,beat:avail.length>=2?ups>=2:null,ups,avail:avail.length}}
function badges(v){const c=compare(v);if(!c.ready)return num(v.views)==null?'<span class="badge">Add Studio numbers</span>':'<span class="badge">Need 3+ other posts to compare</span>';
 return c.res.map(r=>r.up===null?'':`<span class="badge ${r.up?'up':'down'}">${r.up?'▲':'▼'} ${r.l}</span>`).join('')+(c.beat===true?' <span class="badge up">✓ Beat median</span>':c.beat===false?' <span class="badge down">Below median</span>':'')}

/* ---------- routing ---------- */
const TITLES={home:'👑 Cleo Studio',ideas:'💡 Idea Bank',hooks:'✍️ Hook Generator',film:'🎬 Filming Mode',check:'✅ Check My Draft',plan:'📅 Plan',log:'🎞️ Video Log',times:'⏰ Best Times',series:'📚 Series',review:'📊 Weekly Review',trends:'🔥 Trend Notes',affiliate:'🛍️ Affiliate Notes',milestones:'🏆 Milestones',settings:'⚙️ Settings & About',more:'🐾 More'};
const TABOF={home:'home',ideas:'ideas',hooks:'ideas',log:'log',plan:'plan'};
let params={};
function route(){const [h,q]=(location.hash.slice(1)||'home').split('?');const r=TITLES[h]?h:'home';params=Object.fromEntries(new URLSearchParams(q||''));
 $('#title').textContent=TITLES[r];$$('#tabs a').forEach(a=>a.classList.toggle('on',a.dataset.t===(TABOF[r]||'more')));
 $('#backBtn').hidden=['home','ideas','log','plan','more'].includes(r);
 const app=$('#app');app.onclick=null;app.ontouchstart=null;app.ontouchend=null;app.innerHTML=(SCREENS[r]||SCREENS.home)();bindChips(app);(BIND[r]||(()=>{}))();window.scrollTo(0,0);}
window.addEventListener('hashchange',route);
$('#backBtn').onclick=()=>{history.length>1?history.back():location.hash='#more'};

/* ---------- sheet / chips ---------- */
function openSheet(html,bind){$('#sheetBody').innerHTML=html+'<button type="button" class="full sm" id="sheetClose" style="margin-top:12px">Close</button>';$('#sheet').hidden=false;$('#sheetClose').onclick=closeSheet;bindChips($('#sheetBody'));bind&&bind($('#sheetBody'));const f=$('#sheetBody').querySelector('input,textarea,select');}
function closeSheet(){$('#sheet').hidden=true;$('#sheetBody').innerHTML=''}
$('#sheet').addEventListener('click',e=>{if(e.target.id==='sheet')closeSheet()});
function chips(name,opts,val,multi=false){const vals=multi?(val||[]):[val];return `<div class="chips" data-chips="${name}" data-multi="${multi?1:0}">${opts.map(o=>`<button type="button" class="chip${vals.includes(o)?' on':''}" data-val="${esc(o)}">${esc(o)}</button>`).join('')}</div><input type="hidden" name="${name}" value="${esc(multi?JSON.stringify(vals):(val||''))}">`}
function bindChips(root){root.querySelectorAll('[data-chips]').forEach(g=>{const inp=g.nextElementSibling,multi=g.dataset.multi==='1';g.onclick=e=>{const b=e.target.closest('.chip');if(!b)return;
 if(multi){b.classList.toggle('on');inp.value=JSON.stringify([...g.querySelectorAll('.chip.on')].map(x=>x.dataset.val))}else{const was=b.classList.contains('on');g.querySelectorAll('.chip').forEach(x=>x.classList.remove('on'));if(!was)b.classList.add('on');inp.value=was?'':b.dataset.val}
 inp.dispatchEvent(new Event('change',{bubbles:true}))}})}
const formObj=f=>Object.fromEntries(new FormData(f).entries());
async function copy(t){try{await navigator.clipboard.writeText(t);toast('Copied! 📋')}catch(e){const ta=document.createElement('textarea');ta.value=t;document.body.appendChild(ta);ta.select();try{document.execCommand('copy');toast('Copied! 📋')}catch(_){toast('Copy failed: press and hold to copy')}ta.remove()}}
const seriesNames=()=>S.series.map(s=>s.name);
const themeFor=d=>S.settings.themes[String(d.getDay())]||'';

/* ---------- forms ---------- */
function ideaForm(idea){const i=idea||{text:'',series:'',format:'',theme:'',status:'Idea'};
 openSheet(`<h2>${idea?'Edit idea':'New idea'}</h2><form id="ideaF"><label>Idea (one line)<input name="text" required maxlength="160" value="${esc(i.text)}" placeholder="e.g. Cleo meows at the treat bag"></label>
 <label>Series</label>${chips('series',seriesNames(),i.series)}<label>Format</label>${chips('format',FORMATS,i.format)}<label>Theme day</label>${chips('theme',THEMES,i.theme)}
 <label>Status</label>${chips('status',STATUSES,i.status||'Idea')}
 <label>Reminder photo (optional, stays on this phone)<input type="file" name="photoFile" accept="image/*"></label>${i.photo?`<img class="thumb" src="${i.photo}" alt="idea photo"> <label class="check"><input type="checkbox" name="rmPhoto"> Remove photo</label>`:''}
 <button class="primary full" style="margin-top:12px">Save idea</button></form>`,root=>{
 root.querySelector('#ideaF').onsubmit=async e=>{e.preventDefault();const o=formObj(e.target);if(!o.text.trim())return;if(!privacyOK(o.text))return;
  let photo=i.photo||null;if(o.rmPhoto)photo=null;const file=e.target.photoFile.files[0];if(file)photo=await shrink(file);
  const rec=Object.assign(idea||{id:uid(),created:nowLocal(),star:false,hook:'',check:null},{text:o.text.trim(),series:o.series,format:o.format,theme:o.theme,status:o.status||'Idea',photo});
  if(!idea)S.ideas.unshift(rec);if(save()){closeSheet();toast('Idea saved 💡');route()}}})}
function shrink(file){return new Promise(res=>{const r=new FileReader();r.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,480/Math.max(im.width,im.height));const c=document.createElement('canvas');c.width=im.width*s;c.height=im.height*s;c.getContext('2d').drawImage(im,0,0,c.width,c.height);res(c.toDataURL('image/jpeg',.7))};im.onerror=()=>res(null);im.src=r.result};r.readAsDataURL(file)})}
const VF=[['views','Views'],['likes','Likes'],['comments','Comments'],['shares','Shares'],['saves','Saves'],['follows','New followers'],['avgWatch','Avg watch time (sec)'],['fullPct','Watched full video %'],['fyPct','For You %'],['hold3','3-second hold % (optional)'],['rewatches','Rewatches (optional)']];
function videoForm(v,prefill){const x=v||Object.assign({title:'',posted:nowLocal(),series:'',format:'',hookStyle:'',length:'',sound:'',variable:'None',notes:''},prefill||{});
 openSheet(`<h2>${v?'Edit video':'Log a video'}</h2><form id="vidF"><label>Title / what happens<input name="title" required maxlength="120" value="${esc(x.title)}"></label>
 <label>Posted (date & time)<input type="datetime-local" name="posted" value="${esc(x.posted||'')}"></label><p class="hint">Leave blank if you don't know. Blank dates are left out of Best Times.</p>
 <label>Series</label>${chips('series',seriesNames(),x.series)}<label>Format</label>${chips('format',FORMATS,x.format)}<label>Hook style</label>${chips('hookStyle',HOOK_STYLES,x.hookStyle)}
 <label>Hook text (optional)<input name="hook" maxlength="120" value="${esc(x.hook||'')}"></label>
 <div class="grid2"><div><label>Length (sec)<input name="length" inputmode="decimal" value="${esc(x.length??'')}"></label></div><div><label>Sound name<input name="sound" value="${esc(x.sound||'')}"></label></div></div>
 <label>What changed (test one thing)</label>${chips('variable',VARIABLES,x.variable||'None')}
 <h3>TikTok Studio numbers</h3><p class="hint">In TikTok: Profile → ☰ → TikTok Studio → Analytics → tap this video. Add them 2–3 days after posting. Blank is fine.</p>
 <div class="grid2">${VF.map(([k,l])=>`<div><label>${l}<input name="${k}" inputmode="decimal" value="${esc(x[k]??'')}"></label></div>`).join('')}</div>
 <label>Notes<textarea name="notes" maxlength="500">${esc(x.notes||'')}</textarea></label>
 <button class="primary full" style="margin-top:12px">Save video</button>${v?`<div class="row" style="margin-top:10px"><button type="button" id="vHide" class="sm">${v.hidden?'Show in list':'Hide in app (stays logged)'}</button><button type="button" id="vDel" class="sm danger">Delete</button></div>`:''}</form>`,root=>{
 root.querySelector('#vidF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!privacyOK(o.title,o.notes,o.sound))return;
  for(const [k] of VF.concat([['length']])){if(o[k]!==''&&num(o[k])==null){toast('Numbers only for '+k);return}if(o[k]!=='')o[k]=num(o[k])}
  if(o.fullPct!==''&&(o.fullPct<0||o.fullPct>100)){toast('Watched full % must be 0–100');return}if(o.fyPct!==''&&(o.fyPct<0||o.fyPct>100)){toast('For You % must be 0–100');return}
  const rec=Object.assign(v||{id:uid(),created:nowLocal(),hidden:false,check:x.check||null,ideaId:x.ideaId||null},o);if(!v)S.videos.push(rec);
  if(save()){closeSheet();toast('Video saved 🎞️');route()}};
 const del=root.querySelector('#vDel');if(del)del.onclick=()=>{if(confirm('Delete this video from the log? Tip: hiding keeps it for your medians.')){S.videos=S.videos.filter(z=>z!==v);S.plan.forEach(p=>{if(p.videoId===v.id)p.videoId=null});save();closeSheet();route()}};
 const hid=root.querySelector('#vHide');if(hid)hid.onclick=()=>{v.hidden=!v.hidden;save();closeSheet();route()}})}

/* ---------- screens ---------- */
const SCREENS={},BIND={};
SCREENS.home=()=>{const d=new Date(),th=themeFor(d);const next=S.plan.filter(p=>!p.posted&&p.date>=ymd(d)).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time))[0];
 const f=latestFollowers(),goal=MILESTONES.find(m=>m>(f||0))||1e6;
 const needNums=S.videos.filter(v=>num(v.views)==null&&v.posted&&(Date.now()-parseLocal(v.posted))>2*864e5).length;
 const bk=S.lastBackup?Math.floor((Date.now()-new Date(S.lastBackup))/864e5):null;const hasData=S.videos.length||S.followers.length||S.plan.length;
 const nudge=needNums?`📝 Add Studio numbers for ${needNums} video${needNums>1?'s':''} (posted 2+ days ago). <a href="#log">Open log</a>`:(hasData&&(bk===null||bk>7))?`💾 ${bk===null?'No backup yet.':'Backup is '+bk+' days old.'} <a href="#settings">Back up now</a>`:'';
 return `<div class="card"><b>Hi there 👑</b><div>${d.toLocaleDateString('en-US',{weekday:'long',month:'long',day:'numeric'})}</div>${th?`<div style="margin-top:6px"><b>Today: ${esc(th)}</b><div class="hint">${esc(themeDesc(th))}</div><a href="#ideas?th=${encodeURIComponent(th)}">💡 ${esc(th)} ideas</a></div>`:''}</div>
 <div class="grid2"><button class="big" id="hLog"><span>➕</span>Log a Video</button><button class="big" id="hIdea"><span>💡</span>New Idea</button>
 <a class="big" href="#film"><span>🎬</span>Filming Mode</a><a class="big" href="#check"><span>✅</span>Check My Draft</a><a class="big" href="#plan"><span>📅</span>Plan</a><a class="big" href="#review"><span>📊</span>Weekly Review</a></div>
 <div class="card"><h3 style="margin-top:0">Next post</h3>${next?`<div><b>${esc(planText(next))}</b></div><div class="hint">${fmtDate(next.date+'T'+next.time)}</div><button class="primary full" id="hPosted" data-id="${next.id}" style="margin-top:8px">Mark posted</button>`:'<p class="hint">Nothing planned yet.</p><a class="btn full" href="#plan">Plan a post</a>'}</div>
 ${nudge?`<div class="card">${nudge}</div>`:''}
 <div class="card"><h3 style="margin-top:0">Road to ${fmtN(goal)} 🏆</h3><div class="bar"><i style="width:${Math.min(100,(f||0)/goal*100)}%"></i></div><p class="hint">${f?fmtN(f)+' followers logged':'Log followers in Milestones'} · 10K unlocks Creator Rewards eligibility checks</p><a href="#milestones">Milestones</a></div>`};
BIND.home=()=>{$('#hLog').onclick=()=>videoForm();$('#hIdea').onclick=()=>ideaForm();const p=$('#hPosted');if(p)p.onclick=()=>markPosted(p.dataset.id)};

SCREENS.more=()=>`<div class="grid2">${[['hooks','✍️','Hook Generator'],['film','🎬','Filming Mode'],['check','✅','Check My Draft'],['times','⏰','Best Times'],['series','📚','Series'],['review','📊','Weekly Review'],['trends','🔥','Trend Notes'],['affiliate','🛍️','Affiliate Notes'],['milestones','🏆','Milestones'],['settings','⚙️','Settings & About']].map(([h,i,l])=>`<a class="big" href="#${h}"><span>${i}</span>${l}</a>`).join('')}</div>`;

/* Ideas */
SCREENS.ideas=()=>{const f=params.f||'Open',th=params.th||'';const list=S.ideas.filter(i=>(f==='All'||(f==='Open'&&i.status!=='Posted')||(f==='Starred'&&i.star)||i.status===f)&&(!th||i.theme===th));
 return `<div class="row"><button class="primary" id="iNew">➕ New idea</button><button id="iCom">💬 From a comment</button></div>
 <div class="chips" style="margin-top:10px">${['Open','Starred',...STATUSES,'All'].map(x=>`<a class="chip${x===f?' on':''}" href="#ideas?f=${x}${th?'&th='+encodeURIComponent(th):''}" style="text-decoration:none">${x}</a>`).join('')}</div>
 <div class="chips"><a class="chip${!th?' on':''}" href="#ideas?f=${f}" style="text-decoration:none">All themes</a>${THEMES.map(t=>`<a class="chip${t===th?' on':''}" href="#ideas?f=${f}&th=${encodeURIComponent(t)}" style="text-decoration:none">${esc(t)}</a>`).join('')}</div>${th?`<p class="hint"><b>${esc(th)}</b>: ${esc(themeDesc(th))}</p>`:''}<p class="hint">Swipe an idea left (or tap ➡️) to move it to the next step.</p>
 <ul class="list">${list.map(i=>`<li data-id="${i.id}" class="idea"><div class="li-head"><div>${i.photo?`<img class="thumb" src="${i.photo}" alt="">`:''}<b>${esc(i.text)}</b></div><button class="star" data-star="${i.id}" aria-label="star">${i.star?'⭐':'☆'}</button></div>
 <div>${[i.status,i.series,i.format,i.theme].filter(Boolean).map(x=>`<span class="badge">${esc(x)}</span>`).join('')}${i.check?`<span class="badge">Stay Score ${i.check.score}</span>`:''}</div>${i.hook?`<div class="hint">Hook: ${esc(i.hook)}</div>`:''}
 <div class="row" style="margin-top:8px">${i.status!=='Posted'?`<button class="sm" data-next="${i.id}">➡️ ${STATUSES[STATUSES.indexOf(i.status)+1]}</button>`:''}<a class="btn sm" href="#hooks?idea=${i.id}">✍️ Hook</a><a class="btn sm" href="#check?idea=${i.id}">✅ Check</a><button class="sm" data-edit="${i.id}">Edit</button><button class="sm danger" data-del="${i.id}">🗑</button></div></li>`).join('')||'<li>No ideas here yet.</li>'}</ul>`};
function nextStatus(i){const n=STATUSES[STATUSES.indexOf(i.status)+1];if(!n)return;i.status=n;save();toast(`Moved to ${n}`);if(n==='Posted'&&confirm('Log this as a posted video now?'))videoForm(null,{title:i.text,series:i.series,format:i.format,hook:i.hook,check:i.check,ideaId:i.id});else route()}
BIND.ideas=()=>{$('#iNew').onclick=()=>ideaForm();$('#iCom').onclick=commentForm;const app=$('#app');
 app.onclick=e=>{const t=e.target.closest('button');if(!t)return;const g=a=>S.ideas.find(i=>i.id===t.dataset[a]);
  if(t.dataset.star){const i=g('star');i.star=!i.star;save();route()}else if(t.dataset.next)nextStatus(g('next'));else if(t.dataset.edit)ideaForm(g('edit'));
  else if(t.dataset.del&&confirm('Delete this idea?')){S.ideas=S.ideas.filter(i=>i.id!==t.dataset.del);save();route()}};
 let sx=0,sy=0,el=null;app.ontouchstart=e=>{el=e.target.closest('li.idea');sx=e.touches[0].clientX;sy=e.touches[0].clientY};
 app.ontouchend=e=>{if(!el)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;if(dx<-70&&Math.abs(dy)<40){const i=S.ideas.find(z=>z.id===el.dataset.id);if(i)nextStatus(i)}el=null}};
function commentForm(){const s=S.series.find(x=>x.name==='Cleo Talks Back');
 openSheet(`<h2>💬 From a comment</h2><form id="cF"><label>Paste the comment<textarea name="c" required maxlength="300"></textarea></label><p class="hint">Makes “Cleo Talks Back #${s?s.next:1}” and adds it to the Ask Cleo queue.</p><button class="primary full">Make idea</button></form>`,r=>{
 r.querySelector('#cF').onsubmit=e=>{e.preventDefault();const c=formObj(e.target).c.trim();if(!c||!privacyOK(c))return;const n=s?s.next++:1;
  S.ideas.unshift({id:uid(),text:`Cleo Talks Back #${n}: ${c.slice(0,120)}`,series:'Cleo Talks Back',format:'ASMR meow',theme:'Mew Monday',status:'Idea',star:true,created:nowLocal(),photo:null,hook:'',check:null});
  S.asks.unshift({id:uid(),text:c,n,done:false,created:nowLocal()});save();closeSheet();toast(`Cleo Talks Back #${n} added`);route()}})}

/* Hooks */
function genHooks(style,x,n){const fill=t=>t.replace('{x}',x||'the treat bag').replace('{n}',n);const own=(TEMPLATES[style]||[]).map(t=>({style,t:fill(t)}));
 const others=Object.entries(TEMPLATES).filter(([k])=>k!==style).flatMap(([k,a])=>a.map(t=>({style:k,t:fill(t)})));
 for(let i=others.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[others[i],others[j]]=[others[j],others[i]]}
 return own.sort(()=>Math.random()-.5).slice(0,4).concat(others).slice(0,5)}
const words=t=>t.replace(/[^\p{L}\p{N}'#]+/gu,' ').trim().split(/\s+/).filter(Boolean).length;
function hookStats(){const vs=S.videos.filter(v=>v.hookStyle&&num(v.views)!=null);if(S.videos.filter(v=>num(v.views)!=null).length<10)return null;
 const by={};vs.forEach(v=>{const c=compare(v);if(c.beat==null)return;(by[v.hookStyle]=by[v.hookStyle]||{n:0,b:0}).n++;if(c.beat)by[v.hookStyle].b++});return by}
SCREENS.hooks=()=>{const idea=S.ideas.find(i=>i.id===params.idea);const subj=idea?idea.text.replace(/^Cleo Talks Back #\d+:\s*/,'').toLowerCase().split(/\s+/).slice(0,5).join(' '):'';
 const st=hookStats();const tsn=S.series.find(s=>s.name===(idea&&idea.series))||S.series[0];
 return `<div class="card"><label>Idea</label><select id="hIdeaSel"><option value="">(no idea picked)</option>${S.ideas.filter(i=>i.status!=='Posted').map(i=>`<option value="${i.id}"${idea&&idea.id===i.id?' selected':''}>${esc(i.text.slice(0,60))}</option>`).join('')}</select>
 <label>What happens (a few words)<input id="hSubj" value="${esc(subj)}" placeholder="e.g. the treat bag"></label><label>Hook style</label>${chips('hstyle',HOOK_STYLES,params.style||'POV')}
 <button class="primary full" id="hGen" style="margin-top:10px">✨ Give me 5 hooks</button></div><div id="hOut"></div>
 <div class="card"><h3 style="margin-top:0">🗓️ Theme day prompts</h3>${chips('hth',THEMES,themeFor(new Date()))}<div id="thP"></div></div>
<div class="card"><h3 style="margin-top:0">Caption builder</h3><label>Hook<input id="cHook" value="${esc(idea&&idea.hook||'')}"></label><label>Search phrase</label>${chips('cs',SEARCH,'kitten ASMR')}<label>Comment question</label>${chips('cq',QUESTIONS,QUESTIONS[0])}
 <label>Hashtags (pick 3–5)</label>${chips('ct',TAGS,['#kittenasmr','#calico','#cattok'],true)}<p id="cWarn" class="hint"></p>
 <div class="row"><button id="cCap" class="sm">📋 Copy caption</button><button id="cTags" class="sm">📋 Copy hashtags</button><button id="cHk" class="sm">📋 Copy hook</button></div>${idea?'<button id="cSave" class="sm full" style="margin-top:8px">💾 Save hook to idea</button>':''}
 <p class="hint">Copy only. Cleo Studio never opens or posts to TikTok.</p></div>
 <div class="card"><h3 style="margin-top:0">Which hook style wins?</h3>${st?Object.entries(st).sort((a,b)=>b[1].b/b[1].n-a[1].b/a[1].n).map(([k,o])=>`<div>${esc(k)}: <b>${o.b} of ${o.n}</b> beat your median</div>`).join('')||'<p class="hint">Tag hook styles in your Video Log to see this.</p>':'<p class="hint">Shows up after 10 logged posts with Studio numbers.</p>'}</div>`};
BIND.hooks=()=>{bindChips($('#app'));const idea=S.ideas.find(i=>i.id===params.idea);
 $('#hIdeaSel').onchange=e=>{location.hash='#hooks'+(e.target.value?'?idea='+e.target.value:'')};
 const gen=()=>{const style=$('[name=hstyle]').value||'POV';const s=S.series.find(z=>z.name===(idea&&idea.series))||S.series.find(z=>z.name==='Cleo Talks Back');
  const hs=genHooks(style,$('#hSubj').value.trim(),s?s.next:1);
  $('#hOut').innerHTML=hs.map(h=>{const w=words(h.t);return `<div class="hookopt"><b>${esc(h.t)}</b><div class="hint">${esc(h.style)} · ${w} words ${w>8?'<span class="warn">· over 8 words: shorten</span>':w>6?'· cover text: aim 3–6 words':'<span class="good">· good length</span>'}</div><div class="row"><button class="sm" data-copy="${esc(h.t)}">📋 Copy</button><button class="sm" data-use="${esc(h.t)}">Use in caption</button></div></div>`}).join('')+'<p class="hint">Tip: put a search phrase (kitten ASMR, calico meowing, rescue kitten) in the on-screen text or caption.</p>'};
 const tp=()=>{const t=$('[name=hth]').value;$('#thP').innerHTML=t?`<p class="hint">${esc(themeDesc(t))}</p>`+(THEME_PROMPTS[t]||[]).map(x=>`<div class="hookopt">${esc(x)}<div class="row" style="margin-top:6px"><button class="sm" data-subj="${esc(x)}">Use for hooks</button><button class="sm" data-addidea="${esc(x)}" data-th="${esc(t)}">➕ Add to ideas</button></div></div>`).join(''):''};
 $('[name=hth]').addEventListener('change',tp);tp();
 $('#thP').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.subj){$('#hSubj').value=b.dataset.subj.toLowerCase().split(/\s+/).slice(0,5).join(' ');toast('Ready: tap “Give me 5 hooks”');window.scrollTo(0,0)}
  if(b.dataset.addidea){if(S.ideas.some(i=>i.text===b.dataset.addidea&&i.status!=='Posted')){toast('Already in your Idea Bank');return}S.ideas.unshift({id:uid(),text:b.dataset.addidea,series:'',format:'',theme:b.dataset.th,status:'Idea',star:false,created:nowLocal(),photo:null,hook:'',check:null});save();toast('Added to Idea Bank 💡')}};
 $('#hGen').onclick=gen;$('#hOut').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.copy)copy(b.dataset.copy);if(b.dataset.use){$('#cHook').value=b.dataset.use;toast('Added to caption builder')}};
 const tags=()=>JSON.parse($('[name=ct]').value||'[]');const cap=()=>[$('#cHook').value.trim(),$('[name=cs]').value?`${$('[name=cs]').value} 🐾`:'',$('[name=cq]').value,tags().join(' ')].filter(Boolean).join('\n');
 const tw=()=>{const n=tags().length;$('#cWarn').innerHTML=n<3||n>5?`<span class="warn">${n} hashtags picked: aim for 3–5</span>`:`${n} hashtags ✓`};$('[name=ct]').addEventListener('change',tw);tw();
 $('#cCap').onclick=()=>copy(cap());$('#cTags').onclick=()=>copy(tags().join(' '));$('#cHk').onclick=()=>copy($('#cHook').value);
 const sv=$('#cSave');if(sv)sv.onclick=()=>{idea.hook=$('#cHook').value.trim();save();toast('Hook saved to idea')}};

/* Filming */
SCREENS.film=()=>{const idea=S.ideas.find(i=>i.id===params.idea);const shots=S.shots[idea?idea.id:'_']||{};
 return `<div class="card"><h3 style="margin-top:0">🎙️ Mic & room checklist</h3>${MIC.map((m,i)=>`<label class="check${S.mic[i]?' done':''}"><input type="checkbox" data-mic="${i}"${S.mic[i]?' checked':''}> ${esc(m)}</label>`).join('')}
 <button class="sm full" id="micReset">↺ New session (clear ticks)</button></div>
 <div class="card"><h3 style="margin-top:0">⏱️ Timers</h3><div class="score" id="tDisp">0:00</div><div class="grid3"><button data-t="10">Room tone 10 s</button><button data-t="15">15 s</button><button data-t="30">30 s</button><button data-t="60">60 s</button><button id="tStop">Stop</button></div></div>
 <div class="card"><h3 style="margin-top:0">🎬 Shot list</h3><select id="fIdea"><option value="">(general shoot)</option>${S.ideas.filter(i=>i.status!=='Posted').map(i=>`<option value="${i.id}"${idea&&idea.id===i.id?' selected':''}>${esc(i.text.slice(0,60))}</option>`).join('')}</select>
 ${SHOTS.map((s,i)=>`<div class="check${shots[i]?' done':''}"><span style="flex:1">${esc(s)}</span><button class="sm${shots[i]?' primary':''}" data-shot="${i}">${shots[i]?'✓ Got it':'Got it'}</button></div>`).join('')}
 ${idea&&idea.status==='Idea'?'<button class="primary full" id="fDone">Mark idea as Filmed</button>':''}</div>
 <div class="card"><h3 style="margin-top:0">✂️ Edit reminders (CapCut)</h3><ul>${EDITS.map(e=>`<li>${esc(e)}</li>`).join('')}</ul></div>`};
let timerH=null;
BIND.film=()=>{const app=$('#app');const idea=S.ideas.find(i=>i.id===params.idea);
 app.querySelectorAll('[data-mic]').forEach(c=>c.onchange=()=>{S.mic[c.dataset.mic]=c.checked;c.parentElement.classList.toggle('done',c.checked);save()});
 $('#micReset').onclick=()=>{S.mic={};S.shots={};save();route()};$('#fIdea').onchange=e=>location.hash='#film'+(e.target.value?'?idea='+e.target.value:'');
 app.querySelectorAll('[data-shot]').forEach(b=>b.onclick=()=>{const k=idea?idea.id:'_';S.shots[k]=S.shots[k]||{};S.shots[k][b.dataset.shot]=!S.shots[k][b.dataset.shot];save();route()});
 const fd=$('#fDone');if(fd)fd.onclick=()=>{idea.status='Filmed';save();toast('Marked Filmed 🎬');route()};
 const disp=$('#tDisp');app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{clearInterval(timerH);let left=+b.dataset.t;const show=()=>disp.textContent=`${Math.floor(left/60)}:${pad(left%60)}`;show();
  timerH=setInterval(()=>{left--;show();if(left<=0){clearInterval(timerH);disp.textContent='Done ✓';if(navigator.vibrate)navigator.vibrate(300)}},1000)});
 $('#tStop').onclick=()=>{clearInterval(timerH);disp.textContent='0:00'}};

/* Stay Score */
function learnedWeights(){const vs=S.videos.filter(v=>v.check&&v.check.items);const out={};let used=0;
 CHECKS.forEach(([k,,w])=>{const withK=vs.filter(v=>v.check.items[k]).map(compare).filter(c=>c.beat!=null);if(withK.length>=3){const rate=withK.filter(c=>c.beat).length/withK.length;out[k]=w*(0.75+0.5*rate);used=Math.max(used,withK.length)}else out[k]=w});return {w:out,used}}
function stayScore(items){const {w}=learnedWeights();const tot=CHECKS.reduce((a,[k])=>a+w[k],0);const got=CHECKS.reduce((a,[k])=>a+(items[k]?w[k]:0),0);return Math.round(got/tot*100)}
SCREENS.check=()=>{const idea=S.ideas.find(i=>i.id===params.idea);const items=(idea&&idea.check&&idea.check.items)||{};const lw=learnedWeights();
 return `<div class="card"><label>Draft for</label><select id="cIdea"><option value="">(quick check, not saved)</option>${S.ideas.filter(i=>i.status!=='Posted').map(i=>`<option value="${i.id}"${idea&&idea.id===i.id?' selected':''}>${esc(i.text.slice(0,60))}</option>`).join('')}</select></div>
 <div class="card"><div class="score" id="sc">0</div><p style="text-align:center;margin:0" class="hint"><b>Stay Score</b>: a checklist guess, not TikTok's prediction.</p><div id="fixes"></div><div id="similar"></div></div>
 ${CHECKS.map(([k,l])=>`<label class="check${items[k]?' done':''}"><input type="checkbox" data-k="${k}"${items[k]?' checked':''}> ${esc(l)}</label>`).join('')}
 ${idea?'<button class="primary full" id="cSaveS" style="margin-top:10px">💾 Save score to idea</button>':''}
 <p class="hint">${lw.used?`Weights gently adjusted from up to ${lw.used} of your logged posts (items that showed up in your winners count a bit more).`:'Weights adjust gently once you have 3+ logged posts that used this checklist.'}</p>`};
BIND.check=()=>{const idea=S.ideas.find(i=>i.id===params.idea);$('#cIdea').onchange=e=>location.hash='#check'+(e.target.value?'?idea='+e.target.value:'');
 const items=()=>Object.fromEntries($$('[data-k]').map(c=>[c.dataset.k,c.checked]));const {w}=learnedWeights();
 const upd=()=>{const it=items(),s=stayScore(it);$('#sc').textContent=s;$$('[data-k]').forEach(c=>c.parentElement.classList.toggle('done',c.checked));
  const fx=CHECKS.filter(([k])=>!it[k]).sort((a,b)=>w[b[0]]-w[a[0]]).slice(0,2);$('#fixes').innerHTML=fx.length?'<b>Top fixes:</b><ol>'+fx.map(f=>`<li>${esc(f[1])}</li>`).join('')+'</ol>':'<p class="good">Everything ticked! 🎉</p>';
  const sim=S.videos.filter(v=>v.check&&Math.abs(v.check.score-s)<=10).map(compare).filter(c=>c.beat!=null);
  $('#similar').innerHTML=sim.length?`<p class="hint">Past posts with similar scores: ${sim.filter(c=>c.beat).length} of ${sim.length} beat your median.</p>`:'<p class="hint">No past posts with a similar score yet.</p>'};
 $$('[data-k]').forEach(c=>c.onchange=upd);upd();const sv=$('#cSaveS');if(sv)sv.onclick=()=>{idea.check={items:items(),score:stayScore(items())};save();toast('Stay Score saved ✅')}};

/* Plan */
function weekStart(d){const x=new Date(d);x.setHours(0,0,0,0);const k=(x.getDay()+6)%7;x.setDate(x.getDate()-k);return x}
function planText(p){const i=S.ideas.find(z=>z.id===p.ideaId);return i?i.text:(p.text||'Post')}
function bestSlotTime(){const b=bestSlot();if(!b)return null;const blk=BLOCKS[b.blk];return {label:`${DAYS[b.day]} ${blk[0]}`,time:`${pad(Math.min(blk[1]+1,23))}:00`}}
SCREENS.plan=()=>{const off=+(params.w||0);const ws=weekStart(new Date());ws.setDate(ws.getDate()+off*7);const days=[...Array(7)].map((_,i)=>{const d=new Date(ws);d.setDate(d.getDate()+i);return d});
 const inWeek=S.plan.filter(p=>p.date>=ymd(days[0])&&p.date<=ymd(days[6]));const tgt=S.settings.postsPerWeek;
 return `<div class="row"><a class="btn sm" href="#plan?w=${off-1}">‹ Prev</a><b style="text-align:center">Week of ${days[0].toLocaleDateString('en-US',{month:'short',day:'numeric'})}</b><a class="btn sm" href="#plan?w=${off+1}">Next ›</a></div>
 <div class="card"><b>${inWeek.length} of ${tgt} posts planned</b> <span class="hint">(aim 4–7 a week)</span><div class="bar" style="margin-top:6px"><i style="width:${Math.min(100,inWeek.length/tgt*100)}%"></i></div>${inWeek.length>7?'<p class="warn">More than 7 this week: quality over quantity.</p>':''}</div>
 ${days.map(d=>{const ds=ymd(d),items=inWeek.filter(p=>p.date===ds).sort((a,b)=>a.time.localeCompare(b.time)),th=themeFor(d);
  return `<div class="card"><div class="li-head"><b>${d.toLocaleDateString('en-US',{weekday:'long',month:'short',day:'numeric'})}</b><span class="badge">${esc(th||'')}</span></div>${th&&themeDesc(th)?`<div class="hint">${esc(themeDesc(th))}</div>`:''}
  ${items.map(p=>`<div class="hookopt"><b>${esc(fmtTime(p.time))}</b> · ${esc(planText(p))}${p.variable&&p.variable!=='None'?` <span class="badge">Testing: ${esc(p.variable)}</span>`:''}${p.posted?' <span class="badge up">Posted ✓</span>':''}
  <div class="row" style="margin-top:6px">${p.posted?'':`<button class="sm primary" data-post="${p.id}">Mark posted</button>`}<button class="sm danger" data-rm="${p.id}">Remove</button></div></div>`).join('')}
  <button class="sm full" data-add="${ds}">➕ Add post</button></div>`}).join('')}
 <p class="hint">Planning only. Post from your own phone in TikTok. Cleo Studio never posts or schedules on TikTok.</p>`};
const fmtTime=t=>{const [h,m]=t.split(':').map(Number);return new Date(2000,0,1,h,m).toLocaleTimeString('en-US',{hour:'numeric',minute:'2-digit'})};
function planForm(ds){const d=parseLocal(ds);const weekend=d.getDay()===0||d.getDay()===6;const bs=bestSlotTime();const def=weekend?'10:00':'19:00';
 const opts=S.ideas.filter(i=>i.status!=='Posted');
 openSheet(`<h2>Add post · ${d.toLocaleDateString('en-US',{weekday:'short',month:'short',day:'numeric'})}</h2><form id="pF">${themeFor(d)?`<p><b>${esc(themeFor(d))}</b>: <span class="hint">${esc(themeDesc(themeFor(d)))}</span></p>`:''}<label>Idea</label><select name="ideaId"><option value="">(type one below)</option>${[...opts].sort((a,b)=>(b.theme===themeFor(d))-(a.theme===themeFor(d))).map(i=>`<option value="${i.id}">${esc(i.text.slice(0,70))}</option>`).join('')}</select>
 <label>…or new idea text<input name="text" maxlength="160"></label><label>Time</label><div class="chips">${SLOT_PRESETS.map(([l,t])=>`<button type="button" class="chip" data-time="${t}">${l}</button>`).join('')}${bs?`<button type="button" class="chip" data-time="${bs.time}">⭐ Your best: ${esc(bs.label)}</button>`:''}</div>
 <input type="time" name="time" value="${def}" required><p class="hint">Suggested MT test windows: weekdays 6–9 PM, 11 AM–1 PM, weekends 9–11 AM. Your own data takes over in Best Times.</p>
 <label>Test mode: what's different this time?</label>${chips('variable',VARIABLES,'None')}<p class="hint">Change only one thing at a time so you know what worked.</p>
 <button class="primary full">Add to plan</button></form>`,r=>{r.querySelectorAll('[data-time]').forEach(b=>b.onclick=()=>{r.querySelector('[name=time]').value=b.dataset.time});
 r.querySelector('#pF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!o.ideaId&&!o.text.trim()){toast('Pick an idea or type one');return}if(!privacyOK(o.text))return;
  const same=S.plan.filter(p=>p.date===ds).map(p=>Math.abs(parseLocal(ds+'T'+p.time)-parseLocal(ds+'T'+o.time))/36e5).filter(h=>h<4);
  if(same.length&&!confirm('Another post that day is less than 4 hours away. Space same-day posts 4–6 hours apart. Add anyway?'))return;
  let ideaId=o.ideaId;if(!ideaId){const i={id:uid(),text:o.text.trim(),series:'',format:'',theme:themeFor(d),status:'Idea',star:false,created:nowLocal(),photo:null,hook:'',check:null};S.ideas.unshift(i);ideaId=i.id}
  S.plan.push({id:uid(),date:ds,time:o.time,ideaId,variable:o.variable||'None',posted:false,videoId:null});save();closeSheet();toast('Added to plan 📅');route()}})}
function markPosted(pid){const p=S.plan.find(x=>x.id===pid);if(!p)return;const i=S.ideas.find(z=>z.id===p.ideaId);p.posted=true;if(i)i.status='Posted';
 const v={id:uid(),created:nowLocal(),hidden:false,title:planText(p),posted:p.date+'T'+p.time,series:i?i.series:'',format:i?i.format:'',hookStyle:'',hook:i?i.hook:'',length:'',sound:'',variable:p.variable||'None',notes:'',check:i?i.check:null,ideaId:p.ideaId};
 S.videos.push(v);p.videoId=v.id;save();toast('Logged! Add Studio numbers in 2–3 days 📝');route()}
BIND.plan=()=>{$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;if(b.dataset.add)planForm(b.dataset.add);if(b.dataset.post)markPosted(b.dataset.post);
 if(b.dataset.rm&&confirm('Remove from plan? (The idea stays in your Idea Bank.)')){S.plan=S.plan.filter(p=>p.id!==b.dataset.rm);save();route()}}};

/* Log */
SCREENS.log=()=>{const md=medians();const show=params.hidden==='1';const list=sortedVideos().filter(v=>show||!v.hidden);
 return `<div class="row"><button class="primary" id="lNew">➕ Log a video</button>${S.starterAdded?'':'<button id="lStart">Add starter rows</button>'}</div>
 <div class="card"><b>Your median (last ${S.settings.medianWindow} with numbers, n=${md.n})</b><div>Views ${fmtN(md.views)} · Completion ${fmtN(md.full,1)}% · Follows/1K ${fmtN(md.follows1k,1)} · Shares/1K ${fmtN(md.shares1k,1)}</div>
 <p class="hint">A video “beats median” when it's above on 2 of 3: views, completion %, follows per 1K. Reference: the 25K ASMR meow video was deleted, so it's kept as a format to remake (see Ideas), not a row.</p></div>
 <a class="chip${show?' on':''}" style="text-decoration:none;display:inline-block" href="#log${show?'':'?hidden=1'}">${show?'Showing hidden too':'Show hidden'}</a>
 <ul class="list">${list.map(v=>{const m=metrics(v);return `<li class="${v.hidden?'muted':''}"><div class="li-head"><b>${esc(v.title)}</b><button class="sm" data-edit="${v.id}">Edit</button></div>
 <div class="hint">${fmtDate(v.posted)}${v.series?' · '+esc(v.series):''}${v.hookStyle?' · '+esc(v.hookStyle):''}${v.variable&&v.variable!=='None'?' · tested '+esc(v.variable):''}</div>
 <div>👁 ${fmtN(m.views)} · ✅ ${fmtN(m.full,1)}% · 🔁 ${fmtN(m.shares1k,1)}/1K · ➕ ${fmtN(m.follows1k,1)}/1K${m.watchRatio!=null?` · ⏱ ${fmtN(m.watchRatio)}% of length`:''}${m.fy!=null?` · FY ${fmtN(m.fy)}%`:''}</div><div>${badges(v)}</div></li>`}).join('')||'<li>No videos logged yet. Tap “Log a video”.</li>'}</ul>
 <p class="hint">Don't delete flops on TikTok: keep them public. In here you can hide them, and they still count in your medians.</p>`};
BIND.log=()=>{$('#lNew').onclick=()=>videoForm();const st=$('#lStart');if(st)st.onclick=()=>{
 S.videos.push({id:uid(),created:nowLocal(),hidden:false,title:'Green toy',posted:'',series:'',format:'Other',hookStyle:'',length:'',sound:'',variable:'None',views:2561,notes:'Starter row: standout. Add date and Studio numbers if you have them.'},
  {id:uid(),created:nowLocal(),hidden:false,title:'Bunny Kicks',posted:'',series:'',format:'Other',hookStyle:'',length:'',sound:'',variable:'None',views:766,notes:'Starter row: standout. Add date and Studio numbers if you have them.'});
 S.starterAdded=true;save();toast('Added Green toy & Bunny Kicks. Add your recent videos (~300–490 views) too');route()};
 $('#app').querySelectorAll('[data-edit]').forEach(b=>b.onclick=()=>videoForm(S.videos.find(v=>v.id===b.dataset.edit)))};

/* Best times */
function cellKey(d){const h=d.getHours();return `${d.getDay()}-${BLOCKS.findIndex(b=>h>=b[1]&&h<b[2])}`}
function timeGrid(metric){const g={};S.videos.forEach(v=>{const d=parseLocal(v.posted);if(!d||!v.posted.includes('T'))return;const m=metrics(v)[metric];if(m==null)return;(g[cellKey(d)]=g[cellKey(d)]||[]).push(m)});return g}
function bestSlot(metric='views'){const g=timeGrid(metric);let best=null;Object.entries(g).forEach(([k,a])=>{if(a.length<3)return;const md=median(a);if(!best||md>best.md){const [day,blk]=k.split('-').map(Number);best={day,blk,md,n:a.length}}});return best}
SCREENS.times=()=>{const metric=params.m||'views';const g=timeGrid(metric);const vals=Object.values(g).filter(a=>a.length>=3).map(median);const max=Math.max(1,...vals);const b=bestSlot(metric);const order=[1,2,3,4,5,6,0];
 return `<div class="chips">${[['views','Median views'],['follows1k','Follows per 1K']].map(([k,l])=>`<a class="chip${k===metric?' on':''}" style="text-decoration:none" href="#times?m=${k}">${l}</a>`).join('')}</div>
 <div class="card">${b?`<b>Your best slot so far: ${DAYS[b.day]} ${BLOCKS[b.blk][0]} (${BLOCKS[b.blk][1]}:00–${BLOCKS[b.blk][2]}:00)</b> · median ${fmtN(b.md,metric==='views'?0:1)} from ${b.n} posts`:'<b>Not enough data yet.</b> A time slot needs 3+ posts with Studio numbers before it counts.'}</div>
 <table class="heat"><tr><th></th>${BLOCKS.map(x=>`<th>${x[3]}</th>`).join('')}</tr>${order.map(d=>`<tr><th>${DAYS[d]}</th>${BLOCKS.map((_,bi)=>{const a=g[`${d}-${bi}`]||[];const ok=a.length>=3;const md=ok?median(a):null;const act=S.active[`${d}-${bi}`];
  return `<td data-cell="${d}-${bi}" style="${ok?`background:rgba(142,114,201,${.15+.6*md/max})`:''}">${ok?`<b>${fmtN(md,metric==='views'?0:1)}</b>`:a.length?`<span class="hint">n=${a.length}</span>`:'·'}${act?'<div>★</div>':''}</td>`}).join('')}</tr>`).join('')}</table>
 <p class="hint">Times are your phone's local time (MT). Tap a cell to mark ★ when TikTok Studio → Followers shows your followers are active then. Only your own logged posts are used, no outside data.</p>`};
BIND.times=()=>{$('#app').querySelectorAll('[data-cell]').forEach(c=>c.onclick=()=>{const k=c.dataset.cell;S.active[k]=!S.active[k];save();route()})};

/* Series */
function seriesStatus(name){const vs=S.videos.filter(v=>v.series===name&&num(v.views)!=null);const md=medians();if(vs.length<3||md.n<3)return {vs,label:vs.length<3?`${vs.length} of 3 posts to judge`:'Need more posts overall'};
 const ms=vs.map(metrics);const sm={views:median(ms.map(m=>m.views)),full:median(ms.map(m=>m.full)),follows1k:median(ms.map(m=>m.follows1k))};
 const ups=KEYM.filter(([k])=>sm[k]!=null&&md[k]!=null&&sm[k]>md[k]).length;return {vs,works:ups>=2,label:ups>=2?'⭐ Keep making':'Rethink: try one change'}}
SCREENS.series=()=>`<button class="primary full" id="sNew">➕ New series</button>${S.series.map(s=>{const st=seriesStatus(s.name);const all=S.videos.filter(v=>v.series===s.name);
 return `<div class="card"><div class="li-head"><b>${esc(s.mark)} ${esc(s.name)}</b><span class="badge ${st.works?'up':''}">${esc(st.label)}</span></div><div class="hint">Next episode: #${s.next} · ${all.length} logged</div>
 ${all.slice(-5).reverse().map(v=>`<div class="hint">• ${esc(v.title)}: ${fmtN(num(v.views))} views</div>`).join('')}<div class="row" style="margin-top:6px"><button class="sm" data-sedit="${s.id}">Edit</button><button class="sm danger" data-sdel="${s.id}">🗑</button></div></div>`}).join('')}
 <h2>💬 Ask Cleo anything queue</h2><button class="full" id="aNew">➕ Add a comment</button><ul class="list">${S.asks.map(a=>`<li class="${a.done?'muted':''}"><div>“${esc(a.text)}”</div><div class="hint">Talks Back #${a.n}</div><div class="row" style="margin-top:6px"><button class="sm" data-adone="${a.id}">${a.done?'Undo':'✓ Reply video done'}</button><button class="sm danger" data-adel="${a.id}">🗑</button></div></li>`).join('')||'<li>No comments queued. Pin an “Ask Cleo anything” video, then paste the best comments here.</li>'}</ul>
 <p class="hint">A series “works” when its median beats your overall median on 2 of 3 (views, completion %, follows per 1K) across 3+ posts.</p>`;
function seriesForm(s){openSheet(`<h2>${s?'Edit':'New'} series</h2><form id="sF"><label>Name<input name="name" required maxlength="40" value="${esc(s?s.name:'')}"></label><label>Cover mark (emoji)<input name="mark" maxlength="4" value="${esc(s?s.mark:'⭐')}"></label><label>Next episode #<input name="next" inputmode="numeric" value="${s?s.next:1}"></label><button class="primary full">Save</button></form>`,r=>{
 r.querySelector('#sF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);const n=o.name.trim();if(!n)return;if(s&&s.name!==n){S.videos.forEach(v=>{if(v.series===s.name)v.series=n});S.ideas.forEach(i=>{if(i.series===s.name)i.series=n})}
  const rec=Object.assign(s||{id:uid()},{name:n,mark:o.mark||'⭐',next:Math.max(1,parseInt(o.next)||1)});if(!s)S.series.push(rec);save();closeSheet();route()}})}
BIND.series=()=>{$('#sNew').onclick=()=>seriesForm();$('#aNew').onclick=commentForm;$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset;
 if(d.sedit)seriesForm(S.series.find(s=>s.id===d.sedit));if(d.sdel&&confirm('Delete this series? Videos keep their label.')){S.series=S.series.filter(s=>s.id!==d.sdel);save();route()}
 if(d.adone){const a=S.asks.find(x=>x.id===d.adone);a.done=!a.done;save();route()}if(d.adel&&confirm('Delete this comment?')){S.asks=S.asks.filter(x=>x.id!==d.adel);save();route()}}};

/* Weekly review */
function latestFollowers(){const f=[...S.followers].sort((a,b)=>a.date.localeCompare(b.date));return f.length?f[f.length-1].count:null}
SCREENS.review=()=>{const end=new Date();end.setHours(23,59,59);const start=new Date(end);start.setDate(start.getDate()-6);start.setHours(0,0,0,0);const prevStart=new Date(start);prevStart.setDate(prevStart.getDate()-30);
 const inR=(v,a,b)=>{const d=parseLocal(v.posted);return d&&d>=a&&d<=b};const wk=S.videos.filter(v=>inR(v,start,end)),mo=S.videos.filter(v=>inR(v,prevStart,new Date(start-1)));
 const M=a=>{const ms=a.map(metrics);return {full:median(ms.map(m=>m.full)),fy:median(ms.map(m=>m.fy)),shares1k:median(ms.map(m=>m.shares1k)),follows1k:median(ms.map(m=>m.follows1k)),views:median(ms.map(m=>m.views))}};
 const w=M(wk),m=M(mo);const wn=wk.filter(v=>num(v.views)!=null).sort((a,b)=>num(b.views)-num(a.views));
 const tally=k=>{const t={};wk.forEach(v=>{if(!v[k])return;const c=compare(v);t[v[k]]=t[v[k]]||{n:0,b:0};t[v[k]].n++;if(c.beat)t[v[k]].b++});const e=Object.entries(t).sort((a,b)=>b[1].b-a[1].b||b[1].n-a[1].n)[0];return e?`${e[0]} (${e[1].b} of ${e[1].n} beat median)`:'–'};
 const tgt=(l,k,d=1)=>`<div>${l}: <b>${fmtN(w[k],d)}</b> vs last month ${fmtN(m[k],d)} ${w[k]!=null&&m[k]!=null?(w[k]>m[k]?'<span class="badge up">▲ beat</span>':'<span class="badge down">▼ not yet</span>'):''}</div>`;
 const fs=[...S.followers].sort((a,b)=>a.date.localeCompare(b.date));const last=fs[fs.length-1],prev=fs[fs.length-2];
 return `<div class="card"><b>${start.toLocaleDateString('en-US',{month:'short',day:'numeric'})} – ${end.toLocaleDateString('en-US',{month:'short',day:'numeric'})}</b><div>${wk.length} posts this week (goal ${S.settings.postsPerWeek})</div>
 ${tgt('Completion %','full')}${tgt('For You %','fy')}${tgt('Shares per 1K','shares1k')}${tgt('Follows per 1K','follows1k')}
 <div>Best: ${wn[0]?esc(wn[0].title)+' ('+fmtN(num(wn[0].views))+')':'–'}</div><div>Lowest: ${wn.length>1?esc(wn[wn.length-1].title)+' ('+fmtN(num(wn[wn.length-1].views))+')':'–'}</div>
 <div>Winning hook style: ${esc(tally('hookStyle'))}</div><div>Winning series: ${esc(tally('series'))}</div>
 <div>Followers: ${last?fmtN(last.count):'–'}${last&&prev?` (${last.count-prev.count>=0?'+':''}${fmtN(last.count-prev.count)} since ${esc(prev.date)})`:''}</div>
 <p class="hint">Working targets: beat last month's median on completion %, follows per 1K, and shares per 1K. Goals, not guarantees.</p></div>
 <form id="rF" class="card"><label>Current followers (from your profile)<input name="followers" inputmode="numeric"></label><label>What to keep<textarea name="keep" maxlength="400"></textarea></label><label>What to change (one thing)<textarea name="change" maxlength="400"></textarea></label><label>Idea for next week<input name="idea" maxlength="160"></label><label class="check"><input type="checkbox" name="toBank" checked> Add the idea to my Idea Bank</label><button class="primary full">Save review</button></form>
 <h2>Past reviews</h2><ul class="list">${[...S.reviews].reverse().map(r=>`<li><b>${esc(r.date)}</b><div>Keep: ${esc(r.keep||'–')}</div><div>Change: ${esc(r.change||'–')}</div><div>Idea: ${esc(r.idea||'–')}</div><button class="sm danger" data-rdel="${r.id}">🗑</button></li>`).join('')||'<li>No reviews yet.</li>'}</ul>`};
BIND.review=()=>{$('#rF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!privacyOK(o.keep,o.change,o.idea))return;const today=ymd(new Date());
 if(o.followers!==''){const n=num(o.followers);if(n==null||n<0){toast('Followers must be a number');return}S.followers=S.followers.filter(f=>f.date!==today);S.followers.push({date:today,count:n})}
 S.reviews.push({id:uid(),date:today,keep:o.keep,change:o.change,idea:o.idea});if(o.idea.trim()&&o.toBank)S.ideas.unshift({id:uid(),text:o.idea.trim(),series:'',format:'',theme:'',status:'Idea',star:true,created:nowLocal(),photo:null,hook:'',check:null});
 save();toast('Review saved 📊');route()};$('#app').querySelectorAll('[data-rdel]').forEach(b=>b.onclick=()=>{if(confirm('Delete review?')){S.reviews=S.reviews.filter(r=>r.id!==b.dataset.rdel);save();route()}})};

/* Trends */
SCREENS.trends=()=>{const t=ymd(new Date());return `<button class="primary full" id="tNew">➕ Add trend</button><ul class="list">${[...S.trends].sort((a,b)=>b.expires.localeCompare(a.expires)).map(x=>`<li class="${x.expires<t?'muted':''}"><div class="li-head"><b>${esc(x.name)}</b><span class="badge">${x.expires<t?'Expired':'Until '+esc(x.expires)}</span></div><div class="hint">Seen: ${esc(x.where||'–')}</div><div>Cleo twist: ${esc(x.twist||'–')}</div>
 <div class="row" style="margin-top:6px"><button class="sm" data-tidea="${x.id}">💡 Make it an idea</button><button class="sm" data-tedit="${x.id}">Edit</button><button class="sm danger" data-tdel="${x.id}">🗑</button></div></li>`).join('')||'<li>No trends yet.</li>'}</ul><p class="hint">Find trending sounds in TikTok's Add Sound screen or the For You feed. TikTok's public songs chart was removed in Sept 2026.</p>`};
function trendForm(x){const ex=new Date();ex.setDate(ex.getDate()+7);openSheet(`<h2>${x?'Edit':'New'} trend</h2><form id="tF"><label>Sound or trend name<input name="name" required maxlength="100" value="${esc(x?x.name:'')}"></label><label>Where I saw it</label>${chips('where',['Add Sound screen','For You','Creative Center','Other'],x?x.where:'')}
 <label>Cleo twist<textarea name="twist" maxlength="300">${esc(x?x.twist:'')}</textarea></label><label>Use by<input type="date" name="expires" required value="${esc(x?x.expires:ymd(ex))}"></label><button class="primary full">Save</button></form>`,r=>{
 r.querySelector('#tF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!privacyOK(o.name,o.twist))return;const rec=Object.assign(x||{id:uid(),created:ymd(new Date())},o);if(!x)S.trends.push(rec);save();closeSheet();route()}})}
BIND.trends=()=>{$('#tNew').onclick=()=>trendForm();$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,g=id=>S.trends.find(x=>x.id===id);
 if(d.tedit)trendForm(g(d.tedit));if(d.tdel&&confirm('Delete this trend?')){S.trends=S.trends.filter(x=>x.id!==d.tdel);save();route()}
 if(d.tidea){const x=g(d.tidea);S.ideas.unshift({id:uid(),text:`${x.name}: ${x.twist||''}`.trim().replace(/:$/,''),series:'',format:'Trend sound',theme:'',status:'Idea',star:true,created:nowLocal(),photo:null,hook:'',check:null});save();toast('Added to Idea Bank 💡')}}};

/* Affiliate */
SCREENS.affiliate=()=>`<button class="primary full" id="pNew">➕ Add product</button><ul class="list">${S.products.map(p=>`<li><div class="li-head"><b>${esc(p.name)}</b><span class="badge ${p.safe==='Yes'?'up':'down'}">${p.safe==='Yes'?'Used & safe ✓':'Not checked'}</span></div><div>Why it fits: ${esc(p.why||'–')}</div><div class="hint">Commission: ${esc(p.commission||'–')} · Videos: ${esc(p.videos||'–')}</div>
 <div class="row" style="margin-top:6px">${p.link?`<button class="sm" data-pcopy="${p.id}">📋 Copy link</button>`:''}<button class="sm" data-pedit="${p.id}">Edit</button><button class="sm danger" data-pdel="${p.id}">🗑</button></div></li>`).join('')||'<li>No products yet.</li>'}</ul>
 <p class="hint">Only show products Cleo really uses and that are safe for her. Tag products with TikTok's own affiliate / product link when you post. Product notes only: never payout, bank, or tax info here.</p>`;
function productForm(p){openSheet(`<h2>${p?'Edit':'New'} product</h2><form id="prF"><label>Product name<input name="name" required maxlength="100" value="${esc(p?p.name:'')}"></label><label>Link (copy only)<input name="link" type="url" inputmode="url" maxlength="400" value="${esc(p?p.link:'')}"></label>
 <label>Why it fits Cleo<textarea name="why" maxlength="300">${esc(p?p.why:'')}</textarea></label><label>Used and safe for Cleo?</label>${chips('safe',['Yes','Not yet'],p?p.safe:'Not yet')}<label>Commission notes<input name="commission" maxlength="100" value="${esc(p?p.commission:'')}"></label><label>Videos featuring it<input name="videos" maxlength="200" value="${esc(p?p.videos:'')}"></label><button class="primary full">Save</button></form>`,r=>{
 r.querySelector('#prF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!privacyOK(o.name,o.why,o.commission,o.videos))return;if(o.link&&!/^https?:\/\//i.test(o.link)){toast('Link must start with https://');return}const rec=Object.assign(p||{id:uid()},o);if(!p)S.products.push(rec);save();closeSheet();route()}})}
BIND.affiliate=()=>{$('#pNew').onclick=()=>productForm();$('#app').onclick=e=>{const b=e.target.closest('button');if(!b)return;const d=b.dataset,g=id=>S.products.find(x=>x.id===id);
 if(d.pcopy)copy(g(d.pcopy).link);if(d.pedit)productForm(g(d.pedit));if(d.pdel&&confirm('Delete this product?')){S.products=S.products.filter(x=>x.id!==d.pdel);save();route()}}};

/* Milestones */
function projection(){const f=[...S.followers].sort((a,b)=>a.date.localeCompare(b.date));if(f.length<2)return null;const last=f[f.length-1],ld=parseLocal(last.date);
 const target=new Date(ld);target.setDate(target.getDate()-28);let base=f[0];for(const x of f){if(parseLocal(x.date)<=target)base=x}
 const days=(ld-parseLocal(base.date))/864e5;if(days<7)return {short:true};const perDay=(last.count-base.count)/days;return {perDay,days:Math.round(days),last:last.count}}
function chart(){const f=[...S.followers].sort((a,b)=>a.date.localeCompare(b.date));if(f.length<2)return '<p class="hint">Log 2+ follower counts to see your chart.</p>';
 const W=340,H=160,P=30,t0=+parseLocal(f[0].date),t1=Math.max(t0+1,+parseLocal(f[f.length-1].date)),mn=Math.min(...f.map(x=>x.count)),mx=Math.max(mn+1,...f.map(x=>x.count));
 const X=d=>P+(+parseLocal(d)-t0)/(t1-t0)*(W-P-10),Y=c=>H-P+ -(c-mn)/(mx-mn)*(H-P-10);
 return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Follower chart"><line x1="${P}" y1="${H-P}" x2="${W}" y2="${H-P}" stroke="#2B2340"/><polyline fill="none" stroke="#8E72C9" stroke-width="3" points="${f.map(x=>`${X(x.date).toFixed(1)},${Y(x.count).toFixed(1)}`).join(' ')}"/>
 ${f.map(x=>`<circle cx="${X(x.date).toFixed(1)}" cy="${Y(x.count).toFixed(1)}" r="4" fill="#2B2340"/>`).join('')}<text x="2" y="14" font-size="12">${fmtN(mx)}</text><text x="2" y="${H-P}" font-size="12">${fmtN(mn)}</text><text x="${P}" y="${H-8}" font-size="12">${esc(f[0].date)}</text><text x="${W-80}" y="${H-8}" font-size="12">${esc(f[f.length-1].date)}</text></svg>`}
const CR=[['f10k','10,000 authentic followers'],['v100k','100,000 authentic views in the last 30 days'],['age','18 or older'],['good','Account in good standing']];
SCREENS.milestones=()=>{const f=latestFollowers()||0;const pr=projection();const long=S.videos.filter(v=>num(v.length)>=60).length;
 const est=g=>{if(!pr||pr.short||pr.perDay<=0)return '–';if(f>=g)return 'reached 🎉';const mo=(g-f)/pr.perDay/30.4;return mo<1?'under 1 month':`about ${fmtN(mo,mo<10?1:0)} months`};
 return `<div class="card"><b>${fmtN(f)} followers</b><div class="chips" style="margin-top:6px">${MILESTONES.map(m=>`<span class="badge ${f>=m?'up':''}">${f>=m?'🏅':'○'} ${m>=1e6?'1M':m>=1000?(m/1000)+'K':m}</span>`).join('')}</div>${chart()}</div>
 <div class="card"><h3 style="margin-top:0">Projection</h3>${pr&&!pr.short?`<p>At your recent rate (${fmtN(pr.perDay*7,1)}/week over ${pr.days} days): 10K ${est(1e4)} · 100K ${est(1e5)} · 1M ${est(1e6)}</p>`:'<p class="hint">Needs follower counts at least 7 days apart.</p>'}<p class="hint">A simple straight-line projection, not a promise. Viral weeks change it fast.</p></div>
 <form id="fF" class="card"><h3 style="margin-top:0">Log followers</h3><div class="grid2"><div><label>Date<input type="date" name="date" value="${ymd(new Date())}" required></label></div><div><label>Followers<input name="count" inputmode="numeric" required></label></div></div><button class="primary full">Save</button></form>
 <ul class="list">${[...S.followers].sort((a,b)=>b.date.localeCompare(a.date)).map(x=>`<li class="li-head"><span>${esc(x.date)}: <b>${fmtN(x.count)}</b></span><button class="sm danger" data-fdel="${esc(x.date)}">🗑</button></li>`).join('')}</ul>
 <div class="card"><h3 style="margin-top:0">Creator Rewards checklist</h3>${CR.map(([k,l])=>`<label class="check${S.cr[k]?' done':''}"><input type="checkbox" data-cr="${k}"${S.cr[k]?' checked':''}> ${esc(l)}</label>`).join('')}
 <div class="check"><span>🎞️ Videos 1 minute or longer logged: <b>${long}</b> (only 1-min+ videos earn)</span></div><p class="hint">Tick these yourself. The rules are TikTok's: <a href="https://www.tiktok.com/legal/page/global/creator-rewards-program-us/en" target="_blank" rel="noopener">Creator Rewards terms</a>.</p></div>`};
BIND.milestones=()=>{$('#fF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);const n=num(o.count);if(n==null||n<0){toast('Followers must be a number');return}S.followers=S.followers.filter(f=>f.date!==o.date);S.followers.push({date:o.date,count:n});save();toast('Saved 🏆');route()};
 $('#app').querySelectorAll('[data-fdel]').forEach(b=>b.onclick=()=>{if(confirm('Delete this entry?')){S.followers=S.followers.filter(f=>f.date!==b.dataset.fdel);save();route()}});
 $('#app').querySelectorAll('[data-cr]').forEach(c=>c.onchange=()=>{S.cr[c.dataset.cr]=c.checked;save();c.parentElement.classList.toggle('done',c.checked)})};

/* Settings & About */
let pendingImport=null;
SCREENS.settings=()=>{const st=S.settings;const order=[1,2,3,4,5,6,0];
 return `<div class="card"><h3 style="margin-top:0">💾 Backup</h3><p>Last backup: <b>${S.lastBackup?new Date(S.lastBackup).toLocaleString('en-US',{dateStyle:'medium',timeStyle:'short'}):'never'}</b></p>
 <button class="primary full" id="exp">Export backup file</button><p class="hint">On iPhone, choose “Save to Files”. The file holds only Cleo Studio data: no passwords, no location beyond “Colorado”.</p>
 <label>Import a backup<input type="file" id="imp" accept=".json,application/json"></label><div id="impPrev"></div></div>
 <form id="setF" class="card"><h3 style="margin-top:0">Theme days</h3>${order.map(d=>`<label>${DAYS[d]}<input name="t${d}" maxlength="30" value="${esc(st.themes[String(d)]||'')}"></label>`).join('')}
 <label>Posts per week goal</label>${chips('ppw',['4','5','6','7'],String(st.postsPerWeek))}<label>Median window (recent posts)</label>${chips('mw',['10','15','20','30'],String(st.medianWindow))}<button class="primary full" style="margin-top:10px">Save settings</button></form>
 <div class="card"><h3 style="margin-top:0">📱 Add to iPhone Home Screen</h3><ol><li>Open this page in <b>Safari</b>.</li><li>Tap the <b>Share</b> button (square with ↑).</li><li>Scroll and tap <b>Add to Home Screen</b>, then <b>Add</b>.</li></ol><p class="hint">After the first open it works offline.</p></div>
 <div class="card"><h3 style="margin-top:0">💜 Honest limits</h3><ul><li>TikTok doesn't give outside apps your retention, watch time, or follower active hours. You type those in from TikTok Studio.</li>
 <li>The Stay Score is a checklist guess, not TikTok's prediction.</li><li>Best Times only uses your own logged posts.</li><li>Cleo Studio never logs into TikTok, never posts or schedules, never scrapes, and has no tracking.</li>
 <li>Your data lives only in this browser on this phone. Deleting the app or clearing Safari data erases it, so export backups.</li><li>Reminders: no phone notifications (iPhone web apps can't schedule them without a server). Home shows nudges instead.</li></ul>
 <p><a href="https://www.tiktok.com/creator-academy/article/tool-analytics-intro" target="_blank" rel="noopener">TikTok Studio analytics help</a> · <a href="https://www.tiktok.com/legal/page/global/creator-rewards-program-us/en" target="_blank" rel="noopener">Creator Rewards terms</a></p></div>
 <div class="card"><h3 style="margin-top:0">Delete everything</h3><button class="danger full" id="wipe">Delete all data on this phone</button></div><p class="hint" style="text-align:center">Cleo Studio v2 · Calico chaos queen 🐾 Colorado</p>`};
function doExport(){const data=JSON.stringify({app:'cleo-studio',exported:new Date().toISOString(),data:S},null,1);const name=`cleo-studio-backup-${ymd(new Date())}.json`;
 const file=new File([data],name,{type:'application/json'});const done=()=>{S.lastBackup=new Date().toISOString();save();route()};
 if(navigator.canShare&&navigator.canShare({files:[file]})&&/iPhone|iPad|Android/i.test(navigator.userAgent)){navigator.share({files:[file],title:'Cleo Studio backup'}).then(done).catch(()=>{})}
 else{const a=document.createElement('a');a.href=URL.createObjectURL(file);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove()},500);done();toast('Backup saved 💾')}}
function validImport(o){const d=o&&o.app==='cleo-studio'?o.data:o;if(!d||d.v!==1||!Array.isArray(d.ideas)||!Array.isArray(d.videos))return null;return d}
BIND.settings=()=>{$('#exp').onclick=doExport;
 $('#imp').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=()=>{let d=null;try{d=validImport(JSON.parse(r.result))}catch(_){}
  if(!d){$('#impPrev').innerHTML='<p class="warn">That file isn\'t a Cleo Studio backup.</p>';return}pendingImport=d;
  $('#impPrev').innerHTML=`<div class="hookopt"><b>Backup contains:</b> ${d.ideas.length} ideas · ${d.videos.length} videos · ${(d.plan||[]).length} planned · ${(d.followers||[]).length} follower entries · ${(d.trends||[]).length} trends · ${(d.products||[]).length} products · ${(d.reviews||[]).length} reviews
  <p class="warn">Importing replaces everything on this phone now (${S.ideas.length} ideas, ${S.videos.length} videos).</p><button class="primary full" id="impGo">Replace with this backup</button></div>`;
  $('#impGo').onclick=()=>{if(!confirm('Replace all Cleo Studio data on this phone with the backup?'))return;S=migrate(Object.assign(defaults(),pendingImport));pendingImport=null;save();toast('Backup restored ✓');route()}};r.readAsText(f)};
 $('#setF').onsubmit=e=>{e.preventDefault();const o=formObj(e.target);if(!privacyOK(...[0,1,2,3,4,5,6].map(d=>o['t'+d])))return;[0,1,2,3,4,5,6].forEach(d=>S.settings.themes[String(d)]=o['t'+d].trim());
  S.settings.postsPerWeek=+o.ppw||5;S.settings.medianWindow=+o.mw||15;save();toast('Settings saved ⚙️');route()};
 $('#wipe').onclick=()=>{if(!confirm('Delete ALL Cleo Studio data on this phone? Export a backup first if you want to keep it.'))return;if(prompt('Type DELETE to confirm')!=='DELETE'){toast('Not deleted');return}localStorage.removeItem(KEY);S=fresh();save();toast('All data deleted');location.hash='#home';route()}};

/* init */
if(!location.hash)history.replaceState(null,'','#home');
route();
if('serviceWorker'in navigator&&location.protocol!=='file:'){const had=!!navigator.serviceWorker.controller;let reloaded=false;navigator.serviceWorker.addEventListener('controllerchange',()=>{if(had&&!reloaded){reloaded=true;location.reload()}});navigator.serviceWorker.register('./sw.js',{scope:'./'}).then(r=>r.update&&r.update()).catch(()=>{})}
