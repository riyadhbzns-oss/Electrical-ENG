{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const st=$('#st');
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const dkey=(d=new Date())=>d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();
const fmtD=t=>{try{return new Date(t).toLocaleString('ar',{dateStyle:'medium',timeStyle:'short'})}catch(e){return''}};
const timeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r(new Error('timeout')),ms))]);
const clone=o=>JSON.parse(JSON.stringify(o));

/* ---------- state ---------- */
const DEF_S={name:'',xp:0,view:'home',done:{les:{},lab:{},build:{},fault:{},quiz:{}},h:[],cfg:{topics:[],n:20,lvl:0,timer:false,auto:true,wrongOnly:false},wrong:{},streak:{d:'',n:0},daily:'',circuits:[],wire:'curve',nums:false,flow:true,lab:null,joined:Date.now()};
let S=clone(DEF_S);
try{const o=JSON.parse(localStorage.getItem('ew3')||'{}');Object.assign(S,o);S.done=Object.assign(clone(DEF_S.done),S.done||{});S.cfg=Object.assign({},DEF_S.cfg,S.cfg||{});if(!Array.isArray(S.h))S.h=[];if(!Array.isArray(S.circuits))S.circuits=[];if(!S.streak)S.streak={d:'',n:0}}catch(e){}
const save=()=>{try{localStorage.setItem('ew3',JSON.stringify(S))}catch(e){}};

/* ---------- config ---------- */
const TABS=[['path',''+T('المسار')+''],['lab',''+T('المختبر')+''],['laws',''+T('القوانين')+''],['faults',''+T('الأعطال والتحديات')+''],['test',''+T('الاختبار')+''],['lessons',''+T('الدروس')+''],['calc',''+T('الحاسبات')+''],['field',''+T('خبرات ميدانية')+''],['mine',''+T('نتائجي')+'']];
const DEF_CFG={title:''+T('ورشة الكهربائي')+'',subtitle:''+T('تعلّم الكهرباء بيدك: نظري وعملي')+'',heroTitle:''+T('تعلّم الكهرباء كما تُمارَس في الموقع')+'',heroTitleEn:'Learn electrical work the way it is done on site',heroTextEn:'A step-by-step path, a wiring lab with real simulation, faults to diagnose yourself, and easy-to-memorise formulas.',heroText:''+T('مسار خطوة بخطوة، مختبر توصيل بمحاكاة حقيقية، محاكيات للموقع، شهادات، وأكثر من 290 سؤالاً في كل مواضيع الكهرباء.')+'',announce:'',accent:'#5b74f0',accent2:'#ffd88a',tabs:{},test:{n:20,pass:60,timer:false,ai:true},qs:[],hideQ:[],lessons:[],tips:[],css:'',log:[]};
let CFG=clone(DEF_CFG);
const okColor=c=>/^#[0-9a-fA-F]{6}$/.test(c||'');
function applyCfg(){CFG=Object.assign(clone(DEF_CFG),CFG);CFG.test=Object.assign({},DEF_CFG.test,CFG.test||{});
 ['qs','hideQ','lessons','tips','log'].forEach(k=>{if(!Array.isArray(CFG[k]))CFG[k]=[]});if(!CFG.tabs||typeof CFG.tabs!=='object')CFG.tabs={};
 $('#h1').textContent=CFG.title;$('#sub').textContent=CFG.subtitle;document.title=CFG.title;
 const r=document.documentElement.style;if(okColor(CFG.accent))r.setProperty('--blue',CFG.accent);if(okColor(CFG.accent2))r.setProperty('--yel',CFG.accent2);
 $('#cfgcss').textContent=String(CFG.css||'').replace(/<\/?style/gi,'');
 $$('nav button').forEach(b=>{const v=b.dataset.v;if(v==='admin')b.hidden=!(OWNER||MODE==='gas');else if(v!=='home')b.hidden=CFG.tabs[v]===false})}
const allQ=()=>QB.concat(CFG.qs.filter(q=>q&&q.q&&q.a&&Array.isArray(q.w)).map(q=>Object.assign({},q,{custom:1}))).filter(q=>!CFG.hideQ.includes(q.id));
const paras=t=>String(t||'').split(/\n\s*\n/).map(p=>`<p>${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
const allLessons=()=>LESSONS.concat(CFG.lessons.filter(l=>l&&l.t).map(l=>({id:l.id,t:l.t,top:l.top||'basics',custom:1,lang:l.lang||'ar',qset:l.qset,b:mdLite(l.b)})));
const lessonsFor=()=>LG()==='en'?LESSONS.map(l=>Object.assign({},l,LESSONS_EN[l.id]||{})).concat(allLessons().filter(l=>l.custom&&l.lang==='en')):allLessons().filter(l=>!l.custom||l.lang!=='en');
const allTips=()=>FIELD.concat(CFG.tips.filter(t=>t&&t.t&&Array.isArray(t.items)).map(t=>[t.t,t.items,1]));
const topicName=t=>(window.EW_LANG==='en'&&TOPICS_EN[t])||(TOPICS.find(x=>x[0]===t)||[t,t])[1];
const LG=()=>S.lang==='en'?'en':'ar',TX=()=>I18N[LG()];
const lvName=i=>LG()==='en'?LEVELS_EN[i]:LEVELS[i][1];
const tpN=t=>LG()==='en'?(TOPICS_EN[t]||t):topicName(t);
function setDir(){const en=LG()==='en'&&S.view!=='admin';document.documentElement.dir=en?'ltr':'rtl';document.documentElement.lang=en?'en':'ar'}
function mdLite(t){const out=[];let ul=false;String(t||'').split('\n').forEach(l=>{const x=l.trim();if(/^[-•*]\s+/.test(x)){if(!ul){out.push('<ul>');ul=true}out.push('<li>'+esc(x.replace(/^[-•*]\s+/,''))+'</li>');return}if(ul){out.push('</ul>');ul=false}if(!x)return;if(/^#{1,3}\s/.test(x))out.push('<h4 style="margin:12px 0 4px">'+esc(x.replace(/^#+\s*/,''))+'</h4>');else if(/^\d+[.)]\s/.test(x))out.push('<p><b>'+esc(x.match(/^\d+[.)]/)[0])+'</b> '+esc(x.replace(/^\d+[.)]\s*/,''))+'</p>');else out.push('<p>'+esc(x)+'</p>')});if(ul)out.push('</ul>');return out.join('')}

/* ---------- online ---------- */
let db=null,user=null,uid=null,OWNER=false,ONLINE=false,ME=null,SAMPLE=null,MODE='none',AKEY='',SRV_AI=false;
const ENDPOINT=String(window.EW_ENDPOINT||'').startsWith('https://')?window.EW_ENDPOINT:'';
async function gget(a,p={}){const q=Object.entries(p).map(([k,v])=>k+'='+encodeURIComponent(v)).join('&');const r=await timeout(fetch(ENDPOINT+'?action='+a+(q?'&'+q:'')),15000);return r.json()}
async function gpost(o,ka,ms){try{const r=await timeout(fetch(ENDPOINT,{method:'POST',body:JSON.stringify(o),keepalive:!!ka}),ms||20000);try{return await r.json()}catch(e){return{ok:r.ok}}}catch(e){return{ok:false}}}
function getUid(){let u='';try{u=localStorage.getItem('ew3_uid')||''}catch(e){}if(!u){const m=document.cookie.match(/(?:^|; )ew3_uid=([^;]+)/);if(m)u=m[1]}if(!u)u='u'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);try{localStorage.setItem('ew3_uid',u)}catch(e){}document.cookie='ew3_uid='+u+';max-age=31536000;path=/;SameSite=Lax';return u}
async function connect(){const C=window.claude;
 if(C&&C.use){MODE='claude';
  timeout(C.use('sample'),20000).then(x=>{SAMPLE=x||null;if(S.view==='test'&&!R)render()}).catch(()=>{});
  [user,db]=await Promise.all([timeout(C.use('user'),15000).catch(()=>null),timeout(C.use('db'),15000).catch(()=>null)]);
  if(user){try{OWNER=!!(await user.isOwner())}catch(e){}try{uid=await user.id()}catch(e){}}
  if(db){try{const c=await timeout(db.doc('config/app').get(),10000);if(c.exists)CFG=clone(c.data())}catch(e){}}
  applyCfg();
  if(db&&uid){try{const s=await timeout(db.doc('players/'+uid).get(),10000);ONLINE=true;if(s.exists){ME=clone(s.data());if(ME.name)S.name=ME.name;if((+ME.xp||0)>S.xp)S.xp=+ME.xp;save()}}catch(e){ONLINE=false}}
  return}
 if(!ENDPOINT)return;MODE='gas';uid=getUid();try{AKEY=localStorage.getItem('ew3_ak')||''}catch(e){}
 try{const j=await gget('config');if(j&&j.ok){ONLINE=true;SRV_AI=!!j.ai;if(j.cfg&&typeof j.cfg==='object'&&Object.keys(j.cfg).length)CFG=j.cfg}}catch(e){}
 if(AKEY){try{const j=await gget('check',{key:AKEY});OWNER=!!(j&&j.ok);if(!OWNER){AKEY='';localStorage.removeItem('ew3_ak')}}catch(e){OWNER=false}}
 applyCfg()}
const progData=()=>JSON.stringify({name:S.name,xp:S.xp,done:S.done,h:S.h.slice(0,60),wrong:S.wrong,streak:S.streak,daily:S.daily,joined:S.joined,cfg:S.cfg});
let syncT=null,syncing=false;
function syncMe(now){if(!ONLINE)return;clearTimeout(syncT);syncT=setTimeout(async()=>{if(syncing)return syncMe();syncing=true;const qa=S.h.filter(a=>a.type==='quiz');ME=Object.assign({joined:S.joined},ME||{},{name:S.name,xp:S.xp,level:LEVELS[levelOf(S.xp)][1],count:qa.length,sum:qa.reduce((s,a)=>s+(+a.pct||0),0),best:qa.reduce((m,a)=>Math.max(m,+a.pct||0),0),faults:Object.keys(S.done.fault).length,builds:Object.keys(S.done.build).length,last:Date.now()});
 try{if(MODE==='claude')await db.doc('players/'+uid).set(ME);else if(MODE==='gas')await gpost(Object.assign({type:'sync',uid,data:progData()},ME),now)}catch(e){}syncing=false},now?0:1500)}
async function saveAttempt(a){a.id=a.id||('a'+Date.now()+(Math.random()*1e4|0));a.at=Date.now();S.h.unshift(a);S.h=S.h.slice(0,300);save();syncMe();if(!ONLINE)return;try{if(MODE==='claude')await db.doc(`attempts/${uid}/items/${a.id}`).set(a);else await gpost({type:'attempt',uid,name:S.name,a})}catch(e){}}
const parseJ=t=>{t=String(t||'').trim().replace(/^```(?:json)?/i,'').replace(/```$/,'').trim();return JSON.parse(t)};
const AIOK=()=>!!SAMPLE||(MODE==='gas'&&OWNER&&SRV_AI);
async function aiJSON(prompt){if(SAMPLE)return SAMPLE.json(prompt,{modelTier:'default'});if(MODE==='gas'&&OWNER&&SRV_AI){const j=await gpost({type:'ai',key:AKEY,prompt},false,150000);if(!j||!j.ok)throw{code:'srv',message:(j&&j.error)||''};return parseJ(j.text)}throw{code:'none'}}
addEventListener('pagehide',()=>{if(MODE==='gas'&&S.name)syncMe(true)});
/* ---------- XP / levels ---------- */
function levelOf(xp){let i=0;LEVELS.forEach((l,k)=>{if(xp>=l[0])i=k});return i}
function streak(){const t=dkey();if(S.streak.d===t)return;const y=new Date();y.setDate(y.getDate()-1);S.streak.n=S.streak.d===dkey(y)?S.streak.n+1:1;S.streak.d=t}
function addXP(n,why){const b=levelOf(S.xp);S.xp+=n;streak();save();header();if(n>0)gtoast(`+${n} XP${why?' · '+why:''}`);const a=levelOf(S.xp);if(a>b)setTimeout(()=>gtoast(''+T('مبروك! وصلت إلى مستوى «')+''+LEVELS[a][1]+'»',1),600);syncMe()}
function gtoast(m,big){let g=$('#gt');if(!g){g=document.createElement('div');g.id='gt';g.style.cssText='position:fixed;bottom:18px;left:50%;transform:translateX(-50%);z-index:60;display:flex;flex-direction:column;gap:6px;align-items:center;pointer-events:none';document.body.appendChild(g)}const d=document.createElement('div');d.textContent=m;d.style.cssText=`background:${big?'var(--yel)':'var(--ink)'};color:${big?'#3b2d00':'#fff'};padding:10px 18px;border-radius:99px;font-weight:700;box-shadow:0 8px 24px rgba(0,0,0,.2);font-size:15px`;g.appendChild(d);setTimeout(()=>d.remove(),2600)}

/* ---------- header / routing ---------- */
function header(){const TT=TX();$('#who').innerHTML=`<button data-a="lang" title="${TT.lang}">${LG()==='en'?''+T('العربية')+'':'English'}</button>`+(S.name?` ${LG()==='en'?'Hi,':''+T('مرحباً،')+''} <b>${esc(S.name)}</b> <button data-a="rename">${LG()==='en'?'Rename':''+T('تغيير الاسم')+''}</button>`:'')+(MODE==='gas'&&!OWNER?` <button data-a="login">${TT.admin}</button>`:'');
 const i=levelOf(S.xp),lo=LEVELS[i][0],hi=(LEVELS[i+1]||[lo+1000])[0];$('#lv').innerHTML=`<b>${lvName(i)}</b>`;$('#xp').textContent=`${S.xp} XP`;$('#pb').style.width=Math.min(100,(S.xp-lo)/(hi-lo)*100)+'%';
 $$('nav button').forEach(b=>{b.setAttribute('aria-selected',b.dataset.v===S.view);if(TT.nav[b.dataset.v])b.textContent=TT.nav[b.dataset.v]});$('#sub').textContent=LG()==='en'?'Learn electricity hands-on: theory and practice':CFG.subtitle;setDir()}
const VIEWS=['home','path','lab','faults','test','lessons','laws','calc','field','mine','admin'];
let R=null;
function go(v){if(!VIEWS.includes(v))v='home';if(v==='admin'&&!OWNER){if(MODE==='gas'&&S.name&&S.lang){S.view='admin';header();return loginView()}v='home'}if(v!=='home'&&v!=='admin'&&CFG.tabs[v]===false)v='home';
 if(R&&v!=='test'){stopQT();R=null}
 S.view=v;save();if(location.hash.slice(1)!==v)history.replaceState(null,'','#'+v);
 if(!S.lang)return langView();if(!S.name)return regView();document.body.classList.toggle('lab',v==='lab');header();
 if(v==='lab'){labEnter();return}render();window.scrollTo({top:0})}
function render(){const f=({home,path,faults,test:testPanel,lessons,laws,calc,field,mine,admin})[S.view]||(typeof PRO_V!=='undefined'&&PRO_V[S.view]);if(f)f()}
/*@noT*/function langView(){document.body.classList.remove('lab');document.documentElement.dir='rtl';header();st.innerHTML=`<div class="hero" style="grid-template-columns:minmax(0,1fr);text-align:center"><div><h2>اختر اللغة · Choose your language</h2><p style="margin:10px auto 18px">ستظهر الدروس والقوانين باللغة التي تختارها، ويمكنك تغييرها في أي وقت من أعلى الصفحة.<br><span dir="ltr">Lessons and formulas will appear in your language. You can switch any time from the top bar.</span></p><div class="cta" style="justify-content:center"><button class="b1" data-lang="ar" style="min-width:150px;font-size:20px">العربية</button><button class="b1" data-lang="en" style="min-width:150px;font-size:20px;background:#fff;color:var(--blue)">English</button></div></div></div>`}/*@T*/
addEventListener('hashchange',()=>{const v=location.hash.slice(1);if(v&&v!==S.view)go(v)});
$('#nav').addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(b)go(b.dataset.v)});
$('#who').addEventListener('click',e=>{if(e.target.closest('[data-a=lang]')){S.lang=LG()==='en'?'ar':'en';save();return location.reload()}if(e.target.closest('[data-a=rename]'))regView(true);if(e.target.closest('[data-a=login]'))loginView()});

/* ---------- register ---------- */
function regView(re){document.body.classList.remove('lab');header();
 st.innerHTML=`<div class="hero" style="grid-template-columns:minmax(0,1fr)"><div><h2>${T('أهلاً بك في')} ${esc(CFG.title)}</h2><p>${re?''+T('اكتب اسمك الجديد.')+'':''+T('اكتب اسمك لنحفظ تقدمك ونتائجك ونقاط خبرتك.')+''}</p>
 <form id="rf" class="row" style="max-width:460px"><input class="inp" id="rn" maxlength="40" placeholder="${T('اسمك')}" value="${esc(S.name)}" style="flex:1;background:#fff;color:var(--ink)" autocomplete="name"><button class="b1" type="submit">${re?''+T('حفظ')+'':''+T('ابدأ التعلّم')+''}</button></form></div></div>`;
 $('#rf').onsubmit=e=>{e.preventDefault();const n=$('#rn').value.trim();if(!n)return;S.name=n;save();syncMe();go(re?S.view:'home')};$('#rn').focus()}

/* ---------- icons ---------- */
const IC={tri:'<path d="M12 3 3 20h18z" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/><path d="M7.5 13h9M12 13v7" stroke="currentColor" stroke-width="2"/>',path:'<path d="M4 18c4 0 4-12 8-12s4 12 8 12" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><circle cx="4" cy="18" r="2.2" fill="currentColor"/><circle cx="20" cy="18" r="2.2" fill="currentColor"/>',
 lab:'<rect x="3" y="5" width="18" height="14" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M7 9v6M12 9v6M17 9v6" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 fault:'<circle cx="11" cy="11" r="6" fill="none" stroke="currentColor" stroke-width="2.4"/><path d="M15.5 15.5 21 21" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/>',
 build:'<path d="M4 20 14 10M14 10l3-6 3 3-6 3" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linejoin="round"/>',
 test:'<path d="M5 12l4 4 10-10" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>',
 book:'<path d="M4 5h7v15H4zM13 5h7v15h-7z" fill="none" stroke="currentColor" stroke-width="2.2"/>',
 calc:'<rect x="5" y="3" width="14" height="18" rx="3" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M8 8h8M8 13h2M12 13h2M8 17h2M12 17h4" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/>',
 tool:'<path d="M14 4a5 5 0 0 0-5 6L3 16l3 3 6-6a5 5 0 0 0 6-5l-3 2-3-3z" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round"/>'};
const ic=k=>`<span class="ic"><svg viewBox="0 0 24 24">${IC[k]}</svg></span>`;
const HERO_ILL=`<svg class="ill" viewBox="0 0 320 240" aria-hidden="true"><rect x="20" y="20" width="200" height="200" rx="18" fill="rgba(255,255,255,.16)" stroke="rgba(255,255,255,.5)" stroke-width="2"/><rect x="36" y="44" width="168" height="10" rx="3" fill="rgba(255,255,255,.55)"/>${[0,1,2,3,4].map(i=>`<rect x="${44+i*32}" y="62" width="24" height="56" rx="4" fill="#fff"/><rect x="${50+i*32}" y="${i===2?72:88}" width="12" height="18" rx="2" fill="#2a2f3a"/><rect x="${48+i*32}" y="108" width="16" height="4" fill="${i===3?'#e0596a':'#2f9e6a'}"/>`).join('')}<rect x="36" y="134" width="168" height="10" rx="3" fill="rgba(255,255,255,.55)"/>${[0,1,2].map(i=>`<rect x="${48+i*54}" y="154" width="44" height="50" rx="6" fill="#e3e6ec"/><rect x="${58+i*54}" y="166" width="24" height="${i===1?24:16}" rx="3" fill="#2a2f3a"/>`).join('')}<path d="M220 80 C260 80 250 150 280 150" fill="none" stroke="#ffd88a" stroke-width="5" stroke-linecap="round"/><path d="M220 120 C250 120 240 190 280 190" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".8"/><circle cx="290" cy="110" r="26" fill="#ffd88a" opacity=".35"/><path d="M290 84c-14 0-22 10-22 22 0 9 6 14 9 19h26c3-5 9-10 9-19 0-12-8-22-22-22z" fill="#fff8d6"/><rect x="280" y="126" width="20" height="10" rx="2" fill="#e3e6ec"/><path d="M296 30 284 48h8l-3 14 13-19h-8z" fill="#ffd88a"/></svg>`;

/* ---------- path helpers ---------- */
const PR=k=>PRESETS.find(p=>p.k===k),CH=id=>CHALLENGES.find(c=>c.id===id),LS=id=>allLessons().find(l=>l.id===id);
function stepDone(s){const[t,k]=s;return!!(t==='les'?S.done.les[k]:t==='lab'?S.done.lab[k]:t==='build'?S.done.build[k]:t==='fault'?S.done.fault[k]:S.done.quiz[k])}
function stepLabel(s){const[t,k]=s,TT=TX().st,en=LG()==='en';return t==='les'?[TT.les,((en?LESSONS_EN[k]:null)||LS(k)||{}).t||k]:t==='lab'?[TT.lab,(PR(k)||{}).t||k]:t==='build'?[TT.build,(PR(k)||{}).t||k]:t==='fault'?[TT.fault,(CH(k)||{}).t||k]:[TT.quiz,tpN(k)]}
function runStep(s){const[t,k]=s;if(t==='les'){S.openLes=k;go('lessons')}else if(t==='lab')openPreset(k);else if(t==='build')openBuild(k);else if(t==='fault')openFault(k);else startQuiz({topics:[k],n:10,lvl:0,tag:k})}
function nextStep(){for(const u of PATH)for(const s of u.s)if(!stepDone(s))return{u,s};return null}

/* ---------- home ---------- */
function home(){const n=nextStep(),i=levelOf(S.xp),TT=TX(),en=LG()==='en';const tot=PATH.reduce((a,u)=>a+u.s.length,0),dn=PATH.reduce((a,u)=>a+u.s.filter(stepDone).length,0);
 const Q=allQ();const dq=Q[(Math.floor(Date.now()/864e5))%Q.length];const done=S.daily===dkey();const ut=u=>en?PATH_EN[PATH.indexOf(u)][0]:u.t;const tl=TT.tiles;
 st.innerHTML=`<div class="row" style="justify-content:flex-end;margin-bottom:10px"><span class="note">${TT.lang}:</span><button class="chip" data-lang="ar" aria-pressed="${!en}">${T('العربية')}</button><button class="chip" data-lang="en" aria-pressed="${en}">English</button></div>
 <section class="hero"><div><h2>${esc(en?CFG.heroTitleEn:CFG.heroTitle)}</h2><p>${esc(en?CFG.heroTextEn:CFG.heroText)}</p><div class="cta"><button class="b1" data-a="cont">${dn?TT.cont:TT.start}</button><button class="b2" data-go="lab">${TT.openLab}</button></div>
 <div class="chipsw"><span>${TT.level} <b>${lvName(i)}</b></span><span><b>${S.xp}</b> XP</span><span>${TT.streak} <b>${S.streak.d===dkey()?S.streak.n:0}</b></span><span>${TT.path} <b>${Math.round(dn/tot*100)}%</b></span></div></div>${HERO_ILL}</section>
 ${CFG.announce?`<div class="ann" dir="rtl">${esc(CFG.announce)}</div>`:''}
 ${n?`<h2 class="sec">${TT.next}</h2><button class="act main" style="width:100%;min-height:auto;flex-direction:row;align-items:center;gap:12px" data-a="cont">${ic('path')}<div style="flex:1"><span>${esc(ut(n.u))} · ${esc(stepLabel(n.s)[0])}</span><b style="display:block">${esc(stepLabel(n.s)[1])}</b></div><b style="font-size:22px">${en?'→':'←'}</b></button>`:''}
 <h2 class="sec">${TT.what}</h2>
 <div class="acts">
  <button class="act" data-go="path">${ic('path')}<b>${tl.path[0]}</b><span>${PATH.length} · ${tl.path[1]}</span></button>
  <button class="act" data-go="lab">${ic('lab')}<b>${tl.lab[0]}</b><span>${Object.keys(DEF).length} · ${tl.lab[1]}</span></button>
  <button class="act" data-go="faults">${ic('fault')}<b>${tl.faults[0]}</b><span>${CHALLENGES.length} · ${tl.faults[1]}</span></button>
  <button class="act" data-a="builds">${ic('build')}<b>${tl.build[0]}</b><span>${tl.build[1]}</span></button>
  <button class="act" data-go="lessons">${ic('book')}<b>${tl.lessons[0]}</b><span>${lessonsFor().length} · ${tl.lessons[1]}</span></button>
  <button class="act" data-go="laws">${ic('tri')}<b>${tl.laws[0]}</b><span>${LAWS.length} · ${tl.laws[1]}</span></button>
  <button class="act" data-go="test">${ic('test')}<b>${tl.test[0]}</b><span>${Q.length} · ${tl.test[1]}</span></button>
  <button class="act" data-go="calc">${ic('calc')}<b>${tl.calc[0]}</b><span>${tl.calc[1]}</span></button>
 </div>
 <h2 class="sec">${TT.daily} <span class="tag y">+10 XP</span></h2>
 <div class="q" id="dq" dir="rtl">${dqHTML(dq,done)}</div>
 <h2 class="sec">${TT.ach}</h2>
 <div class="stats"><div class="kpi"><b>${S.h.filter(a=>a.type==='quiz').length}</b><span>${TT.k[0]}</span></div><div class="kpi"><b>${Object.keys(S.done.fault).length}/${CHALLENGES.length}</b><span>${TT.k[1]}</span></div><div class="kpi"><b>${Object.keys(S.done.build).length}</b><span>${TT.k[2]}</span></div><div class="kpi"><b>${Object.keys(S.done.les).length}/${lessonsFor().length}</b><span>${TT.k[3]}</span></div></div>`;
 home.dq=dq}
function dqHTML(q,done){const o=home.dqo=home.dqo&&home.dqo.q===q.q?home.dqo:{q:q.q,o:shuf([q.a,...q.w])};return`<div class="qh"><span class="tag">${esc(topicName(q.t))}</span>${done?'<span class="tag g">'+T('تمت الإجابة اليوم')+'</span>':''}</div><div class="qs">${esc(q.q)}</div><div class="opts">${o.o.map((x,i)=>`<button class="opt" data-dq="${i}" ${done?'disabled':''}>${esc(x)}</button>`).join('')}</div>`}

/* ---------- path ---------- */
function path(){const TT=TX(),en=LG()==='en';st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${TT.pathTitle}</h2><p class="lead" style="margin:0">${TT.pathLead}</p></div>`+
 PATH.map((u,ui)=>{const d=u.s.filter(stepDone).length;const[ut,ud]=en?PATH_EN[ui]:[u.t,u.d];return`<div class="unit ${d===u.s.length?'done':''}"><div class="uh"><div class="num">${d===u.s.length?'✓':ui+1}</div><div style="flex:1"><h3>${esc(ut)}</h3><div class="ud">${esc(ud)}</div></div><span class="tag">${d}/${u.s.length}</span></div><div class="ubar"><i style="width:${d/u.s.length*100}%"></i></div>
 <div class="steps">${u.s.map((s,si)=>{const[a,b]=stepLabel(s);return`<button class="stp ${stepDone(s)?'d':''}" data-step="${ui}:${si}"><span class="k">${stepDone(s)?'✓':''}</span><span><small>${esc(a)}</small><b>${esc(b)}</b></span></button>`}).join('')}</div></div>`}).join('')}

/* ---------- faults & builds & circuits ---------- */
function faults(){st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${T('الأعطال والتحديات')}</h2><p class="lead" style="margin:0">${T('ثلاثة أنواع من التدريب العملي: شخّص عطلاً مخفياً بالقياس، ابنِ دائرة من الصفر ويصححها التطبيق، أو افتح دائرة جاهزة وجرّبها.')}</p></div>
 <h2 class="sec" id="fx">${T('اكتشف العطل')} <span class="note">${T('عطل عشوائي في كل مرة')}</span></h2><div class="cards">${CHALLENGES.map(c=>`<div class="card"><div><span class="tag y">${'★'.repeat(c.lvl)}</span>${S.done.fault[c.id]?'<span class="tag g">'+T('حُلّ')+'</span>':''}<span class="tag">${c.v.length} ${T('أعطال محتملة')}</span></div><h3 style="margin-top:8px">${esc(c.t)}</h3><p>${esc(c.story)}</p><button class="btn p" data-fault="${c.id}">${T('ابدأ التشخيص')}</button></div>`).join('')}</div>
 <h2 class="sec" id="bx">${T('ابنِ الدائرة بنفسك')}</h2><div class="cards">${PRESETS.filter(p=>p.build).map(p=>`<div class="card"><div><span class="tag y">${'★'.repeat(p.lvl)}</span>${S.done.build[p.k]?'<span class="tag g">'+T('أنجزت')+'</span>':''}</div><h3 style="margin-top:8px">${esc(p.t)}</h3><p>${esc(p.goal)}</p><button class="btn p" data-build="${p.k}">${T('ابدأ البناء')}</button></div>`).join('')}</div>
 <h2 class="sec">${T('الدوائر الجاهزة')}</h2><div class="cards">${PRESETS.map(p=>`<div class="card"><div>${p.tags.map(t=>`<span class="tag">${esc(t)}</span>`).join('')}${SCH[p.k]?'<span class="tag y">'+T('مع مخطط')+'</span>':''}${S.done.lab[p.k]?'<span class="tag g">'+T('جرّبتها')+'</span>':''}</div><h3 style="margin-top:8px">${esc(p.t)}</h3><p>${esc(p.goal)}</p><b style="font-size:14px">${T('جرّب:')}</b><ol>${p.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol><button class="btn p" data-pre="${p.k}">${T('افتح في المختبر')}</button></div>`).join('')}</div>`}

/* ---------- lessons ---------- */
function lessons(){const L=lessonsFor(),TT=TX();const open=S.openLes;S.openLes=null;
 st.innerHTML=`<div class="panel" style="margin-bottom:6px"><h2>${TT.lesTitle}</h2><p class="lead" style="margin:0">${TT.lesLead}</p></div>`+
 L.map(l=>`<details class="les" id="l-${esc(l.id)}" ${open===l.id?'open':''}><summary>${esc(l.t)}${l.custom?'<span class="tag y" style="margin-inline-start:6px">+</span>':''}${S.done.les[l.id]?`<span class="ok">${TT.done}</span>`:''}</summary><div class="lb">${l.b}<div class="row" style="margin-top:10px">${S.done.les[l.id]?'':`<button class="btn ok" data-les="${esc(l.id)}">${TT.finish}</button>`}${l.pre?`<button class="btn p" data-pre="${l.pre}">${TT.tryLab}</button>`:''}${l.qset&&allQ().some(q=>q.set===l.qset)?`<button class="btn y" data-qset="${esc(l.qset)}">${TT.fileQuiz}</button>`:''}<button class="btn" data-qt="${esc(l.top)}">${TT.quiz10}</button></div></div></details>`).join('');
 if(open)setTimeout(()=>{const e=document.getElementById('l-'+open);if(e)e.scrollIntoView({block:'start'})},50)}

/* ---------- laws ---------- */
function triSVG(o){const c=o.col;return`<svg viewBox="0 0 200 175" style="width:100%;max-width:240px;display:block;margin:0 auto" aria-label="${esc(o.t[LG()])}"><path d="M100 8 L8 168 H192 Z" fill="${c}18" stroke="${c}" stroke-width="4" stroke-linejoin="round"/><path d="M54 92 H146 M100 92 V168" stroke="${c}" stroke-width="3"/>
 ${[[o.top,100,74],[o.bl,58,146],[o.br,142,146]].map(([L,x,y])=>`<g data-tri="${o.id}:${L}" style="cursor:pointer"><circle cx="${x}" cy="${y-12}" r="24" fill="#fff" opacity=".001"/><text x="${x}" y="${y}" style="font:800 34px Rubik,sans-serif;fill:${c};text-anchor:middle">${L}</text></g>`).join('')}<text x="100" y="124" style="font:700 18px Rubik;fill:${c};text-anchor:middle">×</text></svg>`}
function wheelSVG(){const Q=[['P','#f2a900',['V × I','I² × R','V² ÷ R']],['V','#5b74f0',['I × R','P ÷ I','√(P × R)']],['I','#2f9e6a',['V ÷ R','P ÷ V','√(P ÷ R)']],['R','#e0596a',['V ÷ I','V² ÷ P','P ÷ I²']]];const cx=160,cy=160;let s='';
 Q.forEach(([L,c,f],k)=>{const a0=(-180+k*90)*DEG,a1=(-90+k*90)*DEG,am=(a0+a1)/2;const p=(r,a)=>`${cx+r*Math.cos(a)} ${cy+r*Math.sin(a)}`;s+=`<path d="M${p(48,a0)} A48 48 0 0 1 ${p(48,a1)} L${p(150,a1)} A150 150 0 0 0 ${p(150,a0)} Z" fill="${c}22" stroke="#fff" stroke-width="3"/><path d="M${cx} ${cy} L${p(48,a0)} A48 48 0 0 1 ${p(48,a1)} Z" fill="${c}"/><text x="${cx+28*Math.cos(am)}" y="${cy+28*Math.sin(am)+7}" style="font:800 20px Rubik;fill:#fff;text-anchor:middle">${L}</text>`;
  f.forEach((t,j)=>{const a=a0+(j+0.5)*(a1-a0)/3;s+=`<text x="${cx+102*Math.cos(a)}" y="${cy+102*Math.sin(a)+5}" style="font:700 13px ui-monospace,monospace;fill:${c};text-anchor:middle">${t}</text>`})});
 return`<svg viewBox="0 0 320 320" style="width:100%;max-width:320px;display:block;margin:0 auto;direction:ltr">${s}</svg>`}
const ptriSVG=()=>`<svg viewBox="0 0 300 190" style="width:100%;max-width:320px;display:block;margin:0 auto;direction:ltr"><path d="M30 160 H250 V30 Z" fill="#5b74f018" stroke="#5b74f0" stroke-width="3" stroke-linejoin="round"/><path d="M236 160 V146 H250" fill="none" stroke="#5b74f0" stroke-width="2"/><path d="M75 160 A45 45 0 0 0 70 137" fill="none" stroke="#f2a900" stroke-width="3"/><text x="88" y="152" style="font:700 15px Rubik;fill:#f2a900">φ</text>
 <text x="140" y="182" style="font:800 16px Rubik;fill:#2f9e6a;text-anchor:middle">P (kW)</text><text x="258" y="100" style="font:800 16px Rubik;fill:#e0596a">Q</text><text x="258" y="118" style="font:600 11px Rubik;fill:#e0596a">kVAR</text><text x="118" y="84" style="font:800 16px Rubik;fill:#5b74f0;text-anchor:middle" transform="rotate(-31 118 84)">S (kVA)</text></svg><div class="f" style="text-align:center">S² = P² + Q²    cosφ = P ÷ S    tanφ = Q ÷ P</div>`;
const ydSVG=()=>`<svg viewBox="0 0 320 170" style="width:100%;max-width:340px;display:block;margin:0 auto;direction:ltr"><g stroke="#5b74f0" stroke-width="3" fill="none"><path d="M80 85 V25 M80 85 L28 115 M80 85 L132 115"/><path d="M240 25 L190 115 H290 Z"/></g>${[[80,25],[28,115],[132,115],[240,25],[190,115],[290,115]].map(([x,y])=>`<circle cx="${x}" cy="${y}" r="5" fill="#f2a900"/>`).join('')}<circle cx="80" cy="85" r="5" fill="#e0596a"/>
 <text x="80" y="150" style="font:800 15px Rubik;text-anchor:middle;fill:#252b4a">Y</text><text x="80" y="166" style="font:600 12px ui-monospace;text-anchor:middle;fill:#5b74f0">VL=√3·Vph  IL=Iph</text><text x="240" y="150" style="font:800 15px Rubik;text-anchor:middle;fill:#252b4a">Δ</text><text x="240" y="166" style="font:600 12px ui-monospace;text-anchor:middle;fill:#5b74f0">VL=Vph  IL=√3·Iph</text></svg>`;
const resZ=(x,y)=>`<path d="M${x} ${y}h8l4-8 8 16 8-16 8 16 8-16 4 8h8" fill="none" stroke="#252b4a" stroke-width="2.4"/>`;
const rsSVG=()=>`<svg viewBox="0 0 320 170" style="width:100%;max-width:340px;display:block;margin:0 auto;direction:ltr"><path d="M10 40h20" stroke="#252b4a" stroke-width="2.4"/>${resZ(30,40)}${resZ(90,40)}<path d="M150 40h10" stroke="#252b4a" stroke-width="2.4"/><text x="85" y="74" style="font:700 13px ui-monospace;text-anchor:middle;fill:#5b74f0">R = R1 + R2</text>
 <path d="M185 40h20 M205 20v40 M205 20h10 M205 60h10 M271 20h10 M271 60h10 M281 20v40 M281 40h20" fill="none" stroke="#252b4a" stroke-width="2.4"/>${resZ(215,20).replace(/h8"/,'h0"')}${resZ(215,60)}<text x="243" y="96" style="font:700 13px ui-monospace;text-anchor:middle;fill:#2f9e6a">1/R = 1/R1 + 1/R2</text><text x="243" y="116" style="font:700 12px ui-monospace;text-anchor:middle;fill:#2f9e6a">R = R1·R2 ÷ (R1+R2)</text><text x="85" y="120" style="font:800 14px Rubik;text-anchor:middle">${LG()==='en'?'Series':''+T('توالي')+''}</text><text x="243" y="140" style="font:800 14px Rubik;text-anchor:middle">${LG()==='en'?'Parallel':''+T('توازي')+''}</text></svg>`;
function laws(){const TT=TX(),lg=LG();
 st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${TT.lawsTitle}</h2><p class="lead" style="margin:0">${TT.lawsLead}</p></div><div class="cards">${LAWS.map(o=>{let body='';
  if(o.k==='tri')body=triSVG(o)+`<div class="f" id="tf-${o.id}" style="text-align:center;font-size:20px;direction:ltr">${TT.tapTri}</div><div class="note" id="tn-${o.id}" style="text-align:center"></div>`;
  else if(o.k==='wheel')body=wheelSVG();else if(o.k==='ptri')body=ptriSVG();else if(o.k==='yd')body=ydSVG();else if(o.k==='rs')body=rsSVG();
  else body=`<div class="f" style="text-align:center;font-size:19px">${esc(o.f)}</div><p style="margin:6px 0">${esc(o.ex[lg])}</p>`;
  return`<div class="card"><h3>${esc(o.t[lg])}</h3>${body}<div class="warn" style="margin:10px 0 0"><b>${TT.tip}:</b> ${esc(o.tip[lg])}</div></div>`}).join('')}</div>`}

/* ---------- calc / field ---------- */
function calc(){st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${T('حاسبات المهندس')}</h2><p class="lead" style="margin:0">${T('نتائج تقريبية للتعلم والتحقق السريع. التصميم النهائي حسب الكود المعتمد وكتالوج الصانع.')}</p></div><div class="cards">${CALC.map((C,i)=>`<div class="card calc" data-ci="${i}"><h3>${C.t}</h3>${C.note?`<p class="note">${C.note}</p>`:''}<div class="frm">${C.f.map(([k,l,d])=>`<label>${l}${Array.isArray(d)?`<select data-k="${k}">${d.map(o=>`<option value="${o}">${T(String(o))}</option>`).join('')}</select>`:`<input data-k="${k}" type="number" inputmode="decimal" step="any" value="${d}">`}</label>`).join('')}</div><div class="diff out" style="background:var(--blue2);white-space:pre-line;line-height:1.8"></div></div>`).join('')}</div>`;
 $$('[data-ci]').forEach(c=>{runCalc(c);c.addEventListener('input',()=>runCalc(c))})}
function runCalc(card){const C=CALC[card.dataset.ci];const v={};card.querySelectorAll('[data-k]').forEach(e=>{const x=e.value;v[e.dataset.k]=e.tagName==='SELECT'?(isNaN(+x)?x:+x):(x===''?0:+x)});try{card.querySelector('.out').innerHTML=C.run(v)}catch(e){card.querySelector('.out').textContent=''+T('تحقق من المدخلات')+''}}
function field(){st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${T('خبرات ميدانية')}</h2><p class="lead" style="margin:0">${T('خلاصة ممارسات العمل المتعارف عليها في المواقع واللوحات والصيانة، من المعايير الشائعة (IEC 60364، NFPA 70E) وتجارب الفنيين والمهندسين.')}</p></div><div class="cards">${allTips().map(([t,l])=>`<div class="card"><h3>${esc(t)}</h3><ul>${l.map(x=>`<li>${esc(x)}</li>`).join('')}</ul></div>`).join('')}</div>`}

/* ---------- test ---------- */
const LVN=[''+T('الكل')+'',''+T('سهل')+'',''+T('متوسط')+'',''+T('صعب')+''];
function testPanel(){if(R)return drawQ();const c=S.cfg,Q=allQ();if(!c.n)c.n=CFG.test.n;
 const cnt=t=>Q.filter(q=>q.t===t).length;const sel=c.topics.length?c.topics:[];const pool=poolFor({topics:sel,lvl:c.lvl,wrongOnly:c.wrongOnly});
 st.innerHTML=`<div class="panel"><h2>${T('الاختبار')}</h2><p class="lead">${T('اختر المواضيع والعدد والمستوى. كل إجابة صحيحة = 2 XP.')}</p>
 <div class="fld"><span class="lbl">${T('المواضيع')} <button class="lnk" data-a="tall" style="font-size:13px;margin-inline-start:6px">${T('كل المواضيع')}</button></span><div class="chips">${TOPICS.map(([k,n])=>`<button class="chip" data-tp="${k}" aria-pressed="${!sel.length||sel.includes(k)}">${tpN(k)} <small>${cnt(k)}</small></button>`).join('')}</div><div class="note">${T('بدون تحديد = كل المواضيع.')}</div></div>
 <div class="fld"><span class="lbl">${T('عدد الأسئلة')}</span><div class="cnt"><input type="range" id="cn" min="5" max="100" value="${Math.min(100,c.n)}"><output id="co">${Math.min(100,c.n)}</output></div><div class="row">${[10,20,30,50,100].map(n=>`<button class="chip" data-n="${n}" aria-pressed="${c.n==n}">${n}</button>`).join('')}</div></div>
 <div class="fld"><span class="lbl">${T('المستوى')}</span><div class="chips">${LVN.map((n,i)=>`<button class="chip" data-lvl="${i}" aria-pressed="${c.lvl==i}">${n}</button>`).join('')}</div></div>
 <div class="fld"><label class="tog"><input type="checkbox" id="ctm" ${c.timer?'checked':''}> ${T('مؤقت 30 ثانية لكل سؤال')}</label><label class="tog"><input type="checkbox" id="cwr" ${c.wrongOnly?'checked':''}> ${T('أسئلتي الخاطئة فقط (')}${Object.keys(S.wrong).length})</label><label class="tog"><input type="checkbox" id="cau" ${c.auto?'checked':''}> ${T('الانتقال التلقائي بعد الإجابة الصحيحة')}</label></div>
 <button class="btn p" style="width:100%;min-height:54px;font-size:18px" data-a="qstart" ${pool.length?'':'disabled'}>${T('ابدأ (')}${Math.min(pool.length,c.n)} ${T('سؤالاً متاحاً من')} ${pool.length})</button>
 ${(SAMPLE&&CFG.test.ai)||AIOK()&&OWNER?`<div class="ai" style="margin-top:14px"><b>${T('أسئلة جديدة بالذكاء الاصطناعي')}</b><p class="note" style="margin:4px 0 10px">${T('يكتب Claude أسئلة جديدة لم ترها من قبل في المواضيع المختارة.')}</p><div class="row"><select class="inp" id="aiN" style="width:auto"><option>5</option><option selected>10</option><option>20</option></select><button class="btn y" data-a="aiq">${T('ولّد واختبرني')}</button></div><div id="aist" class="note"></div></div>`:''}</div>`;
 const r=$('#cn');r.oninput=()=>{c.n=+r.value;$('#co').textContent=r.value;save()}}
function poolFor(o){let Q=allQ();if(o.topics&&o.topics.length)Q=Q.filter(q=>o.topics.includes(q.t));if(o.lvl)Q=Q.filter(q=>q.l===+o.lvl);if(o.wrongOnly)Q=Q.filter(q=>S.wrong[q.id]);return Q}
let QT=null;function stopQT(){clearInterval(QT);QT=null}
function startQuiz(o){const pool=o.qs||poolFor(o);if(!pool.length){gtoast(''+T('لا توجد أسئلة بهذه الإعدادات')+'');return}
 const pick=o.qs?o.qs:shuf(pool).sort((a,b)=>(S.wrong[b.id]?1:0)-(S.wrong[a.id]?1:0)).slice(0,o.n||20);
 R={qs:shuf(pick).map(q=>({q,o:shuf([q.a,...q.w]),c:null})),i:0,ok:0,o,timer:o.timer??S.cfg.timer};if(S.view!=='test'){S.view='test';save();history.replaceState(null,'','#test');header();document.body.classList.remove('lab')}drawQ()}
function drawQ(){stopQT();const it=R.qs[R.i],q=it.q;const n=R.qs.length;
 st.innerHTML=`<div class="q"><div class="qh"><span>${T('سؤال')} ${R.i+1} ${T('من')} ${n} · <span class="tag">${esc(topicName(q.t))}</span>${q.ai?'<span class="tag y">'+T('ذكي')+'</span>':''}</span><span>${R.timer&&!it.c?`<span class="timer" id="qtm">30</span> ${T('ث ·')} `:''}${T('صحيح')} ${R.ok}</span></div><div class="qbar"><i style="width:${R.i/n*100}%"></i></div>
 <div class="qs">${esc(q.q)}</div><div class="opts">${it.o.map((x,i)=>`<button class="opt ${it.c!=null?(x===q.a?'ok':i===it.c?'no':''):''}" data-o="${i}" ${it.c!=null?'disabled':''}>${esc(x)}</button>`).join('')}</div>
 ${it.c!=null?fbHTML(it):''}<div class="row" style="justify-content:space-between;margin-top:14px"><button class="btn ghost" data-a="qquit">${T('إنهاء الاختبار')}</button>${it.c!=null?`<button class="btn p" data-a="qnext">${R.i+1<n?''+T('التالي')+'':''+T('النتيجة')+''}</button>`:''}</div></div>`;
 if(R.timer&&it.c==null){let t=30;QT=setInterval(()=>{t--;const e=$('#qtm');if(e)e.textContent=t;if(t<=0){stopQT();answer(-1)}},1000)}}
function fbHTML(it){const ok=it.o[it.c]===it.q.a;return`<div class="fb ${ok?'ok':'no'}"><h3>${ok?''+T('إجابة صحيحة')+'':it.c<0?''+T('انتهى الوقت')+'':''+T('ليست هذه')+''}</h3>${ok?'':`<p>${T('الصحيح:')} <b>${esc(it.q.a)}</b></p>`}<p>${esc(it.q.e)}</p></div>`}
let AT=null;
function answer(i){const it=R.qs[R.i];if(it.c!=null)return;stopQT();it.c=i;const ok=i>=0&&it.o[i]===it.q.a;if(ok){R.ok++;delete S.wrong[it.q.id]}else if(it.q.id)S.wrong[it.q.id]=1;save();drawQ();if(ok&&S.cfg.auto){clearTimeout(AT);AT=setTimeout(()=>{if(R&&R.qs[R.i]===it)qnext()},1600)}}
function qnext(){clearTimeout(AT);if(!R)return;if(R.i+1<R.qs.length){R.i++;drawQ()}else finishQuiz()}
const starsOf=p=>p>=90?3:p>=70?2:p>=50?1:0;
function finishQuiz(){const n=R.qs.filter(x=>x.c!=null).length||1,pct=Math.round(R.ok/n*100),o=R.o;if(o.final&&typeof PRO_final==='function')PRO_final(R.ok,R.qs.length);const wrong=R.qs.filter(x=>x.c!=null&&x.q.a!==x.o[x.c]);
 if(o.tag&&pct>=CFG.test.pass)S.done.quiz[o.tag]=1;const topics=[...new Set(R.qs.map(x=>x.q.t))];
 saveAttempt({type:'quiz',title:o.ai?''+T('أسئلة ذكية')+'':topics.length>3?''+T('متنوع')+'':topics.map(topicName).join(''+T('،')+' '),correct:R.ok,total:n,pct,wrong:wrong.map(x=>x.q.q.slice(0,80)).slice(0,20)});
 addXP(R.ok*2+(pct===100?10:0),''+T('الاختبار')+'');const aiQs=o.ai?R.qs.map(x=>x.q):null;const s=starsOf(pct);
 st.innerHTML=`<div class="q res"><div class="stars">${'★'.repeat(s)}<span>${'★'.repeat(3-s)}</span></div><div class="score">${pct}%</div><p>${R.ok} ${T('من')} ${n} ${T('صحيحة ·')} ${pct>=CFG.test.pass?''+T('ناجح')+'':''+T('تحتاج مراجعة')+''}</p>
 ${wrong.length?`<h3 style="text-align:start;margin-top:14px">${T('راجع أخطاءك')}</h3><ul class="wl">${wrong.map(x=>`<li><b>${esc(x.q.q)}</b><br><span style="color:var(--ok)">${esc(x.q.a)}</span><div class="note">${esc(x.q.e)}</div></li>`).join('')}</ul>`:'<p>'+T('ممتاز! لا أخطاء.')+'</p>'}
 <div class="row" style="justify-content:center"><button class="btn p" data-a="qagain">${T('اختبار جديد')}</button>${wrong.length?'<button class="btn" data-a="qwrong">'+T('أعد أخطائي')+'</button>':''}<button class="btn" data-go="path">${T('المسار')}</button>${OWNER&&aiQs?'<button class="btn y" data-a="aisave">'+T('أضف الأسئلة للبنك')+'</button>':''}</div></div>`;
 finishQuiz.ai=aiQs;R=null;window.scrollTo({top:0})}
async function aiQuestions(){if(!AIOK()&&!SAMPLE)return;const n=+$('#aiN').value,topics=S.cfg.topics.length?S.cfg.topics:TOPICS.map(t=>t[0]);const lv=S.cfg.lvl?LVN[S.cfg.lvl]:''+T('متنوع')+'';const ex=allQ().filter(q=>topics.includes(q.t)).slice(0,25).map(q=>'- '+q.q).join('\n');
 $('#aist').textContent=''+T('Claude يكتب الأسئلة…')+'';
 /*@noT*/const prompt=`اكتب ${n} أسئلة اختيار من متعدد جديدة باللغة العربية لمهندسي وفنيي الكهرباء في المواضيع: ${topics.map(topicName).join('، ')}. المستوى: ${lv}. ركّز على مواقف عملية من المواقع واللوحات والقياس والتحكم، ومعلومات صحيحة تقنياً حسب IEC. لا تكرر هذه الأسئلة الموجودة:\n${ex}\nأعد JSON فقط: مصفوفة عناصر بالشكل {"t":"معرّف الموضوع من (${topics.join(', ')})","l":1-3,"q":"السؤال","a":"الإجابة الصحيحة","w":["خطأ1","خطأ2","خطأ3"],"e":"شرح قصير"}`;/*@T*/
 try{const v=await aiJSON(prompt);const arr=(Array.isArray(v)?v:(v&&v.questions)||[]).filter(q=>q&&typeof q.q==='string'&&typeof q.a==='string'&&Array.isArray(q.w)&&q.w.length>=3).map((q,i)=>({id:'ai'+Date.now()+i,t:TOPICS.some(t=>t[0]===q.t)?q.t:topics[0],l:Math.min(3,Math.max(1,+q.l||2)),q:String(q.q),a:String(q.a),w:q.w.slice(0,3).map(String),e:String(q.e||''),ai:1}));
  if(!arr.length)throw 0;startQuiz({qs:arr,ai:1})}catch(e){const m=$('#aist');if(m)m.textContent=e&&e.code==='rate_limited'?''+T('تم الوصول للحد المؤقت، حاول بعد قليل.')+'':''+T('تعذّر توليد الأسئلة الآن. حاول مرة أخرى.')+''}}

/* ---------- mine ---------- */
document.addEventListener('submit',async e=>{if(e.target.id!=='rsf')return;e.preventDefault();const c=$('#rsc').value.trim();if(!c)return;$('#rsm').textContent=''+T('جارٍ الاسترجاع…')+'';try{const j=await gget('restore',{uid:c});if(!j.ok||!j.data)throw 0;const d=JSON.parse(j.data);Object.assign(S,d);S.done=Object.assign(clone(DEF_S.done),S.done||{});uid=c;localStorage.setItem('ew3_uid',c);document.cookie='ew3_uid='+c+';max-age=31536000;path=/;SameSite=Lax';save();header();mine();gtoast(''+T('تم استرجاع تقدمك')+'')}catch(err){$('#rsm').textContent=''+T('لم يُعثر على هذا الرمز.')+''}});
function mine(){const H=S.h,qa=H.filter(a=>a.type==='quiz');const avg=qa.length?Math.round(qa.reduce((s,a)=>s+a.pct,0)/qa.length):0;
 st.innerHTML=`<div class="panel"><h2>${T('نتائجي')}</h2><p class="lead">${esc(S.name)} · ${LEVELS[levelOf(S.xp)][1]}${ONLINE?' '+T('· نتائجك محفوظة في حسابك')+'':''}</p>
 <div class="stats" style="margin-bottom:16px"><div class="kpi"><b>${S.xp}</b><span>${T('نقاط خبرة')}</span></div><div class="kpi"><b>${qa.length}</b><span>${T('اختبار · متوسط')} ${avg}%</span></div><div class="kpi"><b>${Object.keys(S.done.fault).length}</b><span>${T('عطل مكتشف')}</span></div><div class="kpi"><b>${Object.keys(S.done.build).length}</b><span>${T('دائرة بنيتها')}</span></div></div>
 ${H.length?`<table class="stack"><thead><tr><th>${T('النوع')}</th><th>${T('العنوان')}</th><th>${T('النتيجة')}</th><th>${T('التاريخ')}</th></tr></thead><tbody>${H.slice(0,80).map(a=>`<tr><td>${a.type==='quiz'?''+T('اختبار')+'':a.type==='fault'?''+T('عطل')+'':''+T('بناء')+''}</td><td>${esc(a.title||'')}</td><td>${a.type==='quiz'?`<span class="sm-stars">${'★'.repeat(starsOf(a.pct))}</span> ${a.pct}%`:a.ok?''+T('✓ نجح')+'':'✗'}${a.meas!=null?` · ${a.meas} ${T('قياس')}`:''}</td><td>${fmtD(a.at)}</td></tr>`).join('')}</tbody></table>`:'<div class="empty">'+T('لا توجد نتائج بعد. ابدأ اختباراً أو تحدياً.')+'</div>'}
 ${MODE==='gas'&&ONLINE?`<div class="ai" style="margin-top:14px"><b>${T('رمز الاستعادة')}</b><p class="note" style="margin:4px 0 8px">${T('احفظ هذا الرمز لاسترجاع تقدمك على جهاز آخر:')} <b dir="ltr" style="user-select:all">${esc(uid)}</b></p><form id="rsf" class="row"><input class="inp" id="rsc" dir="ltr" placeholder="${T('الصق رمزاً من جهاز آخر')}" style="flex:1"><button class="btn" type="submit">${T('استرجاع')}</button></form><p class="note" id="rsm"></p></div>`:''}
 <div class="row" style="margin-top:14px">${Object.keys(S.wrong).length?`<button class="btn" data-a="qwrong2">${T('اختبرني في أخطائي (')}${Object.keys(S.wrong).length})</button>`:''}</div></div>`}

/*@noT*//* ================= ADMIN ================= */
let AD={tab:'users',players:[],open:null,items:{},prop:null,busy:false,qsrch:''};
async function admin(){if(!OWNER)return go('home');const t=AD.tab;
 const tabs=[['users','المستخدمون'],['files','الملفات ← دروس واختبارات'],['ai','المساعد الذكي'],['settings','الإعدادات'],['qs','الأسئلة'],['content','الدروس والنصائح']];
 st.innerHTML=`<div class="panel"><div class="qh"><h2 style="margin:0">لوحة المسؤول</h2><span class="note">تظهر لك وحدك</span></div>${ONLINE?'':'<div class="warn">تعذّر الاتصال بقاعدة البيانات، لذلك لن تُحفظ التعديلات.</div>'}${MODE==='gas'?'<div class="row" style="justify-content:flex-end;margin-bottom:6px"><button class="btn ghost" data-a="logout">خروج المسؤول</button></div>':''}<div class="atabs">${tabs.map(([k,n])=>`<button data-at="${k}" aria-pressed="${t===k}">${n}</button>`).join('')}</div><div id="ap"></div></div>`;
 ({users:adUsers,files:adFiles,ai:adAI,settings:adSettings,qs:adQs,content:adContent})[t]()}
async function adUsers(){const ap=$('#ap');ap.innerHTML='<div class="empty">جارٍ تحميل المستخدمين…</div>';if(!ONLINE&&MODE!=='claude'){ap.innerHTML='<div class="empty">غير متصل بقاعدة البيانات.</div>';return}
 try{if(MODE==='claude'){const q=await timeout(db.collection('players').get(),10000);AD.players=q.docs.map(d=>Object.assign({id:d.id},clone(d.data())))}else{const j=await gget('list',{key:AKEY});if(!j.ok)throw 0;AD.players=j.players||[]}AD.players.sort((a,b)=>(b.last||0)-(a.last||0))}catch(e){ap.innerHTML='<div class="warn">تعذّر التحميل.</div><button class="btn p" data-a="adreload">إعادة المحاولة</button>';return}drawUsers()}
function drawUsers(){const P=AD.players,ap=$('#ap');if(!ap||AD.tab!=='users')return;const att=P.reduce((s,p)=>s+(+p.count||0),0),sum=P.reduce((s,p)=>s+(+p.sum||0),0);const avg=p=>p.count?Math.round(p.sum/p.count):0;
 ap.innerHTML=`<div class="row" style="justify-content:flex-end;margin-bottom:8px"><button class="btn" data-a="adreload">تحديث</button></div><div class="stats" style="margin-bottom:14px"><div class="kpi"><b>${P.length}</b><span>متعلم مسجّل</span></div><div class="kpi"><b>${att}</b><span>اختبار</span></div><div class="kpi"><b>${att?Math.round(sum/att):0}%</b><span>متوسط الكل</span></div><div class="kpi"><b>${P.filter(p=>p.last&&Date.now()-p.last<864e5).length}</b><span>نشط اليوم</span></div></div>
 ${P.length?`<table class="stack"><thead><tr><th>الاسم</th><th>المستوى</th><th>الاختبارات</th><th>الأعطال/البناء</th><th>آخر نشاط</th></tr></thead><tbody>${P.map(p=>`<tr><td><button class="lnk" data-u="${esc(p.id)}">${esc(p.name||'بدون اسم')}</button></td><td>${esc(p.level||'')} · ${+p.xp||0} XP</td><td>${+p.count||0} · ${avg(p)}%</td><td>${+p.faults||0} / ${+p.builds||0}</td><td>${p.last?fmtD(p.last):'—'}</td></tr>${AD.open===p.id?`<tr class="det"><td colspan="5">${AD.items[p.id]?(AD.items[p.id].length?AD.items[p.id].map(a=>`<div style="padding:6px 0;border-bottom:1px solid var(--line)"><b>${a.type==='quiz'?(+a.correct)+'/'+(+a.total)+' ('+(+a.pct)+'%)':a.ok?'✓':'✗'}</b> · ${esc(a.type==='quiz'?'اختبار':a.type==='fault'?'عطل':'بناء')}: ${esc(a.title||'')} · <span class="note">${fmtD(a.at)}</span>${Array.isArray(a.wrong)&&a.wrong.length?`<div class="note">أخطاء: ${a.wrong.map(esc).join(' · ')}</div>`:''}</div>`).join(''):'<span class="note">لا توجد نتائج بعد.</span>'):'<span class="note">جارٍ التحميل…</span>'}</td></tr>`:''}`).join('')}</tbody></table>`:'<div class="empty">لم يسجّل أحد بعد. شارك رابط التطبيق.</div>'}`}
async function openUser(id){if(AD.open===id){AD.open=null;return drawUsers()}AD.open=id;drawUsers();try{if(MODE==='claude'){const q=await timeout(db.collection(`attempts/${id}/items`).get(),10000);AD.items[id]=q.docs.map(d=>clone(d.data()))}else{const j=await gget('attempts',{key:AKEY,uid:id});AD.items[id]=j.items||[]}AD.items[id].sort((a,b)=>b.at-a.at)}catch(e){AD.items[id]=[]}drawUsers()}
async function saveCfg(next,label){if(MODE==='none'||(MODE==='claude'&&!db)){gtoast('غير متصل: لا يمكن الحفظ');return false}const prev=clone(CFG);next.log=[{at:Date.now(),t:label||'تعديل'}].concat(next.log||[]).slice(0,30);
 try{if(MODE==='claude'){await db.doc('config/prev').set({cfg:JSON.stringify(Object.assign({},prev,{log:[]}))});await db.doc('config/app').set(next)}else{const j=await gpost({type:'config',key:AKEY,cfg:next});if(!j||!j.ok)throw 0}CFG=next;applyCfg();gtoast('تم الحفظ والتطبيق لكل المستخدمين');return true}catch(e){gtoast('تعذّر الحفظ: تأكد من الاتصال وكلمة المرور');return false}}
function adSettings(){const c=CFG,ap=$('#ap');ap.innerHTML=`<form id="sf"><div class="frm">
 <label>اسم التطبيق<input name="title" value="${esc(c.title)}"></label><label>الوصف تحت الاسم<input name="subtitle" value="${esc(c.subtitle)}"></label>
 <label class="full">عنوان الصفحة الرئيسية<input name="heroTitle" value="${esc(c.heroTitle)}"></label><label class="full">نص الصفحة الرئيسية<textarea name="heroText">${esc(c.heroText)}</textarea></label>
 <label class="full">عنوان الرئيسية بالإنجليزية<input name="heroTitleEn" value="${esc(c.heroTitleEn||'')}" dir="ltr"></label><label class="full">نص الرئيسية بالإنجليزية<textarea name="heroTextEn" dir="ltr">${esc(c.heroTextEn||'')}</textarea></label>
 <label class="full">إعلان يظهر للجميع في الرئيسية (اتركه فارغاً لإخفائه)<textarea name="announce">${esc(c.announce)}</textarea></label>
 <label>اللون الأساسي<input type="color" name="accent" value="${okColor(c.accent)?c.accent:'#5b74f0'}"></label><label>اللون الثانوي<input type="color" name="accent2" value="${okColor(c.accent2)?c.accent2:'#ffd88a'}"></label>
 <label>عدد أسئلة الاختبار الافتراضي<input type="number" name="n" min="5" max="100" value="${c.test.n}"></label><label>نسبة النجاح %<input type="number" name="pass" min="10" max="100" value="${c.test.pass}"></label></div>
 <label class="tog"><input type="checkbox" name="ai" ${c.test.ai?'checked':''}> السماح للمتعلمين بتوليد أسئلة بالذكاء الاصطناعي</label>
 <div class="fld"><span class="lbl">الأقسام الظاهرة</span><div class="chips">${TABS.map(([k,n])=>`<label class="chip tog" style="min-height:40px"><input type="checkbox" name="tab_${k}" ${c.tabs[k]===false?'':'checked'}> ${n}</label>`).join('')}</div></div>
 <div class="frm"><label class="full">CSS إضافي (متقدم)<textarea name="css" dir="ltr" style="font-family:ui-monospace,monospace">${esc(c.css)}</textarea></label></div>
 <div class="row"><button class="btn p" type="submit">حفظ وتطبيق</button><button class="btn" type="button" data-a="cfgundo">تراجع عن آخر تعديل</button><button class="btn ghost" type="button" data-a="cfgreset">استعادة الافتراضي</button></div></form>
 <h3 style="margin:18px 0 6px">نقل الإعدادات بين النسختين</h3><p class="note">انسخ كل الإعدادات والمحتوى المضاف (JSON) من نسخة والصقه في الأخرى، مثلاً من نسخة claude.ai بعد تعديلها بالمساعد الذكي إلى الرابط المستقل.</p><div class="row"><button class="btn" type="button" data-a="cfgexp">نسخ الإعدادات</button><button class="btn" type="button" data-a="cfgimp">استيراد الإعدادات الملصقة</button></div><textarea class="inp" id="cfgx" dir="ltr" placeholder="الصق JSON هنا للاستيراد" style="margin-top:8px;min-height:80px"></textarea>
 <h3 style="margin:18px 0 6px">سجل التعديلات</h3>${c.log.length?`<ul class="wl">${c.log.map(l=>`<li>${esc(l.t)} <span class="note">· ${fmtD(l.at)}</span></li>`).join('')}</ul>`:'<p class="note">لا يوجد.</p>'}`;
 $('#sf').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),n=clone(CFG);['title','subtitle','heroTitle','heroText','heroTitleEn','heroTextEn','announce','accent','accent2','css'].forEach(k=>n[k]=String(f.get(k)||''));n.test=Object.assign({},n.test,{n:Math.max(5,Math.min(100,+f.get('n')||20)),pass:Math.max(10,Math.min(100,+f.get('pass')||60)),ai:!!f.get('ai')});n.tabs={};TABS.forEach(([k])=>{if(!f.get('tab_'+k))n.tabs[k]=false});if(await saveCfg(n,'تعديل الإعدادات يدوياً'))admin()}}
function adQs(){const ap=$('#ap');const s=AD.qsrch.trim();const found=s?QB.filter(q=>q.q.includes(s)||q.a.includes(s)).slice(0,30):[];
 ap.innerHTML=`<h3>إضافة سؤال</h3><form id="qf"><div class="frm"><label>الموضوع<select name="t">${TOPICS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label>المستوى<select name="l"><option value="1">سهل</option><option value="2" selected>متوسط</option><option value="3">صعب</option></select></label>
 <label class="full">السؤال<input name="q" required></label><label class="full">الإجابة الصحيحة<input name="a" required></label><label>خطأ 1<input name="w1" required></label><label>خطأ 2<input name="w2" required></label><label>خطأ 3<input name="w3" required></label><label class="full">الشرح<input name="e"></label></div><button class="btn p" type="submit">إضافة</button></form>
 <h3 style="margin-top:18px">الأسئلة المضافة (${CFG.qs.length})</h3>${CFG.qs.length?`<ul class="wl">${CFG.qs.map(q=>`<li><span class="tag">${esc(topicName(q.t))}</span> ${esc(q.q)} <button class="lnk" style="color:var(--bad)" data-delq="${esc(q.id)}">حذف</button></li>`).join('')}</ul>`:'<p class="note">لا يوجد. يمكنك أيضاً طلب أسئلة من المساعد الذكي.</p>'}
 <h3 style="margin-top:18px">إخفاء أسئلة من البنك الأساسي</h3><input class="inp" id="qsr" placeholder="ابحث بكلمة من السؤال" value="${esc(s)}"><ul class="wl">${found.map(q=>`<li>${esc(q.q)} <button class="lnk" data-hq="${q.id}">${CFG.hideQ.includes(q.id)?'إظهار':'إخفاء'}</button></li>`).join('')}</ul>${CFG.hideQ.length?`<p class="note">مخفي حالياً: ${CFG.hideQ.length} سؤال.</p>`:''}`;
 $('#qf').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),n=clone(CFG);n.qs.push({id:'c'+Date.now(),t:f.get('t'),l:+f.get('l'),q:f.get('q'),a:f.get('a'),w:[f.get('w1'),f.get('w2'),f.get('w3')],e:f.get('e')||''});if(await saveCfg(n,'إضافة سؤال'))adQs()};
 const qs=$('#qsr');qs.oninput=()=>{AD.qsrch=qs.value;clearTimeout(adQs.t);adQs.t=setTimeout(()=>{adQs();const x=$('#qsr');x.focus();x.setSelectionRange(x.value.length,x.value.length)},400)}}
function adContent(){const ap=$('#ap');ap.innerHTML=`<h3>إضافة درس</h3><form id="lf"><div class="frm"><label class="full">العنوان<input name="t" required></label><label>الموضوع<select name="top">${TOPICS.map(([k,n])=>`<option value="${k}">${n}</option>`).join('')}</select></label><label>اللغة<select name="lang"><option value="ar">العربية</option><option value="en">English</option></select></label><label class="full">نص الدرس (افصل الفقرات بسطر فارغ، والعناوين تبدأ بـ ##، والنقاط تبدأ بـ -)<textarea name="b" required style="min-height:140px"></textarea></label></div><button class="btn p" type="submit">إضافة الدرس</button></form>
 ${CFG.lessons.length?`<ul class="wl">${CFG.lessons.map(l=>`<li>${esc(l.t)} <span class="tag">${l.lang==='en'?'EN':'ع'}</span>${l.src?` <span class="note">من ${esc(l.src)}</span>`:''} <button class="lnk" style="color:var(--bad)" data-dell="${esc(l.id)}">حذف</button></li>`).join('')}</ul>`:''}
 <h3 style="margin-top:18px">إضافة بطاقة خبرة ميدانية</h3><form id="tf"><div class="frm"><label class="full">العنوان<input name="t" required></label><label class="full">النقاط (كل سطر نقطة)<textarea name="items" required></textarea></label></div><button class="btn p" type="submit">إضافة البطاقة</button></form>
 ${CFG.tips.length?`<ul class="wl">${CFG.tips.map((t,i)=>`<li>${esc(t.t)} <button class="lnk" style="color:var(--bad)" data-delt="${i}">حذف</button></li>`).join('')}</ul>`:''}`;
 $('#lf').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),n=clone(CFG);n.lessons.push({id:'cl'+Date.now(),t:f.get('t'),top:f.get('top'),lang:f.get('lang')||'ar',b:f.get('b')});if(await saveCfg(n,'إضافة درس'))adContent()};
 $('#tf').onsubmit=async e=>{e.preventDefault();const f=new FormData(e.target),n=clone(CFG);n.tips.push({t:f.get('t'),items:String(f.get('items')).split('\n').map(s=>s.trim()).filter(Boolean)});if(await saveCfg(n,'إضافة بطاقة خبرة'))adContent()}}
/* ---- files → lessons & quizzes ---- */
const LIBS={pdf:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js',pdfw:'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js',docx:'https://cdnjs.cloudflare.com/ajax/libs/mammoth/1.6.0/mammoth.browser.min.js'};
const loadScript=src=>new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>rej(new Error('lib'));document.head.appendChild(s)});
async function fileText(f){const n=f.name.toLowerCase();if(n.endsWith('.pdf')){await loadScript(LIBS.pdf);pdfjsLib.GlobalWorkerOptions.workerSrc=LIBS.pdfw;const pdf=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;let t='';for(let i=1;i<=Math.min(pdf.numPages,80);i++){const p=await pdf.getPage(i);const c=await p.getTextContent();t+=c.items.map(x=>x.str+(x.hasEOL?'\n':' ')).join('')+'\n\n'}return t}
 if(n.endsWith('.docx')){await loadScript(LIBS.docx);return(await mammoth.extractRawText({arrayBuffer:await f.arrayBuffer()})).value}if(/\.(txt|md|csv|html?)$/.test(n))return await f.text();throw new Error('type')}
let FD={name:'',text:'',title:'',top:'basics',lang:'ar',n:10,busy:'',les:null,qs:null,msg:''};
function adFiles(){const ap=$('#ap');const ai=AIOK();
 ap.innerHTML=`<div class="ai"><h3>حوّل ملفاتك إلى دروس واختبارات</h3><p class="note" style="margin:4px 0 10px">ارفع ملف PDF أو Word (docx) أو نص (txt). يُستخرج النص على جهازك، ثم تحفظه درساً مباشرة، أو يرتّبه الذكاء الاصطناعي في درس منظم ويولّد منه أسئلة اختيار من متعدد.${ai?'':MODE==='gas'?' <b>الذكاء الاصطناعي غير مفعّل بعد:</b> ضع مفتاح Gemini في كود Google Apps Script (السطر الثاني). بدونه يمكنك حفظ الدروس فقط.':' الذكاء الاصطناعي غير متاح في هذا العرض.'}</p>
 <label class="btn p" style="display:inline-flex;align-items:center;min-height:48px;cursor:pointer">اختر ملفاً<input type="file" id="ff" accept=".pdf,.docx,.txt,.md" hidden></label> <span class="note" id="fst">${esc(FD.busy||FD.msg||(FD.name?'الملف: '+FD.name:''))}</span></div>
 ${FD.text?`<div class="card" style="margin-top:12px"><div class="frm"><label class="full">عنوان الدرس<input id="ft" value="${esc(FD.title)}"></label><label>الموضوع<select id="ftp">${TOPICS.map(([k,n])=>`<option value="${k}" ${FD.top===k?'selected':''}>${n}</option>`).join('')}</select></label><label>لغة الدرس والأسئلة<select id="flg"><option value="ar" ${FD.lang==='ar'?'selected':''}>العربية</option><option value="en" ${FD.lang==='en'?'selected':''}>English</option></select></label><label>عدد الأسئلة<select id="fn">${[5,10,15,20,30].map(n=>`<option ${FD.n==n?'selected':''}>${n}</option>`).join('')}</select></label>
 <label class="full">النص المستخرج (${FD.text.length.toLocaleString('en')} حرف، يمكنك تعديله)<textarea id="fx" style="min-height:180px">${esc(FD.text.slice(0,60000))}</textarea></label></div>
 <div class="row"><button class="btn ok" data-a="fsave">حفظ كدرس كما هو</button><button class="btn p" data-a="fles" ${ai&&!FD.busy?'':'disabled'}>ترتيب الدرس بالذكاء</button><button class="btn y" data-a="fqz" ${ai&&!FD.busy?'':'disabled'}>توليد اختبار</button><button class="btn p" data-a="fboth" ${ai&&!FD.busy?'':'disabled'}>درس + اختبار معاً</button></div></div>`:''}
 ${FD.les?`<div class="card" style="margin-top:12px"><h3>معاينة الدرس: ${esc(FD.les.t)}</h3><div class="lb" style="padding:0;max-height:320px;overflow:auto">${mdLite(FD.les.b)}</div></div>`:''}
 ${FD.qs?`<div class="card" style="margin-top:12px"><h3>معاينة الأسئلة (${FD.qs.length})</h3><ol>${FD.qs.map(q=>`<li><b>${esc(q.q)}</b><br><span style="color:var(--ok)">✓ ${esc(q.a)}</span> <span class="note">· ${q.w.map(esc).join(' · ')}</span></li>`).join('')}</ol></div>`:''}
 ${FD.les||FD.qs?`<div class="row" style="margin-top:10px"><button class="btn ok" data-a="fpub">نشر للمتعلمين</button><button class="btn ghost" data-a="fdrop">تجاهل</button></div>`:''}`;
 $('#ff').onchange=async e=>{const f=e.target.files[0];if(!f)return;if(f.size>15e6){gtoast('الملف أكبر من 15MB');return}FD={...FD,name:f.name,text:'',les:null,qs:null,msg:'',busy:'جارٍ استخراج النص…'};adFiles();try{let t=(await fileText(f)).replace(/[ \t]+/g,' ').replace(/\n{3,}/g,'\n\n').trim();if(t.length<40)throw new Error('empty');FD.text=t;FD.title=f.name.replace(/\.[^.]+$/,'');FD.busy='';FD.msg='تم استخراج النص من '+f.name}catch(err){FD.busy='';FD.msg=err.message==='type'?'صيغة غير مدعومة. استخدم PDF أو docx أو txt.':err.message==='empty'?'لم أجد نصاً في الملف (قد يكون صوراً ممسوحة ضوئياً).':'تعذّر قراءة الملف.'}adFiles()};
 const keep=()=>{const g=id=>$(id);if(g('#ft')){FD.title=g('#ft').value;FD.top=g('#ftp').value;FD.lang=g('#flg').value;FD.n=+g('#fn').value;FD.text=g('#fx').value}};['#ft','#ftp','#flg','#fn','#fx'].forEach(id=>{const x=$(id);if(x)x.onchange=keep});adFiles.keep=keep}
async function filesAI(kind){adFiles.keep();const lang=FD.lang==='en'?'English':'العربية',src=FD.text.slice(0,24000);FD.busy=kind==='les'?'الذكاء الاصطناعي يرتّب الدرس…':kind==='qz'?'الذكاء الاصطناعي يكتب الأسئلة…':'الذكاء الاصطناعي يعمل على الدرس والأسئلة…';adFiles();
 try{if(kind!=='qz'){const v=await aiJSON(`حوّل المادة التالية إلى درس تعليمي منظم ومختصر لمهندسي وفنيي الكهرباء باللغة: ${lang}. حافظ على المعلومات الصحيحة من المادة فقط ولا تخترع أرقاماً. استخدم عناوين تبدأ بـ "## " ونقاطاً تبدأ بـ "- " والقوانين في سطر مستقل. أعد JSON فقط: {"t":"عنوان الدرس","b":"نص الدرس"}\nالمادة:\n${src}`);if(!v||!v.b)throw{message:'رد غير صالح'};FD.les={t:String(v.t||FD.title),b:String(v.b).slice(0,30000)}}
  if(kind!=='les'){const v=await aiJSON(`اكتب ${FD.n} سؤال اختيار من متعدد باللغة: ${lang}، مأخوذة فقط من المادة التالية، تقيس الفهم والتطبيق وليس الحفظ الحرفي. لكل سؤال إجابة صحيحة واحدة وثلاث إجابات خاطئة معقولة وشرح قصير. أعد JSON فقط: مصفوفة [{"q":"السؤال","a":"الإجابة الصحيحة","w":["خطأ1","خطأ2","خطأ3"],"e":"الشرح","l":1-3}]\nالمادة:\n${src}`);const arr=(Array.isArray(v)?v:(v&&(v.questions||v.items))||[]).filter(q=>q&&q.q&&q.a&&Array.isArray(q.w)&&q.w.length>=3);if(!arr.length)throw{message:'لم تُولَّد أسئلة'};FD.qs=arr.map(q=>({q:String(q.q),a:String(q.a),w:q.w.slice(0,3).map(String),e:String(q.e||''),l:Math.min(3,Math.max(1,+q.l||2))}))}
  FD.busy='';FD.msg='جاهز للمراجعة. راجع ثم اضغط «نشر للمتعلمين».'}catch(e){FD.busy='';FD.msg='تعذّر: '+(e&&e.message?e.message:'حاول مرة أخرى')}if(AD.tab==='files'&&S.view==='admin')adFiles()}
async function filesPublish(plain){if(plain)adFiles.keep();const n=clone(CFG),stamp=Date.now(),qset=FD.qs?'fs'+stamp:null;
 if(plain||FD.les){const les=plain?{t:FD.title||FD.name,b:FD.text}:FD.les;n.lessons.push({id:'cl'+stamp,t:les.t,top:FD.top,lang:FD.lang,b:les.b.slice(0,30000),src:FD.name,qset})}
 else if(qset)n.lessons.push({id:'cl'+stamp,t:FD.title||FD.name,top:FD.top,lang:FD.lang,b:FD.text.slice(0,12000),src:FD.name,qset});
 if(FD.qs&&!plain)n.qs=n.qs.concat(FD.qs.map((q,i)=>({id:'c'+stamp+i,t:FD.top,l:q.l,q:q.q,a:q.a,w:q.w,e:q.e,set:qset,src:FD.name})));
 if(await saveCfg(n,'ملف ← '+(plain?'درس':'درس واختبار')+': '+FD.name)){FD={name:'',text:'',title:'',top:'basics',lang:'ar',n:10,busy:'',les:null,qs:null,msg:'تم النشر. ستجده في «الدروس»، وزر «اختبار هذا الدرس» داخله.'};adFiles()}}
function adAI(){const ap=$('#ap');const p=AD.prop;
 ap.innerHTML=`<div class="ai"><h3>اكتب التعديل الذي تريده</h3><p class="note" style="margin:4px 0 10px">يفهم Claude طلبك ويطبّقه على إعدادات التطبيق ومحتواه مباشرة لكل المستخدمين: الألوان، النصوص، الإعلانات، إظهار أو إخفاء الأقسام، إضافة أسئلة ودروس ونصائح، إعدادات الاختبار، وتنسيقات CSS. ترى ملخص التغيير قبل التطبيق، ويمكنك التراجع.</p>
 <textarea class="inp" id="aiT" placeholder="مثال: أضف 10 أسئلة صعبة عن المحولات، وغيّر اللون الأساسي إلى أخضر زيتي، واكتب إعلاناً عن مسابقة نهاية الشهر" style="min-height:110px">${esc(AD.req||'')}</textarea>
 <div class="row" style="margin-top:8px"><button class="btn p" data-a="aido" ${AD.busy||!AIOK()?'disabled':''}>${AD.busy?'الذكاء الاصطناعي يعمل…':'نفّذ بالذكاء الاصطناعي'}</button>${AIOK()?'':MODE==='gas'?'<span class="note">لتفعيل الذكاء الاصطناعي هنا: ضع مفتاح Gemini المجاني في السطر الثاني من كود Google Apps Script (انظر صفحة code.html) ثم انشر نسخة جديدة.</span>':'<span class="note">المساعد الذكي يحتاج Claude، فهو يعمل فقط في نسخة التطبيق داخل claude.ai. يمكنك تنفيذ التعديل هناك ثم «نسخ الإعدادات» ولصقها هنا في تبويب الإعدادات ← «استيراد».</span>'}</div>
 <div class="row" style="margin-top:8px">${['أضف 10 أسئلة صعبة عن المحولات','اجعل الألوان أخضر وذهبي','اكتب إعلاناً ترحيبياً للمتعلمين الجدد','أخفِ قسم الحاسبات','أضف درساً عن الإنارة الطارئة'].map(s=>`<button class="chip" data-sug="${esc(s)}">${esc(s)}</button>`).join('')}</div></div>
 <div id="aip">${p?propHTML(p):''}</div>
 <p class="note" style="margin-top:12px">ما يحتاج تعديلاً في كود التطبيق نفسه (أجهزة محاكاة جديدة أو ميزات جديدة) لا يستطيع المساعد تطبيقه، وسيخبرك بذلك.</p>`;
 $('#aiT').oninput=e=>AD.req=e.target.value}
function propHTML(p){if(p.impossible)return`<div class="warn"><b>لا يمكن تطبيقه من هنا:</b> ${esc(p.summary)}</div>`;const L=[];if(p.set)for(const k in p.set)L.push(`تعديل «${k}»: ${typeof p.set[k]==='object'?JSON.stringify(p.set[k]):String(p.set[k]).slice(0,140)}`);
 if(p.addQuestions?.length)L.push(`إضافة ${p.addQuestions.length} سؤالاً:\n`+p.addQuestions.slice(0,5).map(q=>'• '+q.q).join('\n')+(p.addQuestions.length>5?'\n…':''));if(p.removeQuestions?.length)L.push('حذف أسئلة: '+p.removeQuestions.length);if(p.hideQuestions?.length)L.push('إخفاء أسئلة: '+p.hideQuestions.length);if(p.unhideQuestions?.length)L.push('إظهار أسئلة: '+p.unhideQuestions.length);
 if(p.addLessons?.length)L.push('إضافة دروس: '+p.addLessons.map(l=>l.t).join('، '));if(p.removeLessons?.length)L.push('حذف دروس: '+p.removeLessons.length);if(p.addTips?.length)L.push('إضافة بطاقات خبرة: '+p.addTips.map(t=>t.t).join('، '));if(p.removeTips?.length)L.push('حذف بطاقات: '+p.removeTips.length);
 return`<div class="card" style="margin-top:12px"><h3>معاينة التعديل</h3><p>${esc(p.summary||'')}</p><div class="diff">${esc(L.join('\n\n')||'لا تغييرات')}</div><div class="row"><button class="btn ok" data-a="aiapply" ${L.length?'':'disabled'}>تطبيق</button><button class="btn ghost" data-a="aicancel">إلغاء</button></div></div>`}
async function aiDo(){const t=($('#aiT')||{}).value?.trim();if(!t||!AIOK())return;AD.req=t;AD.busy=true;AD.prop=null;adAI();
 const cur={title:CFG.title,subtitle:CFG.subtitle,heroTitle:CFG.heroTitle,heroText:CFG.heroText,announce:CFG.announce,accent:CFG.accent,accent2:CFG.accent2,tabs:CFG.tabs,test:CFG.test,css:CFG.css,customQuestions:CFG.qs.map(q=>({id:q.id,t:q.t,q:q.q})),hidden:CFG.hideQ,customLessons:CFG.lessons.map(l=>({id:l.id,t:l.t})),customTips:CFG.tips.map((x,i)=>({i,t:x.t}))};
 const prompt=`أنت مساعد يعدّل إعدادات ومحتوى تطبيق تعليمي عربي للكهرباء. لا تستطيع تعديل الكود، فقط هذه الإعدادات.
المفاتيح المسموحة داخل "set": title, subtitle, heroTitle, heroText, announce (نص إعلان في الرئيسية، "" للإخفاء), accent و accent2 (ألوان hex بصيغة #rrggbb، accent للون الأساسي و accent2 للون الثانوي الفاتح), tabs (كائن مفاتيحه من path, lab, faults, test, lessons, calc, field, mine وقيمته false للإخفاء أو true للإظهار), test ({"n":5-100 عدد الأسئلة الافتراضي,"pass":نسبة النجاح,"timer":boolean,"ai":boolean}), css (CSS إضافي؛ المتغيرات: --bg --hd --ink --mut --blue --blue2 --yel --line --card --ok --bad؛ عناصر: header, nav, .hero, .act, .card, .panel, .kpi, .q, .opt, #lab).
مفاتيح أخرى: "addQuestions":[{"t":"معرّف موضوع","l":1-3,"q":"السؤال","a":"الإجابة الصحيحة","w":["خطأ","خطأ","خطأ"],"e":"شرح"}] (معرفات المواضيع: ${TOPICS.map(t=>t[0]+'='+t[1]).join('، ')}), "removeQuestions":[ids مخصصة], "hideQuestions":[ids], "unhideQuestions":[ids], "addLessons":[{"t":"العنوان","top":"معرّف موضوع","b":"نص الدرس بفقرات يفصلها سطر فارغ"}], "removeLessons":[ids], "addTips":[{"t":"العنوان","items":["نقطة"]}], "removeTips":[أرقام].
اكتب المحتوى التقني صحيحاً ودقيقاً حسب IEC وباللغة العربية.
أعد JSON فقط بالشكل {"summary":"ملخص عربي قصير لما ستفعله", ...المفاتيح المطلوبة فقط}.
إذا كان الطلب يحتاج تعديل كود التطبيق (مثل جهاز محاكاة جديد أو ميزة غير موجودة) فأعد {"summary":"سبب عدم الإمكان واقتراح بديل بالإعدادات","impossible":true}.
الإعدادات الحالية: ${JSON.stringify(cur)}
طلب المسؤول: ${t}`;
 try{const v=await aiJSON(prompt);AD.prop=normProp(v)}catch(e){AD.prop={impossible:true,summary:e&&e.code==='rate_limited'?'تم الوصول للحد المؤقت، حاول بعد قليل.':'تعذّر الحصول على رد. '+(e&&e.message?'('+e.message+') ':'')+'حاول مرة أخرى.'}}AD.busy=false;if(AD.tab==='ai'&&S.view==='admin')adAI()}
function normProp(v){if(!v||typeof v!=='object')throw 0;const p={summary:String(v.summary||''),impossible:!!v.impossible};const set={};const s=v.set||{};
 ['title','subtitle','heroTitle','heroText','announce','css'].forEach(k=>{if(typeof s[k]==='string')set[k]=s[k].slice(0,k==='css'?8000:600)});['accent','accent2'].forEach(k=>{if(okColor(s[k]))set[k]=s[k]});
 if(s.tabs&&typeof s.tabs==='object'){set.tabs={};TABS.forEach(([k])=>{if(typeof s.tabs[k]==='boolean')set.tabs[k]=s.tabs[k]})}
 if(s.test&&typeof s.test==='object'){set.test={};if(+s.test.n)set.test.n=Math.max(5,Math.min(100,+s.test.n));if(+s.test.pass)set.test.pass=Math.max(10,Math.min(100,+s.test.pass));['timer','ai'].forEach(k=>{if(typeof s.test[k]==='boolean')set.test[k]=s.test[k]})}
 if(Object.keys(set).length)p.set=set;const tp=t=>TOPICS.some(x=>x[0]===t)?t:'basics';const arr=a=>Array.isArray(a)?a:[];
 p.addQuestions=arr(v.addQuestions).filter(q=>q&&q.q&&q.a&&Array.isArray(q.w)&&q.w.length>=3).slice(0,60).map((q,i)=>({id:'c'+Date.now()+i,t:tp(q.t),l:Math.min(3,Math.max(1,+q.l||2)),q:String(q.q),a:String(q.a),w:q.w.slice(0,3).map(String),e:String(q.e||'')}));
 p.removeQuestions=arr(v.removeQuestions).map(String);p.hideQuestions=arr(v.hideQuestions).map(String).filter(id=>QB.some(q=>q.id===id));p.unhideQuestions=arr(v.unhideQuestions).map(String);
 p.addLessons=arr(v.addLessons).filter(l=>l&&l.t&&l.b).slice(0,10).map((l,i)=>({id:'cl'+Date.now()+i,t:String(l.t),top:tp(l.top),b:String(l.b)}));p.removeLessons=arr(v.removeLessons).map(String);
 p.addTips=arr(v.addTips).filter(t=>t&&t.t&&Array.isArray(t.items)).slice(0,10).map(t=>({t:String(t.t),items:t.items.map(String).slice(0,20)}));p.removeTips=arr(v.removeTips).map(Number).filter(n=>n>=0);return p}
async function aiApply(){const p=AD.prop;if(!p||p.impossible)return;const n=clone(CFG);if(p.set){const s=p.set;Object.keys(s).forEach(k=>{if(k==='tabs')n.tabs=Object.assign({},n.tabs,s.tabs);else if(k==='test')n.test=Object.assign({},n.test,s.test);else n[k]=s[k]})}
 n.qs=n.qs.filter(q=>!p.removeQuestions.includes(q.id)).concat(p.addQuestions);n.hideQ=[...new Set(n.hideQ.concat(p.hideQuestions))].filter(id=>!p.unhideQuestions.includes(id));
 n.lessons=n.lessons.filter(l=>!p.removeLessons.includes(l.id)).concat(p.addLessons);n.tips=n.tips.filter((t,i)=>!p.removeTips.includes(i)).concat(p.addTips);
 if(await saveCfg(n,'المساعد الذكي: '+(p.summary||AD.req).slice(0,120))){AD.prop=null;AD.req='';adAI()}}
async function cfgUndo(){try{if(MODE==='gas'){const j=await gpost({type:'undo',key:AKEY});if(!j.ok)throw 0;const c=await gget('config');CFG=c.cfg||{};applyCfg();gtoast('تم التراجع');return admin()}if(!db)return;const s=await timeout(db.doc('config/prev').get(),10000);if(!s.exists){gtoast('لا يوجد تعديل سابق');return}const prev=JSON.parse(s.data().cfg);prev.log=CFG.log;if(await saveCfg(prev,'تراجع عن آخر تعديل'))admin()}catch(e){gtoast('تعذّر التراجع')}}
function cfgExport(){const t=JSON.stringify(Object.assign({},CFG,{log:[]}));navigator.clipboard.writeText(t).then(()=>gtoast('تم نسخ الإعدادات'),()=>{const x=$('#cfgx');if(x){x.value=t;x.select()}})}
async function cfgImport(){const x=$('#cfgx');let o;try{o=JSON.parse(x.value)}catch(e){gtoast('النص ليس JSON صحيحاً');return}if(!o||typeof o!=='object'){gtoast('غير صالح');return}const n=Object.assign(clone(DEF_CFG),o);n.log=CFG.log;if(await saveCfg(n,'استيراد إعدادات'))admin()}
function loginView(){document.body.classList.remove('lab');header();st.innerHTML=`<div class="panel" style="max-width:460px;margin:0 auto"><h2>دخول المسؤول</h2><p class="lead">أدخل كلمة مرور المسؤول المكتوبة في السطر الأول من كود Google Apps Script.</p><form id="lgf" class="row"><input class="inp" id="lgk" type="password" autocomplete="current-password" style="flex:1" required><button class="btn p" type="submit">دخول</button></form><p class="note" id="lgm"></p></div>`;
 $('#lgf').onsubmit=async e=>{e.preventDefault();const k=$('#lgk').value;$('#lgm').textContent='جارٍ التحقق…';try{const j=await gget('check',{key:k});if(j&&j.ok){AKEY=k;OWNER=true;try{localStorage.setItem('ew3_ak',k)}catch(e){}applyCfg();go('admin')}else $('#lgm').textContent='كلمة المرور غير صحيحة.'}catch(e){$('#lgm').textContent='تعذّر الاتصال بالخادم.'}}}
/*@T*//* ================= events (main) ================= */
st.addEventListener('click',e=>{let b;
 if(b=e.target.closest('[data-lang]')){const was=S.lang;S.lang=b.dataset.lang;save();if(was!==S.lang||window.EW_LANG!==S.lang)return location.reload();return go(S.view||'home')}
 if(b=e.target.closest('[data-tri]')){const[id,Lt]=b.dataset.tri.split(':');const o=LAWS.find(x=>x.id===id);$('#tf-'+id).textContent=o.f[Lt];$('#tn-'+id).textContent=o.n[Lt][LG()];b.closest('svg').querySelectorAll('[data-tri] text').forEach(t=>t.style.opacity=t.parentNode===b?'1':'.35');return}
 if(b=e.target.closest('[data-qset]')){const qs=allQ().filter(q=>q.set===b.dataset.qset);return startQuiz({qs:shuf(qs).slice(0,30)})}
 if(b=e.target.closest('[data-go]'))return go(b.dataset.go);
 if(b=e.target.closest('[data-pre]'))return openPreset(b.dataset.pre);
 if(b=e.target.closest('[data-build]'))return openBuild(b.dataset.build);
 if(b=e.target.closest('[data-fault]'))return openFault(b.dataset.fault);
 if(b=e.target.closest('[data-step]')){const[u,s]=b.dataset.step.split(':').map(Number);return runStep(PATH[u].s[s])}
 if(b=e.target.closest('[data-les]')){S.done.les[b.dataset.les]=1;save();addXP(10,''+T('درس')+'');return lessons()}
 if(b=e.target.closest('[data-qt]'))return startQuiz({topics:[b.dataset.qt],n:10,lvl:0,tag:b.dataset.qt});
 if(b=e.target.closest('[data-dq]')){const q=home.dq,o=home.dqo.o,i=+b.dataset.dq;const ok=o[i]===q.a;$$('[data-dq]').forEach((x,j)=>{x.disabled=true;if(o[j]===q.a)x.classList.add('ok');else if(j===i)x.classList.add('no')});b.closest('.q').insertAdjacentHTML('beforeend',`<div class="fb ${ok?'ok':'no'}"><h3>${ok?''+T('أحسنت')+'':''+T('ليست هذه')+''}</h3><p>${esc(q.e)}</p></div>`);if(S.daily!==dkey()){S.daily=dkey();save();if(ok)addXP(10,''+T('سؤال اليوم')+'')}return}
 if(b=e.target.closest('[data-tp]')){const t=b.dataset.tp,L=S.cfg.topics;if(!L.length){S.cfg.topics=[t]}else{const i=L.indexOf(t);if(i>=0)L.splice(i,1);else L.push(t)}save();return testPanel()}
 if(b=e.target.closest('[data-n]')){S.cfg.n=+b.dataset.n;save();return testPanel()}
 if(b=e.target.closest('[data-lvl]')){S.cfg.lvl=+b.dataset.lvl;save();return testPanel()}
 if(R&&(b=e.target.closest('[data-o]')))return answer(+b.dataset.o);
 if(b=e.target.closest('[data-at]')){AD.tab=b.dataset.at;return admin()}
 if(b=e.target.closest('[data-u]'))return openUser(b.dataset.u);
 if(b=e.target.closest('[data-sug]')){AD.req=b.dataset.sug;$('#aiT').value=AD.req;return}
 if(b=e.target.closest('[data-delq]')){const n=clone(CFG);n.qs=n.qs.filter(q=>q.id!==b.dataset.delq);saveCfg(n,''+T('حذف سؤال')+'').then(ok=>ok&&adQs());return}
 if(b=e.target.closest('[data-hq]')){const n=clone(CFG),id=b.dataset.hq;n.hideQ=n.hideQ.includes(id)?n.hideQ.filter(x=>x!==id):n.hideQ.concat(id);saveCfg(n,''+T('إخفاء/إظهار سؤال')+'').then(ok=>ok&&adQs());return}
 if(b=e.target.closest('[data-dell]')){const n=clone(CFG);n.lessons=n.lessons.filter(l=>l.id!==b.dataset.dell);saveCfg(n,''+T('حذف درس')+'').then(ok=>ok&&adContent());return}
 if(b=e.target.closest('[data-delt]')){const n=clone(CFG);n.tips.splice(+b.dataset.delt,1);saveCfg(n,''+T('حذف بطاقة')+'').then(ok=>ok&&adContent());return}
 const a=e.target.closest('[data-a]');if(!a)return;const v=a.dataset.a;
 if(v==='cont'){const n=nextStep();if(n)runStep(n.s);else go('path')}
 else if(v==='builds'){go('faults');setTimeout(()=>{const x=$('#bx');if(x)x.scrollIntoView()},60)}
 else if(v==='tall'){S.cfg.topics=[];save();testPanel()}
 else if(v==='qstart'){const c=S.cfg;c.timer=$('#ctm').checked;c.wrongOnly=$('#cwr').checked;c.auto=$('#cau').checked;save();startQuiz({topics:c.topics,n:c.n,lvl:c.lvl,wrongOnly:c.wrongOnly,tag:c.topics.length===1?c.topics[0]:null})}
 else if(v==='qnext')qnext();
 else if(v==='qquit'){if(a.dataset.c){if(R.qs.some(x=>x.c!=null))finishQuiz();else{R=null;testPanel()}}else{a.dataset.c=1;a.textContent=''+T('اضغط للتأكيد')+''}}
 else if(v==='qagain')testPanel();
 else if(v==='qwrong'||v==='qwrong2')startQuiz({wrongOnly:true,n:30});
 else if(v==='aiq')aiQuestions();
 else if(v==='aisave'){const qs=finishQuiz.ai||[];const n=clone(CFG);n.qs=n.qs.concat(qs.map((q,i)=>({id:'c'+Date.now()+i,t:q.t,l:q.l,q:q.q,a:q.a,w:q.w,e:q.e})));saveCfg(n,''+T('إضافة')+' '+qs.length+' '+T('أسئلة ذكية')+'').then(ok=>{if(ok)a.disabled=true})}
 else if(v==='adreload')adUsers();
 else if(v==='aido')aiDo();else if(v==='fsave')filesPublish(true);else if(v==='fles')filesAI('les');else if(v==='fqz')filesAI('qz');else if(v==='fboth')filesAI('both');else if(v==='fpub')filesPublish(false);else if(v==='fdrop'){FD.les=null;FD.qs=null;adFiles()}else if(v==='aiapply')aiApply();else if(v==='aicancel'){AD.prop=null;adAI()}
 else if(v==='cfgundo')cfgUndo();else if(v==='cfgexp')cfgExport();else if(v==='cfgimp')cfgImport();else if(v==='logout'){OWNER=false;AKEY='';try{localStorage.removeItem('ew3_ak')}catch(e){}applyCfg();go('home')}
 else if(v==='cfgreset'){if(a.dataset.c){saveCfg(Object.assign(clone(DEF_CFG),{qs:CFG.qs,lessons:CFG.lessons,tips:CFG.tips,log:CFG.log}),''+T('استعادة الإعدادات الافتراضية')+'').then(ok=>ok&&admin())}else{a.dataset.c=1;a.textContent=''+T('اضغط للتأكيد')+''}}
});

/* ================= LAB ================= */
const svg=$('#svg'),gW=$('#gW'),gC=$('#gC'),gP=$('#gP'),gN=$('#gN');
const WC={br:['#8B4513',''+T('بني L1')+''],bk:['#1c1c1c',''+T('أسود L2')+''],gy:['#8f8f8f',''+T('رمادي L3')+''],bu:['#2f6fe0',''+T('أزرق N')+''],pe:['#2fa84f',''+T('أخضر/أصفر PE')+''],rd:['#e0394a',''+T('أحمر تحكم')+''],cu:['#c27a35',''+T('جسر نحاسي')+'']};
let wcol='br',sel=null,pend=null,view={x:-100,y:-60,s:1},undo=[],redo=[],mode='wire',probe=null,LM={kind:'free'},cat='prot',labInit=false;
notify=(m,bad)=>{const t=$('#toast');const d=document.createElement('div');d.textContent=m;if(bad)d.className='bad';t.prepend(d);while(t.children.length>3)t.lastChild.remove();setTimeout(()=>d.remove(),5200)};
$('#wcs').innerHTML=Object.entries(WC).map(([k,[c,n]])=>`<button class="wc${k===wcol?' on':''}" data-wc="${k}" title="${n}" aria-label="${n}" style="background:${k==='pe'?'repeating-linear-gradient(45deg,#2fa84f 0 5px,#f1c40f 5px 10px)':c}"></button>`).join('');
$('#wcs').onclick=e=>{const b=e.target.closest('[data-wc]');if(!b)return;wcol=b.dataset.wc;$$('.wc').forEach(x=>x.classList.toggle('on',x===b));if(sel&&sel.w){pushUndo();sel.w.col=wcol;drawWires();persist()}notify(''+T('لون السلك:')+' '+WC[wcol][1])};
function labH(){const h=$('#hdr').offsetHeight;$('#lab').style.height=(innerHeight-h)+'px'}
addEventListener('resize',()=>{if(S.view==='lab'){labH();applyView()}});
function labEnter(){labH();if(!labInit){labInit=true;drawTool();if(S.lab&&S.lab.comps&&S.lab.comps.length){restore(S.lab)}else{const r=buildPreset('dol');setCircuit(r.comps,r.wires,{kind:'preset',k:'dol'})}}requestAnimationFrame(()=>{applyView();if(!view.f){fit();view.f=1}});drawCtx()}
function restore(o){comps=(o.comps||[]).filter(c=>DEF[c.type]);wires=o.wires||[];comps.forEach(c=>{const d=makeComp(c.type);c.p=Object.assign(d.p,c.p);c.st=Object.assign(d.st,c.st);if(!c.lb)c.lb=autoLabel(c.type)});LM=o.LM||{kind:'free'};gC.innerHTML='';cache.clear();select(null);drawWires()}
function setCircuit(C,W,lm){pushUndo();comps=C;wires=W;LM=lm;pend=null;probe=null;netSet=null;hideProbe();gC.innerHTML='';cache.clear();select(null);drawComps();drawWires();drawCtx();persist();requestAnimationFrame(fit)}
function persist(){S.lab={comps,wires,LM};save()}
const snap=()=>JSON.stringify({comps,wires,LM});
function pushUndo(){undo.push(snap());if(undo.length>50)undo.shift();redo=[]}
function applyView(){const r=svg.getBoundingClientRect();if(!r.width)return;svg.setAttribute('viewBox',`${view.x} ${view.y} ${r.width/view.s} ${r.height/view.s}`)}
function toWorld(cx,cy){const r=svg.getBoundingClientRect();return{x:view.x+(cx-r.left)/view.s,y:view.y+(cy-r.top)/view.s}}
function fit(){if(!comps.length)return;let a=1e9,b=1e9,c=-1e9,d=-1e9;for(const k of comps){const D=DEF[k.type];a=Math.min(a,k.x);b=Math.min(b,k.y-24);c=Math.max(c,k.x+D.w);d=Math.max(d,k.y+D.h+20)}const r=svg.getBoundingClientRect();if(!r.width)return;view.s=Math.min(1.6,Math.min(r.width/(c-a+60),r.height/(d-b+60)));view.x=(a+c)/2-r.width/view.s/2;view.y=(b+d)/2-r.height/view.s/2;applyView()}
function zoomAt(f,cx,cy){const r=svg.getBoundingClientRect();if(cx==null){cx=r.left+r.width/2;cy=r.top+r.height/2}const p=toWorld(cx,cy);view.s=Math.max(0.15,Math.min(3,view.s*f));view.x=p.x-(cx-r.left)/view.s;view.y=p.y-(cy-r.top)/view.s;applyView()}
$('#zi').onclick=()=>zoomAt(1.25);$('#zo').onclick=()=>zoomAt(0.8);
svg.addEventListener('wheel',e=>{e.preventDefault();zoomAt(e.deltaY<0?1.12:0.89,e.clientX,e.clientY)},{passive:false});

/* drawing */
const cache=new Map();let netSet=null;
function termHTML(c,D){return D.terms.map(t=>{const[n,x,y,lab,dy]=t;const L=lab===undefined?n:lab;const yy=dy!==undefined?y+dy:(y<=D.h/2?y+19:y-11);const k=c.id+':'+n;return`<g class="tm${pend===k||(probe&&probe.a===k)?' pend':''}${netSet&&netSet.has(k)?' net':''}" data-t="${n}"><circle class="th" cx="${x}" cy="${y}" r="13"/><circle class="ts" cx="${x}" cy="${y}" r="5.5"/><path class="tx" d="M${x-3} ${y}h6"/>${L?`<text class="tl" x="${x}" y="${yy}">${L}</text>`:''}</g>`}).join('')}
function drawComps(){const seen=new Set();
 for(const c of comps){seen.add(c.id);const D=DEF[c.type];let g=gC.querySelector(`[data-c="${c.id}"]`);if(!g){g=document.createElementNS('http://www.w3.org/2000/svg','g');g.dataset.c=c.id;gC.appendChild(g)}
  g.setAttribute('transform',`translate(${c.x},${c.y})`);g.setAttribute('class','cp'+(sel&&sel.c===c?' sel':''));
  const h=D.draw(c)+(c.lb?`<text class="clb" x="0" y="${D.terms.some(t=>t[2]<=0)?-16:-6}">${esc(c.lb)}</text>`:'')+termHTML(c,D);if(cache.get(c.id)!==h){g.innerHTML=h;cache.set(c.id,h)}}
 for(const g of [...gC.children])if(!seen.has(g.dataset.c)){g.remove();cache.delete(g.dataset.c)}}
function tpos(key){const[i,t]=key.split(':');const c=comps.find(x=>x.id===i);if(!c)return null;const D=DEF[c.type];const tt=D.terms.find(q=>q[0]===t);if(!tt)return null;const side=tt[2]<=0?-1:tt[2]>=D.h?1:tt[1]<=0?-2:tt[1]>=D.w?2:(tt[2]<D.h/2?-1:1);return{x:c.x+tt[1],y:c.y+tt[2],side}}
function wpath(a,b){const d=Math.hypot(b.x-a.x,b.y-a.y);const o=(s,k)=>s===-1?[0,-k]:s===1?[0,k]:s===-2?[-k,0]:[k,0];
 if(S.wire==='ortho'){const k=18;const[ax,ay]=o(a.side,k),[bx,by]=o(b.side,k);const p1={x:a.x+ax,y:a.y+ay},p2={x:b.x+bx,y:b.y+by};const vert=Math.abs(a.side)===1;const m=vert?`L${p1.x} ${(p1.y+p2.y)/2}L${p2.x} ${(p1.y+p2.y)/2}`:`L${(p1.x+p2.x)/2} ${p1.y}L${(p1.x+p2.x)/2} ${p2.y}`;return`M${a.x} ${a.y}L${p1.x} ${p1.y}${m}L${p2.x} ${p2.y}L${b.x} ${b.y}`}
 const k=Math.min(90,22+d*0.25);const[ax,ay]=o(a.side,k),[bx,by]=o(b.side,k);return`M${a.x} ${a.y}C${a.x+ax} ${a.y+ay} ${b.x+bx} ${b.y+by} ${b.x} ${b.y}`}
let netNum=null;
function drawWires(){let h='',nh='';wires=wires.filter(w=>tpos(w.a)&&tpos(w.b));
 if(S.nums){const u=netsOf(comps,wires);const m=new Map();netNum=new Map();wires.forEach(w=>{const r=u.f(w.a);if(!m.has(r))m.set(r,m.size+1);netNum.set(w.id,m.get(r))})}
 for(const w of wires){const a=tpos(w.a),b=tpos(w.b);const p=wpath(a,b);const c=WC[w.col]||WC.rd;const s=sel&&sel.w===w;const inNet=netSet&&netSet.has(w.a);
  h+=`<g data-w="${w.id}">${s?`<path class="wsel" d="${p}"/>`:''}${inNet?`<path class="wnet" d="${p}"/>`:''}<path class="wire" d="${p}" stroke="var(--halo)" stroke-width="${w.col==='cu'?8:6.5}"/><path class="wire" d="${p}" stroke="${c[0]}" stroke-width="${w.col==='cu'?6:4}"/>${w.col==='pe'?`<path class="wire" d="${p}" stroke="#f1c40f" stroke-width="4" stroke-dasharray="7 7"/>`:''}<path class="flow" data-f="${w.id}" d="${p}"/><path d="${p}" stroke="transparent" stroke-width="16" fill="none"/></g>`;
  if(S.nums&&netNum){const n=netNum.get(w.id);[a,b].forEach(q=>{const dy=q.side===-1?-16:q.side===1?16:0,dx=q.side===-2?-16:q.side===2?16:0;nh+=`<g transform="translate(${q.x+dx} ${q.y+dy})"><rect x="-9" y="-7" width="18" height="13" rx="3" fill="#fff" stroke="#9aa3c7"/><text class="wn" y="3">${n}</text></g>`})}}
 gW.innerHTML=h;gN.innerHTML='';gP.insertAdjacentHTML('beforeend','');if(nh){gN.innerHTML='';const t=document.createElementNS('http://www.w3.org/2000/svg','g');t.innerHTML=nh;t.id='nums';const old=$('#nums');if(old)old.remove();svg.appendChild(t)}else{const old=$('#nums');if(old)old.remove()}}
function updFlow(X){if(!S.flow||!X)return;for(const el of gW.querySelectorAll('[data-f]')){const i=X.wi(el.dataset.f);const c=i>20?'flow f3':i>1.5?'flow f2':i>0.03?'flow f1':'flow';if(el.getAttribute('class')!==c)el.setAttribute('class',c)}}

/* context banner */
function drawCtx(){const x=$('#ctx');x.className='';let h='';
 if(LM.kind==='preset'){const P=PR(LM.k);h=`<span class="t"><b>${esc(P.t)}:</b> ${esc(P.hint)}</span><button class="btn" data-x="info">${T('الخطوات')}</button>${SCH[P.k]?'<button class="btn" data-x="schem">'+T('المخطط')+'</button>':''}${S.done.lab[P.k]?'<span class="tag g">'+T('جرّبتها ✓')+'</span>':'<button class="btn ok" data-x="labdone">'+T('أنهيت التجربة +20')+'</button>'}`}
 else if(LM.kind==='build'){const P=PR(LM.k);x.className='build';h=`<span class="t"><b>${T('ابنِ:')} ${esc(P.t)}</b> ${T('— الأجهزة جاهزة بدون أسلاك. وصّلها حسب المخطط ثم اضغط «تحقق».')} ${esc(P.goal)}</span>${SCH[P.k]?'<button class="btn" data-x="schem">'+T('المخطط')+'</button>':''}<button class="btn p" data-x="check">${T('تحقق')}</button><button class="btn ghost" data-x="solve">${T('الحل')}</button>`}
 else if(LM.kind==='fault'){const C=CH(LM.id);x.className='fault';const t=Math.floor((Date.now()-LM.t0)/1000);h=`<span class="t"><b>${T('عطل:')} ${esc(C.t)}</b> — ${esc(C.story)}<br><span class="note">${T('الوقت')} <b id="ftm">${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}</b> ${T('· القياسات')} <b id="fms">${LM.meas}</b></span></span><button class="btn y" data-x="diag">${T('قدّم التشخيص')}</button><button class="btn ghost" data-x="quit">${T('إنهاء')}</button>`}
 else h=`<span class="t">${T('مختبر حر: اختر أجهزة من الشريط السفلي ووصّل أطرافها. اضغط مطولاً على الأزرار لتشغيلها.')}</span><button class="btn" data-go2="faults">${T('دوائر وتحديات')}</button>`;
 x.innerHTML=h}
$('#ctx').addEventListener('click',e=>{const b=e.target.closest('[data-x],[data-go2]');if(!b)return;if(b.dataset.go2)return go(b.dataset.go2);const v=b.dataset.x;
 if(v==='info'){const P=PR(LM.k);showSheet(`<h3>${esc(P.t)} <button class="x" data-sx>✕</button></h3><p class="desc">${esc(P.goal)}</p><ol>${P.steps.map(s=>`<li>${esc(s)}</li>`).join('')}</ol>`)}
 else if(v==='schem')toggleSchem();
 else if(v==='labdone'){S.done.lab[LM.k]=1;save();addXP(20,''+T('تجربة')+'');drawCtx()}
 else if(v==='check'){const r=checkBuild(comps,LM.ref,wires);if(r.ok){if(!S.done.build[LM.k]){S.done.build[LM.k]=1;save();addXP(LM.solved?0:50,''+T('بناء دائرة')+'')}saveAttempt({type:'build',title:PR(LM.k).t,ok:!LM.solved});showSheet(`<h3>${T('ممتاز! التوصيل صحيح 100%')} <button class="x" data-sx>✕</button></h3><p class="desc">${T('كل الأسلاك مطابقة كهربائياً للمخطط. الآن شغّل الدائرة وجرّبها.')}</p>`)}
  else{LM.tries=(LM.tries||0)+1;showSheet(`<h3>${T('التوصيل غير مكتمل')} <button class="x" data-sx>✕</button></h3><p class="desc">${T('ينقص')} ${r.miss.length} ${T('توصيل')}${r.bad.length?` ${T('ويوجد')} ${r.bad.length} ${T('توصيل خاطئ')}`:''}.</p>${r.bad.length?`<b>${T('توصيلات خاطئة (احذفها):')}</b><ul>${r.bad.slice(0,4).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}${r.miss.length?`<b>${T('تلميح:')} ${LM.tries>1?''+T('توصيلات ناقصة')+'':''+T('أول توصيل ناقص')+''}:</b><ul>${r.miss.slice(0,LM.tries>1?4:1).map(s=>`<li>${esc(s)}</li>`).join('')}</ul>`:''}`)}}
 else if(v==='solve'){if(b.dataset.c){LM.solved=1;pushUndo();wires=LM.ref.map((w,i)=>Object.assign({},w,{id:'w'+(i+1)}));drawWires();persist();notify(''+T('تم عرض الحل (بدون نقاط خبرة)')+'')}else{b.dataset.c=1;b.textContent=''+T('تأكيد عرض الحل')+''}}
 else if(v==='diag')diagSheet();
 else if(v==='quit'){LM={kind:'free'};drawCtx();cache.clear();persist()}});
function openPreset(k){S.view='lab';go('lab');const r=buildPreset(k);setCircuit(r.comps,r.wires,{kind:'preset',k})}
function openBuild(k){S.view='lab';go('lab');const r=stripForBuild(k);setCircuit(r.comps,[],{kind:'build',k,ref:r.ref})}
function openFault(id){S.view='lab';go('lab');const C=CH(id);const vi=Math.random()*C.v.length|0;const r=buildChallenge(C,vi);setCircuit(r.comps,r.wires,{kind:'fault',id,vi,ans:r.ans,t0:Date.now(),meas:0})}
function countMeas(){if(LM.kind==='fault'){LM.meas++;const e=$('#fms');if(e)e.textContent=LM.meas}}
function diagSheet(){const C=CH(LM.id);showSheet(`<h3>${T('ما هو العطل؟')} <button class="x" data-sx>✕</button></h3><p class="desc">${T('اختر التشخيص بناءً على قياساتك (')}${LM.meas} ${T('قياس حتى الآن).')}</p><div style="display:grid;gap:8px">${C.opts.map(([k,t])=>`<button class="opt" data-dg="${k}">${esc(t)}</button>`).join('')}</div>`)}
function diagAnswer(k){const C=CH(LM.id),ok=k===LM.ans;const t=Math.round((Date.now()-LM.t0)/1000);const xp=ok?Math.max(20,40+C.lvl*15-Math.max(0,LM.meas-6)*2):0;
 saveAttempt({type:'fault',title:C.t,ok,meas:LM.meas,sec:t,ans:LM.ans,pick:k});if(ok){S.done.fault[C.id]=1;save();addXP(xp,''+T('تشخيص صحيح')+'')}
 const right=C.opts.find(o=>o[0]===LM.ans)[1];showSheet(`<h3>${ok?''+T('تشخيص صحيح!')+'':''+T('تشخيص غير صحيح')+''} <button class="x" data-sx>✕</button></h3><p class="desc">${ok?`${T('أحسنت:')} ${LM.meas} ${T('قياس خلال')} ${Math.floor(t/60)}:${String(t%60).padStart(2,'0')}.`:`${T('العطل الحقيقي:')} <b>${esc(right)}</b>`}</p><div id="rd">${esc(C.ex[LM.ans]||'')}</div><div class="ab"><button class="pri" data-x2="again">${T('عطل آخر')}</button><button data-x2="reveal">${T('أصلِح العطل')}</button><button data-x2="list">${T('كل التحديات')}</button></div>`);LM.done=1}
function showSheet(h){sel=null;const sh=$('#sheet');sh.classList.add('on');sh.innerHTML=h;drawComps();drawWires()}
$('#sheet').addEventListener('click',e=>{let b;if(e.target.closest('[data-sx]'))return select(null);if(b=e.target.closest('[data-dg]'))return diagAnswer(b.dataset.dg);
 if(b=e.target.closest('[data-x2]')){const v=b.dataset.x2;if(v==='again')openFault(LM.id);else if(v==='list')go('faults');else if(v==='reveal'){comps.forEach(c=>delete c.fault);wires.forEach(w=>delete w.broken);LM={kind:'free'};drawCtx();select(null);notify(''+T('تم إصلاح العطل. شغّل الدائرة وتأكد أنها تعمل.')+'');persist()}return}
 if(b=e.target.closest('[data-cl]')){const c=S.circuits.find(x=>x.id===b.dataset.cl);if(c){pushUndo();restore(JSON.parse(c.data));drawComps();drawCtx();select(null);persist();requestAnimationFrame(fit)}return}
 if(b=e.target.closest('[data-cd]')){S.circuits=S.circuits.filter(x=>x.id!==b.dataset.cd);save();if(MODE==='claude'&&db)db.doc(`circuits/${uid}/items/${b.dataset.cd}`).delete().catch(()=>{});return labMine()}
 if(b=e.target.closest('[data-op]')){const k=b.dataset.op;if(k==='wire')S.wire=S.wire==='ortho'?'curve':'ortho';else S[k]=!S[k];save();drawWires();if(k==='flow'&&!S.flow)gW.querySelectorAll('[data-f]').forEach(x=>x.setAttribute('class','flow'));return labOpts()}});

/* schematic */
function toggleSchem(){const s=$('#schem');if(s.classList.contains('on')){s.classList.remove('on');return}const k=LM.k||(LM.id&&CH(LM.id).base);s.innerHTML=`<div class="row" style="justify-content:space-between"><b style="font-size:17px">${T('المخطط الكهربائي')}${k&&PR(k)?' — '+esc(PR(k).t):''}</b><button class="btn" data-sc>${T('إغلاق')}</button></div>`+(SCH[k]?schemHTML(SCH[k]):'<p class="note">'+T('لا يوجد مخطط لهذه الدائرة. المخططات متاحة للدوائر الجاهزة الأساسية.')+'</p>');s.classList.add('on')}
$('#schem').addEventListener('click',e=>{if(e.target.closest('[data-sc]'))$('#schem').classList.remove('on')});
const EW=74,RH=74;
function sym(t,lb,x,y){const L=(a,b,c,d,w=2)=>`<path d="M${a} ${b}L${c} ${d}" stroke="#252b4a" stroke-width="${w}" fill="none"/>`;const lead=L(x,y,x+20,y)+L(x+54,y,x+EW,y);const no=lead+L(x+20,y,x+50,y-12)+L(x+54,y,x+54,y-4);const nc=lead+L(x+20,y,x+56,y-6)+L(x+52,y,x+52,y-10);
 const act=(k)=>`<path d="M${x+36} ${y-7}V${y-24}" stroke="#252b4a" stroke-dasharray="3 3" fill="none"/>`+(k==='pb'?L(x+28,y-24,x+44,y-24):k==='th'?`<rect x="${x+28}" y="${y-34}" width="16" height="12" fill="#fff" stroke="#252b4a"/><path d="M${x+30} ${y-28}h4v-3h4v6h4" stroke="#252b4a" fill="none"/>`:k==='t'?`<path d="M${x+26} ${y-22}a10 8 0 0 1 20 0" stroke="#252b4a" fill="none" stroke-width="2"/>`:k==='fl'?`<circle cx="${x+36}" cy="${y-28}" r="5" fill="#fff" stroke="#252b4a"/>`:k==='sel'?`<path d="M${x+28} ${y-28}l8 4 8-4" stroke="#252b4a" fill="none" stroke-width="2"/>`:'');
 let s='';switch(t){case'no':case'sw':s=no;break;case'nc':s=nc;break;case'pbno':s=no+act('pb');break;case'pbnc':s=nc+act('pb');break;case'olnc':s=nc+act('th');break;case'olno':s=no+act('th');break;case'tno':s=no+act('t');break;case'tnc':s=nc+act('t');break;case'float':s=no+act('fl');break;case'sel':s=no+act('sel');break;
  case'mcb':case'rcd':s=no+`<path d="M${x+50} ${y-4}l8 8M${x+58} ${y-4}l-8 8" stroke="#252b4a" stroke-width="1.6"/>`+act('pb');break;
  case'fuse':s=lead+`<rect x="${x+20}" y="${y-7}" width="34" height="14" fill="#fff" stroke="#252b4a" stroke-width="2"/>`+L(x+20,y,x+54,y,1.4);break;
  case'coil':s=lead+`<rect x="${x+20}" y="${y-13}" width="34" height="26" fill="#eef1ff" stroke="#252b4a" stroke-width="2"/>`;break;
  case'lamp':s=lead+`<circle cx="${x+37}" cy="${y}" r="13" fill="#fff8d6" stroke="#252b4a" stroke-width="2"/><path d="M${x+28} ${y-9}l18 18M${x+46} ${y-9}l-18 18" stroke="#252b4a" stroke-width="1.6"/>`;break;
  case'gen':s=lead+`<circle cx="${x+37}" cy="${y}" r="13" fill="#fff" stroke="#252b4a" stroke-width="2"/><text x="${x+37}" y="${y+5}" style="font-size:13px;text-anchor:middle;font-weight:700">RS</text>`;break;
  case'body':s=lead+`<circle cx="${x+37}" cy="${y-6}" r="5" fill="#e0596a"/><path d="M${x+37} ${y-1}v12M${x+30} ${y+4}h14" stroke="#e0596a" stroke-width="2"/>`;break;
  default:s=no}
 return s+`<text x="${x+37}" y="${y+28}" style="font-size:11px;text-anchor:middle;font-weight:700;fill:#5b74f0">${esc(lb)}</text>`}
const sW=q=>q.reduce((w,e)=>w+(e.p?Math.max(...e.p.map(sW))+20:EW),0);
const sH=q=>Math.max(1,...q.map(e=>e.p?e.p.reduce((h,b)=>h+sH(b),0):1));
function dSeq(q,x,y){let s='';for(const e of q){if(e.p){const w=Math.max(...e.p.map(sW))+20;let yy=y;const ys=[];for(const br of e.p){s+=dSeq(br,x+10,yy)+`<path d="M${x} ${yy}h10M${x+10+sW(br)} ${yy}H${x+w}" stroke="#252b4a" stroke-width="2"/>`;ys.push(yy);yy+=sH(br)*RH}s+=`<path d="M${x} ${ys[0]}V${ys.at(-1)}M${x+w} ${ys[0]}V${ys.at(-1)}" stroke="#252b4a" stroke-width="2"/>`;x+=w}else{s+=sym(e[0],e[1],x,y);x+=EW}}return s}
function ladder(rungs,src){const W=Math.max(...rungs.map(sW))+80;let y=40,s='';rungs.forEach((r,i)=>{s+=`<circle cx="30" cy="${y}" r="3"/>`+dSeq(r,30,y)+`<path d="M${30+sW(r)} ${y}H${W}" stroke="#252b4a" stroke-width="2"/><text x="14" y="${y+4}" style="font-size:10px;fill:#6b7396">${i+1}</text>`;y+=sH(r)*RH+10});const H=y;
 return`<svg width="${W+40}" height="${H}" viewBox="0 0 ${W+40} ${H}" style="direction:ltr"><path d="M30 18V${H-12}M${W} 18V${H-12}" stroke="#e0394a" stroke-width="3"/><text x="30" y="13" style="font-size:12px;font-weight:700;text-anchor:middle">${src==='24V'?'24V':'L'}</text><text x="${W}" y="13" style="font-size:12px;font-weight:700;text-anchor:middle">${src==='24V'?'0V':'N'}</text>${s}</svg>`}
function pw3(list){const X=[70,110,150];let y=30,s=X.map((x,i)=>`<text x="${x}" y="18" style="font-size:11px;font-weight:700;text-anchor:middle">L${i+1}</text>`).join('');
 for(const[t,lb]of list){const H=t==='mot'?80:60;if(t==='mot'){s+=X.map(x=>`<path d="M${x} ${y}V${y+20}L110 ${y+34}" stroke="#252b4a" stroke-width="2" fill="none"/>`).join('')+`<circle cx="110" cy="${y+56}" r="24" fill="#eef1ff" stroke="#252b4a" stroke-width="2"/><text x="110" y="${y+55}" style="font-size:14px;font-weight:800;text-anchor:middle">M</text><text x="110" y="${y+70}" style="font-size:10px;text-anchor:middle">3~</text>`}
  else if(['soft','vfd','pa'].includes(t)){s+=X.map(x=>`<path d="M${x} ${y}V${y+12}M${x} ${y+48}V${y+60}" stroke="#252b4a" stroke-width="2"/>`).join('')+`<rect x="54" y="${y+12}" width="112" height="36" rx="6" fill="#eef1ff" stroke="#252b4a" stroke-width="2"/><text x="110" y="${y+35}" style="font-size:12px;font-weight:700;text-anchor:middle">${t==='soft'?'Soft starter':t==='vfd'?'VFD  ~/=/~':'Power analyzer'}</text>`}
  else{s+=X.map(x=>t==='ol'?`<path d="M${x} ${y}V${y+18}h-5v8h10v8h-5V${y+60}" stroke="#252b4a" stroke-width="2" fill="none"/>`:`<path d="M${x} ${y}V${y+18}M${x} ${y+18}L${x-10} ${y+40}M${x} ${y+42}V${y+60}" stroke="#252b4a" stroke-width="2" fill="none"/>${t==='brk'?`<path d="M${x-4} ${y+15}l8 6M${x+4} ${y+15}l-8 6" stroke="#252b4a" stroke-width="1.5"/>`:''}`).join('')+`<path d="M${X[0]-6} ${y+30}H${X[2]-6}" stroke="#252b4a" stroke-dasharray="3 3"/>`}
  if(t!=='mot')s+=`<text x="178" y="${y+35}" style="font-size:12px;font-weight:700;fill:#5b74f0">${esc(lb)}</text>`;else s+=`<text x="142" y="${y+60}" style="font-size:12px;font-weight:700;fill:#5b74f0">${esc(lb)}</text>`;y+=H}
 return`<svg width="240" height="${y+20}" viewBox="0 0 240 ${y+20}" style="direction:ltr">${s}</svg>`}
function pwRev(){let s=pw3([['brk','Q1']]).replace(/<\/?svg[^>]*>/g,'');const X=[70,110,150],X2=[230,270,310];let y=90;s+=X.map((x,i)=>`<path d="M${x} ${y}V${y+10}H${X2[i]}V${y+20}" stroke="#252b4a" stroke-width="2" fill="none"/>`).join('');y+=20;
 const k=(xs,lb)=>xs.map(x=>`<path d="M${x} ${y}V${y+14}L${x-10} ${y+36}M${x} ${y+38}V${y+52}" stroke="#252b4a" stroke-width="2" fill="none"/>`).join('')+`<text x="${xs[2]+12}" y="${y+32}" style="font-size:12px;font-weight:700;fill:#5b74f0">${lb}</text>`;s+=k(X,'KF')+k(X2,'KR');
 y+=52;s+=`<path d="M${X2[0]} ${y}V${y+14}H${X[2]}M${X2[1]} ${y}V${y+20}H${X[1]}M${X2[2]} ${y}V${y+26}H${X[0]}" stroke="#e0394a" stroke-width="2" fill="none"/>`+X.map(x=>`<path d="M${x} ${y}V${y+36}" stroke="#252b4a" stroke-width="2"/>`).join('')+`<text x="250" y="${y+44}" style="font-size:11px;fill:#e0394a">${T('تبديل L1 ↔ L3')}</text>`;y+=36;
 s+=pw3([['ol','F1'],['mot','M1']]).replace(/<\/?svg[^>]*>/g,'').replace(/<text x="(70|110|150)" y="18"[^>]*>L\d<\/text>/g,'').replace(/y="(\d+(\.\d+)?)"/g,(m,v)=>`y="${+v+y-30}"`).replace(/(M|V|L)(\d+) (\d+(\.\d+)?)/g,(m,c,a,b)=>`${c}${a} ${+b+y-30}`).replace(/V(\d+(\.\d+)?)/g,(m,v)=>`V${+v+y-30}`).replace(/cy="(\d+)"/g,(m,v)=>`cy="${+v+y-30}"`);
 return`<svg width="360" height="${y+150}" viewBox="0 0 360 ${y+150}" style="direction:ltr">${s}</svg>`}
function pwSD(){const X=[60,100,140];let s=X.map((x,i)=>`<text x="${x}" y="18" style="font-size:11px;font-weight:700;text-anchor:middle">L${i+1}</text>`).join('');let y=30;
 const blk=(xs,lb,yy,t)=>xs.map(x=>t==='ol'?`<path d="M${x} ${yy}V${yy+18}h-5v8h10v8h-5V${yy+60}" stroke="#252b4a" stroke-width="2" fill="none"/>`:`<path d="M${x} ${yy}V${yy+18}L${x-10} ${yy+40}M${x} ${yy+42}V${yy+60}" stroke="#252b4a" stroke-width="2" fill="none"/>${t==='brk'?`<path d="M${x-4} ${yy+15}l8 6M${x+4} ${yy+15}l-8 6" stroke="#252b4a" stroke-width="1.5"/>`:''}`).join('')+`<text x="${xs[2]+14}" y="${yy+35}" style="font-size:12px;font-weight:700;fill:#5b74f0">${lb}</text>`;
 s+=blk(X,'Q1',y,'brk');y+=60;s+=blk(X,'KM',y);y+=60;const yb=y;s+=blk(X,'F1',y,'ol');y+=60;
 s+=X.map((x,i)=>`<path d="M${x} ${y}V${y+20}" stroke="#252b4a" stroke-width="2"/><rect x="${x-12}" y="${y+20}" width="24" height="44" fill="#eef1ff" stroke="#252b4a" stroke-width="2"/><text x="${x}" y="${y+16}" style="font-size:9px;text-anchor:middle">${['U1','V1','W1'][i]}</text><text x="${x}" y="${y+78}" style="font-size:9px;text-anchor:middle">${['U2','V2','W2'][i]}</text>`).join('');const ym=y+64;
 const KD=[230,270,310];s+=KD.map((x,i)=>`<path d="M${X[i]} ${yb-4}H${x}V${yb+10}" stroke="#252b4a" stroke-width="2" fill="none"/>`).join('')+blk(KD,'KD',yb+10);
 s+=`<path d="M${KD[0]} ${yb+70}V${ym+30}H${X[2]}V${ym}M${KD[1]} ${yb+70}V${ym+40}H${X[0]+0}V${ym}M${KD[2]} ${yb+70}V${ym+50}H${X[1]}V${ym}" stroke="#e0394a" stroke-width="2" fill="none"/>`;
 s+=X.map(x=>`<path d="M${x} ${ym}V${ym+70}" stroke="#252b4a" stroke-width="2"/>`).join('')+blk(X,'KS',ym+70)+`<path d="M${X[0]} ${ym+130}H${X[2]}" stroke="#252b4a" stroke-width="3"/><text x="100" y="${ym+150}" style="font-size:11px;text-anchor:middle">${T('نقطة النجمة')}</text><text x="330" y="${ym+44}" style="font-size:11px;fill:#e0394a;text-anchor:end">${T('دلتا: W2←L1، U2←L2، V2←L3')}</text>`;
 return`<svg width="360" height="${ym+170}" viewBox="0 0 360 ${ym+170}" style="direction:ltr">${s}</svg>`}
function schemHTML(d){let h='';if(d.pw){h+=`<h3 style="margin-top:10px">${T('دائرة القدرة')}</h3><div class="scroll">${d.pw==='dol'?pw3([['brk','Q1'],['k','K1'],['ol','F1'],['mot','M1']]):d.pw==='rev'?pwRev():d.pw==='sd'?pwSD():pw3(d.chain)}</div>`}if(d.ctrl)h+=`<h3 style="margin-top:10px">${T('دائرة التحكم (السلم)')}</h3><div class="scroll">${ladder(d.ctrl,d.src)}</div><p class="note">${T('التلامسات مرسومة في الحالة الطبيعية (الملفات غير مغذاة). الأرقام على يسار كل درجة.')}</p>`;return h}

/* sheet / selection */
function select(o){sel=o;const sh=$('#sheet');if(!o){sh.classList.remove('on');sh.innerHTML='';netSet=null;cache.clear();drawComps();drawWires();return}
 sh.classList.add('on');
 if(o.w){const I=LASTX?LASTX.wi(o.w.id):0;sh.innerHTML=`<h3>${T('سلك')} ${WC[o.w.col][1]} <button class="x" data-sx>✕</button></h3><p class="desc">${T('اختر لوناً من شريط الألوان بالأعلى لتغييره. الألوان حسب IEC 60445.')}${LM.kind==='fault'?'':' '+T('التيار المار الآن:')+' <b>'+fmtA(I)+'</b>'}</p><div class="ab"><button class="del" id="sdel">${T('حذف السلك')}</button></div>`;
  $('#sdel').onclick=()=>{pushUndo();wires=wires.filter(w=>w!==o.w);select(null);persist()}}
 else{const c=o.c,D=DEF[c.type];const hide=LM.kind==='fault'&&!D.meter;
  sh.innerHTML=`<h3><span><span class="tag">${esc(c.lb||'')}</span> ${D.n}</span> <button class="x" data-sx>✕</button></h3><p class="desc">${D.desc}</p><div id="rd">${hide?''+T('وضع التشخيص: القراءات الداخلية مخفية. استخدم أجهزة القياس أو فاحص الجهد.')+'':''}</div>
  <div class="ab">${(D.acts||[]).map(([a,l,m],i)=>`<button class="${i?'':'pri'}" data-a="${a}" ${m?'data-mom="1"':''}>${l}</button>`).join('')}</div>
  <div class="pr"><label>${T('رمز الجهاز')}<input id="slb" value="${esc(c.lb||'')}" maxlength="8"></label>${D.props?Object.entries(D.props).map(([k,p])=>`<label>${p.l}<select data-p="${k}">${p.o.map(v=>`<option value="${v}"${v===String(c.p[k])?' selected':''}>${T(v)}</option>`).join('')}</select></label>`).join(''):''}</div>
  <div class="ab"><button id="sdup">${T('نسخ الجهاز')}</button><button class="del" id="sdel">${T('حذف الجهاز')}</button></div>`;
  sh.querySelectorAll('[data-a]').forEach(b=>{const a=b.dataset.a;if(b.dataset.mom){b.onpointerdown=e=>{e.preventDefault();D.act(c,a,1)};b.onpointerup=b.onpointerleave=b.onpointercancel=()=>setTimeout(()=>D.act(c,a,0),220)}else b.onclick=()=>{D.act(c,a);persist()}});
  sh.querySelectorAll('[data-p]').forEach(s=>s.onchange=()=>{pushUndo();c.p[s.dataset.p]=s.value;persist()});
  $('#slb').onchange=e=>{c.lb=e.target.value.trim().slice(0,8);persist()};
  $('#sdel').onclick=()=>{pushUndo();comps=comps.filter(x=>x!==c);wires=wires.filter(w=>!w.a.startsWith(c.id+':')&&!w.b.startsWith(c.id+':'));select(null);drawComps();persist()};
  $('#sdup').onclick=()=>{pushUndo();const n=JSON.parse(JSON.stringify(c));n.id=newId();n.x+=40;n.y+=40;n.st=makeComp(c.type,n.p).st;n.lb=autoLabel(c.type);delete n.fault;comps.push(n);select({c:n});persist()}}
 $('[data-sx]').onclick=()=>select(null);drawComps();drawWires();updRd()}
function updRd(){const r=$('#rd');if(r&&sel&&sel.c){const D=DEF[sel.c.type];if(LM.kind==='fault'&&!D.meter)return;r.textContent=D.info?D.info(sel.c):''}}
function newId(){let m=0;for(const c of comps){const n=+String(c.id).replace(/\D/g,'');if(n>m)m=n}return'c'+(m+1)}

/* toolbar */
function drawTool(){$('#cats').innerHTML=CATS.map(([k,n])=>`<button data-k="${k}" class="${k===cat?'on':''}">${n}</button>`).join('');
 $('#items').innerHTML=Object.values(DEF).filter(D=>D.cat===cat).map(D=>{const c=makeComp(D.k);c.id='x';return`<button data-add="${D.k}"><svg viewBox="-16 -14 ${D.w+32} ${D.h+28}" style="direction:ltr">${D.draw(c)}${D.terms.map(t=>`<circle cx="${t[1]}" cy="${t[2]}" r="5" fill="#d6b25e"/>`).join('')}</svg><span>${D.n}</span></button>`}).join('')}
$('#cats').onclick=e=>{const b=e.target.closest('[data-k]');if(b){cat=b.dataset.k;drawTool()}};
$('#items').onclick=e=>{const b=e.target.closest('[data-add]');if(!b)return;pushUndo();const D=DEF[b.dataset.add];const c=makeComp(D.k);c.id=newId();c.lb=autoLabel(D.k);const r=svg.getBoundingClientRect();const p=toWorld(r.left+r.width/2,r.top+r.height/2.4);c.x=Math.round((p.x-D.w/2)/10)*10;c.y=Math.round((p.y-D.h/2)/10)*10;while(comps.some(o=>Math.abs(o.x-c.x)<12&&Math.abs(o.y-c.y)<12)){c.x+=30;c.y+=30}comps.push(c);select({c});persist();notify(''+T('أُضيف')+' '+c.lb+': '+D.n+''+T('. اسحبه لمكانه ثم وصّل أطرافه.')+'')};

/* lab bar */
$('#lbar').addEventListener('click',e=>{const m=e.target.closest('[data-m]');if(m){mode=m.dataset.m;$$('[data-m]').forEach(x=>x.setAttribute('aria-pressed',x===m));pend=null;probe=null;netSet=null;$('#probe').style.display='none';cache.clear();drawComps();drawWires();notify(mode==='probe'?''+T('فاحص الجهد: اضغط على طرفين لقياس الجهد بينهما')+'':mode==='clamp'?''+T('الكلامب: اضغط على أي سلك لقراءة تياره')+'':''+T('وضع التوصيل')+'');return}
 const b=e.target.closest('[data-l]');if(!b)return;const v=b.dataset.l;
 if(v==='undo'){if(!undo.length)return notify(''+T('لا يوجد ما يمكن التراجع عنه')+'');redo.push(snap());restore(JSON.parse(undo.pop()));drawComps();drawCtx();persist()}
 else if(v==='redo'){if(!redo.length)return;undo.push(snap());restore(JSON.parse(redo.pop()));drawComps();drawCtx();persist()}
 else if(v==='schem')toggleSchem();else if(v==='fit')fit();
 else if(v==='clear'){if(!comps.length)return;pushUndo();comps=[];wires=[];LM={kind:'free'};gC.innerHTML='';cache.clear();select(null);drawWires();drawCtx();persist();notify(''+T('اللوحة فارغة. «تراجع» يعيد ما مسحته.')+'')}
 else if(v==='save')showSheet(`<h3>${T('حفظ الدائرة')} <button class="x" data-sx>✕</button></h3><form id="svf" class="row"><input class="inp" id="svn" placeholder="${T('اسم الدائرة')}" maxlength="40" style="flex:1" required><button class="btn p" type="submit">${T('حفظ')}</button></form><p class="note">${T('تُحفظ في «دوائري»')}${MODE==='claude'?' '+T('وفي حسابك')+'':' '+T('على هذا الجهاز')+''}.</p>`)
 else if(v==='mine')labMine();else if(v==='opts')labOpts();
 else if(v==='help')showSheet(`<h3>${T('طريقة استخدام المختبر')} <button class="x" data-sx>✕</button></h3><div class="desc" style="color:var(--ink)">• <b>${T('إضافة جهاز:')}</b> ${T('اختر الفئة من الشريط السفلي ثم اضغط على الجهاز.')}<br>• <b>${T('توصيل:')}</b> ${T('اختر لون السلك، اضغط على برغي الطرف الأول ثم الثاني (أو اسحب بينهما). عند اختيار طرف تتلون كل النقاط الموصولة به كهربائياً.')}<br>• <b>${T('فاحص الجهد:')}</b> ${T('اضغط طرفين لقراءة الجهد بينهما مباشرة، مثل فاحص الجهد ثنائي القطب.')}<br>• <b>${T('الكلامب:')}</b> ${T('اضغط على أي سلك لقراءة تياره.')}<br>• <b>${T('تحريك:')}</b> ${T('اسحب الجهاز من جسمه، واسحب الخلفية لتحريك اللوحة، وقرّب بإصبعين.')}<br>• <b>${T('تشغيل:')}</b> ${T('اضغط على ذراع القاطع أو المفتاح أو الزر. أزرار التشغيل والإيقاف تعمل طالما إصبعك عليها.')}<br>• <b>${T('المخطط:')}</b> ${T('رسم دائرة القدرة والتحكم القياسي للدوائر الجاهزة.')}<br>• <b>${T('الإعدادات:')}</b> ${T('أسلاك بزوايا قائمة، ترقيم الأسلاك، وحركة التيار.')}<br>${T('• المحاكاة تحسب الجهد والتيار وزاوية الطور، فالقصر وفقد الفاز والتسريب وتيار البدء وانعكاس الدوران تظهر كما في الواقع. أزمنة الفصل الحراري مسرّعة.')}</div>`)});
document.addEventListener('submit',async e=>{if(e.target.id!=='svf')return;e.preventDefault();const n=$('#svn').value.trim();if(!n)return;const c={id:'k'+Date.now(),name:n,at:Date.now(),data:JSON.stringify({comps,wires,LM:{kind:'free'}})};S.circuits.unshift(c);S.circuits=S.circuits.slice(0,40);save();if(MODE==='claude'&&db)try{await db.doc(`circuits/${uid}/items/${c.id}`).set(c)}catch(err){}select(null);notify(''+T('تم حفظ «')+''+n+'»')});
async function labMine(){if(MODE==='claude'&&db&&!labMine.synced){labMine.synced=1;try{const q=await timeout(db.collection(`circuits/${uid}/items`).get(),8000);q.docs.forEach(d=>{const x=clone(d.data());if(!S.circuits.some(c=>c.id===x.id))S.circuits.push(x)});S.circuits.sort((a,b)=>b.at-a.at);save()}catch(e){}}
 showSheet(`<h3>${T('دوائري المحفوظة')} <button class="x" data-sx>✕</button></h3>${S.circuits.length?`<ul class="wl">${S.circuits.map(c=>`<li class="row" style="justify-content:space-between"><span><b>${esc(c.name)}</b> <span class="note">${fmtD(c.at)}</span></span><span class="row"><button class="btn p" data-cl="${c.id}">${T('فتح')}</button><button class="btn" style="color:var(--bad)" data-cd="${c.id}">${T('حذف')}</button></span></li>`).join('')}</ul>`:'<p class="desc">'+T('لا توجد دوائر محفوظة. استخدم «حفظ» من شريط المختبر.')+'</p>'}`)}
function labOpts(){showSheet(`<h3>${T('إعدادات المختبر')} <button class="x" data-sx>✕</button></h3><div class="ab"><button data-op="wire">${S.wire==='ortho'?'✓ ':''}${T('أسلاك بزوايا قائمة (مثل اللوحات)')}</button><button data-op="nums">${S.nums?'✓ ':''}${T('ترقيم الأسلاك')}</button><button data-op="flow">${S.flow?'✓ ':''}${T('عرض حركة التيار')}</button></div>`)}

/* pointer interaction */
const ptrs=new Map();let drag=null,pinch=null,mom=null;
function rubber(p){if(!pend){gP.innerHTML='';return}const a=tpos(pend);if(!a)return;gP.innerHTML=`<path d="M${a.x} ${a.y}L${p.x} ${p.y}" stroke="${WC[wcol][0]}" stroke-width="4" stroke-dasharray="8 6" fill="none" stroke-linecap="round"/>`}
function setNet(k){if(!k){netSet=null;return}const u=netsOf(comps,wires);const r=u.f(k);netSet=new Set();for(const c of comps)for(const t of DEF[c.type].terms){const kk=c.id+':'+t[0];if(u.f(kk)===r)netSet.add(kk)}}
function wireTo(k){const a=pend;if(k===a){pend=null;setNet(null);cache.clear();drawComps();drawWires();gP.innerHTML='';hideProbe();return}
 if(!wires.some(w=>(w.a===a&&w.b===k)||(w.a===k&&w.b===a))){pushUndo();let n=1;while(wires.some(w=>w.id==='w'+n))n++;wires.push({id:'w'+n,a,b:k,col:wcol});persist();const ca=comps.find(c=>a.startsWith(c.id+':')),cb=comps.find(c=>k.startsWith(c.id+':'));if((ca&&DEF[ca.type].meter)||(cb&&DEF[cb.type].meter))countMeas()}
 pend=null;setNet(null);cache.clear();gP.innerHTML='';hideProbe();drawComps();drawWires()}
function showProbe(txt,cx,cy){const p=$('#probe'),r=$('#stage').getBoundingClientRect();p.textContent=txt;p.style.display='block';p.style.left=Math.max(6,Math.min(r.width-170,cx-r.left-60))+'px';p.style.top=Math.max(6,cy-r.top-70)+'px'}
function hideProbe(){$('#probe').style.display='none'}
function tName(k){const[i,t]=k.split(':');const c=comps.find(x=>x.id===i);if(!c)return t;const tt=DEF[c.type].terms.find(q=>q[0]===t);return (c.lb||'')+' '+(tt&&tt[3]?tt[3]:t)}
function termKey(el){const t=el.closest('[data-t]'),c=el.closest('[data-c]');return t&&c?c.dataset.c+':'+t.dataset.t:null}
svg.addEventListener('pointerdown',e=>{svg.setPointerCapture(e.pointerId);ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(ptrs.size===2){const[a,b]=[...ptrs.values()];pinch={d:Math.hypot(a.x-b.x,a.y-b.y),s:view.s};drag=null;return}
 const tk=termKey(e.target),aEl=e.target.closest('[data-act]'),cEl=e.target.closest('[data-c]'),wEl=e.target.closest('[data-w]');const p=toWorld(e.clientX,e.clientY);
 if(mode==='probe'&&tk){if(!probe||probe.b){probe={a:tk,x:e.clientX,y:e.clientY};showProbe(''+T('اختر الطرف الثاني')+'',e.clientX,e.clientY)}else{probe.b=tk;probe.x=e.clientX;probe.y=e.clientY;countMeas()}cache.clear();drawComps();drag={k:'none'};return}
 if(mode==='clamp'&&wEl){probe={w:wEl.dataset.w,x:e.clientX,y:e.clientY};countMeas();drag={k:'none'};return}
 if(tk&&mode==='wire'){if(pend)wireTo(tk);else{pend=tk;setNet(tk);cache.clear();drawComps();drawWires();rubber(p);if(LM.kind!=='fault'&&LASTX){const v=cabs(LASTX.vk(tk));showProbe(`${tName(tk)}: ${fmtV(v)} ${T('إلى الأرضي')}`,e.clientX,e.clientY)}}drag={k:'term',sx:e.clientX,sy:e.clientY};return}
 if(aEl&&cEl){const c=comps.find(x=>x.id===cEl.dataset.c);const D=DEF[c.type];const a=aEl.dataset.act;if(aEl.dataset.mom){D.act(c,a,1);mom={c,a,t:Date.now()}}else{D.act(c,a);persist()}drag={k:'act'};if(!sel||sel.c!==c)select({c});return}
 if(cEl){const c=comps.find(x=>x.id===cEl.dataset.c);drag={k:'comp',c,ox:p.x-c.x,oy:p.y-c.y,sx:e.clientX,sy:e.clientY,moved:false};return}
 if(wEl){drag={k:'wire',w:wires.find(w=>w.id===wEl.dataset.w),sx:e.clientX,sy:e.clientY};return}
 drag={k:'pan',sx:e.clientX,sy:e.clientY,vx:view.x,vy:view.y,moved:false}});
svg.addEventListener('pointermove',e=>{if(ptrs.has(e.pointerId))ptrs.set(e.pointerId,{x:e.clientX,y:e.clientY});
 if(pinch&&ptrs.size===2){const[a,b]=[...ptrs.values()];const d=Math.hypot(a.x-b.x,a.y-b.y);zoomAt(pinch.s*d/pinch.d/view.s,(a.x+b.x)/2,(a.y+b.y)/2);return}
 const p=toWorld(e.clientX,e.clientY);if(pend)rubber(p);if(!drag)return;
 if(drag.k==='comp'){if(!drag.moved&&Math.hypot(e.clientX-drag.sx,e.clientY-drag.sy)<6)return;if(!drag.moved){pushUndo();drag.moved=true}drag.c.x=Math.round((p.x-drag.ox)/10)*10;drag.c.y=Math.round((p.y-drag.oy)/10)*10;drawComps();drawWires()}
 else if(drag.k==='pan'){const dx=e.clientX-drag.sx,dy=e.clientY-drag.sy;if(Math.hypot(dx,dy)>5)drag.moved=true;view.x=drag.vx-dx/view.s;view.y=drag.vy-dy/view.s;applyView()}});
function up(e){ptrs.delete(e.pointerId);if(pinch){if(ptrs.size<2)pinch=null;drag=null;return}
 if(mom){const m=mom;mom=null;setTimeout(()=>{DEF[m.c.type].act(m.c,m.a,0)},Math.max(0,260-(Date.now()-m.t)))}
 if(!drag)return;const d=drag;drag=null;
 if(d.k==='term'&&pend&&Math.hypot(e.clientX-d.sx,e.clientY-d.sy)>10){const el=document.elementFromPoint(e.clientX,e.clientY);const k=el&&termKey(el);if(k)wireTo(k)}
 else if(d.k==='comp'){if(d.moved)persist();else select({c:d.c})}
 else if(d.k==='wire'){if(Math.hypot(e.clientX-d.sx,e.clientY-d.sy)<8)select({w:d.w})}
 else if(d.k==='pan'&&!d.moved){if(pend){pend=null;setNet(null);gP.innerHTML='';hideProbe();cache.clear();drawComps();drawWires()}else if(probe){probe=null;hideProbe();cache.clear();drawComps()}else select(null)}}
svg.addEventListener('pointerup',up);svg.addEventListener('pointercancel',up);

/* sim loop */
let last=performance.now(),flashT=0,ctxT=0;
function loop(){const now=performance.now();const dt=Math.min(0.15,(now-last)/1000);last=now;
 if(S.view==='lab'&&comps.length){let X;try{X=step(dt)}catch(err){console.error(err)}
  if(X&&X.short){flashT=now;$('#flash').classList.add('on')}else if(now-flashT>180)$('#flash').classList.remove('on');
  drawComps();updRd();updFlow(X);
  if(probe&&X){if(probe.b)showProbe(`${tName(probe.a)} ↔ ${tName(probe.b)}:  ${fmtV(cabs(csub(X.vk(probe.a),X.vk(probe.b))))}`,probe.x,probe.y);else if(probe.w)showProbe(`${T('كلامب:')} ${fmtA(X.wi(probe.w))}`,probe.x,probe.y)}
  if(LM.kind==='fault'&&!LM.done&&now-ctxT>1000){ctxT=now;const t=Math.floor((Date.now()-LM.t0)/1000);const el=$('#ftm');if(el)el.textContent=Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
  if(now-(loop.sv||0)>4000){loop.sv=now;persist()}}
 setTimeout(loop,70)}

/* ورشة الكهربائي — إضافات احترافية: المحاكيات، المخطط أحادي الخط، الشهادات والاختبار النهائي، المراجعة اليومية، تقارير الاستلام، رسومات الدروس */
/*@noT*/
const L=(a,e)=>((typeof S!=='undefined'&&S.lang)?S.lang:window.EW_LANG)==='en'?e:a;
const PRO_TABS=[['sim',['المحاكيات','Simulators']],['review',['المراجعة اليومية','Daily review']],['reports',['تقارير الاستلام','Test reports']],['cert',['الشهادات','Certificates']]];
const PRO_V={};
const fx=(v,d=2)=>Number.isFinite(v)?(+v.toFixed(d)).toLocaleString('en-US'):'—';
const today=()=>new Date().toISOString().slice(0,10);
const dayN=()=>Math.floor(Date.now()/864e5);

/* ================= رسومات أصلية للدروس ================= */
const FIG={
cable(){const en=window.EW_LANG==='en';const lb=en?['Conductor (Cu/Al)','Inner semi-con','XLPE insulation','Outer semi-con','Copper screen','Bedding / filler','Armour (SWA)','Outer sheath PVC/PE']:['الموصل (نحاس/ألمنيوم)','شبه موصل داخلي','عزل XLPE','شبه موصل خارجي','حجب نحاسي','حشو / فرشة','تسليح SWA','غلاف خارجي PVC/PE'];
 const r=[26,31,58,63,68,80,90,100],col=['#d98b3a','#333','#f4f6fb','#333','#c87533','#b8c2d6','#7d8796','#2b2f3a'];
 let c='';for(let i=r.length-1;i>=0;i--)c+=`<circle cx="120" cy="120" r="${r[i]}" fill="${col[i]}" ${i===6?'stroke="#5e6775" stroke-dasharray="3 3" stroke-width="6"':''}/>`;
 for(let k=0;k<12;k++){const a=k/12*Math.PI*2;c+=`<circle cx="${120+16*Math.cos(a)}" cy="${120+16*Math.sin(a)}" r="6" fill="#e9a35a" stroke="#b56d24"/>`}c+=`<circle cx="120" cy="120" r="7" fill="#e9a35a" stroke="#b56d24"/>`;
 const ys=[22,50,78,106,134,162,190,218];let t='';
 lb.forEach((s,i)=>{const rr=(i?(r[i]+r[i-1])/2:14),ang=-0.9+i*0.26,x=120+rr*Math.cos(ang),y=120+rr*Math.sin(ang);t+=`<polyline points="${x},${y} 238,${ys[i]} 250,${ys[i]}" fill="none" stroke="#5b74f0" stroke-width="1.3"/><circle cx="${x}" cy="${y}" r="2.5" fill="#5b74f0"/><text x="256" y="${ys[i]+6}" font-size="17" fill="#23293a">${s}</text>`});
 return `<figure class="fig"><svg viewBox="0 0 470 240" direction="ltr">${c}${t}</svg><figcaption>${en?'Cross-section of a single-core MV XLPE cable':'مقطع كابل جهد متوسط XLPE أحادي القلب'}</figcaption></figure>`},
trafo(){const en=window.EW_LANG==='en';const T2=(a,e)=>en?e:a;
 const items=[[T2('خزان التمدد','Conservator'),262,40],[T2('مرحل بوخلز','Buchholz relay'),214,78],[T2('عوازل الجهد العالي','HV bushings'),118,30],[T2('عوازل الجهد المنخفض','LV bushings'),60,70],[T2('مغير اللفات','Tap changer'),150,118],[T2('الخزان والزيت','Tank & oil'),130,190],[T2('مشعات التبريد','Radiators'),300,170],[T2('صمام تنفيس الضغط','Pressure relief'),70,100],[T2('ترمومتر الزيت','Oil thermometer'),230,118],[T2('نقطة التأريض','Earth terminal'),80,262]];
 let s=`<rect x="60" y="90" width="200" height="170" rx="8" fill="#9aa8c0" stroke="#4a5568" stroke-width="2"/><rect x="66" y="96" width="188" height="20" fill="#b7c3d8"/>`;
 for(let i=0;i<5;i++)s+=`<rect x="${264+i*10}" y="110" width="7" height="130" rx="2" fill="#7e8ca6"/>`;s+=`<line x1="262" y1="115" x2="312" y2="115" stroke="#4a5568" stroke-width="3"/><line x1="262" y1="235" x2="312" y2="235" stroke="#4a5568" stroke-width="3"/>`;
 s+=`<rect x="230" y="28" width="90" height="28" rx="14" fill="#9aa8c0" stroke="#4a5568" stroke-width="2"/><rect x="240" y="40" width="40" height="10" fill="#e8c46a"/><path d="M245 56 V78 H214 V90" fill="none" stroke="#4a5568" stroke-width="4"/><rect x="204" y="70" width="20" height="14" rx="3" fill="#e66"/>`;
 [100,140,180].forEach(x=>{s+=`<rect x="${x-6}" y="40" width="12" height="50" rx="4" fill="#c9773a"/>`;for(let k=0;k<5;k++)s+=`<rect x="${x-10}" y="${44+k*9}" width="20" height="5" rx="2" fill="#a85b25"/>`});
 [76,92,108,124].forEach(x=>s+=`<rect x="${x-4}" y="74" width="8" height="16" rx="2" fill="#c9773a"/>`);
 s+=`<circle cx="150" cy="128" r="9" fill="#ffd88a" stroke="#4a5568"/><rect x="74" y="100" width="12" height="8" fill="#e66"/><circle cx="230" cy="128" r="8" fill="#fff" stroke="#4a5568"/><rect x="74" y="252" width="14" height="8" fill="#3b9b5b"/><rect x="58" y="260" width="204" height="10" fill="#4a5568"/>`;
 let lab='';items.forEach(([t,x,y],i)=>{const ly=18+i*26;lab+=`<polyline points="${x},${y} 340,${ly} 348,${ly}" fill="none" stroke="#5b74f0" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="3" fill="#5b74f0"/><text x="352" y="${ly+6}" font-size="16" fill="#23293a">${t}</text>`});
 return `<figure class="fig"><svg viewBox="0 0 520 280" direction="ltr">${s}${lab}</svg><figcaption>${T2('الأجزاء الرئيسية لمحول التوزيع المعزول بالزيت','Main parts of an oil-immersed distribution transformer')}</figcaption></figure>`},
megger(){const en=window.EW_LANG==='en';const T2=(a,e)=>en?e:a;
 return `<figure class="fig"><svg viewBox="0 0 480 220" direction="ltr"><rect x="20" y="40" width="130" height="130" rx="14" fill="#ffd88a" stroke="#8a6d1f" stroke-width="2"/><rect x="36" y="56" width="98" height="44" rx="6" fill="#1d2433"/><text x="85" y="86" font-size="20" fill="#7CFC9A" text-anchor="middle" font-family="monospace">2.4 GΩ</text><text x="85" y="122" font-size="13" text-anchor="middle">MEGGER 5kV</text><circle cx="55" cy="150" r="9" fill="#e44"/><circle cx="115" cy="150" r="9" fill="#222"/><text x="55" y="186" font-size="13" text-anchor="middle">L (−)</text><text x="115" y="186" font-size="13" text-anchor="middle">E (+)</text>
 <rect x="290" y="40" width="160" height="120" rx="60" fill="#cfd8e6" stroke="#4a5568" stroke-width="2"/><path d="M320 100 q10 -25 20 0 t20 0 t20 0 t20 0" fill="none" stroke="#c87533" stroke-width="5"/><text x="370" y="66" font-size="13" text-anchor="middle">${T2('الملفات (U-V-W مقصورة)','Windings (U-V-W shorted)')}</text><text x="370" y="150" font-size="13" text-anchor="middle">${T2('الجسم','Frame')}</text>
 <path d="M55 150 C150 210 250 120 320 100" fill="none" stroke="#e44" stroke-width="3"/><path d="M115 150 C200 230 300 200 330 158" fill="none" stroke="#222" stroke-width="3"/><circle cx="330" cy="158" r="5" fill="#222"/>
 <text x="240" y="22" font-size="13.5" text-anchor="middle" fill="#a33">${T2('افصل التغذية، فك الوصلة، ثم فرّغ الشحنة بعد القياس','Isolate, uncouple, and discharge after the test')}</text></svg><figcaption>${T2('توصيل الميجر لقياس عزل الملفات مع الجسم','Megger connection: windings to frame')}</figcaption></figure>`},
sag(){const en=window.EW_LANG==='en';const T2=(a,e)=>en?e:a;
 return `<figure class="fig"><svg viewBox="0 0 480 200" direction="ltr"><rect x="40" y="30" width="10" height="150" fill="#7d8796"/><rect x="430" y="30" width="10" height="150" fill="#7d8796"/><line x1="0" y1="180" x2="480" y2="180" stroke="#7a5" stroke-width="4"/><path d="M50 40 Q240 160 430 40" fill="none" stroke="#c87533" stroke-width="3"/><line x1="50" y1="40" x2="430" y2="40" stroke="#5b74f0" stroke-dasharray="5 4"/><line x1="240" y1="40" x2="240" y2="100" stroke="#e44" stroke-width="2"/><text x="248" y="76" font-size="14" fill="#e44">S ${T2('الترخيم','sag')}</text><line x1="240" y1="100" x2="240" y2="180" stroke="#3b9b5b" stroke-width="2" stroke-dasharray="4 3"/><text x="248" y="146" font-size="14" fill="#3b9b5b">${T2('الخلوص الأرضي','ground clearance')}</text><text x="240" y="24" font-size="14" text-anchor="middle">l = ${T2('البحر (Span)','span')}</text><text x="240" y="198" font-size="13" text-anchor="middle">S = w·l² / 8T</text></svg><figcaption>${T2('الترخيم بين برجين متساويي الارتفاع','Sag between two supports of equal height')}</figcaption></figure>`}};
(function addFigs(){const map={ugcable:'cable',trtest:'trafo',hvtest:'megger',tline:'sag',trafo:'trafo',cables:'cable'};
 if(typeof LESSONS!=='undefined')LESSONS.forEach(l=>{if(map[l.id]&&window.EW_LANG!=='en')l.b=FIG[map[l.id]]()+l.b});
 if(typeof LESSONS_EN!=='undefined'&&window.EW_LANG==='en')for(const k in map)if(LESSONS_EN[k])LESSONS_EN[k].b=FIG[map[k]]()+LESSONS_EN[k].b})();

/* ================= المحاكيات ================= */
const MEG_EQ=[
 {id:'lvc',ar:'كابل جهد منخفض 0.6/1 ك.ف',en:'LV cable 0.6/1 kV',kv:1,v:1000,min:1,kind:'cable'},
 {id:'mv11',ar:'كابل جهد متوسط 6.35/11 ك.ف',en:'MV cable 6.35/11 kV',kv:11,v:5000,min:11,kind:'cable'},
 {id:'mv33',ar:'كابل 19/33 ك.ف',en:'33 kV cable 19/33 kV',kv:33,v:5000,min:33,kind:'cable'},
 {id:'lvm',ar:'محرك 400V ‏37kW',en:'400 V motor 37 kW',kv:0.4,v:500,min:5,kind:'motor'},
 {id:'mvm',ar:'محرك 6.6 ك.ف ‏1.2MW',en:'6.6 kV motor 1.2 MW',kv:6.6,v:5000,min:100,kind:'motor'},
 {id:'tr',ar:'محول 11/0.415 ك.ف ‏1500kVA (HV–أرض)',en:'11/0.415 kV 1500 kVA transformer (HV–earth)',kv:11,v:5000,min:1000,kind:'trafo'}];
const MEG_V=[250,500,1000,2500,5000];
let MG=null;
function megNew(){const e=MEG_EQ[Math.random()*MEG_EQ.length|0],r=Math.random();const st=r<0.45?'good':r<0.75?'moist':'bad';
 let R1,PI;if(st==='good'){R1=e.min*(5+Math.random()*60);PI=2.1+Math.random()*2}else if(st==='moist'){R1=e.min*(1.3+Math.random()*3);PI=1.05+Math.random()*0.45}else{R1=e.min*(0.05+Math.random()*0.6);PI=0.9+Math.random()*0.4}
 MG={e,st,R1,R10:R1*PI,v:0,phase:'volt',score:0,read:0}}
function megFmt(m){return m>=1000?fx(m/1000,2)+' GΩ':m>=1?fx(m,1)+' MΩ':fx(m*1000,0)+' kΩ'}
PRO_V.sim=function(){const tab=S.simTab||'meg';
 st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${L('المحاكيات العملية','Practical simulators')}</h2><p class="lead" style="margin:0">${L('تدرّب على قرارات الموقع: اختيار جهد الميجر والحكم على العزل، حساب الترخيم، والتبديل الآمن في محطة فرعية.','Practise site decisions: pick the megger voltage and judge insulation, calculate sag, and switch a substation feeder safely.')}</p></div>
 <div class="row" style="gap:8px;flex-wrap:wrap;margin-bottom:12px">${[['meg',L('محاكي الميجر','Megger simulator')],['sld',L('المخطط أحادي الخط','Single-line diagram')],['sag',L('حاسبة الترخيم','Sag calculator')]].map(([k,n])=>`<button class="chip" data-p="simtab" data-k="${k}" aria-pressed="${tab===k}">${n}</button>`).join('')}</div><div id="simb"></div>`;
 ({meg:megView,sld:sldView,sag:sagView})[tab]()};
function megView(){if(!MG)megNew();const e=MG.e,b=$('#simb');
 const disp=MG.phase==='volt'?'— — —':MG.phase==='run'?megFmt(MG.read):megFmt(MG.R10);
 let body='';
 if(MG.phase==='volt')body=`<h3>${L('١) اختر جهد الاختبار المناسب','1) Choose the right test voltage')}</h3><div class="row" style="gap:8px;flex-wrap:wrap">${MEG_V.map(v=>`<button class="btn" data-p="megv" data-v="${v}">${v>=1000?v/1000+' kV':v+' V'} DC</button>`).join('')}</div>`;
 else if(MG.phase==='ready')body=`<div class="fb ${MG.vok?'ok':'no'}"><p>${MG.vok?L('اختيار صحيح.','Correct choice.'):L('الأنسب: ','Better: ')+(e.v>=1000?e.v/1000+' kV':e.v+' V')+L(' لهذا الجهاز.',' for this equipment.')}</p></div><button class="btn p" data-p="megrun">${L('▶ ابدأ القياس 10 دقائق (محاكاة سريعة)','▶ Start 10-minute test (fast simulation)')}</button>`;
 else if(MG.phase==='run')body=`<p>${L('جارٍ القياس…','Measuring…')}</p>`;
 else if(MG.phase==='judge')body=`<table class="t"><tr><th>${L('القراءة بعد 1 دقيقة','Reading at 1 min')}</th><td><b>${megFmt(MG.R1)}</b></td></tr><tr><th>${L('القراءة بعد 10 دقائق','Reading at 10 min')}</th><td><b>${megFmt(MG.R10)}</b></td></tr><tr><th>${L('أقل قيمة مقبولة','Minimum acceptable')}</th><td>${megFmt(e.min)}</td></tr></table>
 <div class="frm"><label>${L('احسب PI = R10 ÷ R1','Work out PI = R10 ÷ R1')}<input id="mpi" type="number" step="0.01" inputmode="decimal"></label></div>
 <h3>${L('٢) ما حكمك؟','2) Your verdict?')}</h3><div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn ok" data-p="megj" data-j="good">${L('سليم — يُشغّل','Healthy — energise')}</button><button class="btn y" data-p="megj" data-j="moist">${L('رطوبة/تلوث — جفّف وأعد','Moisture/dirt — dry and retest')}</button><button class="btn" style="background:#ffd9d9" data-p="megj" data-j="bad">${L('عزل منهار — لا يُشغّل','Failed — do not energise')}</button></div>`;
 else body=MG.res+`<button class="btn p" data-p="megnew" style="margin-top:10px">${L('جهاز جديد','Next equipment')}</button>`;
 b.innerHTML=`<div class="card"><div class="row" style="gap:16px;align-items:center;flex-wrap:wrap"><svg viewBox="0 0 160 120" style="width:160px;flex:none" direction="ltr"><rect x="4" y="4" width="152" height="112" rx="14" fill="#ffd88a" stroke="#8a6d1f" stroke-width="2"/><rect x="16" y="16" width="128" height="44" rx="6" fill="#1d2433"/><text x="80" y="46" font-size="${disp.length>9?16:20}" fill="#7CFC9A" text-anchor="middle" font-family="monospace">${disp}</text><text x="80" y="80" font-size="12" text-anchor="middle">${MG.v?(MG.v>=1000?MG.v/1000+' kV':MG.v+' V')+' DC':'INSULATION TESTER'}</text><circle cx="40" cy="100" r="7" fill="#e44"/><circle cx="120" cy="100" r="7" fill="#222"/></svg>
 <div style="flex:1;min-width:200px"><span class="tag">${L('الجهاز','Equipment')}</span><h3 style="margin:6px 0">${L(e.ar,e.en)}</h3><p class="lead" style="margin:0">${L('تم عزله وفصل أطرافه وتأريضه قبل القياس.','Isolated, terminals disconnected and earthed before testing.')}</p></div></div><div style="margin-top:12px">${body}</div></div>
 <p class="lead" style="margin-top:10px">${L('النقاط','Score')}: <b>${S.megScore||0}</b></p>`}
function megJudge(j){const e=MG.e,pi=MG.R10/MG.R1,u=parseFloat(($('#mpi')||{}).value);const piOk=Math.abs(u-pi)<=0.06;const ok=j===MG.st;
 const why=MG.st==='good'?L(`القراءة أعلى بكثير من الحد الأدنى (${megFmt(e.min)}) وPI = ${fx(pi)} ≥ 2: عزل جاف وسليم.`,`Reading well above the minimum (${megFmt(e.min)}) and PI = ${fx(pi)} ≥ 2: dry, healthy insulation.`):MG.st==='moist'?L(`القراءة فوق الحد لكن PI = ${fx(pi)} أقل من 2: مؤشر رطوبة أو تلوث. جفّف (تسخين/تنظيف) ثم أعد القياس.`,`Reading above the minimum but PI = ${fx(pi)} is below 2: moisture or contamination. Dry/clean and retest.`):L(`القراءة أقل من الحد الأدنى ${megFmt(e.min)}: لا تُشغّل الجهاز؛ حدّد مكان الضعف وأصلحه.`,`Reading below the ${megFmt(e.min)} minimum: do not energise; locate and repair the weakness.`);
 const pts=(ok?10:0)+(piOk?5:0)+(MG.vok?5:0);S.megScore=(S.megScore||0)+pts;save();if(pts)addXP(Math.round(pts/5),L('محاكي الميجر','Megger simulator'));
 MG.res=`<div class="fb ${ok?'ok':'no'}"><h3>${ok?L('حكم صحيح','Correct verdict'):L('ليس هذا الحكم','Not the right verdict')}</h3><p>${why}</p><p>PI ${L('الصحيح','correct')} = <b>${fx(pi)}</b> ${Number.isFinite(u)?(piOk?'✓':'✗ ('+fx(u)+')'):''} · +${pts} ${L('نقطة','pts')}</p><p>⚠️ ${L('بعد القياس فرّغ الشحنة بتأريض الموصلات.','After testing, discharge by earthing the conductors.')}</p></div>`;MG.phase='done';megView()}

/* ---------- SLD switching ---------- */
const SLD0=()=>({cb:1,ds1:1,ds2:1,es:0,ver:0,lock:0,task:'iso',log:[],err:0,done:0});
let SL=null;
function sldLive(){return SL.cb&&SL.ds1&&SL.ds2}
function sldAct(k){const s=SL;let msg='',ok=true;const lg=m=>s.log.unshift(m);
 const block=m=>{ok=false;s.err++;lg('⛔ '+m)};
 if(k==='cb'){if(!s.cb&&s.es)block(L('تداخل: لا يُغلق القاطع وسكينة الأرضي مغلقة.','Interlock: the breaker cannot close while the earth switch is closed.'));else if(!s.cb&&s.lock)block(L('القاطع مقفول بقفل العزل (LOTO).','The breaker is under a LOTO lock.'));else{s.cb^=1;lg((s.cb?'🔌 ':'⭘ ')+L(s.cb?'تم غلق القاطع':'تم فتح القاطع',s.cb?'Breaker closed':'Breaker opened'))}}
 else if(k==='ds1'||k==='ds2'){const n=k==='ds1'?L('سكينة القضبان','bus disconnector'):L('سكينة الخط','line disconnector');if(s.cb)block(L(`تداخل: لا تُشغّل ${n} والقاطع مغلق — السكينة لا تقطع حملاً.`,`Interlock: you can’t operate the ${n} with the breaker closed — disconnectors don’t break load.`));else if(s.es&&!s[k])block(L('افتح سكينة الأرضي أولاً.','Open the earth switch first.'));else if(s.lock)block(L('أزل قفل العزل أولاً.','Remove the LOTO lock first.'));else{s[k]^=1;s.ver=0;lg((s[k]?'🔌 ':'⭘ ')+(s[k]?L('غُلقت ','Closed '):L('فُتحت ','Opened '))+n)}}
 else if(k==='ver'){if(s.ds1||s.ds2||s.cb){s.err++;lg('⚡ '+L('الكاشف يبيّن وجود جهد! لا تكمل.','The detector shows voltage! Do not proceed.'))}else{s.ver=1;lg('✅ '+L('تم التحقق من عدم وجود جهد (بعد اختبار الكاشف قبل وبعد).','Verified dead (detector proved before and after).'))}}
 else if(k==='es'){if(!s.es&&(s.ds1||s.ds2))block(L('تداخل: سكينة الأرضي لا تُغلق والسكاكين مغلقة.','Interlock: the earth switch can’t close while disconnectors are closed.'));else if(!s.es&&!s.ver)block(L('تحقق من عدم وجود الجهد قبل التأريض.','Verify the circuit is dead before earthing.'));else if(s.es&&s.lock)block(L('أزل قفل العزل أولاً.','Remove the LOTO lock first.'));else{s.es^=1;lg((s.es?'⏚ ':'⭘ ')+L(s.es?'أُغلقت سكينة الأرضي':'فُتحت سكينة الأرضي',s.es?'Earth switch closed':'Earth switch opened'))}}
 else if(k==='lock'){if(!s.lock&&!(s.es&&!s.ds1&&!s.ds2&&!s.cb))block(L('القفل يوضع بعد العزل والتأريض.','The lock goes on after isolating and earthing.'));else{s.lock^=1;lg('🔒 '+L(s.lock?'وُضع قفل وبطاقة العزل':'أُزيل قفل العزل بعد انتهاء العمل',s.lock?'LOTO lock and tag applied':'LOTO removed after work'))}}
 const doneIso=!s.cb&&!s.ds1&&!s.ds2&&s.es&&s.lock,doneRes=s.cb&&s.ds1&&s.ds2&&!s.es&&!s.lock;
 if(!s.done&&((s.task==='iso'&&doneIso)||(s.task==='res'&&doneRes))){s.done=1;const pts=Math.max(2,10-s.err*2);addXP(pts,L('التبديل الآمن','Safe switching'));lg('🏆 '+L(`أنجزت المهمة بـ ${s.err} خطأ.`,`Task complete with ${s.err} mistake(s).`))}
 sldView()}
function sldView(){if(!SL)SL=SLD0();const s=SL,live=sldLive(),en=L(0,1);
 const C=on=>on?'#e44':'#3b9b5b';
 const sw=(k,x,y,on,lbl)=>`<g data-p="sld" data-k="${k}" style="cursor:pointer"><rect x="${x-34}" y="${y-22}" width="68" height="44" fill="transparent"/><circle cx="${x}" cy="${y+16}" r="3" fill="#333"/><line x1="${x}" y1="${y+16}" x2="${on?x:x+18}" y2="${y-16}" stroke="${C(on)}" stroke-width="4" stroke-linecap="round"/><circle cx="${x}" cy="${y-16}" r="3" fill="#333"/><text x="${x+40}" y="${y+5}" font-size="13">${lbl}</text></g>`;
 const busCol='#e44',lineCol=live?'#e44':'#8a94a6';
 const svg=`<svg viewBox="0 0 390 470" style="width:100%;max-width:400px" direction="ltr">
 <rect x="20" y="20" width="300" height="10" rx="3" fill="${busCol}"/><text x="170" y="15" font-size="13" text-anchor="middle">${L('قضبان 11 ك.ف (مُغذّاة)','11 kV busbar (live)')}</text>
 <line x1="120" y1="30" x2="120" y2="64" stroke="${busCol}" stroke-width="3"/>
 ${sw('ds1',120,86,s.ds1,'DS1 '+L('سكينة القضبان','bus isolator'))}
 <line x1="120" y1="108" x2="120" y2="140" stroke="${s.ds1?busCol:'#8a94a6'}" stroke-width="3"/>
 <g data-p="sld" data-k="cb" style="cursor:pointer"><rect x="98" y="140" width="44" height="44" rx="6" fill="${s.cb?'#e44':'#3b9b5b'}"/><text x="120" y="168" font-size="15" fill="#fff" text-anchor="middle">${s.cb?'I':'O'}</text><text x="152" y="160" font-size="13">CB ${L('القاطع','breaker')}</text><text x="152" y="176" font-size="11.5" fill="#667">${s.cb?L('مغلق','closed'):L('مفتوح','open')}</text></g>
 <line x1="120" y1="184" x2="120" y2="216" stroke="${s.cb&&s.ds1?busCol:'#8a94a6'}" stroke-width="3"/>
 ${sw('ds2',120,238,s.ds2,'DS2 '+L('سكينة الخط','line isolator'))}
 <line x1="120" y1="260" x2="120" y2="380" stroke="${lineCol}" stroke-width="3"/>
 <line x1="120" y1="300" x2="200" y2="300" stroke="${lineCol}" stroke-width="2"/>
 <g data-p="sld" data-k="es" style="cursor:pointer"><rect x="176" y="296" width="70" height="70" fill="transparent"/><circle cx="200" cy="300" r="3"/><line x1="200" y1="300" x2="${s.es?200:218}" y2="334" stroke="${s.es?'#5b74f0':'#8a94a6'}" stroke-width="4"/><line x1="200" y1="338" x2="200" y2="346" stroke="#333" stroke-width="2"/><line x1="188" y1="346" x2="212" y2="346" stroke="#333" stroke-width="3"/><line x1="192" y1="352" x2="208" y2="352" stroke="#333" stroke-width="2"/><line x1="196" y1="358" x2="204" y2="358" stroke="#333" stroke-width="2"/><text x="220" y="328" font-size="13">ES ${L('أرضي','earth')}</text></g>
 <circle cx="120" cy="396" r="16" fill="none" stroke="${lineCol}" stroke-width="3"/><circle cx="120" cy="420" r="16" fill="none" stroke="${lineCol}" stroke-width="3"/><text x="146" y="414" font-size="13">${L('محول 11/0.4 ك.ف — العمل هنا','11/0.4 kV transformer — work here')}</text>
 ${s.lock?'<text x="60" y="166" font-size="26">🔒</text>':''}
 <text x="20" y="460" font-size="12.5" fill="${live?'#c33':'#3b9b5b'}">${live?L('● المغذي مُغذّى','● Feeder live'):L('● المغذي معزول','● Feeder isolated')}${s.es?L(' ومؤرّض',' and earthed'):''}</text></svg>`;
 const task=s.task==='iso'?L('المهمة: اعزل المغذي وأرّضه وأقفله لصيانة المحول.','Task: isolate, earth and lock the feeder to maintain the transformer.'):L('المهمة: انتهت الصيانة — أعد التغذية بالترتيب الصحيح.','Task: maintenance done — restore supply in the right order.');
 $('#simb').innerHTML=`<div class="card"><p><b>${task}</b></p><p class="lead">${L('اضغط على أي جهاز لتشغيله. التداخلات تمنع الخطوات الخاطئة وتُحسب أخطاء.','Tap a device to operate it. Interlocks block wrong steps and count as mistakes.')}</p>
 <div class="row" style="gap:16px;align-items:flex-start;flex-wrap:wrap"><div style="flex:1;min-width:260px">${svg}</div><div style="flex:1;min-width:220px">
 <div class="row" style="gap:8px;flex-wrap:wrap"><button class="btn" data-p="sld" data-k="ver">⚡ ${L('تحقق من عدم الجهد','Verify dead')}</button><button class="btn" data-p="sld" data-k="lock">🔒 ${L('قفل وبطاقة LOTO','LOTO lock & tag')}</button></div>
 <p style="margin:10px 0 4px">${L('الأخطاء','Mistakes')}: <b>${s.err}</b></p><ol style="font-size:14px;max-height:220px;overflow:auto;padding-inline-start:18px">${s.log.map(m=>`<li>${esc(m)}</li>`).join('')}</ol>
 ${s.done?`<div class="fb ok"><p>${L('أحسنت!','Well done!')}</p></div>`:''}
 <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:8px">${s.done&&s.task==='iso'?`<button class="btn p" data-p="sldres">${L('المهمة التالية: إعادة التغذية','Next task: restore supply')}</button>`:''}<button class="btn ghost" data-p="sldreset">${L('ابدأ من جديد','Restart')}</button></div>
 <details style="margin-top:10px"><summary>${L('الترتيب الصحيح','Correct order')}</summary><p style="font-size:14px">${L('العزل: افتح CB ← افتح DS2 ← افتح DS1 ← تحقق من عدم الجهد ← أغلق ES ← قفل وبطاقة.<br>الإعادة: أزل القفل ← افتح ES ← أغلق DS1 ← أغلق DS2 ← أغلق CB.','Isolate: open CB → open DS2 → open DS1 → verify dead → close ES → lock & tag.<br>Restore: remove lock → open ES → close DS1 → close DS2 → close CB.')}</p></details></div></div></div>`}

/* ---------- sag ---------- */
function sagView(){const v=S.sag||{w:1.6,l:250,uts:120,sf:2,h:16,min:7};
 $('#simb').innerHTML=`<div class="card"><div class="frm">
 <label>${L('وزن الموصل (كغ/م)','Conductor weight (kg/m)')}<input data-p="sagi" data-k="w" type="number" step="0.01" value="${v.w}"></label>
 <label>${L('طول البحر l (م)','Span l (m)')}<input data-p="sagi" data-k="l" type="number" value="${v.l}"></label>
 <label>${L('قوة الكسر UTS (كيلو نيوتن)','Breaking strength UTS (kN)')}<input data-p="sagi" data-k="uts" type="number" value="${v.uts}"></label>
 <label>${L('معامل الأمان','Safety factor')}<input data-p="sagi" data-k="sf" type="number" step="0.1" value="${v.sf}"></label>
 <label>${L('ارتفاع نقطة التثبيت (م)','Attachment height (m)')}<input data-p="sagi" data-k="h" type="number" step="0.1" value="${v.h}"></label>
 <label>${L('أقل خلوص أرضي مطلوب (م)','Minimum ground clearance (m)')}<input data-p="sagi" data-k="min" type="number" step="0.1" value="${v.min}"></label></div><div id="sago"></div></div>`;sagCalc()}
function sagCalc(){const v=S.sag||{w:1.6,l:250,uts:120,sf:2,h:16,min:7};const w=v.w*9.81,T=v.uts*1000/v.sf,S1=w*v.l*v.l/(8*T),cl=v.h-S1,ok=cl>=v.min;
 const dip=Math.min(110,S1/Math.max(v.h,1)*150);
 $('#sago').innerHTML=`<svg viewBox="0 0 480 190" direction="ltr" style="width:100%;max-width:520px"><rect x="40" y="20" width="10" height="160" fill="#7d8796"/><rect x="430" y="20" width="10" height="160" fill="#7d8796"/><line x1="0" y1="180" x2="480" y2="180" stroke="#7a5" stroke-width="4"/><line x1="0" y1="${180-v.min/Math.max(v.h,1)*150}" x2="480" y2="${180-v.min/Math.max(v.h,1)*150}" stroke="#e44" stroke-dasharray="6 4"/><path d="M50 30 Q240 ${30+dip*2} 430 30" fill="none" stroke="#c87533" stroke-width="3"/></svg>
 <table class="t"><tr><th>${L('الشد المسموح T','Working tension T')}</th><td>${fx(T/1000,1)} kN</td></tr><tr><th>${L('الترخيم S = w·l²/8T','Sag S = w·l²/8T')}</th><td><b>${fx(S1,2)} m</b></td></tr><tr><th>${L('الخلوص الأرضي','Ground clearance')}</th><td><b style="color:${ok?'#2a8a4a':'#c33'}">${fx(cl,2)} m ${ok?'✓':'✗'}</b></td></tr></table>
 <p class="lead">${ok?L('التصميم يحقق الخلوص المطلوب.','The design meets the required clearance.'):L('الخلوص غير كافٍ: قصّر البحر أو ارفع البرج أو زد الشد ضمن حد الأمان.','Clearance too small: shorten the span, raise the support, or increase tension within the safety limit.')} ${L('ملاحظة: الترخيم يزيد في الحر ومع الجليد والرياح؛ احسب الحالة الأسوأ.','Note: sag grows with heat, ice and wind; design for the worst case.')}</p>`}

/* ================= المراجعة اليومية (بطاقات ليتنر) ================= */
const CARDS=[
['f1','قانون أوم','Ohm’s law','V = I × R'],['f2','القدرة ثلاثية الأوجه','Three-phase power','P = √3 × VL × IL × cosφ'],['f3','الجهد الخطي في توصيل النجمة','Line voltage in star','VL = √3 × Vph ، IL = Iph'],['f4','التيار الخطي في الدلتا','Line current in delta','IL = √3 × Iph ، VL = Vph'],['f5','مثلث القدرة','Power triangle','S² = P² + Q² ، cosφ = P/S'],['f6','مكثفات تحسين القدرة','PF-correction capacitors','Qc = P (tanφ1 − tanφ2)'],['f7','المفاعلة الحثية','Inductive reactance','XL = 2πfL'],['f8','المفاعلة السعوية','Capacitive reactance','XC = 1 / 2πfC'],['f9','سرعة المجال الدوار','Synchronous speed','Ns = 120 f / P'],['f10','الانزلاق','Slip','s = (Ns − N) / Ns'],['f11','نسبة المحول','Transformer ratio','V1/V2 = N1/N2 = I2/I1'],['f12','تيار القصر عند ثانوي المحول','Transformer fault current','Isc ≈ In / Z%'],['f13','مؤشر الاستقطاب','Polarisation index','PI = R10min / R1min  (≥ 2 جيد / good)'],['f14','قاعدة عزل الكابل','Cable IR rule','≥ 1 MΩ لكل ك.ف / per kV'],['f15','الترخيم','Sag','S = w·l² / 8T'],['f16','تنظيم الجهد','Voltage regulation','(VS − VR) / VR × 100%'],['f17','معامل الحمل','Load factor','متوسط الحمل ÷ أقصى طلب / average ÷ max demand'],['f18','طاقة جهاز الحرق','Thumper energy','E = ½ C V²'],['f19','مقاومة الموصل','Conductor resistance','R = ρ L / A'],['f20','هبوط الجهد 3 فاز','3-phase voltage drop','ΔV = √3 × I × L × (R cosφ + X sinφ)'],['f21','طاقة مستهلكة','Energy','E (kWh) = P (kW) × t (h)'],['f22','زمن فصل RCD 30mA','30 mA RCD trip time','≤ 300 ms عند IΔn ، ≤ 40 ms عند 5×IΔn'],['f23','منحنيات القواطع','MCB curves','B: 3–5 In ، C: 5–10 In ، D: 10–20 In'],['f24','أرقام ANSI','ANSI numbers','50/51 تيار ، 87 تفاضلية ، 27 انخفاض جهد ، 59 ارتفاع ، 21 مسافة']];
const BOX=[0,1,2,4,7,15,30];
function rvDeck(){S.rv=S.rv||{};const d=dayN();const Q=allQ();const wq=Object.keys(S.wrong||{}).map(id=>Q.find(q=>q.id===id)).filter(Boolean);
 const all=CARDS.map(c=>({id:c[0],f:L(c[1],c[2]),b:c[3],kind:'f'})).concat(wq.map(q=>({id:q.id,f:q.q,b:q.a,e:q.e,kind:'q'})));
 return all.filter(c=>{const r=S.rv[c.id];return !r||r.d<=d}).sort((a,b)=>(a.kind==='q'?-1:1)-(b.kind==='q'?-1:1)).slice(0,20)}
let RV=null;
PRO_V.review=function(){if(!RV||RV.day!==dayN())RV={day:dayN(),deck:rvDeck(),i:0,flip:0,ok:0};const c=RV.deck[RV.i];
 const tot=Object.keys(S.rv||{}).length,mast=Object.values(S.rv||{}).filter(r=>r.b>=4).length;
 st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${L('المراجعة اليومية','Daily review')}</h2><p class="lead" style="margin:0">${L('بطاقات القوانين وأسئلتك الخاطئة تعود لك على فترات متباعدة (1، 2، 4، 7، 15، 30 يوماً) حتى تثبت في الذاكرة.','Formula cards and your wrong answers come back at growing intervals (1, 2, 4, 7, 15, 30 days) until they stick.')}</p>
 <p style="margin:8px 0 0"><span class="tag">${L('اليوم','Today')}: ${RV.deck.length}</span><span class="tag">${L('تمت مراجعتها','Reviewed')}: ${tot}</span><span class="tag y">${L('متقنة','Mastered')}: ${mast}</span></p></div>
 ${c?`<div class="card" style="text-align:center;padding:26px 16px"><p class="lead">${RV.i+1} / ${RV.deck.length} · ${c.kind==='q'?L('سؤال أخطأت فيه','A question you missed'):L('قانون','Formula')}</p><h3 style="font-size:20px;line-height:1.6">${esc(c.f)}</h3>
 ${RV.flip?`<div class="f" style="font-size:18px;margin:14px auto;direction:ltr;unicode-bidi:plaintext">${esc(c.b)}</div>${c.e?`<p class="lead">${esc(c.e)}</p>`:''}<div class="row" style="justify-content:center;gap:10px"><button class="btn" style="background:#ffd9d9" data-p="rv" data-k="0">${L('لم أتذكرها','Didn’t know')}</button><button class="btn ok" data-p="rv" data-k="1">${L('تذكرتها ✓','Knew it ✓')}</button></div>`:`<button class="btn p" data-p="rvflip" style="margin-top:14px">${L('اقلب البطاقة','Show answer')}</button>`}</div>`
 :`<div class="card" style="text-align:center;padding:30px"><h3>🎉 ${L('أنهيت مراجعة اليوم','Today’s review is done')}</h3><p class="lead">${L('عد غداً لبطاقات جديدة. الاستمرار اليومي يرفع سلسلة أيامك.','Come back tomorrow for more. Daily practice builds your streak.')}</p>${RV.deck.length?`<p>${L('تذكرت','You knew')} ${RV.ok} / ${RV.deck.length}</p>`:''}</div>`}`};
function rvAnswer(k){const c=RV.deck[RV.i];S.rv=S.rv||{};const r=S.rv[c.id]||{b:0};r.b=k?Math.min(6,r.b+1):0;r.d=dayN()+(k?BOX[r.b]:0)+(k?0:1);S.rv[c.id]=r;if(k){RV.ok++;if(c.kind==='q')delete S.wrong[c.id]}save();RV.i++;RV.flip=0;if(RV.i>=RV.deck.length&&RV.deck.length)addXP(RV.ok+5,L('المراجعة اليومية','Daily review'));PRO_V.review()}

/* ================= تقارير الاستلام ================= */
const REP={
trafo:{ar:'محول قدرة',en:'Power transformer',f:[
 ['h',L('مقاومة العزل (5kV DC)','Insulation resistance (5 kV DC)')],['ir','HV–E'],['ir','LV–E'],['ir','HV–LV'],
 ['h',L('نسبة التحويل (TTR)','Turns ratio (TTR)')],['ratio','A'],['ratio','B'],['ratio','C'],
 ['h',L('مقاومة الملفات (mΩ)','Winding resistance (mΩ)')],['wr','HV'],['wr','LV'],
 ['h',L('جهد انهيار الزيت BDV (ك.ف)','Oil breakdown voltage BDV (kV)')],['bdv','']]},
cable:{ar:'كابل جهد متوسط',en:'MV cable',f:[['h',L('مقاومة العزل قبل/بعد الجهد العالي (5kV DC، 1 دقيقة)','IR before/after HV test (5 kV DC, 1 min)')],['irba','L1'],['irba','L2'],['irba','L3'],['h',L('اختبار VLF','VLF withstand')],['vlf','']]},
motor:{ar:'محرك',en:'Motor',f:[['h',L('مقاومة العزل','Insulation resistance')],['ir','U,V,W–E'],['h',L('مقاومة الملفات (Ω)','Winding resistance (Ω)')],['wr3','']]}};
const rdef=()=>({type:'trafo',hd:{proj:'',eq:'',sn:'',kv:'11',ratio:'11000/415',date:today(),by:S.name||'',temp:'30'},v:{}});
function repLoad(){try{return JSON.parse(localStorage.getItem('ew3_rep')||'null')||rdef()}catch(e){return rdef()}}
function repSave(r){try{localStorage.setItem('ew3_rep',JSON.stringify(r))}catch(e){}}
const n_=x=>parseFloat(x);
function repEval(r){const v=r.v,kv=n_(r.hd.kv)||11,res={};const minIR=r.type==='motor'?(kv>1?100:5):r.type==='cable'?Math.max(1,kv):Math.max(100,kv*10);
 const pass=(k,ok,txt)=>res[k]={ok,txt};
 for(const key in v){}
 const keys=REP[r.type].f.filter(x=>x[0]!=='h');
 keys.forEach(([t,lab])=>{const k=t+lab;const a=n_(v[k+'_1']),b=n_(v[k+'_2']),c=n_(v[k+'_3']);
  if(t==='ir'){if(Number.isFinite(a)&&Number.isFinite(b)){const pi=b/a;pass(k,a>=minIR&&pi>=2,`PI = ${fx(pi)} · ${L('الحد','min')} ${minIR} MΩ`)}}
  else if(t==='irba'){if(Number.isFinite(a)&&Number.isFinite(b))pass(k,a>=minIR&&b>=minIR&&b>=0.9*a,`${L('الحد','min')} ${minIR} MΩ${b<0.9*a?L(' · انخفاض بعد الاختبار',' · dropped after test'):''}`)}
  else if(t==='ratio'){const nom=(r.hd.ratio||'').split('/').map(Number);const N=nom[0]/nom[1];if(Number.isFinite(a)&&N){const e=(a-N)/N*100;pass(k,Math.abs(e)<=0.5,`${L('الخطأ','error')} ${fx(e,2)}% (≤ 0.5%)`)}}
  else if(t==='wr'||t==='wr3'){const xs=[a,b,c].filter(Number.isFinite);if(xs.length===3){const m=xs.reduce((s,x)=>s+x)/3,d=(Math.max(...xs)-Math.min(...xs))/m*100;pass(k,d<=(t==='wr3'?3:2),`${L('عدم التوازن','imbalance')} ${fx(d,1)}%`)}}
  else if(t==='bdv'){const xs=[1,2,3,4,5,6].map(i=>n_(v[k+'_'+i])).filter(Number.isFinite);if(xs.length>=3){const m=xs.reduce((s,x)=>s+x)/xs.length;pass(k,m>=50,`${L('المتوسط','average')} ${fx(m,1)} kV (≥ 50)`)}}
  else if(t==='vlf'){if(Number.isFinite(a)){const need=3*kv/Math.sqrt(3);pass(k,a>=need*0.98&&(n_(v[k+'_2'])||0)>=15&&v[k+'_3']==='1',`${L('المطلوب','required')} ≈ ${fx(need,1)} kV · ≥15 min`)}}});
 return {res,minIR}}
PRO_V.reports=function(){const r=repLoad(),R=REP[r.type],{res}=repEval(r);const lab=(a,e)=>L(a,e);
 const inp=(k,ph,w)=>`<input data-p="repv" data-k="${k}" value="${esc(r.v[k]||'')}" placeholder="${ph}" inputmode="decimal" style="width:${w||90}px">`;
 const rows=R.f.map(([t,l])=>{if(t==='h')return`<tr><th colspan="3" style="background:#eef4ff">${l}</th></tr>`;const k=t+l,x=res[k];
  let cells='';if(t==='ir')cells=`${l} · 1 ${lab('د','min')} ${inp(k+'_1','MΩ')} 10 ${lab('د','min')} ${inp(k+'_2','MΩ')}`;
  else if(t==='irba')cells=`${l} · ${lab('قبل','before')} ${inp(k+'_1','MΩ')} ${lab('بعد','after')} ${inp(k+'_2','MΩ')}`;
  else if(t==='ratio')cells=`${lab('الفاز','Phase')} ${l} · ${lab('النسبة المقاسة','measured ratio')} ${inp(k+'_1','26.5',100)}`;
  else if(t==='wr'||t==='wr3')cells=`${l} ${inp(k+'_1','1')} ${inp(k+'_2','2')} ${inp(k+'_3','3')}`;
  else if(t==='bdv')cells=[1,2,3,4,5,6].map(i=>inp(k+'_'+i,'#'+i,64)).join(' ');
  else if(t==='vlf')cells=`${lab('الجهد','voltage')} ${inp(k+'_1','kV',70)} ${lab('المدة','time')} ${inp(k+'_2','min',70)} <label><input type="checkbox" data-p="repv" data-k="${k}_3" ${r.v[k+'_3']==='1'?'checked':''}> ${lab('بدون انهيار','no breakdown')}</label>`;
  return`<tr><td>${cells}</td><td style="font-size:13px">${x?esc(x.txt):''}</td><td style="text-align:center;font-size:18px">${x?(x.ok?'✅':'❌'):'—'}</td></tr>`}).join('');
 const all=Object.values(res),verdict=all.length?all.every(x=>x.ok):null;
 const hd=(k,a,e,t)=>`<label>${L(a,e)}<input data-p="reph" data-k="${k}" value="${esc(r.hd[k]||'')}" ${t?'type="'+t+'"':''}></label>`;
 st.innerHTML=`<div class="panel noprint" style="margin-bottom:14px"><h2>${L('تقارير اختبار الاستلام','Commissioning test reports')}</h2><p class="lead" style="margin:0">${L('عبّئ القراءات، ويحكم التطبيق على كل بند تلقائياً حسب المعايير الشائعة، ثم اطبع التقرير أو احفظه PDF. القيم المرجعية النهائية هي توصيات الصانع.','Enter readings and the app judges each item against common criteria, then print or save as PDF. Final acceptance follows the manufacturer’s values.')}</p>
 <div class="row" style="gap:8px;flex-wrap:wrap;margin-top:10px">${Object.keys(REP).map(k=>`<button class="chip" data-p="rept" data-k="${k}" aria-pressed="${r.type===k}">${L(REP[k].ar,REP[k].en)}</button>`).join('')}</div></div>
 <div class="card noprint"><div class="frm">${hd('proj','المشروع','Project')}${hd('eq','الجهاز / الموقع','Equipment / location')}${hd('sn','الرقم التسلسلي','Serial no.')}${hd('kv','الجهد المقنن (ك.ف)','Rated voltage (kV)')}${r.type==='trafo'?hd('ratio','نسبة اللوحة (V1/V2)','Nameplate ratio (V1/V2)'):''}${hd('date','التاريخ','Date','date')}${hd('by','المختبِر','Tested by')}${hd('temp','الحرارة (°C)','Temperature (°C)')}</div></div>
 <div id="prt" class="card" style="margin-top:12px"><div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap"><h2 style="margin:0">⚡ ${L('تقرير اختبار استلام','Commissioning test report')} — ${L(R.ar,R.en)}</h2><span class="tag">${esc(r.hd.date)}</span></div>
 <table class="t" style="margin-top:10px"><tr><th>${L('المشروع','Project')}</th><td>${esc(r.hd.proj)}</td><th>${L('الجهاز','Equipment')}</th><td>${esc(r.hd.eq)}</td></tr><tr><th>${L('الرقم التسلسلي','Serial')}</th><td>${esc(r.hd.sn)}</td><th>${L('الجهد','Voltage')}</th><td>${esc(r.hd.kv)} kV ${r.type==='trafo'?'· '+esc(r.hd.ratio):''}</td></tr><tr><th>${L('المختبِر','Tested by')}</th><td>${esc(r.hd.by)}</td><th>${L('الحرارة','Temp.')}</th><td>${esc(r.hd.temp)} °C</td></tr></table>
 <table class="t rep"><tr><th>${L('القراءات','Readings')}</th><th>${L('التقييم','Evaluation')}</th><th>${L('النتيجة','Result')}</th></tr>${rows}</table>
 <div class="fb ${verdict===null?'':verdict?'ok':'no'}" style="margin-top:10px"><h3>${verdict===null?L('أدخل القراءات لعرض الحكم','Enter readings to see the verdict'):verdict?L('النتيجة العامة: مقبول ✅','Overall: ACCEPTED ✅'):L('النتيجة العامة: غير مقبول ❌ — راجع البنود','Overall: NOT ACCEPTED ❌ — review the items')}</h3></div>
 <div class="row" style="justify-content:space-between;margin-top:26px;gap:20px"><div>${L('توقيع المختبِر','Tester signature')}: ____________</div><div>${L('توقيع الاستشاري','Consultant signature')}: ____________</div></div></div>
 <div class="row noprint" style="gap:8px;margin-top:12px"><button class="btn p" data-p="print">🖨️ ${L('طباعة / حفظ PDF','Print / save PDF')}</button><button class="btn ghost" data-p="repclr">${L('تقرير جديد','New report')}</button></div>`};

/* ================= الشهادات والاختبار النهائي ================= */
const unitTitle=i=>LG()==='en'?(PATH_EN[i]||[])[0]:PATH[i].t;
function certHTML(title,sub,code,date){return`<div id="prt" class="cert"><div class="cert-in"><div style="font-size:40px">⚡</div><div class="cert-k">${L('شهادة إتمام','Certificate of completion')}</div><p>${L('تشهد «ورشة الكهربائي» بأن','Electrician’s Workshop certifies that')}</p><div class="cert-n">${esc(S.name)}</div><p>${L('أتمّ بنجاح','has successfully completed')}</p><div class="cert-t">${esc(title)}</div>${sub?`<p>${sub}</p>`:''}<div class="cert-f"><span>${L('التاريخ','Date')}: ${date}</span><span>${L('رمز التحقق','Code')}: ${code}</span></div></div></div><div class="row noprint" style="gap:8px;justify-content:center;margin-top:12px"><button class="btn p" data-p="print">🖨️ ${L('طباعة / حفظ PDF','Print / save PDF')}</button><button class="btn ghost" data-p="certback">${L('رجوع','Back')}</button></div>`}
const ccode=s=>{let h=0;for(const c of s)h=(h*31+c.charCodeAt(0))>>>0;return'EW-'+h.toString(36).toUpperCase().slice(0,6)};
let CV=null;
PRO_V.cert=function(){S.certs=S.certs||{};let ch=false;PATH.forEach((u,i)=>{if(u.s.every(stepDone)&&!S.certs['u'+i]){S.certs['u'+i]=today();ch=true}});if(ch)save();
 if(CV){if(CV==='final'){const f=S.certs.final;st.innerHTML=certHTML(L('الاختبار النهائي الشامل','The comprehensive final exam'),L(`بنسبة ${f.pct}%`,`with a score of ${f.pct}%`),ccode(S.name+'final'+f.d),f.d)}else{const i=+CV.slice(1);st.innerHTML=certHTML(L('وحدة: ','Unit: ')+unitTitle(i),'',ccode(S.name+CV+S.certs[CV]),S.certs[CV])}return}
 const f=S.certs.final;
 st.innerHTML=`<div class="panel" style="margin-bottom:14px"><h2>${L('الشهادات','Certificates')}</h2><p class="lead" style="margin:0">${L('أكمل كل خطوات الوحدة في المسار لتحصل على شهادتها، ثم اجتز الاختبار النهائي للحصول على الشهادة الشاملة.','Finish every step of a path unit to earn its certificate, then pass the final exam for the full certificate.')}</p></div>
 <div class="card" style="margin-bottom:14px;border-color:var(--yel)"><h3>🏆 ${L('الاختبار النهائي الشامل','Comprehensive final exam')}</h3><p class="lead">${L('40 سؤالاً من كل المواضيع، 40 دقيقة للاختبار كاملاً، والنجاح من 75%.','40 questions from all topics, 40 minutes in total, pass mark 75%.')}</p>${f?`<p>✅ ${L('ناجح بنسبة','Passed with')} <b>${f.pct}%</b> · ${f.d}</p><div class="row" style="gap:8px"><button class="btn ok" data-p="certv" data-k="final">${L('عرض الشهادة','View certificate')}</button><button class="btn" data-p="final">${L('أعد الاختبار','Retake')}</button></div>`:`<button class="btn p" data-p="final">${L('ابدأ الاختبار النهائي','Start the final exam')}</button>${S.finalBest?`<p class="lead">${L('أفضل محاولة','Best attempt')}: ${S.finalBest}%</p>`:''}`}</div>
 <div class="grid" style="display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,260px),1fr));gap:12px">${PATH.map((u,i)=>{const d=u.s.filter(stepDone).length,got=S.certs['u'+i];return`<div class="card"><div class="row" style="justify-content:space-between"><b>${esc(unitTitle(i))}</b><span>${got?'🎓':'🔒'}</span></div><div class="ubar" style="margin:8px 0"><i style="width:${d/u.s.length*100}%"></i></div><p class="lead" style="margin:0 0 8px">${d}/${u.s.length} ${L('خطوات','steps')}</p>${got?`<button class="btn ok" data-p="certv" data-k="u${i}">${L('عرض الشهادة','View certificate')}</button>`:`<button class="btn" data-v2="path">${L('أكمل في المسار','Continue in path')}</button>`}</div>`}).join('')}</div>`};
let FT=null;
function startFinal(){const Q=allQ(),by={};Q.forEach(q=>(by[q.t]=by[q.t]||[]).push(q));const tp=Object.keys(by);let pick=[];
 tp.forEach(t=>pick.push(...shuf(by[t]).slice(0,Math.ceil(40/tp.length))));pick=shuf(pick).slice(0,40);
 startQuiz({qs:pick,final:true,timer:false});const end=Date.now()+40*60e3;clearInterval(FT);
 let b=$('#ftm');if(!b){b=document.createElement('div');b.id='ftm';b.style.cssText='position:fixed;top:10px;left:50%;transform:translateX(-50%);z-index:70;background:#1d2433;color:#ffd88a;border-radius:99px;padding:4px 14px;font-weight:700;font-variant-numeric:tabular-nums';document.body.appendChild(b)}
 FT=setInterval(()=>{if(!R||!R.o.final){clearInterval(FT);b.remove();return}const s=Math.max(0,Math.round((end-Date.now())/1000));b.textContent='⏱ '+String(s/60|0).padStart(2,'0')+':'+String(s%60).padStart(2,'0');if(!s){clearInterval(FT);b.remove();finishQuiz()}},500)}
function PRO_final(ok,total){const pct=Math.round(ok/total*100);S.finalBest=Math.max(S.finalBest||0,pct);S.certs=S.certs||{};
 if(pct>=75){S.certs.final={pct,d:today()};save();setTimeout(()=>gtoast(L('🏆 مبروك! نجحت في الاختبار النهائي وحصلت على الشهادة','🏆 Congratulations! You passed the final exam and earned the certificate'),1),700)}else{save();setTimeout(()=>gtoast(L(`نتيجتك ${pct}% — تحتاج 75% للشهادة`,`You scored ${pct}% — 75% needed for the certificate`),1),700)}
 const b=$('#ftm');if(b)b.remove();clearInterval(FT);return pct}

/* ================= الأحداث ================= */
document.addEventListener('click',e=>{const b=e.target.closest('[data-p],[data-v2]');if(!b)return;if(b.dataset.v2)return go(b.dataset.v2);const p=b.dataset.p,k=b.dataset.k;
 if(p==='simtab'){S.simTab=k;save();return PRO_V.sim()}
 if(p==='megv'){MG.v=+b.dataset.v;MG.vok=MG.v===MG.e.v;MG.phase='ready';return megView()}
 if(p==='megrun'){MG.phase='run';const t0=Date.now();const iv=setInterval(()=>{const f=Math.min(1,(Date.now()-t0)/2600);MG.read=MG.R1*0.3+(MG.R10-MG.R1*0.3)*f;if(f>=1){clearInterval(iv);MG.phase='judge'}if(S.view==='sim')megView();else clearInterval(iv)},120);return megView()}
 if(p==='megj')return megJudge(b.dataset.j);
 if(p==='megnew'){megNew();return megView()}
 if(p==='sld')return sldAct(k);
 if(p==='sldres'){SL.task='res';SL.done=0;SL.err=0;SL.log=[];return sldView()}
 if(p==='sldreset'){SL=SLD0();return sldView()}
 if(p==='rvflip'){RV.flip=1;return PRO_V.review()}
 if(p==='rv')return rvAnswer(+k);
 if(p==='rept'){const r=repLoad();r.type=k;r.v={};repSave(r);return PRO_V.reports()}
 if(p==='repclr'){repSave(rdef());return PRO_V.reports()}
 if(p==='print')return window.print();
 if(p==='certv'){CV=k;return PRO_V.cert()}
 if(p==='certback'){CV=null;return PRO_V.cert()}
 if(p==='final')return startFinal()});
document.addEventListener('change',e=>{const t=e.target;if(!t.dataset||!t.dataset.p)return;const p=t.dataset.p,k=t.dataset.k;
 if(p==='repv'||p==='reph'){const r=repLoad();if(p==='repv')r.v[k]=t.type==='checkbox'?(t.checked?'1':''):t.value;else r.hd[k]=t.value;repSave(r);const y=scrollY;PRO_V.reports();scrollTo(0,y)}});
document.addEventListener('input',e=>{const t=e.target;if(t.dataset&&t.dataset.p==='sagi'){S.sag=Object.assign({w:1.6,l:250,uts:120,sf:2,h:16,min:7},S.sag||{},{[t.dataset.k]:parseFloat(t.value)||0});save();sagCalc()}});
VIEWS.push(...Object.keys(PRO_V));window.__P=()=>({SL,R,S,finishQuiz});TABS.push(...PRO_TABS.map(([k,n])=>[k,n[0]]));
/*@T*/

/* ---------- boot ---------- */
if(window.EW_LANG==='en'){$$('#lbar button[data-m],#lbar button[data-l]').forEach(b=>{if(/[\u0600-\u06FF]/.test(b.textContent))b.textContent=T(b.textContent.trim())});document.documentElement.dir='ltr'}
applyCfg();header();
const hv=location.hash.slice(1);if(VIEWS.includes(hv))S.view=hv;
connect().finally(()=>{applyCfg();header();go(S.view||'home')});
setTimeout(()=>{if(!S.lang&&!$('[data-lang]'))langView();else if(S.lang&&!S.name&&!$('#rf'))regView()},2500);
loop();
}
