
'use strict';
const $=s=>document.querySelector(s), esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])), norm=s=>String(s??'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase(), read=(k,d)=>{try{return JSON.parse(localStorage.getItem('ssl.'+k))??d}catch{return d}}, save=(k,v)=>{try{localStorage.setItem('ssl.'+k,JSON.stringify(v))}catch(e){console.warn('Armazenamento indisponível',e)}}, fmt=n=>new Intl.NumberFormat('pt-BR',{maximumFractionDigits:2}).format(n), size=n=>fmt(n/1e6)+' MB';
const collections=[['Interface PRO',87,'Cartoon Shutter'],['Foley',79,'Derrapagem de Pneus e Partida'],['Efeitos PRO',58,'Fogo Rápido Jato'],['Diegetic',48,'Passos em Piso de Madeira'],['Whoosh PRO',45,'Whoosh Terror'],['Risers PRO',44,'Riser Atmosférico'],['Reverb PRO',39,'Reverb Brilho Contínuo'],['Retro PRO',29,'Fita Casete'],['Tonalidade PRO',29,'Violoncelo Dó Maior Suave'],['Transitions PRO',28,'Transição Intenso'],['Hits PRO',24,'Impacto Grave'],['Natureza PRO',24,'Trovao com Chuva Forte'],['HUDs PRO',17,'HUD Alerta']];
const groups={'Cinemático':['Risers PRO','Hits PRO','Tonalidade PRO'],'Tecnologia':['Interface PRO','HUDs PRO'],'Realismo':['Foley','Diegetic'],'Transições':['Whoosh PRO','Transitions PRO'],'Atmosferas':['Natureza PRO','Reverb PRO'],'Retro':['Retro PRO'],'Efeitos especiais':['Efeitos PRO']};
function collectionKey(n){let k=norm(n).trim().replace(/^sfx\s+/,'').replace(/\s+/g,' ');if(/^efeitos\s*\(fogo,\s*co2,\s*etc\.?\)\s*pro$/.test(k))return 'efeitos pro';return k}
function inGroup(g,n){return Array.isArray(g)&&g.some(c=>collectionKey(c)===collectionKey(n))}
const rules=[[/whoosh|swish|swoosh/,'Whoosh PRO','movimento transição'],[/riser|crescendo|build up/,'Risers PRO','tensão suspense crescendo cinema'],[/hud|sci.?fi/,'HUDs PRO','tecnologia futurista digital'],[/interface|notification|notifica|click|shutter|glitch|beep/,'Interface PRO','tecnologia digital'],[/impact|explos|\bhit\b|\bboom\b/,'Hits PRO','cinema clímax ação impacto'],[/transi[cç]|transition/,'Transitions PRO','transição movimento'],[/reverb|delay|echo|eco\b/,'Reverb PRO','atmosfera espaço'],[/chuva|rain|trovao|thunder|praia|rio\b|nature|vento|forest|floresta/,'Natureza PRO','ambiente natureza'],[/cassete|cassette|retro|rebobin|vinil/,'Retro PRO','antigo analógico vintage'],[/violino|violoncelo|cello|violin|tonal/,'Tonalidade PRO','instrumental musical'],[/fogo|fire|co2|fogos/,'Efeitos PRO','efeito especial'],[/passos|footstep|porta|door|risada|laugh|teclado|keyboard|carro|car\b|pneu|veiculo/,'Foley','realismo cotidiano ação']];
const musicRules=[[/epic|epic[oó]|trailer|orquestr|orchestr/,'Épico','cinemático intenso'],[/suspense|terror|horror|tension|tensao/,'Suspense','tensão cinema'],[/emotional|emocional|melanc|sad|piano/,'Emocional','suave'],[/upbeat|agitado|energetic|dance|edm/,'Agitado','energia'],[/cinema|cinematic/,'Cinematic','filme'],[/ambient|atmosfer/,'Ambiente','calmo'],[/inspir|uplift/,'Inspirador','motivação'],[/corporate|corporativo/,'Corporativo','publicidade']];
const synonyms=[['suspense','terror','medo','tensão','tension','horror'],['cinema','cinemático','cinematic','trailer','filme'],['tecnologia','digital','technology','futurista','interface','hud'],['impacto','impact','hit','boom'],['transição','transition','whoosh','movimento'],['humor','comédia','cartoon','risada','laugh'],['chuva','rain','tempestade','trovão','thunder'],['carro','veículo','car','vehicle'],['agitado','energia','upbeat','energetic'],['emocional','emotional','melancólico','sad']].map(a=>a.map(norm));
function clean(n){return n.replace(/\.[^.]+$/,'').replace(/[_\s-]*byeditorpro/ig,'').replace(/_/g,' ').trim()}
function classify(name,type){let text=norm(clean(name)), r=(type==='music'?musicRules:rules).find(x=>x[0].test(text));return {folder:r?r[1]:'A classificar',tags:r?r[2]:'',reason:r?'Nome e regras':'Sem correspondência segura'}}
let profileCache=new Map(),profileAccount='',profileWarning='';
const PROFILE_ALIASES=[['cinematic','cinema','cinematico','filme'],['epico','epic'],['emocional','emotional'],['alegre','happy','joyful','cheerful'],['sombrio','dark'],['calmo','calm','peaceful'],['melancolico','sad'],['triunfante','triumphant'],['agitado','upbeat','energetic']].map(a=>a.map(norm));
function profileOf(t){return t.profile||null}
function profileTerms(t){const p=profileOf(t);return p?[p.primary,...p.tags,p.original].filter(Boolean).join(' '):''}
function profileQuery(q){return norm(q).replace(/\s*\+\s*/g,' ').trim().split(/\s+/).filter(w=>w&&!['mais','and','e','com'].includes(w))}
function profileScore(t,w){const p=profileOf(t);if(!p)return 0;const a=PROFILE_ALIASES.find(x=>x.includes(w))||[w];let n=0;for(const [key,value] of Object.entries({...p.scores,...p.moods}))if(a.includes(norm(key))&&p.tags.some(tag=>norm(tag)===norm(key)))n=Math.max(n,Number(value)||0);return n}
function profileHTML(t){const p=profileOf(t);if(!p)return '';const tags=p.tags.filter(x=>norm(x)!==norm(p.primary));const scores=Object.entries(p.scores).sort((a,b)=>b[1]-a[1]),moods=Object.entries(p.moods).sort((a,b)=>b[1]-a[1]);const rows=(arr)=>arr.map(([k,v])=>`<span>${esc(k)} <b>${(v*100).toFixed(1).replace('.',',')}%</b></span>`).join('');return `<div class="smart-tags">${[p.primary,...tags].filter(Boolean).slice(0,7).map((tag,i)=>`<span class="${i===0?'smart-primary':''}">${esc(tag)}</span>`).join('')}</div>${scores.length||moods.length?`<details class="smart-affinity"><summary>Ver afinidades</summary><div class="smart-affinity-values">${rows(scores)}${moods.length?'<em>Climas · escala separada</em>'+rows(moods):''}</div><small>Notas relativas da IA; não são probabilidades de acerto.</small></details>`:''}`}
function profileValid(p,t){return !!(p&&t.owned&&t.md5&&typeof p.md5==='string'&&p.md5.toLowerCase()===t.md5.toLowerCase()&&p.library===(t.type==='music'?'Music Library':'Sound Effects')&&p.primary===t.collection&&Array.isArray(p.tags)&&p.tags.length<=30&&p.tags.every(x=>typeof x==='string'&&x.length<=100)&&typeof p.primary==='string'&&[p.scores,p.moods].every(o=>o&&typeof o==='object'&&!Array.isArray(o)&&Object.keys(o).length<=30&&Object.entries(o).every(([k,v])=>k.length<=100&&typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=1)))}
async function loadProfiles(activeRoot,generation){if(profileAccount!==activeRoot){profileCache.clear();profileAccount=activeRoot}profileWarning='';if(!activeRoot)return;let dir;try{dir=await ensureFolder(activeRoot,'Gerenciamento',false);if(!dir)return;const files=(await list(qstr(dir)+' in parents')).filter(f=>/^smart-profile-v5-[0-9a-f]\.json$/.test(f.name));const names=new Set();for(const f of files){if(names.has(f.name))throw Error('Perfis duplicados');names.add(f.name)}for(const n of profileCache.keys())if(!names.has(n))profileCache.delete(n);await Promise.all(files.map(async f=>{const sig=f.id+':'+(f.md5Checksum||f.size);if(profileCache.get(f.name)?.sig===sig)return;if(Number(f.size)>8*1024*1024)throw Error('Perfil acima do limite de leitura');const data=await json(API+'/files/'+encodeURIComponent(f.id)+'?alt=media&supportsAllDrives=true');if(data?.version!==5||!data.records||typeof data.records!=='object'||Array.isArray(data.records))throw Error('Perfil inválido');if(generation===sessionGeneration&&activeRoot===root)profileCache.set(f.name,{sig,records:data.records})}));if(generation!==sessionGeneration||activeRoot!==root)return;for(const t of tracks){const p=profileCache.get('smart-profile-v5-'+String(t.md5||'')[0]?.toLowerCase()+'.json')?.records?.[t.id];if(profileValid(p,t))t.profile=p;else delete t.profile}}catch(e){if(generation===sessionGeneration){profileWarning='Perfis temporariamente indisponíveis: '+e.message;console.warn(profileWarning)}}}
function tags(t){let n=norm(t.name), r=(t.type==='music'?musicRules:rules).filter(x=>x[0].test(n)).map(x=>x[2]);let g=Object.entries(groups).filter(([,a])=>inGroup(a,t.collection)).map(([k])=>k);return [...r,...g,t.collection,t.tags||'',profileTerms(t)].join(' ')}
function score(t,q){let text=norm([t.name,t.original,t.collection,t.path,tags(t)].join(' ')), name=norm(t.name), words=profileQuery(q);let s=0;for(let w of words){let alts=PROFILE_ALIASES.find(a=>a.includes(w))||synonyms.find(a=>a.includes(w))||[w];if(name.includes(w))s+=5;else if(text.includes(w))s+=3;else if(alts.some(a=>text.includes(a)))s+=1;else return -1;s+=profileScore(t,w)*4}return s}
let sessionTimer=0,sessionGeneration=0,authPending=false,page='home',type='sfx',folder='',subpath='',category='',query='',limit=60,token='',expires=0,root='',tracks=[],loaded=false,busy=false,sourceErrors=[],sourceList=[],clientId=read('client',''),reduced=read('reduce',matchMedia('(prefers-reduced-motion: reduce)').matches);document.body.classList.toggle('reduce',reduced);
const samples=collections.map(([collection,,name])=>({id:'sample:'+collection,name,original:name,collection,path:'',type:'sfx',size:0,demo:true}));
function items(){return loaded?tracks:samples}function total(){return loaded?tracks.length:551}function counts(){return loaded?[tracks.filter(t=>t.type==='sfx').length,tracks.filter(t=>t.type==='music').length, new Set(tracks.filter(t=>t.type==='sfx').map(t=>t.collection)).size,tracks.reduce((s,t)=>s+t.size,0)]:[551,0,13,197122014]}
let motionLeaving=0;
function motionCancel(){clearTimeout(motionLeaving);motionLeaving=0;$('#main').classList.remove('page-out','page-in')}
function motionSwap(update,immediate=false){const m=$('#main');motionCancel();const go=()=>{motionLeaving=0;m.classList.remove('page-out');update();render();window.scrollTo(0,0);if(!calm()){m.classList.remove('page-in');void m.offsetWidth;m.classList.add('page-in')}};if(immediate||calm()||document.hidden)return go();m.classList.add('page-out');motionLeaving=setTimeout(go,160)}
function navigate(p,immediate=false){motionSwap(()=>{page=p;folder='';subpath='';category='';query='';limit=60;scheduleManagement(0)},immediate)}
const samukaIcons=Object.freeze({"play":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M9 5.8c-.7-.4-1.5.1-1.5.9v10.6c0 .8.8 1.3 1.5.9l9-5.3a1 1 0 0 0 0-1.8z\" fill=\"currentColor\" stroke=\"none\"/></svg>","pause":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><rect x=\"6.7\" y=\"5.5\" width=\"3.8\" height=\"13\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/><rect x=\"13.5\" y=\"5.5\" width=\"3.8\" height=\"13\" rx=\"1.2\" fill=\"currentColor\" stroke=\"none\"/></svg>","close":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m6 6 12 12M18 6 6 18\"/></svg>","prev":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m15 5-8 7 8 7\"/></svg>","next":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"m9 5 8 7-8 7\"/></svg>","download":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4\"/></svg>","repeat":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M4 10a8 8 0 1 1 2 8M4 4v6h6\"/></svg>","plus":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 5v14M5 12h14\"/></svg>","volume":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 9h4l5-4v14l-5-4H3zM16 8q5 4 0 8\"/></svg>","mute":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M3 9h4l5-4v14l-5-4H3zM16 9l5 6m0-6-5 6\"/></svg>","menu":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><circle cx=\"5\" cy=\"12\" r=\"1\"/><circle cx=\"12\" cy=\"12\" r=\"1\"/><circle cx=\"19\" cy=\"12\" r=\"1\"/></svg>","heart":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path d=\"M12 20S2 14 2 7a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13z\"/></svg>","favorite":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\"><path fill=\"currentColor\" d=\"M12 20S2 14 2 7a5 5 0 0 1 10-1 5 5 0 0 1 10 1c0 7-10 13-10 13z\"/></svg>","external":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M7 17 17 7M7 7h10v10\"/></svg>","refresh":"<svg class=\"samuka-icon\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"1.7\" stroke-linecap=\"round\" stroke-linejoin=\"round\" aria-hidden=\"true\" focusable=\"false\"><path d=\"M20 7v5h-5M4 17v-5h5M5 10a7 7 0 0 1 12-4l3 6M4 12l3 6a7 7 0 0 0 12-4\"/></svg>"});
function samukaIcon(k){return samukaIcons[k]||''}
function samukaSetIcon(el,k,label){if(!el)return;if(el.dataset.samukaIcon!==k){el.innerHTML=samukaIcon(k);el.dataset.samukaIcon=k}if(label&&el.getAttribute('aria-label')!==label)el.setAttribute('aria-label',label)}
function samukaPlayIcon(el,active){if(!el)return;const original=el.dataset.samukaPlayLabel||(el.getAttribute('aria-label')||'Reproduzir').replace(/^Pausar/,'Reproduzir');el.dataset.samukaPlayLabel=original;samukaSetIcon(el,active?'pause':'play',active?original.replace(/^Reproduzir/,'Pausar').replace(' ou pausar',''):original.replace(' ou pausar',''))}
function editorialIcon(name){const paths={search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',audio:'<path d="M3 11v2m4-6v10m5-14v18m5-14v10m4-6v2"/>',folder:'<path d="M3 6h7l2 3h9v11H3zM3 9h9"/>',cloud:'<path d="M7 18a5 5 0 0 1-1-10 6 6 0 0 1 11 2 4 4 0 1 1 1 8z"/>',play:'<circle cx="12" cy="12" r="10"/><path d="m10 8 6 4-6 4z"/>'};return `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`}
function openSearch(){navigate('lib',true);$('#search')?.focus()}
function editorialFeatured(){return loaded&&token?(tracks.find(t=>t.owned&&norm(t.name)==='impacto grave'&&t.canDownload!==false)||tracks.find(t=>t.owned&&t.canDownload!==false)||tracks.find(t=>t.canDownload!==false)):null}
function editorialHome(sfx,music,n,bytes){const featured=editorialFeatured();const formats=loaded?[...new Set(tracks.map(t=>t.original.split('.').pop().toUpperCase()))].sort().join(' / '):'MP3';return `<section class="hero editorial-hero"><div class="editorial-word" aria-hidden="true">SOUND</div><div class="editorial-object" aria-hidden="true"><i class="motion-ring"></i><i class="motion-ring"></i><svg class="motion-bars" viewBox="0 0 280 100"><rect x="0" y="48" width="2" height="4" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-0ms"/><rect x="5" y="45.47806885746551" width="2" height="9.04386228506898" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-110ms"/><rect x="10" y="13.920643180798237" width="2" height="72.15871363840353" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-220ms"/><rect x="15" y="31.403922946335744" width="2" height="37.19215410732851" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-330ms"/><rect x="20" y="9.900269117911833" width="2" height="80.19946176417633" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-440ms"/><rect x="25" y="26.92158034410476" width="2" height="46.15683931179048" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-550ms"/><rect x="30" y="34.26317540316646" width="2" height="31.47364919366709" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-660ms"/><rect x="35" y="47.70260906575685" width="2" height="4.594781868486294" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-770ms"/><rect x="40" y="37.8102235090749" width="2" height="24.379552981850203" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-880ms"/><rect x="45" y="15.428477902268284" width="2" height="69.14304419546343" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-990ms"/><rect x="50" y="35.89587973997857" width="2" height="28.208240520042857" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1100ms"/><rect x="55" y="4.752567817338871" width="2" height="90.49486436532226" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1210ms"/><rect x="60" y="47.29231159416569" width="2" height="5.415376811668616" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1320ms"/><rect x="65" y="29.222415413253074" width="2" height="41.55516917349385" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1430ms"/><rect x="70" y="47.82157784997708" width="2" height="4.356844300045837" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-0ms"/><rect x="75" y="29.09851791805825" width="2" height="41.8029641638835" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-110ms"/><rect x="80" y="30.988275247217594" width="2" height="38.02344950556481" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-220ms"/><rect x="85" y="12.280430265415262" width="2" height="75.43913946916948" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-330ms"/><rect x="90" y="18.094686632561775" width="2" height="63.81062673487645" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-440ms"/><rect x="95" y="26.105827796393353" width="2" height="47.788344407213295" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-550ms"/><rect x="100" y="32.26298266805643" width="2" height="35.47403466388714" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-660ms"/><rect x="105" y="47.52864355086862" width="2" height="4.942712898262761" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-770ms"/><rect x="110" y="28.325070719799424" width="2" height="43.34985856040115" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-880ms"/><rect x="115" y="41.92217181947264" width="2" height="16.155656361054717" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-990ms"/><rect x="120" y="3.8944331760584916" width="2" height="92.21113364788302" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1100ms"/><rect x="125" y="44.15076970329949" width="2" height="11.698460593401023" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1210ms"/><rect x="130" y="14.520096265508478" width="2" height="70.95980746898304" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1320ms"/><rect x="135" y="41.81218707909824" width="2" height="16.37562584180352" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1430ms"/><rect x="140" y="46.65523614877267" width="2" height="6.689527702454652" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-0ms"/><rect x="145" y="36.0933706398874" width="2" height="27.813258720225214" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-110ms"/><rect x="150" y="21.156060652551968" width="2" height="57.687878694896064" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-220ms"/><rect x="155" y="14.385567022147107" width="2" height="71.22886595570579" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-330ms"/><rect x="160" y="24.263262253432675" width="2" height="51.47347549313465" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-440ms"/><rect x="165" y="17.326337196363994" width="2" height="65.34732560727201" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-550ms"/><rect x="170" y="42.39302356420015" width="2" height="15.2139528715997" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-660ms"/><rect x="175" y="46.14302891574581" width="2" height="7.713942168508382" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-770ms"/><rect x="180" y="46.70280163324994" width="2" height="6.5943967335001155" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-880ms"/><rect x="185" y="11.690379544465614" width="2" height="76.61924091106877" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-990ms"/><rect x="190" y="39.317356089818" width="2" height="21.365287820364006" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1100ms"/><rect x="195" y="6.936388448866978" width="2" height="86.12722310226604" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1210ms"/><rect x="200" y="33.125619150747056" width="2" height="33.748761698505895" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1320ms"/><rect x="205" y="33.40515077791167" width="2" height="33.189698444176656" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1430ms"/><rect x="210" y="46.513820983621265" width="2" height="6.972358032757467" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-0ms"/><rect x="215" y="33.64260165311329" width="2" height="32.71479669377343" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-110ms"/><rect x="220" y="17.743397030008992" width="2" height="64.51320593998202" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-220ms"/><rect x="225" y="27.953871850171076" width="2" height="44.09225629965785" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-330ms"/><rect x="230" y="7.221446894062652" width="2" height="85.5571062118747" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-440ms"/><rect x="235" y="40.98744458551967" width="2" height="18.02511082896066" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-550ms"/><rect x="240" y="30.900547431011628" width="2" height="38.198905137976745" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-660ms"/><rect x="245" y="47.87354588390927" width="2" height="4.2529082321814515" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-770ms"/><rect x="250" y="26.419655490464766" width="2" height="47.16068901907047" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-880ms"/><rect x="255" y="36.89679124911504" width="2" height="26.206417501769923" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-990ms"/><rect x="260" y="7.732409191526351" width="2" height="84.5351816169473" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1100ms"/><rect x="265" y="24.913228722420445" width="2" height="50.17354255515911" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1210ms"/><rect x="270" y="22.406178355168056" width="2" height="55.18764328966389" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1320ms"/><rect x="275" y="35.67789431095737" width="2" height="28.644211378085267" rx="1" fill="#a4d9f5" opacity=".8" style="animation-delay:-1430ms"/></svg><!-- Substitua o src da imagem para trocar o protagonista. --><img alt="" src="art-x0.webp"></div><div class="editorial-copy"><div class="eyebrow">01 / THE SOUND ARCHIVE</div><h1>SOUND<br>LIBRARY.</h1><p class="lead">O som transforma tudo.</p><p>Encontre o efeito certo para cada criação. Sua biblioteca de efeitos e trilhas em um só lugar.</p><div class="editorial-actions"><button class="primary" id="explore">Explorar biblioteca <svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M7 17 17 7M7 7h10v10"/></svg></button><button class="listen" id="featured" ${featured?'':'disabled'}>${editorialIcon('play')} Ouvir destaque</button></div>${featured?'':'<small>Conecte o Drive e carregue o acervo para ouvir.</small>'}</div><div class="editorial-index">SAMUKA / GENESIS</div></section><div class="editorial-metrics" aria-label="Informações do acervo"><button class="editorial-metric stat" data-stat="sfx"><strong>${sfx}</strong><small>Efeitos sonoros</small></button><button class="editorial-metric stat" data-stat="sfx"><strong>${n}</strong><small>Coleções SFX</small></button><div class="editorial-metric formats"><strong>${esc(formats||'—')}</strong><small>Formatos ${loaded?'catalogados':'auditados'}</small></div><button class="editorial-metric stat" data-stat="music"><strong>${music}</strong><small>Trilhas sonoras</small></button></div><div class="editorial-status ${loaded&&token?'':'off'}" role="status">${loaded&&token?'<strong>Acervo conectado.</strong>':'<strong>Inventário de referência.</strong> Conecte o Drive para acessar o catálogo.'} ${fmt(bytes/1e6)} MB</div><section class="editorial-features" aria-label="Recursos"><button class="editorial-feature" id="featureSearch">${editorialIcon('search')}<span><b>Busca inteligente</b><small>Encontre por nome ou intenção.</small></span></button><div class="editorial-feature">${editorialIcon('audio')}<span><b>Reprodução</b><small>Ouça antes de baixar.</small></span></div><button class="editorial-feature" id="featureCollections">${editorialIcon('folder')}<span><b>Coleções</b><small>Explore seus efeitos.</small></span></button><button class="editorial-feature" id="featureDrive">${editorialIcon('cloud')}<span><b>Google Drive</b><small>${token?'Acervo privado conectado.':'Conecte seu acervo privado.'}</small></span></button></section>`}
function bindEditorialHome(){const f=editorialFeatured();$('#featured').onclick=()=>{if(f)play(f)};$('#featureSearch').onclick=openSearch;$('#featureCollections').onclick=()=>navigate('lib');$('#featureDrive').onclick=()=>token?navigate('lib'):auth()}

function render(){if(!isHits())hitsRelease();let [sfx,music,n,bytes]=counts();$('#homeNav').classList.toggle('selected',page==='home');$('#libNav').classList.toggle('selected',page==='lib');$('#manageNav').classList.toggle('selected',page==='manage');$('#connect span').textContent=token?'Conectado':'Conectar';$('#connect').classList.toggle('on',!!token);$('#connect').setAttribute('aria-label',token?'Drive conectado':'Conectar Drive');for(const [id,p] of [['headerHome','home'],['headerLibrary','lib'],['headerManage','manage']]){const b=$('#'+id);if(page===p)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')}let main=$('#main');if(page==='manage'){renderManagement();return}if(page==='home'){main.innerHTML=editorialHome(sfx,music,n,bytes)+`<section class="section"><div class="row between"><div><div class="eyebrow">02 / DISCOVERY</div><h2>Explore por intenção.</h2></div><small>${loaded?'Catálogo conectado':'Inventário de referência'}</small></div>${posterNotice()}${posterWorlds(items().filter(t=>t.type==='sfx'))}</section>${!loaded?'<p class="notice section">Prévia do inventário auditado. Conecte o Google Drive para acessar seu acervo pessoal. Se ainda não tiver uma biblioteca, use a importação.</p>':''}`;$('#explore').onclick=()=>navigate('lib');bindEditorialHome();main.querySelectorAll('[data-stat]').forEach(b=>b.onclick=()=>{type=b.dataset.stat;navigate('lib')});bindTiles();return}
main.innerHTML=`<section class="libraryhead"><div class="eyebrow">02 / YOUR CREATIVE SPACE</div><div class="row between"><h2>THE LIBRARY.</h2><div class="row"><button id="refreshLibrary"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M20 7v5h-5M4 17v-5h5M5 10a7 7 0 0 1 12-4l3 6M4 12l3 6a7 7 0 0 0 12-4"/></svg> Atualizar acervo</button><button id="add" class="primary"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg> Adicionar acervo</button></div></div><div class="tabs section"><button id="sfxTab" class="${type==='sfx'?'active':''}">Efeitos sonoros</button><button id="musicTab" class="${type==='music'?'active':''}">Trilhas sonoras</button></div><input class="search" id="search" type="search" placeholder="Buscar: Cinematic + Emocional…" aria-label="Busca inteligente" value="${esc(query)}"><div class="chips">${(type==='sfx'?['Suspense','Cinema','Tecnologia','Impacto','Humor','Transição']:['Cinematic','Épico','Emocional','Alegre','Agitado','Suspense','Inspirador']).map(x=>`<button data-q="${x}">${x}</button>`).join('')}</div></section><section id="results"></section>`;$('#add').onclick=importDialog;$('#refreshLibrary').onclick=()=>token?refresh().catch(error):auth();$('#sfxTab').onclick=()=>switchType('sfx');$('#musicTab').onclick=()=>switchType('music');$('#search').oninput=e=>{query=e.target.value;limit=60;results()};main.querySelectorAll('[data-q]').forEach(b=>b.onclick=()=>{query=b.dataset.q;$('#search').value=query;folder='';subpath='';category='';results()});bindRenameLibrary();results()}
function switchType(t){motionSwap(()=>{type=t;folder='';subpath='';category='';query='';limit=60})}
const posterArt={
'cinematico':['#274e70',`<path d="M220 4L408 113 251 220 63 104Z" fill="#081722" stroke="#598da9"/><g fill="none" stroke="#a7d9ed"><ellipse cx="270" cy="106" rx="89" ry="58" stroke-width="3"/><ellipse cx="270" cy="106" rx="61" ry="39"/><ellipse cx="270" cy="106" rx="23" ry="17" stroke-width="4"/></g><path d="M0 163L200 112 246 118 0 205Z" fill="#7cb8d7" opacity=".3"/>`],
 'tecnologia':['#164b65',`<g fill="none" stroke="#77bcd9" stroke-width="2"><path d="M32 35H130V80H210M60 200V146H130V105H210M410 20H338V75H282M410 180H340V120H282"/><rect x="209" y="65" width="75" height="70"/><rect x="221" y="77" width="51" height="46"/></g><g fill="#c3eafa"><circle cx="32" cy="35" r="4"/><circle cx="60" cy="200" r="4"/><circle cx="410" cy="20" r="4"/><circle cx="410" cy="180" r="4"/></g>`],
 'realismo':['#355162',`<path d="M0 166L260 36 440 135V220H0Z" fill="#172b38"/><path d="M0 180L260 56 440 150M50 220L285 79M160 220L315 95M270 220L350 115" stroke="#7594a6" opacity=".55" fill="none"/><g transform="translate(257 47) rotate(24)" fill="#b8c8ce"><ellipse rx="15" ry="28"/><ellipse cy="36" rx="11" ry="12"/><ellipse cx="64" cy="77" rx="15" ry="28"/><ellipse cx="64" cy="113" rx="11" ry="12"/></g>`],
 'transicoes':['#20516b',`<g fill="none" stroke-linecap="round"><path d="M-40 205Q110 185 220 41T460 11" stroke="#8cdbef" stroke-width="9"/><path d="M-40 226Q130 170 240 44T460 27" stroke="#437eac" stroke-width="3"/><path d="M-20 168Q105 145 160 80T460 -24" stroke="#a4d4ec" stroke-width="2"/></g><path d="M210 0L400 0 440 80 300 45Z" fill="#b4dce9" opacity=".12"/>`],
 'atmosferas':['#284862',`<path d="M0 130L80 64 150 117 240 31 334 122 440 69V220H0Z" fill="#0c2335"/><path d="M0 150Q100 89 213 149T440 122V220H0Z" fill="#537994" opacity=".65"/><path d="M0 175Q90 121 220 168T440 148V220H0Z" fill="#8eb6c8" opacity=".34"/><circle cx="326" cy="49" r="22" fill="#b0d4e3" opacity=".8"/>`],
 'retro':['#3a4559',`<g transform="translate(150 23) rotate(-11 120 80)"><rect width="240" height="154" rx="9" fill="#17232d" stroke="#b1a99a" stroke-width="2"/><rect x="14" y="16" width="212" height="88" rx="4" fill="#807f77"/><rect x="35" y="31" width="170" height="55" rx="8" fill="#172630"/><g fill="#c0c2b9" stroke="#111e28" stroke-width="6"><circle cx="64" cy="59" r="23"/><circle cx="176" cy="59" r="23"/></g><path d="M54 117H186L205 145H35Z" fill="#0a1721" stroke="#858e92"/></g>`],
 'efeitos especiais':['#24435a',`<path d="M247 202Q181 125 236 56Q240 119 273 92Q310 65 306 9Q365 73 327 139Q384 111 396 87Q411 166 353 208Z" fill="#629bb8" opacity=".65"/><path d="M279 208Q243 151 295 117Q288 157 323 142Q351 167 335 208Z" fill="#d0ebed"/><path d="M96 194L218 120M102 154L201 97M150 217L246 158" stroke="#9bbfc9" stroke-width="3"/>`],
 'interface pro':['#22566b',`<g transform="translate(140 25)" stroke="#6ab6d0" fill="#102735"><rect width="245" height="153" rx="3"/><path d="M0 23H245M60 23V153"/><rect x="78" y="43" width="147" height="27"/><rect x="78" y="83" width="69" height="49"/><rect x="157" y="83" width="68" height="49"/><circle cx="17" cy="12" r="3"/><circle cx="30" cy="12" r="3"/><path d="M12 42H45M12 59H42M12 76H36"/></g><path d="M269 110L291 153 297 135 315 130Z" fill="#d0edf6"/>`],
 'foley':['#304a5a',`<g transform="translate(233 20) rotate(28 70 90)"><rect x="50" y="56" width="40" height="135" rx="11" fill="#152b39" stroke="#7895a3"/><rect x="38" y="0" width="64" height="95" rx="30" fill="#536d7a" stroke="#b7cbd2"/><path d="M48 15H92M42 26H98M40 38H100M40 50H100M43 62H97M49 74H91" stroke="#142b38" stroke-width="4"/></g><path d="M0 181L223 87M0 207L223 104" stroke="#587f97" stroke-width="2"/>`],
 'efeitos pro':['#3e5064',`<path d="M62 165L169 115 197 82 225 125 254 74 287 106 358 66 330 144 405 157 315 184 264 219 214 178 134 211Z" fill="#5782a0" opacity=".7"/><g stroke="#c1e2f0" stroke-width="3"><path d="M241 123L141 8M259 133L388 23M254 143L427 193M232 143L32 102"/><path d="M235 137L180 177M264 131L309 110"/></g><circle cx="249" cy="137" r="18" fill="#c9eaf1"/>`],
 'diegetic':['#33495a',`<path d="M170 13L399 13V207H170Z" fill="#172b38" stroke="#7595a8" stroke-width="3"/><path d="M181 25L325 47V184L181 205Z" fill="#4d6876" stroke="#a7bdc6"/><path d="M325 47L399 13V207L325 184Z" fill="#050e17"/><path d="M325 184L399 207 440 220H190Z" fill="#7bacc5" opacity=".28"/><circle cx="307" cy="117" r="5" fill="#d8e9ed"/>`],
 'whoosh pro':['#1b4869',`<path d="M0 182C102 167 149 7 440 40C240 47 165 196 0 182Z" fill="#8ac7e3" opacity=".7"/><path d="M0 206C155 189 179 73 440 70C275 90 201 216 0 206Z" fill="#3a87b6"/><path d="M49 147C179 94 176 26 390 17" stroke="#d0f0f7" fill="none" stroke-width="2"/>`],
 'risers pro':['#1c4a65',`<g fill="#447f9e" stroke="#9dd5e9"><path d="M180 208V175H202V208Z M217 208V144H239V208Z M254 208V112H276V208Z M291 208V70H313V208Z M328 208V22H350V208Z"/></g><path d="M132 167L191 145 232 106 272 83 339 9M316 10H339V33" stroke="#d1eaf4" stroke-width="3" fill="none"/>`],
 'reverb pro':['#25435d',`<path d="M0 0L220 77 440 0V220L220 147 0 220Z" fill="#0b2134"/><g fill="none" stroke="#8fbad2"><path d="M10 12L220 87 430 12V208L220 137 10 208Z"/><path d="M68 38L220 92 372 38V182L220 132 68 182Z"/><path d="M124 60L220 99 316 60V160L220 125 124 160Z"/><path d="M175 84L220 105 265 84V136L220 119 175 136Z"/></g><circle cx="220" cy="112" r="8" fill="#c7e7f5"/>`],
 'retro pro':['#484b58',`<g transform="translate(166 14) rotate(12 108 98)"><rect width="216" height="192" rx="5" fill="#21313c" stroke="#8d9b9f"/><circle cx="108" cy="91" r="78" fill="#09151e" stroke="#8396a0"/><g fill="none" stroke="#607a8a"><circle cx="108" cy="91" r="65"/><circle cx="108" cy="91" r="57"/><circle cx="108" cy="91" r="48"/></g><circle cx="108" cy="91" r="26" fill="#a0b7bf"/><circle cx="108" cy="91" r="5" fill="#1a2c38"/><path d="M191 24L175 143 143 156" fill="none" stroke="#d4d8d6" stroke-width="5"/></g>`],
 'tonalidade pro':['#384b68',`<g transform="translate(224 9) rotate(15 70 100)"><path d="M52 14H65V73Q101 59 108 92Q111 113 93 128Q132 172 97 193Q60 219 25 193Q-9 172 29 128Q12 112 14 92Q21 59 52 73Z" fill="#557687" stroke="#b4cbd7" stroke-width="2"/><path d="M57 6V174M62 6V174M67 6V174" stroke="#c8d7df"/><path d="M20 125Q38 115 32 141M101 125Q83 115 89 141" stroke="#101f2d" stroke-width="4" fill="none"/></g><path d="M112 204L394 23" stroke="#c0d2dd" stroke-width="2"/>`],
 'transitions pro':['#24435c',`<path d="M0 20H205L310 110 205 200H0L105 110Z" fill="#203a50"/><path d="M150 20H245L350 110 245 200H150L255 110Z" fill="#5f9bbb"/><path d="M285 20H330L435 110 330 200H285L390 110Z" fill="#c5e0ed" opacity=".8"/><path d="M9 110H173" stroke="#9bbfd3" stroke-width="2"/>`],
 'hits pro':['#2a4962',`<g transform="translate(281 101)" fill="none" stroke="#b8dcee"><path d="M-146 0L-74 -12 -53 15 -27 -58 -8 69 14 -82 35 35 53 -14 76 0H148" stroke-width="3"/><circle r="68" opacity=".6"/><circle r="90" opacity=".38" stroke-dasharray="3 7"/><circle r="111" opacity=".18"/></g>`],
 'natureza pro':['#264c64',`<path d="M0 136L92 51 164 137 245 24 322 118 440 49V220H0Z" fill="#122c40"/><path d="M0 165Q100 143 220 173T440 158V220H0Z" fill="#4c829d"/><path d="M0 187Q110 162 220 194T440 179M0 206Q130 183 260 210T440 199" stroke="#b0cbd8" fill="none" opacity=".6"/><path d="M245 24L217 64 247 52 270 73Z" fill="#adcad9"/>`],
 'huds pro':['#204c66',`<g transform="translate(284 105)" stroke="#83c8df" fill="none"><circle r="83" stroke-dasharray="3 9"/><circle r="67" stroke-width="2"/><circle r="43" stroke-dasharray="26 8"/><path d="M-112 0H112M0 -101V101M-48 -48L48 48M-48 48L48 -48" opacity=".6"/><path d="M-13 0H13M0 -13V13" stroke-width="3"/><path d="M0 0L47 -48 0 -67Z" fill="#79c7e0" opacity=".24"/></g>`]
};
function posterKey(n,k){return k==='group'?norm(n):collectionKey(n)}
function posterCover(n,k){const key=visualKey(n,k),a=folderArt[key];return a?`<img class="poster-cover" src="${a}" alt="" loading="lazy" decoding="async">`:`<span class="poster-cover pending-art" aria-hidden="true"></span>`}
let posterLoad='idle';
function posterPhase(){return !token?'reference':posterLoad==='loading'?'loading':posterLoad==='error'?'error':loaded?'live':posterLoad==='ready'?'live':'loading'}
function posterCounts(list){const phase=posterPhase(),live=phase==='live';if(live&&!loaded)list=[];const original=collections.map(([name,count])=>{const found=list.filter(t=>collectionKey(t.collection)===collectionKey(name));return [found[0]?.collection||name,live?found.length:phase==='reference'?count:null]});if(type==='music')return live?[...new Set(['Cinematic',...list.map(t=>t.collection)])].map(n=>[n,list.filter(t=>t.collection===n).length]):phase==='reference'?[['Cinematic',null]]:[];if(live)for(const n of new Set(list.map(t=>t.collection)))if(!collections.some(c=>collectionKey(c[0])===collectionKey(n)))original.push([n,list.filter(t=>t.collection===n).length]);return original}
function posterGroupCount(g,list){const p=posterPhase();return p==='live'?(loaded?list:[]).filter(t=>inGroup(groups[g],t.collection)).length:p==='reference'?collections.filter(c=>inGroup(groups[g],c[0])).reduce((s,c)=>s+c[1],0):null}
function posterNotice(){const p=posterPhase();return p==='reference'?'<p class="poster-notice">Drive desconectado · Quantidades do inventário auditado, não da sessão atual.</p>':p==='loading'?'<p class="poster-notice" role="status">Carregando coleções do Drive…</p>':p==='error'?'<p class="poster-notice" role="alert">Não foi possível carregar o catálogo. Reconecte o Drive para tentar novamente.</p>':''}
function tile(n,c,k,i){const p=posterPhase(),key=posterKey(n,k),selected=k==='group'?category===n:folder===n,feature=k==='group'?key==='cinematico'||key==='efeitos especiais':key==='interface pro'||key==='efeitos pro';const label=c===null?(p==='error'?'Indisponível':'Carregando…'):c===0?(type==='music'&&k==='folder'?'Sem trilhas':'Sem sons'):`${c} ${type==='music'&&k==='folder'?'trilhas':'sons'}`;return `<button class="poster-folder ${k==='folder'&&key==='hits pro'?'hits-cover-card':''} ${feature?'poster-wide':''} ${c===0?'poster-empty':''}" data-${k}="${esc(n)}" style="--poster-accent:${folderVisuals[visualKey(n,k)]?.[1]||'#8dc5ed'}" ${selected?'aria-current="true"':''} ${c===null?'disabled aria-busy="'+(p==='loading')+'"':''}><span class="poster-tab" aria-hidden="true"></span>${posterCover(n,k)}<span class="poster-shade"></span><span class="poster-index">${String(i+1).padStart(2,'0')} / ${k==='group'?'MUNDO':'COLEÇÃO'}</span><span class="poster-copy"><strong>${esc(k==='folder'?displayCollection(n):n)}</strong><small>${label}</small></span><svg class="poster-arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><path d="M4 12h15m-6-6 6 6-6 6"/></svg></button>`}
function posterWorlds(list){return `<div class="poster-grid poster-worlds">${Object.keys(groups).map((g,i)=>tile(g,posterGroupCount(g,list),'group',i)).join('')}</div>`}
function posterLibrary(list){const cs=posterCounts(list);return posterNotice()+`${type==='sfx'?`<div class="poster-heading"><div class="eyebrow">01 / EXPLORAÇÃO</div><h3>Mundos sonoros.</h3><p>Encontre sons pelo contexto da sua edição.</p></div>${posterWorlds(list)}`:''}<div class="poster-heading"><div class="eyebrow">${type==='sfx'?'02':'01'} / ACERVO</div><h3>${type==='sfx'?'Coleções originais.':'Trilhas sonoras.'}</h3><p>${cs.length} ${cs.length===1?'coleção':'coleções'}${posterPhase()==='reference'?' · inventário de referência':''}</p></div>${cs.length?`<div class="poster-grid poster-originals">${cs.map(([n,c],i)=>tile(n,c,'folder',i)).join('')}</div>`:posterPhase()==='loading'||posterPhase()==='error'?'':'<p class="notice">Nenhuma trilha catalogada ainda. Use Adicionar acervo para começar.</p>'}`}
function bindTiles(){document.querySelectorAll('[data-group]').forEach(b=>b.onclick=()=>{const g=b.dataset.group;motionSwap(()=>{page='lib';type='sfx';category=g;folder='';subpath='';query='';limit=60})});document.querySelectorAll('[data-folder]').forEach(b=>b.onclick=()=>{const f=b.dataset.folder;motionSwap(()=>{folder=f;subpath='';category='';query='';limit=60})})}
function results(incremental=false){let el=$('#results');if(!el)return;if(isHits()){hitsRender(el,incremental);return}hitsRelease();let list=(token&&!loaded?[]:items()).filter(t=>t.type===type);if(!query&&!folder&&!category){if(incremental)patchChildren(el,posterLibrary(list));else el.innerHTML=posterLibrary(list);bindTiles();return}let filtered=list.filter(t=>(!folder||(type==='sfx'&&collections.some(c=>collectionKey(c[0])===collectionKey(folder))?collectionKey(t.collection)===collectionKey(folder):t.collection===folder))&&(!subpath||t.path===subpath||t.path.startsWith(subpath+'/'))&&(!category||inGroup(groups[category],t.collection))).map(t=>({t,s:score(t,query)})).filter(x=>x.s>=0).sort((a,b)=>b.s-a.s||a.t.name.localeCompare(b.t.name,'pt-BR')).map(x=>x.t);let paths=[...new Set(filtered.map(t=>t.path).filter(Boolean))];const resultHTML=`<div class="row between"><button id="back" class="ghost"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-8 7 8 7"/></svg> Coleções</button>${renameFolderButton()}<small>${filtered.length} ${posterPhase()==='reference'?'exemplos auditados':'resultados'}</small></div><h2 class="${folder||category?'poster-open-title':''}">${esc(folder||category||'Resultados')}</h2>${posterPhase()==='reference'?'<p class="notice section">Amostra de nomes reais. Reprodução disponível após conectar e importar o catálogo.</p>':posterNotice()}${paths.length?`<div class="chips section"><button data-path="">Todas as subpastas</button>${paths.map(p=>`<button data-path="${esc(p)}">${esc(p)}</button>`).join('')}</div>`:''}<div class="list">${filtered.slice(0,limit).map(t=>`<div class="track"><button class="play" data-play="${esc(t.id)}" aria-label="Reproduzir ${esc(t.name)}" ${t.demo?'disabled':''}><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5.8c-.7-.4-1.5.1-1.5.9v10.6c0 .8.8 1.3 1.5.9l9-5.3a1 1 0 0 0 0-1.8z" fill="currentColor" stroke="none"/></svg></button><div><div class="trackname">${esc(t.name)}</div><small>${esc(t.collection)}${t.path?' / '+esc(t.path):''} · ${t.demo?'MP3':size(t.size)}${t.owned?' · Meu Drive':''}</small>${profileHTML(t)}</div><canvas data-wave="${esc(t.id)}" aria-label="Onda sonora após reprodução"></canvas><button data-download="${esc(t.id)}" aria-label="Baixar ${esc(t.name)}" ${t.demo?'disabled':''}><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg></button></div>`).join('')||'<p class="notice">Nenhum resultado encontrado.</p>'}</div>${filtered.length>limit?'<button id="more">Mostrar mais</button>':''}`;if(incremental)patchChildren(el,resultHTML);else el.innerHTML=resultHTML;el.querySelectorAll('[data-path]').forEach(b=>b.onclick=()=>{subpath=b.dataset.path;results()});$('#back').onclick=()=>motionSwap(()=>{folder='';subpath='';category='';query='';limit=60});$('#more')&&($('#more').onclick=()=>{limit+=60;results()});el.querySelectorAll('[data-play]').forEach(b=>b.onclick=()=>play(items().find(t=>t.id===b.dataset.play)));el.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>download(items().find(t=>t.id===b.dataset.download)));bindRenameFolder(el);drawRows()}
function modal(html){let m=$('#modal');m.innerHTML=html;if(!m.open)m.showModal();m.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>m.close())}function toast(m){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.setAttribute('role','alert');t.setAttribute('popover','manual');document.body.appendChild(t)}t.textContent=m;try{t.hidePopover()}catch{}try{t.showPopover()}catch{}clearTimeout(t._h);t._h=setTimeout(()=>{try{t.hidePopover()}catch{}t.textContent=''},7000)}function error(e){toast(e.message||String(e))}function settings(){modal(`<div class="row between"><h2>Ajustes.</h2><button data-close aria-label="Fechar janela"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><label>Google OAuth Client ID</label><input id="cid" value="${esc(clientId)}" placeholder="...apps.googleusercontent.com"><p class="muted">Use um cliente OAuth do tipo aplicativo web. A origem do site deve estar autorizada. Não informe segredo de cliente.</p><button id="motionPermission" type="button">Autorizar movimento</button><label><input type="checkbox" id="reduce" style="width:auto" ${reduced?'checked':''}> Reduzir movimento</label><div class="row"><button id="save" class="primary">Salvar</button><button id="replay">Rever abertura</button>${token?'<button id="logout">Desconectar</button>':''}</div>`);$('#motionPermission').onclick=async()=>{const ok=await authorizeMotion();$('#motionPermission').textContent=ok?'Movimento autorizado':'Movimento indisponível';if(ok&&isHits())results()};$('#save').onclick=()=>{const nextClient=$('#cid').value.trim();if(nextClient!==clientId){endSession();save('linked',false)}clientId=nextClient;save('client',clientId);reduced=$('#reduce').checked;save('reduce',reduced);document.body.classList.toggle('reduce',reduced);$('#modal').close()};$('#replay').onclick=()=>{$('#modal').close();intro()};if($('#logout'))$('#logout').onclick=()=>{endSession();save('linked',false);save('sources',[]);$('#modal').close()}}
function auth(){if(!clientId){settings();return}if(location.protocol==='file:'){error(new Error('Abra o site por HTTPS ou localhost para conectar o Google Drive.'));return}if(!window.google?.accounts?.oauth2){error(new Error('Biblioteca de login Google ainda indisponível. Confira a conexão.'));return}if(authPending)return;authPending=true;const generation=sessionGeneration;try{google.accounts.oauth2.initTokenClient({client_id:clientId,scope:DRIVE_SCOPE,callback:async r=>{authPending=false;if(generation!==sessionGeneration)return;if(r.error||!r.access_token){error(new Error(r.error||'Login não concluído'));return}stop();sessionGeneration++;token=r.access_token;expires=Date.now()+Number(r.expires_in||3600)*1000;save('session',{token,expires,clientId});save('linked',true);keepSession();root='';tracks=[];sourceList=[];sourceErrors=[];loaded=false;posterLoad='idle';peaks.clear();hitsDur.clear();motionCancel();render();try{await refresh()}catch(e){if(token)error(e)}},error_callback:e=>{authPending=false;error(new Error(e.type||'Falha no login'))}}).requestAccessToken({prompt:read('linked',false)?'':'select_account'})}catch(e){authPending=false;error(e)}}
const DRIVE_SCOPE='https://www.googleapis.com/auth/drive'; /* Precisa ser completo: o Worker (rclone) cria os arquivos organizados e o escopo drive.file não os enxerga. O app só mexe na pasta Samuka Sound Library. */
const API='https://www.googleapis.com/drive/v3', FIELDS='id,name,mimeType,size,md5Checksum,appProperties,capabilities(canCopy,canDownload,canRename),parents';
async function req(url,opt={}){if(!token||Date.now()>expires-5000){if(token)endSession();throw Error('Sessão expirada. Toque em Conectar.')}const activeToken=token,generation=sessionGeneration;let r=await fetch(url,{...opt,headers:{Authorization:'Bearer '+activeToken,...opt.headers}});if(generation!==sessionGeneration||activeToken!==token)throw Error('Sessão alterada.');if(r.status===401){endSession();throw Error('Sessão expirada. Toque em Conectar.')}if(!r.ok){let msg='Drive HTTP '+r.status;try{msg+=': '+(await r.json()).error.message}catch{}throw Error(msg)}return r}
async function json(url,opt){return (await req(url,opt)).json()}
const qstr=s=>"'"+String(s).replace(/\\/g,'\\\\').replace(/'/g,"\\'")+"'";
async function list(q,fields=FIELDS){let out=[],p='';do{let u=new URL(API+'/files');u.search=new URLSearchParams({q:'trashed=false and ('+q+')',fields:'nextPageToken,files('+fields+')',pageSize:'1000',supportsAllDrives:'true',includeItemsFromAllDrives:'true',...(p?{pageToken:p}:{})});let j=await json(u);out.push(...(j.files||[]));p=j.nextPageToken||''}while(p);return out}
const folderMime='application/vnd.google-apps.folder';
async function ensureFolder(parent,name,create=true){let a=await list(`${qstr(parent)} in parents and mimeType=${qstr(folderMime)} and name=${qstr(name)}`);if(a.length>1)throw Error('Mais de uma pasta com o nome '+name+'. Resolva a duplicidade no Drive.');if(a.length)return a[0].id;if(!create)return '';return (await json(API+'/files?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,mimeType:folderMime,parents:[parent]})})).id}
async function walk(id,collection,type,path='',owned=false,seen=new Set()){if(seen.has(id))return [];seen.add(id);let all=[];for(let f of await deltaList(id)){if(f.mimeType===folderMime)all.push(...await walk(f.id,collection,type,[path,f.name].filter(Boolean).join('/'),owned,seen));else if(f.mimeType?.startsWith('audio/')||/\.(mp3|wav|m4a|aac|flac|ogg|aiff)$/i.test(f.name))all.push({id:f.id,name:clean(f.name),original:f.name,collection,type,path,size:Number(f.size)||0,md5:f.md5Checksum,sourceId:f.appProperties?.sslSource||'',parentId:id,canRename:f.capabilities?.canRename===true,owned,canCopy:f.capabilities?.canCopy!==false,canDownload:f.capabilities?.canDownload!==false,tags:f.appProperties?.sslTags||''})}return all}
async function refresh(){const generation=sessionGeneration;const nextRoot=await ensureFolder('root','Samuka Sound Library',false);if(generation!==sessionGeneration)throw Error('Sessão alterada.');root=nextRoot;let out=[];sourceErrors=[];if(root){for(let [name,t] of [['Sound Effects','sfx'],['Music Library','music']]){let p=await ensureFolder(root,name,false);if(p)for(let f of await deltaList(p))if(f.mimeType===folderMime)out.push(...await walk(f.id,f.name,t,'',true))}}let seen=new Set(out.map(t=>t.sourceId).filter(Boolean));for(let s of sourceList){try{for(let t of await walk(s.id,s.name,s.type||'sfx'))if(!seen.has(t.id))out.push(t)}catch(e){sourceErrors.push(s.name+': '+e.message);console.warn('Fonte indisponível',s.name,e.message)}}if(generation!==sessionGeneration||!token)throw Error('Sessão alterada.');tracks=[...new Map(out.map(t=>[t.id,t])).values()];loaded=Boolean(root||sourceList.length)}
let deltaGeneration=-1,deltaCursor='',deltaFolders=new Map(),deltaParents=new Map(),deltaActive=false;
async function deltaList(id){if(!deltaActive)return list(qstr(id)+' in parents');if(deltaFolders.has(id))return deltaFolders.get(id);const generation=sessionGeneration,rows=await list(qstr(id)+' in parents');if(generation!==sessionGeneration)throw Error('Sessão alterada.');deltaFolders.set(id,rows);for(const f of rows){if(!deltaParents.has(f.id))deltaParents.set(f.id,new Set());deltaParents.get(f.id).add(id)}return rows}
async function prepareDelta(generation){if(deltaGeneration!==generation){deltaGeneration=generation;deltaCursor='';deltaFolders.clear();deltaParents.clear()}if(!deltaCursor){deltaFolders.clear();deltaParents.clear();const j=await json(API+'/changes/startPageToken?supportsAllDrives=true');return {cursor:j.startPageToken,changed:true,profiles:true}}let p=deltaCursor,changed=false,profiles=false;do{const u=new URL(API+'/changes');u.search=new URLSearchParams({pageToken:p,pageSize:'1000',supportsAllDrives:'true',includeItemsFromAllDrives:'true',fields:'nextPageToken,newStartPageToken,changes(fileId,removed,file(id,name,mimeType,parents,trashed))'});const j=await json(u);if(generation!==sessionGeneration)throw Error('Sessão alterada.');for(const c of j.changes||[]){const known=deltaParents.get(c.fileId)||new Set(),parents=new Set([...known,...(c.file?.parents||[])]);if(c.file?.mimeType===folderMime||deltaFolders.has(c.fileId)){deltaFolders.clear();deltaParents.clear();changed=true;profiles=true;continue}for(const id of parents)if(deltaFolders.has(id)){deltaFolders.delete(id);changed=true}if(/^smart-profile-v5-/.test(c.file?.name||'')||(!c.file&&known.size))profiles=true;deltaParents.delete(c.fileId)}if(j.newStartPageToken)return {cursor:j.newStartPageToken,changed,profiles};p=j.nextPageToken;if(!p)throw Error('Cursor de alterações ausente')}while(p)}
const originalRefresh=refresh;let refreshFlight=null,refreshGeneration=-1;
function catalogSignature(list){return JSON.stringify(list.map(t=>[t.id,JSON.stringify(t)]).sort((a,b)=>a[0].localeCompare(b[0])))}
function patchChildren(host,html){const template=document.createElement('template');template.innerHTML=html;const key=n=>n.nodeType===1?(n.id||n.dataset.folder&&'f:'+n.dataset.folder||n.dataset.group&&'g:'+n.dataset.group||n.querySelector(':scope > [data-play]')?.dataset.play||n.dataset.hfeatured||''):'';function sync(a,b){if(a.nodeType!==b.nodeType||a.nodeName!==b.nodeName){a.replaceWith(b);return}if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}if(a.tagName==='CANVAS')return;if(a.isEqualNode(b))return;for(const x of [...a.attributes])if(!b.hasAttribute(x.name))a.removeAttribute(x.name);for(const x of b.attributes)if(a.getAttribute(x.name)!==x.value)a.setAttribute(x.name,x.value);merge(a,b)}function merge(a,b){const desired=[...b.childNodes];for(let i=0;i<desired.length;i++){const n=desired[i],k=key(n);let old=a.childNodes[i];if(k&&(!old||key(old)!==k)){const match=[...a.childNodes].slice(i+1).find(x=>key(x)===k);if(match){a.insertBefore(match,old||null);old=match}else{a.insertBefore(n,old||null);continue}}if(old)sync(old,n);else a.append(n)}while(a.childNodes.length>desired.length)a.lastChild.remove()}merge(host,template.content)}
function updateCatalogView(){bindRenameLibrary();const main=$('#main'),shell=$('.shell'),y=window.scrollY,sy=shell.scrollTop;if(page==='lib'&&$('#results'))results(true);else if(page==='home'){const [sfx,music,n,bytes]=counts();const temp=document.createElement('template');temp.innerHTML=editorialHome(sfx,music,n,bytes);for(const sel of ['.editorial-metrics','.editorial-status']){const old=main.querySelector(sel),next=temp.content.querySelector(sel);if(old&&next)patchChildren(old,next.innerHTML)}const grid=main.querySelector('.poster-worlds');if(grid){const t=document.createElement('template');t.innerHTML=posterWorlds(items().filter(t=>t.type==='sfx'));patchChildren(grid,t.content.firstElementChild.innerHTML);bindTiles()}}else if(page==='manage')renderManagement(true);shell.scrollTop=sy;if(window.scrollY!==y)window.scrollTo(0,y)}
refresh=async function(){const generation=sessionGeneration;if(refreshFlight&&refreshGeneration===generation)return refreshFlight;const initial=posterPhase()!=='live',before=catalogSignature(tracks),previous=tracks,oldRoot=root,oldLoaded=loaded;refreshGeneration=generation;const task=(async()=>{if(initial){posterLoad='loading';render()}try{let delta;try{delta=await prepareDelta(generation)}catch(e){if(generation!==sessionGeneration)return;deltaCursor='';deltaFolders.clear();deltaParents.clear();delta={changed:true,profiles:true,cursor:''};console.warn('Sincronização completa de segurança',e.message)}if(generation!==sessionGeneration)return;deltaActive=true;try{if(initial||delta.changed||!deltaCursor)await originalRefresh()}finally{deltaActive=false}if(generation!==sessionGeneration)return;if(initial||delta.profiles||delta.changed)await loadProfiles(root,generation);if(generation===sessionGeneration)deltaCursor=delta.cursor;if(generation!==sessionGeneration)return;posterLoad='ready';if(initial)render();else if(before!==catalogSignature(tracks))updateCatalogView()}catch(e){if(generation===sessionGeneration){if(initial){posterLoad='error';render()}else{tracks=previous;root=oldRoot;loaded=oldLoaded;posterLoad='ready';console.warn('Sincronização adiada',e.message)}}if(initial)throw e}})();refreshFlight=task;try{return await task}finally{if(refreshFlight===task)refreshFlight=null}};

const originalNameLabel='Samuka — nome original: ';
const audioSources=['electric guitar','acoustic guitar','grand piano','piano','violin','cello','guitar','bass','synth','strings','drums','voice','metal','wood','glass','air'];
const audioActions=['riser','whoosh','swipe','sweep','impact','hit','click','clap','transition','ambience','texture','pop','snap','ping'];
function compactAudioTitle(title){
 const words=title.toLowerCase().replace(/\blower[ -]pitched\b/g,'low').replace(/\breversed\b/g,'reverse')
  .replace(/\b(?:version|variation|take|v)[ -]*(\d{1,3})\b/g,(_,n)=>n.padStart(2,'0'))
  .split(/[\s,;|]+/).filter(Boolean);
 const has=word=>word.split(' ').every(part=>words.includes(part));
 const pick=options=>options.find(has);
 const action=pick(audioActions),source=pick(audioSources);
 if(!action||(!source&&words.some(word=>!/^[a-z0-9-]+$/.test(word))))return title;
 const motion=pick(['reverse','fast','slow','rising','falling']);
 const length=pick(['short','medium','long']);
 const tone=pick(['dark','bright','warm','soft','sharp','dry','wet']);
 const pitch=pick(['low','high','deep']);
 const variation=words.findLast(word=>/^\d{1,3}$/.test(word));
 if(source)return [tone,motion,source,action,length,pitch==='deep'&&tone==='dark'?null:pitch,variation].filter(Boolean).join(' ');
 const supplemental=words.filter(word=>![action,motion,length,tone,pitch,variation].includes(word)
  &&!['cinematic','effect','effects','sound','design','audio','dramatic','professional','version','final'].includes(word));
 return [...new Set([tone,motion,...supplemental.slice(0,3),action,length,pitch,variation].filter(Boolean))].join(' ');
}
function originalAudioName(file){
 const line=file.description?.split(/\r?\n/).find(line=>line.startsWith(originalNameLabel));
 return line?.slice(originalNameLabel.length).trim()||file.name;
}
function cleanAudioFilename(name,sourceName=name){
 const dot=name.lastIndexOf('.');
 if(dot<=0)return name;
 const extension=name.slice(dot);
 const original=sourceName.toLowerCase().endsWith(extension.toLowerCase())?sourceName.slice(0,-extension.length):name.slice(0,dot);
 let title=original.trim(),previous;
 do{
  previous=title;
  title=title.replace(/\([^()]*\)|\[[^\[\]]*\]|\{[^{}]*\}/g,' ').trim();
 }while(title!==previous);
 const outerQuote=title.match(/^(?:"([^"]+)"|“([^”]+)”|«([^»]+)»|'([^']+)')$/);
 if(outerQuote)title=outerQuote.slice(1).find(Boolean);
 else title=title.replace(/"[^"]*"|“[^”]*”|«[^»]*»|‘[^’]*’|(?<![\p{L}\p{N}])'[^']*'(?![\p{L}\p{N}])/gu,' ');
 title=title.replace(/_/g,' ');
 const stockPrefix=/^\s*(?:zap[ -]*splat|free[ -]*sound|pixabay|artlist|epidemic sound)\b[\s_.–—:-]*/i;
 const stock=stockPrefix.test(title);
 if(stock)title=title.replace(stockPrefix,'').replace(/\b(?:sound design|sound effects?|stock audio)\b/gi,' ').replace(/[\s_-]+\d{5,}\s*$/,'');
 const horizon=stock&&title.trim().match(/^cinematic horizon wondrous epic musical texture landscape\s+(.+)$/i);
 if(horizon)title='Horizon – '+horizon[1].replace(/\b(?:magnificent|beautiful)\b/gi,' ');
 else if(stock||title.trim().split(/\s+/).length>10){
  title=title.replace(/\b(?:final version|professional quality|high quality|sound effects?|sound design|background music|stock audio)\b/gi,' ');
 }
 title=title.replace(/\b(?:royalty[ -]+free|copyright[ -]+free|no copyright|free download|free music|free sound effects?|download now|byeditorpro)\b/gi,' ');
 title=title.replace(/^\s*free\s*[-–—:|]\s*|\s*[-–—:|]\s*free\s*$/gi,' ');
 title=title.replace(/\s+/g,' ').replace(/^[\s|–—:;_-]+|[\s|–—:;_-]+$/g,'');
 if(!horizon&&(stock||title.split(/\s+/).length>=8))title=compactAudioTitle(title);
 if(stock)title=title.replace(/(^|[\s-])([a-z])/g,(_,space,letter)=>space+letter.toUpperCase());
 return /[\p{L}\p{N}]/u.test(title)?title+extension:name;
}
function renameFolderTracks(all=false){
 if(!token||!loaded||(!all&&(!folder||category)))return [];
 return tracks.filter(t=>t.owned&&t.parentId&&(all||t.type===type&&t.collection===folder&&(!subpath||t.path===subpath||t.path.startsWith(subpath+'/'))));
}
function renameLibraryButton(){
 return renameFolderTracks(true).some(t=>t.canRename)?'<button id="renameLibrary" class="ghost">Revisar nomes do acervo</button>':'';
}
function bindRenameLibrary(){
 const host=$('.libraryhead');
 if(!host)return;
 if(!renameLibraryButton()){$('#renameLibrary')?.remove();return}
 if(!$('#renameLibrary'))$('#refreshLibrary').insertAdjacentHTML('beforebegin',renameLibraryButton());
 $('#renameLibrary').onclick=()=>reviewFolderNames(true);
}
function renameFolderButton(){
 return renameFolderTracks().some(t=>t.canRename)?'<button class="ghost" id="renameFolder">Revisar nomes da pasta</button>':'';
}
function bindRenameFolder(host){
 const button=host.querySelector('#renameFolder');
 if(button)button.onclick=()=>reviewFolderNames();
}
function renameKey(name){return name.normalize('NFC').toLocaleLowerCase('pt-BR')}
function proposedFolderNames(files,tracksInFolder){
 const eligible=new Map(tracksInFolder.filter(t=>t.canRename).map(t=>[t.id,t]));
 const occupied=new Set(files.map(f=>renameKey(f.name))),claimed=new Set();
 const changes=[];
 for(const file of files){
  if(!eligible.has(file.id)||!file.capabilities?.canRename)continue;
  const original=originalAudioName(file),name=cleanAudioFilename(file.name,original),key=renameKey(name);
  if(name===file.name)continue;
  const conflict=(key!==renameKey(file.name)&&occupied.has(key))||claimed.has(key);
  claimed.add(key);
  const {parentId:parent,collection,path,type:library}=eligible.get(file.id);
  changes.push({id:file.id,before:file.name,original,name,conflict,parent,location:[library==='music'?'Trilhas Sonoras':'Efeitos Sonoros',collection,path].filter(Boolean).join(' › ')});
 }
 return changes;
}
async function reviewFolderNames(all=false){
 if(busy)return;
 const selected=renameFolderTracks(all),generation=sessionGeneration;
 const label=all?'Trilhas Sonoras e Efeitos Sonoros':[folder,subpath].filter(Boolean).join(' › ');
 if(!selected.some(t=>t.canRename))return;
 const groups=new Map();
 for(const track of selected){
  if(!groups.has(track.parentId))groups.set(track.parentId,[]);
  groups.get(track.parentId).push(track);
 }
 busy=true;
 try{
  const changes=[];
  for(const [parent,group] of groups){
   if(generation!==sessionGeneration)return;
   const files=await list(qstr(parent)+' in parents',FIELDS+',description');
   changes.push(...proposedFolderNames(files,group));
  }
  if(generation!==sessionGeneration)return;
  modal(`<div class="row between"><h2>Revisar nomes ${all?'do acervo':'da pasta'}</h2><button data-close>Fechar</button></div><p>${esc(label)}</p><p class="muted">Inclui arquivos já renomeados. As sugestões usam o nome original quando ele está registrado.</p><div class="list rename-preview">${changes.map((c,i)=>`<label class="manage-log row"><input type="checkbox" data-rename-index="${i}" ${c.conflict?'disabled':'checked'}><span><small>${esc(c.location)}</small><br><small>${esc(c.before)}</small><br>${c.original!==c.before?`<small>Original · ${esc(c.original)}</small><br>`:''}<strong>${esc(c.name)}</strong>${c.conflict?'<br><small>Nome em uso nesta pasta</small>':''}</span></label>`).join('')||'<p class="notice">Nenhum nome precisa dessa limpeza.</p>'}</div>${changes.some(c=>!c.conflict)?'<button class="primary" id="applyFolderNames">Aplicar nomes selecionados</button>':''}<p id="renameStatus" role="status"></p>`);
  const apply=$('#applyFolderNames');
  if(apply)apply.onclick=()=>applyFolderNames(changes,generation);
 }catch(e){error(e)}
 finally{busy=false}
}
async function applyFolderNames(changes,generation){
 if(busy||generation!==sessionGeneration)return;
 const dialog=$('#modal'),status=$('#renameStatus'),apply=$('#applyFolderNames');
 const checked=[...dialog.querySelectorAll('[data-rename-index]:checked:not(:disabled)')].map(input=>Number(input.dataset.renameIndex));
 if(!checked.length){status.textContent='Selecione pelo menos um arquivo.';return}
 busy=true;apply.disabled=true;dialog.oncancel=e=>e.preventDefault();
 const controls=dialog.querySelectorAll('input,button');
 controls.forEach(control=>control.disabled=true);
 let renamed=0;
 const failures=[];
 try{
  for(const i of checked){
   const change=changes[i],parent=change.parent;
   status.textContent=`Renomeando ${renamed+failures.length+1} de ${checked.length}…`;
   try{
    if(generation!==sessionGeneration)throw Error('Sessão alterada.');
    const endpoint=API+'/files/'+encodeURIComponent(change.id);
    const item=await json(endpoint+'?fields=name,description,parents,trashed,capabilities(canRename)&supportsAllDrives=true',{cache:'no-store'});
    if(item.trashed||item.name!==change.before||!item.parents?.includes(parent)||!item.capabilities?.canRename)throw Error('O arquivo mudou desde a prévia.');
    const siblings=await list(qstr(parent)+' in parents');
    if(siblings.some(f=>f.id!==change.id&&renameKey(f.name)===renameKey(change.name)))throw Error('O novo nome já está em uso.');
    const note=item.description||'';
    const description=note.split('\n').some(line=>line.startsWith(originalNameLabel))?note:[note,originalNameLabel+change.before].filter(Boolean).join('\n');
    const updated=await json(endpoint+'?fields=id,name&supportsAllDrives=true',{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:change.name,description})});
    if(updated.id!==change.id||updated.name!==change.name)throw Error('O Drive ainda não confirmou a alteração.');
    renamed++;
    for(const track of tracks)if(track.id===change.id){track.original=updated.name;track.name=clean(updated.name)}
    deltaFolders.delete(parent);
    dialog.querySelector(`[data-rename-index="${i}"]`).checked=false;
   }catch(e){
    failures.push(change.before+' · '+e.message);
    if(generation!==sessionGeneration)break;
   }
  }
  if(renamed&&generation===sessionGeneration){
   updateCatalogView();
   deltaCursor='';
   await refresh();
  }
 }catch(e){failures.push('Atualização do catálogo · '+e.message)}
 finally{
  status.textContent=`${renamed} de ${checked.length} nomes atualizados.`;
  if(failures.length){
   const list=document.createElement('ul');
   for(const failure of failures){const li=document.createElement('li');li.textContent=failure;list.append(li)}
   status.after(list);
  }
  dialog.querySelector('[data-close]').disabled=false;
  dialog.oncancel=null;busy=false;
 }
}

function parseSource(s){let m=String(s).trim().match(/(?:\/folders\/)([A-Za-z0-9_-]+)/);if(!m)throw Error('Link de pasta inválido');return m[1]}
// Drive folders are sources, not collections. All imports go to the same inbox.
const smartImportExt=/\.(mp3|wav|m4a|flac|ogg|aac|aiff|aif|opus|wma|zip)$/i;
function smartImportHash(f){const h=String(f.md5Checksum||f.md5||'').toLowerCase();return /^[a-f0-9]{32}$/.test(h)?h:''}
function smartImportName(name,occupied,id){
 let ext=name.match(smartImportExt)?.[0];if(!ext)throw Error('Formato não reconhecido.');
 let stem=name.slice(0,-ext.length).replace(/[<>:"/\\|?*\x00-\x1f]/g,' ').trim().replace(/[. ]+$/,'');
 if(!stem||/^(con|prn|aux|nul|com[1-9]|lpt[1-9])(?:\.|$)/i.test(stem))stem='Audio '+String(id).slice(-12);
 stem=stem.slice(0,180-ext.length).trim();let out=stem+ext;
 if(!occupied.has(out.toLowerCase()))return out;
 const suffix=' ('+String(id).replace(/[^A-Za-z0-9_-]/g,'').slice(-12)+')';
 out=stem+suffix+ext;let n=1;while(occupied.has(out.toLowerCase()))out=stem+' ('+String(id).slice(-12)+'-'+n+++')'+ext;
 return out;
}
async function smartDriveFiles(id,seen,blocked,check){
 check();if(blocked.has(id)||seen.has(id))return [];seen.add(id);
 const all=[];for(const f of await list(qstr(id)+' in parents')){
 check();if(f.mimeType===folderMime)all.push(...await smartDriveFiles(f.id,seen,blocked,check));
 else if(f.mimeType!=='application/vnd.google-apps.shortcut'&&smartImportExt.test(f.name||'')&&!f.name.startsWith('._'))all.push(f);
 }return all;
}
const batchPrefix='smart-import-batch-v1-',driveUpload='https://www.googleapis.com/upload/drive/v3/files';
let batchSummaries=new Map(),batchLastList=0;
const cancelledBatches=new Map();
function batchSummary(batch){
 const totals={transferred:0,duplicate:0,failed:0,pending:0};
 for(const item of batch.items)totals[item.transfer]++;
 return {id:batch.id,label:batch.label,source:batch.source,total:batch.items.length,...totals};
}
async function storeBatch(batch,folder){
 const summary=batchSummary(batch),boundary='samuka_'+crypto.randomUUID();
 const metadata={description:JSON.stringify(summary)};
 if(!batch.fileId)Object.assign(metadata,{name:batchPrefix+batch.id+'.json',parents:[folder],mimeType:'application/json'});
 const {fileId,...manifest}=batch;
 const body=['--'+boundary,'Content-Type: application/json; charset=UTF-8','',JSON.stringify(metadata),'--'+boundary,'Content-Type: application/json; charset=UTF-8','',JSON.stringify(manifest),'--'+boundary+'--',''].join('\r\n');
 const item=await json(driveUpload+(fileId?'/'+encodeURIComponent(fileId):'')+'?uploadType=multipart&fields=id&supportsAllDrives=true',{
  method:fileId?'PATCH':'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body
 });
 if(!item.id)throw Error('Manifesto do lote ainda não confirmado pelo Drive.');
 batch.fileId=item.id;
 batchSummaries.set(batch.id,summary);
 if(page==='manage')renderManagement(true);
}
async function readBatchSummaries(folder,generation,duringImport=false){
 if(!folder||!duringImport&&Date.now()-batchLastList<12000)return;
 batchLastList=Date.now();
 const result=new Map(),commands=new Map();
 let cursor='';
 do{
  const params=new URLSearchParams({q:'trashed=false and '+qstr(folder)+' in parents and (name contains '+qstr(batchPrefix)+' or name contains '+qstr('smart-batch-control-')+')',fields:'nextPageToken,files(name,description)',pageSize:'1000',...(cursor?{pageToken:cursor}:{})});
  const data=await json(API+'/files?'+params,{cache:'no-store'});
  for(const file of data.files||[]){
   const command=/^smart-batch-control-([0-9a-f-]{36})-(\d{13}-[0-9a-f]{8})-(pause|resume|retry|cancel)$/.exec(file.name);
   if(command){
    const [,id,stamp,action]=command;
    if(stamp>(commands.get(id)?.stamp||''))commands.set(id,{stamp,action});
    continue;
   }
   try{
    const summary=JSON.parse(file.description);
    const counts=[summary.transferred,summary.duplicate,summary.failed,summary.pending];
    if(file.name===batchPrefix+summary.id+'.json'&&typeof summary.label==='string'&&counts.every(n=>Number.isSafeInteger(n)&&n>=0)&&counts.reduce((sum,n)=>sum+n,0)===summary.total)result.set(summary.id,summary);
   }catch{}
  }
  cursor=data.nextPageToken||'';
 }while(cursor);
 if(generation!==sessionGeneration||busy&&!duringImport)return;
 for(const [id,command] of commands)if(command.action==='cancel')cancelledBatches.set(id,command.stamp);
 batchSummaries=result;batchLastList=Date.now();
}
function batchPercent(done,total){
 return (total?Math.round(done/total*1000)/10:0).toLocaleString('pt-BR')+'%';
}
const batchControlPending=new Map(),batchControlStamps=new Map();
async function controlBatch(id,action){
 if(!/^[0-9a-f-]{36}$/.test(id)||!['pause','resume','retry','cancel'].includes(action))return;
 if(action==='cancel'&&!confirm('Cancelar este lote e retirá-lo da fila? Os arquivos já copiados e os resultados do lote serão preservados no Drive.'))return;
 const generation=sessionGeneration;
 const directory=managementLocator?.dir;
 if(!directory)return;
 if(batchControlPending.get(id)===action)return;
 batchControlPending.set(id,action);renderManagement(true);
 try{
  const stamp=Date.now()+'-'+crypto.randomUUID().slice(0,8);
  batchControlStamps.set(id,stamp);
  await json(API+'/files?fields=id&supportsAllDrives=true',{
   method:'POST',headers:{'Content-Type':'application/json'},
   body:JSON.stringify({name:'smart-batch-control-'+id+'-'+stamp+'-'+action,parents:[directory],mimeType:'application/octet-stream'})
  });
  if(generation===sessionGeneration){
   if(action==='cancel'){cancelledBatches.set(id,stamp);batchControlPending.delete(id);batchControlStamps.delete(id)}
   renderManagement(true);scheduleManagement(0);
  }
 }catch(e){
  if(generation===sessionGeneration){batchControlPending.delete(id);batchControlStamps.delete(id);renderManagement(true);error(e)}
 }
}
function transferCenterHTML(){
 const reports=managementData?.batches||{};
 const cards=[...batchSummaries.values()].reverse().filter(b=>!cancelledBatches.has(b.id)&&reports[b.id]?.lastControl?.action!=='cancel').map(b=>{
  const detail=b.transferred+'/'+b.total+' transferidos ('+batchPercent(b.transferred,b.total)+') · '+b.duplicate+' duplicados · '+b.failed+' falhas · '+b.pending+' pendentes';
  const report=Object.hasOwn(reports,b.id)?reports[b.id]:null;
  const valid=report&&[report.analyzed,report.corrected,report.uncertain,report.failed].every(n=>Number.isSafeInteger(n)&&n>=0&&n<=b.total)&&report.corrected<=report.analyzed;
  const intelligence=valid?`<progress aria-label="Análise do lote" max="${b.total||1}" value="${report.analyzed}"></progress><small>${report.analyzed}/${b.total} analisados (${batchPercent(report.analyzed,b.total)}) · ${report.corrected}/${b.total} verificados · ${report.uncertain} incertos · ${report.failed} falhas na análise</small>`:'<small>'+(managementData&&!managementData.workerVersion?'Worker antigo conectado. Use o CMD V5.3 para acompanhar a análise do lote.':'Aguardando análise do Worker')+'</small>';
  const complete=b.duplicate===b.total||valid&&report.corrected+b.duplicate===b.total;
  const pending=batchControlPending.get(b.id);
  const status=complete?'Concluído':pending==='pause'?'Pausa solicitada':pending==='resume'?'Retomada solicitada':pending==='retry'?'Nova tentativa solicitada':report?.paused?'Análise pausada':'Com etapas pendentes';
  const progress=managementData?.progress;
  const current=progress?.batchId===b.id&&progress.phase==='import'&&!report?.paused&&progress.current
   ?`<small>${esc(progress.step||'Em análise')} · ${esc(progress.current)}</small>`:'';
  const command=pending==='pause'||report?.paused&&pending!=='resume'?'resume':'pause';
  const compatible=typeof report?.paused==='boolean'||/^5\.(?:[5-9]|\d{2,})$/.test(managementData?.workerVersion||'');
  const actions=complete?'':`<div class="row">${compatible?`<button data-batch-command="${command}" data-batch-id="${esc(b.id)}">${command==='resume'?'Retomar análise':'Pausar após o arquivo atual'}</button>`:''}${report?.failed&&!report.paused?`<button data-batch-command="retry" data-batch-id="${esc(b.id)}" ${pending==='retry'?'disabled':''}>Tentar falhas de novo</button>`:''}<button data-batch-command="cancel" data-batch-id="${esc(b.id)}" ${pending==='cancel'?'disabled':''}>Cancelar e retirar da fila</button></div>`;


  return `<article class="manage-log" id="batch-${esc(b.id)}"><div class="row between"><strong>${esc(b.label)}</strong><small>${status}</small></div><progress aria-label="Transferência do lote" max="${b.total||1}" value="${b.transferred}"></progress><small>${detail}</small>${intelligence}${current}${actions}</article>`;
 }).join('');
 return `<section id="transfer-center"><h3>Transfer Center</h3>${cards||'<p class="muted">Nenhum lote registrado.</p>'}</section>`;
}
function makeBatch(label,files,source){
 return {version:1,id:crypto.randomUUID(),createdAt:new Date().toISOString(),label,source,items:files.map(f=>({id:source==='local'?crypto.randomUUID():f.id,name:f.name,size:Number(f.size)||0,transfer:'pending'}))};
}
function batchFileProperties(batch,item){return {sslBatch:batch.id,sslBatchItem:item.id}}
function importDialog(){modal(`<div class="row between"><h2>Novo acervo.</h2><button data-close aria-label="Fechar janela"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 6 12 12M18 6 6 18"/></svg></button></div><p class="muted">Importe áudios de pastas do Drive, do dispositivo ou de arquivos ZIP. As pastas de origem não serão copiadas: o Worker classifica cada áudio e cria as categorias corretas.</p><label>Link de uma pasta do Drive</label><input id="folderLink" placeholder="https://drive.google.com/drive/folders/…"><label>Arquivo de fontes (JSON privado, opcional)</label><input type="file" id="sourcesFile" accept=".json,application/json"><label>Áudios ou ZIP do dispositivo</label><p class="muted">Até 500 MiB por arquivo. Não é necessário escolher música ou efeito.</p><input id="localFiles" type="file" accept="audio/*,.mp3,.wav,.m4a,.flac,.ogg,.aac,.aiff,.aif,.opus,.wma,.zip,application/zip" multiple><label><input id="permit" type="checkbox" style="width:auto"> Tenho autorização para conservar e utilizar estes arquivos.</label><div class="row"><button id="upload" class="primary">Importação inteligente</button></div><progress id="importTransferBar" aria-label="Arquivos transferidos no lote" style="width:100%" hidden></progress><p id="transferTotal" class="muted"></p><p id="progress" role="status" class="muted"></p><button id="cancel" hidden>Parar após arquivo atual</button>`);let cancel=false;$('#cancel').onclick=()=>{cancel=true;progress('Cancelamento solicitado…')};const progress=s=>{const p=$('#progress');if(p)p.textContent=s};
 $('#upload').onclick=async()=>{if(busy)return;if(!token){progress('Conecte o Drive primeiro.');return}if(!$('#permit').checked){progress('Confirme a autorização.');return}
 const generation=sessionGeneration,check=()=>{if(generation!==sessionGeneration||!token)throw Error('Sessão alterada. Reconecte o Drive.');};
 const showTransfer=batch=>{
  const bar=$('#importTransferBar'),summary=batchSummary(batch);
  bar.hidden=false;bar.max=summary.total||1;bar.value=summary.transferred;
  $('#transferTotal').textContent=`${summary.label} · ${summary.transferred}/${summary.total} enviados (${batchPercent(summary.transferred,summary.total)}) · ${summary.pending} aguardando · ${summary.duplicate} duplicados · ${summary.failed} falhas`;
 };
 busy=true;cancel=false;$('#importTransferBar').hidden=true;$('#transferTotal').textContent='';const m=$('#modal');m.oncancel=e=>e.preventDefault();m.querySelectorAll('button').forEach(b=>b.disabled=b.id!=='cancel');$('#cancel').hidden=false;
 let done=0,fail=0,skip=0;
 try{
  const selected=[],manifest=$('#sourcesFile').files[0],link=$('#folderLink').value.trim(),local=[...$('#localFiles').files];
  if(manifest){const a=JSON.parse(await manifest.text());if(!Array.isArray(a)||!a.every(x=>x&&typeof x.id==='string'&&/^[\w-]+$/.test(x.id)))throw Error('JSON de fontes inválido.');selected.push(...a.map(x=>x.id))}
  if(link)selected.push(parseSource(link));
  if(!selected.length&&!local.length)throw Error('Selecione uma pasta, áudios ou ZIPs.');
  check();progress('Preparando entrada inteligente…');root=await ensureFolder('root','Samuka Sound Library');const music=await ensureFolder(root,'Music Library'),effects=await ensureFolder(root,'Sound Effects');await ensureFolder(music,'Cinematic');const inbox=await ensureFolder(root,'A classificar'),legacy=await ensureFolder(music,'A classificar',false),management=await ensureFolder(root,'Gerenciamento');
  const blocked=new Set([root,music,effects,inbox,legacy,management].filter(Boolean));
  // Sources explicitly selected for import should not appear as virtual collections.
  sourceList=sourceList.filter(x=>!selected.includes(x.id));await refresh();check();
  const entries=(await Promise.all([inbox,legacy].filter(Boolean).map(id=>list(qstr(id)+' in parents')))).flat();
  const staging=entries.filter(f=>f.mimeType===folderMime&&/^Lote [0-9a-f-]{36}$/.test(f.name));
  for(const f of staging)blocked.add(f.id);
  const pending=[...entries,...(await Promise.all(staging.map(f=>list(qstr(f.id)+' in parents')))).flat()].filter(f=>f.mimeType!==folderMime),owned=tracks.filter(t=>t.owned),knownIds=new Set([...owned.flatMap(t=>[t.id,t.sourceId]),...pending.flatMap(f=>[f.id,f.appProperties?.sslSource])].filter(Boolean)),hashes=new Set([...owned,...pending].map(smartImportHash).filter(Boolean)),occupied=new Set(pending.map(f=>String(f.name).toLowerCase()));
  const imports=[];
  for(const id of new Set(selected)){
   check();if(cancel)break;
   if(blocked.has(id))throw Error('Selecione uma pasta de origem fora das bibliotecas gerenciadas.');
   const meta=await json(API+'/files/'+encodeURIComponent(id)+'?fields=id,name,mimeType&supportsAllDrives=true');
   if(meta.mimeType!==folderMime)throw Error('A fonte precisa ser uma pasta.');
   await readBatchSummaries(management, generation, true);
   if([...batchSummaries.values()].some(batch=>batch.source===id&&batch.pending>0&&!cancelledBatches.has(batch.id)))throw Error('Esta pasta já tem um lote com transferência pendente. Confira o Transfer Center antes de importar novamente.');
   const files=await smartDriveFiles(id,new Set(),blocked,check);
   if(files.length)imports.push({files,batch:makeBatch(meta.name,files,id)});
  }
  if(!cancel&&local.length)imports.push({files:local,batch:makeBatch('Arquivos do dispositivo',local,'local')});
  for(const {batch} of imports){
   if(cancel)break;
   check();batch.inbox=await ensureFolder(inbox,'Lote '+batch.id);
   await storeBatch(batch,management);
  }
  for(const {files,batch} of imports){
   if(cancel)break;
   showTransfer(batch);let lastStore=0;
   for(const [index,f] of files.entries()){
    if(cancel)break;
    check();
    const item=batch.items[index],properties=batchFileProperties(batch,item),hash=smartImportHash(f);
    let fatal=null;
    try{
     if(batch.source!=='local'&&(knownIds.has(f.id)||(hash&&hashes.has(hash)))){
      item.transfer='duplicate';skip++;
     }else{
      if(!smartImportExt.test(f.name)||f.name.startsWith('._'))throw Error('Formato não reconhecido.');
      if(!Number(f.size)||Number(f.size)>500*1024*1024)throw Error('Limite de 500 MiB por arquivo.');
      let copied;
      if(batch.source==='local'){
       if(/[<>:"/\\|?*\x00-\x1f]/.test(f.name)||f.name.length>200)throw Error('Nome inválido.');
       const name=smartImportName(f.name,occupied,item.id);
       copied=await smartUpload(f,batch.inbox,name,p=>progress(batch.label+' · '+f.name+' · '+p+'% enviado'),properties);
      }else{
       if(f.capabilities?.canCopy===false)throw Error('Cópia não permitida.');
       const name=smartImportName(f.name,occupied,f.id);
       progress('Copiando '+f.name+' para análise…');
       copied=await json(API+'/files/'+encodeURIComponent(f.id)+'/copy?supportsAllDrives=true&fields=id,name,parents,size,md5Checksum',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,parents:[batch.inbox],properties,appProperties:{sslSource:f.id,sslSmartImport:'1'}})});
       if(!copied.id||!copied.parents?.includes(batch.inbox)||Number(copied.size)!==Number(f.size)||(hash&&smartImportHash(copied)!==hash))throw Error('A cópia ainda não pôde ser confirmada.');
       knownIds.add(f.id);knownIds.add(copied.id);if(hash)hashes.add(hash);
      }
      check();
      occupied.add(copied.name.toLowerCase());item.driveId=copied.id;item.transfer='transferred';done++;
     }
    }catch(e){
     item.transfer='failed';item.error=e.message;fail++;
     if(/Sessão|HTTP 401|HTTP 429|HTTP 5\d\d/.test(e.message))fatal=e;
    }
    check();if(fatal||cancel||index===files.length-1||Date.now()-lastStore>=6000){lastStore=Date.now();await storeBatch(batch,management)}
    showTransfer(batch);
    if(fatal)throw fatal;
    if(!cancel)progress('Transferência confirmada pelo Drive.');
   }
  }
  smartLastSignature=null;await refresh();progress((cancel?'Interrompido. ':'')+done+' enviados para A classificar · '+skip+' já existentes · '+fail+' falhas. O Worker organiza os áudios e atualiza o catálogo automaticamente.');
 }catch(e){progress(e.message+' · '+done+' enviados · '+skip+' ignorados · '+fail+' falhas.')}
 finally{busy=false;m.oncancel=null;m.querySelectorAll('button').forEach(b=>b.disabled=false);if($('#cancel'))$('#cancel').hidden=true}
 };
}

async function smartUpload(file,parent,name,onProgress,properties){
 const generation=sessionGeneration,activeToken=token,mime=file.name.toLowerCase().endsWith('.zip')?'application/zip':file.type||'application/octet-stream';
 const initial=await req('https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,name,size,md5Checksum',{method:'POST',headers:{'Content-Type':'application/json; charset=UTF-8','X-Upload-Content-Type':mime,'X-Upload-Content-Length':String(file.size)},body:JSON.stringify({name,parents:[parent],mimeType:mime,properties,appProperties:{sslSmartImport:'1'}})});
 const location=initial.headers.get('Location');if(!location)throw Error('Drive não forneceu a sessão de upload.');const url=new URL(location);if(url.protocol!=='https:'||!['www.googleapis.com','content.googleapis.com'].includes(url.hostname)||!url.pathname.startsWith('/upload/drive/'))throw Error('Sessão de upload inválida.');
 let offset=0,retries=0,checking=false;const chunk=8*1024*1024;
 while(offset<file.size||checking){if(generation!==sessionGeneration||token!==activeToken||Date.now()>expires-5000)throw Error('Sessão expirada. Reconecte o Drive.');const end=Math.min(offset+chunk,file.size);let res;
 try{res=await fetch(url.href,{method:'PUT',headers:{Authorization:'Bearer '+activeToken,'Content-Type':mime,'Content-Range':checking?'bytes */'+file.size:`bytes ${offset}-${end-1}/${file.size}`},body:checking?new Blob([]):file.slice(offset,end)})}catch(e){if(++retries>3)throw Error('Falha de rede no upload.');checking=true;continue}
 if(generation!==sessionGeneration)throw Error('Sessão alterada.');if(res.status===401){endSession();throw Error('Sessão expirada. Reconecte o Drive.')}
 if(res.ok){const item=await res.json();if(!item.id||item.name!==name||Number(item.size)!==file.size)throw Error('Envio não confirmado pelo Drive.');onProgress(100);return item}
 if(res.status===308){const range=res.headers.get('Range'),m=range?.match(/^bytes=0-(\d+)$/);if(!range&&!checking){if(++retries>3)throw Error('Drive não confirmou os bytes recebidos.');checking=true;continue}const next=m?Number(m[1])+1:0;if(next<0||next>file.size||(!checking&&next> end))throw Error('Resposta de upload inválida.');if(next<=offset){if(++retries>3)throw Error('Upload sem progresso.')}else retries=0;offset=next;checking=offset===file.size;onProgress(Math.min(99,Math.floor(offset/file.size*100)));continue}
 if(res.status===429||res.status>=500){if(++retries>3)throw Error('Drive temporariamente indisponível.');checking=true;await new Promise(resolve=>setTimeout(resolve,Math.min(3000,retries*700)));continue}throw Error('Drive HTTP '+res.status+' no upload.');
 }throw Error('Envio não confirmado.');
}
let smartLastSignature=null,smartPolling=false;
async function smartPoll(){if(smartPolling||!token||busy||document.hidden||$('#modal').open||posterPhase()!=='live')return;smartPolling=true;try{await refresh()}catch(e){console.warn('Sincronização indisponível',e.message)}finally{smartPolling=false}}
setInterval(smartPoll,30000);

let managementData=null,managementError='',managementRevision=null,managementBusy=false;
function managementProgressModel(data,now){
 const p=data?.progress;if(!p||typeof p!=='object')return null;
 const whole=v=>Number.isSafeInteger(v)&&v>=0?v:null,total=whole(p.total),done=whole(p.done),known=total!==null&&done!==null&&done<=total,stale=!Number.isFinite(data.updated)||now-data.updated>120||data.updated-now>60;
 const pct=known?(total===0?(p.phase==='idle'?100:0):Math.round(done*1000/total)/10):null;
 const seconds=Number.isFinite(p.etaSeconds)&&p.etaSeconds>=0?p.etaSeconds:null;
 const active=['import','audit'].includes(p.phase);
 const eta=!stale&&active&&known&&done<total?seconds:null;
 return {pct,total:known?total:null,done:known?done:null,stale,eta,phase:p.phase,step:String(p.step||''),current:String(p.current||''),uncertain:whole(p.uncertain),failed:whole(p.failed)};
}
function managementDuration(n){if(n===null)return 'Calculando…';if(n<60)return 'Menos de 1 min';const m=Math.ceil(n/60),h=Math.floor(m/60);return h?h+'h '+(m%60)+'min':m+' min'}
function managementProgressHTML(data){
 const p=managementProgressModel(data,Date.now()/1000);
 if(!p)return '<section class="manage-progress"><div class="eyebrow">PROGRESSO AUTOMÁTICO</div><p class="muted">Aguardando relatório com progresso do CMD V5.</p></section>';
 const labels={import:data.progress.batchId?'Análise do lote':'Análise de entrada individual',audit:'Revisão do acervo',idle:'Revisão do acervo',complete:'Lote concluído',preserved:'Entrada preservada'};
 const active=['import','audit'].includes(p.phase),eta=p.stale?'Relatório desatualizado':!active?'—':p.pct===100?'Conferindo / finalizando':managementDuration(p.eta);
 const finish=p.eta!==null?new Date((data.updated+p.eta)*1000).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'—';
 return `<section class="manage-progress"><div class="manage-progress-top"><div><div class="eyebrow">PROGRESSO AUTOMÁTICO</div><h3>${esc(labels[p.phase]||'Processamento')}</h3></div><strong>${p.pct===null?'—':p.pct.toLocaleString('pt-BR')+'%'}</strong></div><progress aria-label="Arquivos revisados" max="100" ${p.pct===null?'':'value="'+p.pct+'"'}></progress><div class="row between"><small>${p.total===null?'Preparando contagem…':p.done.toLocaleString('pt-BR')+' de '+p.total.toLocaleString('pt-BR')+' revisados · '+(p.total-p.done).toLocaleString('pt-BR')+' restantes'}</small><small>${esc(p.step)}</small></div><div class="manage-progress-meta"><div><span>Tempo restante estimado</span><strong>${esc(eta)}</strong></div><div><span>Conclusão estimada</span><strong>${esc(finish)}</strong></div></div>${p.current?'<div class="manage-progress-current">Arquivo: '+esc(p.current)+'</div>':''}${p.phase==='import'||p.phase==='preserved'||p.phase==='complete'?'<div class="manage-progress-current">Incerto(s): '+(p.uncertain??'—')+' · Falha(s): '+(p.failed??'—')+'</div>':''}<p class="muted ${p.stale?'manage-progress-stale':''}">${p.stale?'Sem relatório recente. O Worker pode estar ocupado ou desconectado.':active?'Estimativa baseada nos tempos observados; pode mudar. A porcentagem indica revisão, não garantia de classificação.':'Aguardando novos pedidos ou próxima revisão automática.'}</p></section>`;
}
function renderManagement(incremental=false){
 const main=$('#main'),data=managementData,rows=Array.isArray(data?.history)?data.history.slice(-150).reverse():[],count=v=>Number.isFinite(v)&&v>=0?Math.floor(v).toLocaleString('pt-BR'):'—';
 const history=rows.map(r=>`<article class="manage-log"><div class="row between"><small>${esc(String(r.status||''))}</small><small>${Number.isFinite(r.time)?esc(new Date(r.time*1000).toLocaleString('pt-BR')):''}</small></div>${r.before&&r.before!==r.after?`<div class="before">${esc(String(r.before))}</div>`:''}<strong>${esc(String(r.after||r.before||'Áudio'))}</strong><small>${esc(String(r.from||''))}</small><div class="destination">${r.to?esc(String(r.to)):''}</div><small>${esc(String(r.reason||''))}</small></article>`).join('');
 const manageHTML=`<section class="management"><div class="eyebrow">03 / SMART MANAGEMENT</div><h2>Gerenciamento.</h2><p class="muted">Seu acervo se organiza sozinho. Acompanhe as decisões do Worker, sem renomear ou mover arquivos manualmente.</p><div class="manage-pills"><span>Nome + duração + IA</span><span>Otimização de nomes</span><span>Reclassificação automática</span><span>Integridade verificada</span><span>Perfis e afinidades</span></div><div class="manage-status"><div class="manage-auto">ESTADO DO WORKER${data?.workerVersion?' · V'+esc(data.workerVersion):''}</div><p>${!token?'Conecte o Google Drive para consultar o seu acervo.':managementError?esc(managementError):!data?'Aguardando o primeiro relatório do CMD V5.':((Date.now()/1000-data.updated>120?'Comunicação desatualizada · ':'Relatório recente · ')+'Última comunicação '+esc(new Date(data.updated*1000).toLocaleString('pt-BR')))}</p>${!token?'<button id="manageConnect" class="primary">Conectar Drive</button>':''}</div>${managementProgressHTML(data)}${transferCenterHTML()}<div class="manage-grid"><div class="manage-stat"><span>Arquivos avaliados</span><strong>${count(data?.reviewed)}</strong></div><div class="manage-stat"><span>Correções de acervo</span><strong>${count(data?.changed)}</strong></div><div class="manage-stat"><span>Resultados incertos</span><strong>${count(data?.uncertain)}</strong></div></div><p class="muted">Perfis sonoros registrados: ${count(data?.profiles)}. ${profileWarning?esc(profileWarning):'As afinidades secundárias aparecem na biblioteca e na busca combinada.'}</p><h3>Histórico inteligente.</h3><p class="muted">Últimas 150 ocorrências registradas pelo Worker.</p>${history||'<p class="notice">Nenhuma alteração registrada ainda.</p>'}</section>`;
 if(incremental&&main.querySelector('.management'))patchChildren(main,manageHTML);else main.innerHTML=manageHTML;if($('#manageConnect'))$('#manageConnect').onclick=auth;
 main.querySelectorAll('[data-batch-command]').forEach(button=>button.onclick=()=>controlBatch(button.dataset.batchId,button.dataset.batchCommand));
}
let managementLocator=null,managementTimer=0,managementFailures=0;
const managementReportName='smart-management-v4.json';
async function managementReportMetadata(activeRoot){
 const generation=sessionGeneration;
 if(managementLocator?.root!==activeRoot)managementLocator={root:activeRoot,dir:'',id:''};
 const locator=managementLocator;
 if(!locator.dir)locator.dir=await ensureFolder(activeRoot,'Gerenciamento',false);
 if(!locator.dir||generation!==sessionGeneration)return null;
 if(locator.id){
  try{
   const item=await json(API+'/files/'+encodeURIComponent(locator.id)+'?fields=id,name,parents,trashed,size,version,md5Checksum&supportsAllDrives=true',{cache:'no-store'});
   if(!item.trashed&&item.name===managementReportName&&item.parents?.includes(locator.dir))return item;
  }catch(e){if(!/HTTP 404/.test(e.message))throw e}
  locator.id='';
 }
 const files=await list(qstr(locator.dir)+' in parents and name='+qstr(managementReportName));
 if(files.length>1)throw Error('Há mais de um relatório do Worker no Drive.');
 const item=files[0];
 if(item)locator.id=item.id;
 return item;
}
function scheduleManagement(delay){
 clearTimeout(managementTimer);
 if(page==='manage'&&token&&!document.hidden)managementTimer=setTimeout(pollManagement,delay);
}
async function pollManagement(){
 if(managementBusy||page!=='manage'||!token||document.hidden)return;
 if(!root){scheduleManagement(3000);return}
 managementBusy=true;
 const generation=sessionGeneration,activeRoot=root;
 try{
  const item=await managementReportMetadata(activeRoot);
  if(generation!==sessionGeneration||activeRoot!==root)return;
  const fingerprint=item&&(item.version||item.md5Checksum);
  const revision=fingerprint?item.id+':'+fingerprint:null;
  let next=managementData;
  if(!item)next=null;
  else if(!revision||revision!==managementRevision||!next){
   if(Number(item.size)>2*1024*1024)throw Error('Relatório excede o limite de leitura.');
   next=await json(API+'/files/'+encodeURIComponent(item.id)+'?alt=media&supportsAllDrives=true',{cache:'no-store'});
   if(next?.version!==4||!Array.isArray(next.history)||!Number.isFinite(next.updated))throw Error('Relatório inválido.');
  }
  if(generation!==sessionGeneration||activeRoot!==root)return;
  for(const [id,action] of batchControlPending){
   if(next?.batches?.[id]?.lastControl?.action===action&&next.batches[id].lastControl.stamp===batchControlStamps.get(id)){
    batchControlPending.delete(id);batchControlStamps.delete(id);
   }
  }
  managementData=next;managementRevision=revision;managementError='';managementFailures=0;

 }catch(e){
  if(generation===sessionGeneration){managementError=e.message;managementFailures++}
 }finally{
  if(generation===sessionGeneration&&!busy&&page==='manage'&&Date.now()-batchLastList>=12000){
   readBatchSummaries(managementLocator?.dir,generation).then(()=>{
    if(generation===sessionGeneration&&page==='manage')renderManagement(true);
   }).catch(e=>console.warn('Transfer Center:',e.message));
  }
  managementBusy=false;
  if(page==='manage'&&token&&!document.hidden){
   renderManagement(true);
   const active=['import','audit'].includes(managementData?.progress?.phase)&&Date.now()/1000-managementData?.updated<120;
   scheduleManagement(managementFailures?Math.min(30000,3000*2**managementFailures):active?1500:3000);
  }
 }
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)clearTimeout(managementTimer);else scheduleManagement(0)});



let ctx,analyser,gain,source=null,buffer=null,current=null,offset=0,started=0,playing=false,visualMode='wave',loop=false,playRequest=0,peaks=new Map(),frame=0;
function audioContext(){if(!ctx){ctx=new (window.AudioContext||window.webkitAudioContext)();analyser=ctx.createAnalyser();analyser.fftSize=512;gain=ctx.createGain();gain.connect(analyser);analyser.connect(ctx.destination)}return ctx}
async function media(t){if(!t.canDownload)throw Error('O proprietário não permite baixar este arquivo.');return req(API+'/files/'+encodeURIComponent(t.id)+'?alt=media&supportsAllDrives=true')}
async function analyzeFile(f){let c;try{c=new (window.AudioContext||window.webkitAudioContext)();let b=await c.decodeAudioData(await f.arrayBuffer()),a=b.getChannelData(0),sum=0,n=0;for(let i=0;i<a.length;i+=Math.max(1,Math.floor(a.length/100000))){sum+=a[i]*a[i];n++}let rms=Math.sqrt(sum/Math.max(n,1));return {duration:Math.round(b.duration*100)/100,tags:[b.duration<2?'curto':b.duration>30?'longo':'',rms>.2?'nível alto':rms<.03?'nível baixo':''].filter(Boolean).join(' ')}}catch{return {duration:0,tags:''}}finally{if(c)await c.close().catch(()=>{})}}
function makePeaks(b,n=180){let a=b.getChannelData(0),out=[];for(let i=0;i<n;i++){let lo=Math.floor(i*a.length/n),hi=Math.floor((i+1)*a.length/n),v=0;for(let j=lo;j<hi;j+=Math.max(1,Math.floor((hi-lo)/300)))v=Math.max(v,Math.abs(a[j]));out.push(v)}return out}
function position(){if(!buffer)return 0;let p=offset+(playing?ctx.currentTime-started:0);return loop?p%buffer.duration:Math.min(p,buffer.duration)}
function pause(){offset=position();playing=false;if(source){source.onended=null;try{source.stop()}catch{}source.disconnect();source=null}samukaPlayIcon($('#toggle'),false);drawRows()}
function start(){if(!buffer)return;if(offset>=buffer.duration)offset=0;source=ctx.createBufferSource();source.buffer=buffer;source.loop=loop;source.connect(gain);source.onended=()=>{if(!loop){offset=buffer.duration;playing=false;samukaPlayIcon($('#toggle'),false);drawRows()}};started=ctx.currentTime;source.start(0,offset);playing=true;samukaPlayIcon($('#toggle'),true);drawRows()}
function stop(){playRequest++;pause();current=null;buffer=null;offset=0;$('#player').hidden=true;cancelAnimationFrame(frame)}
async function play(t){if(!t||t.demo)return;if(current?.id===t.id&&buffer){await ctx.resume();playing?pause():start();return}let r=++playRequest;pause();buffer=null;offset=0;current=t;$('#player').hidden=false;$('#now').textContent=t.name;$('#time').textContent='Carregando áudio…';$('#toggle').disabled=true;try{let c=audioContext();await c.resume();let bytes=await (await media(t)).arrayBuffer();if(r!==playRequest)return;let b=await c.decodeAudioData(bytes);if(r!==playRequest)return;buffer=b;peaks.set(t.id,makePeaks(b));start();cancelAnimationFrame(frame);animatePlayer()}catch(e){if(r===playRequest){$('#time').textContent=e.message;error(e)}}finally{if(r===playRequest)$('#toggle').disabled=false}}
function canvasSize(c){let w=Math.max(1,Math.round(c.clientWidth)),h=Math.max(1,Math.round(c.clientHeight));if(c.width!==w||c.height!==h){c.width=w;c.height=h}return [w,h,c.getContext('2d')]}
function wave(c,a,p){let [w,h,g]=canvasSize(c);g.clearRect(0,0,w,h);if(!a){g.strokeStyle=document.body.classList.contains('hits-active')?'rgba('+getComputedStyle(document.body).getPropertyValue('--folder-rgb')+',.24)':'#35546a';g.beginPath();g.moveTo(0,h/2);g.lineTo(w,h/2);g.stroke();return}let step=w/a.length;for(let i=0;i<a.length;i++){let v=Math.max(2,a[i]*h*.95);g.fillStyle=document.body.classList.contains('hits-active')?(i/a.length<=p?getComputedStyle(document.body).getPropertyValue('--hits-accent'):'rgba('+getComputedStyle(document.body).getPropertyValue('--folder-rgb')+',.38)'):(i/a.length<=p?'#bce7ff':'#3c6a85');g.fillRect(i*step,(h-v)/2,Math.max(1,step*.64),v)}}
function drawRows(){document.querySelectorAll('[data-wave]').forEach(c=>wave(c,peaks.get(c.dataset.wave),current?.id===c.dataset.wave&&buffer?position()/buffer.duration:0));document.querySelectorAll('[data-play]').forEach(b=>samukaPlayIcon(b,playing&&current?.id===b.dataset.play))}
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');let lastFrame=0;function animatePlayer(ts=0){if(!current||!buffer)return;if(ts-lastFrame>(reduced?200:35)){lastFrame=ts;let p=position()/buffer.duration;$('#seek').value=Math.round(p*1000);$('#time').textContent=clock(position())+' / '+clock(buffer.duration);let c=$('#visual');if(visualMode==='wave'||reduced)wave(c,peaks.get(current.id),p);else{let [w,h,g]=canvasSize(c),a=new Uint8Array(analyser.frequencyBinCount);analyser.getByteFrequencyData(a);g.clearRect(0,0,w,h);let n=64,step=w/n;for(let i=0;i<n;i++){let idx=Math.min(a.length-1,Math.round((Math.pow(a.length,i/(n-1))-1))),v=a[idx]/255*h;g.fillStyle='#8fc9e9';g.fillRect(i*step,h-v,Math.max(1,step*.65),v)}}drawRows()}frame=requestAnimationFrame(animatePlayer)}
async function download(t){try{let b=await (await media(t)).blob(),url=URL.createObjectURL(b),a=document.createElement('a');a.href=url;a.download=t.original;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}catch(e){error(e)}}
$('#toggle').onclick=async()=>{if(!buffer)return;await ctx.resume();playing?pause():start()};$('#seek').oninput=e=>{if(!buffer)return;let was=playing;pause();offset=Number(e.target.value)/1000*buffer.duration;if(was)start()};$('#loop').onclick=()=>{let was=playing;pause();loop=!loop;$('#loop').classList.toggle('active',loop);$('#loop').setAttribute('aria-pressed',loop);if(was)start()};$('#viz').onclick=()=>{visualMode=visualMode==='wave'?'freq':'wave';$('#viz').textContent=visualMode==='wave'?'Espectro':'Onda'};$('#closePlayer').onclick=stop;

// Stage 01 — perspective corridor, isolated lanes, synthesised original sound.
const introEl=$('#intro'),introLogo=$('#introLogo'),introCanvas=$('#introCanvas'),ig=introCanvas.getContext('2d');
const motionMedia=matchMedia('(prefers-reduced-motion: reduce)');
const calm=()=>reduced||motionMedia.matches;
const clamp01=x=>Math.max(0,Math.min(1,x)),easeOut=x=>1-Math.pow(1-clamp01(x),3),smooth=x=>{x=clamp01(x);return x*x*(3-2*x)};
const seconds=()=>{const css=getComputedStyle(document.documentElement);return (parseFloat(css.getPropertyValue('--motion-duration'))||3.8)+(parseFloat(css.getPropertyValue('--motion-hold'))||0)};
const introTimeout=()=>Math.ceil((seconds()+1.2)*1000);
let introWatchdog=0;
let introState='closed',introFrame=0,introTime=0,introLast=0,iw=0,ih=0,logoDots=[],introMuted=read('introMute',false),introBus=null,introNodes=[],introFlight=null,focusBefore=null,visualFreq=new Uint8Array(256),introAnalyser=null;
const laneCoords=[]; // Separate fixed rays around a rectangular corridor. No random orbit or connected lines.
for(let i=0;i<5;i++){const p=-1+i*.5;laneCoords.push([p,-1],[p,1]);if(i>0&&i<4)laneCoords.push([-1,p],[1,p]);}
function introResize(){const rect=introCanvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,1.6);iw=Math.max(1,rect.width);ih=Math.max(1,rect.height);introCanvas.width=Math.round(iw*dpr);introCanvas.height=Math.round(ih*dpr);ig.setTransform(dpr,0,0,dpr,0,0);logoDots=[];
 const off=document.createElement('canvas'),c=off.getContext('2d',{willReadFrequently:true});off.width=Math.ceil(iw);off.height=Math.ceil(ih);const heading=introLogo.querySelector('h1'),r=heading.getBoundingClientRect(),st=getComputedStyle(heading);c.font=`${st.fontWeight} ${st.fontSize} ${st.fontFamily}`;c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';const lineHeight=parseFloat(st.lineHeight);c.fillText('SOUND',r.left+r.width/2,r.top+lineHeight*.5);c.fillText('LIBRARY.',r.left+r.width/2,r.top+lineHeight*1.5);const pixels=c.getImageData(0,0,off.width,off.height).data,step=iw<600?5:7;
 for(let y=Math.max(0,Math.floor(r.top));y<Math.min(ih,r.bottom);y+=step)for(let x=Math.max(0,Math.floor(r.left));x<Math.min(iw,r.right);x+=step)if(pixels[(y*off.width+x)*4+3]>140)logoDots.push([x,y,((x*13+y*7)%101)/101]);
}
function setIntroMute(v){introMuted=v;save('introMute',v);$('#introMute').textContent=v?'Som: desligado':'Som: ligado';$('#introMute').setAttribute('aria-pressed',String(v));if(introBus&&ctx)introBus.gain.setTargetAtTime(v?0:.55,ctx.currentTime,.025)}
function stopIntroAudio(){for(const n of introNodes){try{n.stop()}catch{}try{n.disconnect()}catch{}}introNodes=[];if(introBus){try{introBus.disconnect()}catch{}}if(introAnalyser){try{introAnalyser.disconnect()}catch{}}introBus=null;introAnalyser=null;visualFreq.fill(0)}
function introSound(){try{const c=audioContext();c.resume().catch(()=>{});stopIntroAudio();introBus=c.createGain();introBus.gain.value=introMuted?0:.55;introAnalyser=c.createAnalyser();introAnalyser.fftSize=512;introBus.connect(introAnalyser);introAnalyser.connect(c.destination);const t=c.currentTime+.025;
 function sweep(a,b,d,when,vol,kind='sine'){const o=c.createOscillator(),g=c.createGain(),at=t+when;o.type=kind;o.frequency.setValueAtTime(a,at);o.frequency.exponentialRampToValueAtTime(b,at+d);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+Math.min(.08,d/3));g.gain.exponentialRampToValueAtTime(.0001,at+d);o.connect(g).connect(introBus);o.start(at);o.stop(at+d+.015);introNodes.push(o)}
 function noise(d,when,a,b,vol,rise){const at=t+when,buf=c.createBuffer(1,Math.ceil(c.sampleRate*d),c.sampleRate),arr=buf.getChannelData(0);for(let i=0;i<arr.length;i++)arr[i]=Math.random()*2-1;const n=c.createBufferSource(),f=c.createBiquadFilter(),g=c.createGain();n.buffer=buf;f.type='bandpass';f.Q.value=.8;f.frequency.setValueAtTime(a,at);f.frequency.exponentialRampToValueAtTime(b,at+d);g.gain.setValueAtTime(.0001,at);g.gain.exponentialRampToValueAtTime(vol,at+(rise?d*.92:.035));g.gain.exponentialRampToValueAtTime(.0001,at+d);n.connect(f).connect(g).connect(introBus);n.start(at);n.stop(at+d);introNodes.push(n)}
 sweep(110,48,.25,0,.28);if(calm())return;noise(2.05,.05,180,4600,.28,true);sweep(55,440,2.12,.05,.06,'triangle');sweep(125,31,.82,2.18,.65);noise(.62,2.18,2500,90,.38,false);[110,164.81,220,329.63].forEach((f,i)=>sweep(f,f*1.002,1.22,2.23+i*.05,.065,'triangle'));
 }catch(e){console.warn('Áudio de abertura indisponível:',e.message)}}
function lockIntro(lock){for(const sel of ['.shell','.bottom','#player']){const el=$(sel);el.inert=lock}document.body.style.overflow=lock?'hidden':''}
function cascadeIntro(){if(calm())return;const els=[...document.querySelectorAll('header .brand,header .row,#main .editorial-hero,#main .editorial-metric,#main .editorial-feature,#main .poster-folder,#main .libraryhead,#main #search,.bottom')];els.slice(0,28).forEach((el,i)=>{el.style.setProperty('--i',Math.min(i,18));el.classList.remove('motion-cascade');void el.offsetWidth;el.classList.add('motion-cascade');el.addEventListener('animationend',()=>el.classList.remove('motion-cascade'),{once:true})})}
function finishIntro(){if(introState==='closed')return;introState='closed';clearTimeout(introWatchdog);cancelAnimationFrame(introFrame);introFrame=0;if(introFlight){introFlight.cancel();introFlight=null}stopIntroAudio();introEl.classList.remove('running','out');introEl.hidden=true;introLogo.style.opacity='0';introLogo.style.transform='none';lockIntro(false);cascadeIntro();const focus=focusBefore?.isConnected&&!introEl.contains(focusBefore)?focusBefore:$('#explore')||$('#homeNav');focus?.focus({preventScroll:true})}
function endIntro(){finishIntro()}
function flight(){if(introState!=='playing')return;introState='flight';introLogo.style.opacity='1';const a=introLogo.getBoundingClientRect(),b=$('header .brand').getBoundingClientRect();const dx=b.left+b.width/2-(a.left+a.width/2),dy=b.top+b.height/2-(a.top+a.height/2);if(typeof introLogo.animate!=='function'){introEl.classList.add('out');return}introFlight=introLogo.animate([{transform:'translate(0,0) scale(1)',opacity:1},{transform:`translate(${dx}px,${dy}px) scale(.13)`,opacity:.12}],{duration:520,easing:'cubic-bezier(.22,1,.36,1)',fill:'forwards'});introEl.classList.add('out')}
function drawIntro(){const w=iw,h=ih,cx=w/2,cy=h/2,t=introTime,go=introState!=='idle',low=calm(),surge=go?smooth(t/2.15):0,open=go?easeOut((t-2.1)/1.05):0,fade=1-smooth((t-2.12)/1.1),unit=Math.min(w,h);ig.clearRect(0,0,w,h);if(introAnalyser)introAnalyser.getByteFrequencyData(visualFreq);const bass=(visualFreq[1]+visualFreq[2]+visualFreq[3])/765;
 // Discrete dots occupy independent fixed rays, with shared z-spacing; no trails or crossing paths.
 const depth=low?0:t*(go?(.36+surge*.25):.10),layers=w<600?9:12;
 for(let j=0;j<layers;j++){const z=(j/layers+depth)%1,scale=.21+.79*z*z,opacity=(.18+.61*z)*(1-smooth((z-.92)/.08))*fade;ig.fillStyle=`rgba(142,198,226,${Math.max(0,opacity)})`;for(const [lx,ly] of laneCoords){const x=cx+lx*w*.51*scale*(1+open*1.3),y=cy+ly*h*.52*scale*(1+open*1.3),rad=.65+z*1.0;ig.beginPath();ig.arc(x,y,rad,0,Math.PI*2);ig.fill()}}
 // Symmetric waveform: independent bars, no connecting lines. The intro soundtrack drives the spectrum.
 const n=w<600?48:80,gap=w*.72/n,base=h*.68;
 for(let i=0;i<n;i++){const q=i/(n-1),env=Math.sin(Math.PI*q),freq=visualFreq[Math.min(100,Math.floor(Math.abs(q-.5)*140)+2)]/255,amp=(low?0.045:.03+Math.abs(Math.sin(q*32+t*3)*Math.cos(q*11-t*1.7))*.17+freq*.65)*unit*env;ig.fillStyle=`rgba(118,198,237,${(.19+.46*surge)*fade})`;ig.fillRect(w*.14+i*gap,base-amp/2,Math.max(1,gap*.34),amp+1)}
 // A single soft shock ring on touch and on the final impact. No flashes.
 if(go&&!low)for(const trigger of [0,2.18]){const q=(t-trigger)/.73;if(q>=0&&q<=1){ig.strokeStyle=`rgba(159,221,248,${.48*(1-q)})`;ig.lineWidth=1.3;ig.beginPath();ig.arc(cx,cy,unit*(.11+easeOut(q)*.79),0,Math.PI*2);ig.stroke()}}
 // Form the existing logo from isolated fixed points, then blend to the original typography.
 if(go&&t>=1.96){const p=smooth((t-1.96)/.93),a=1-smooth((t-2.83)/.38);ig.fillStyle=`rgba(204,235,251,${a})`;for(const [x,y,threshold] of logoDots)if(threshold<=p){ig.beginPath();ig.arc(x,y,iw<600?1.2:1.55,0,Math.PI*2);ig.fill()}if(introState!=='flight')introLogo.style.opacity=String(smooth((t-2.68)/.55));}
}
function introTick(ts){introFrame=0;if(introState==='closed'||document.hidden)return;if(!introLast)introLast=ts;const dt=Math.min(.05,Math.max(0,(ts-introLast)/1000));introLast=ts;if(!calm()||introState!=='idle')introTime+=dt;
 if(introState==='playing'&&calm()){if(introTime>=.35){finishIntro();return}}else if(introState==='playing'&&introTime>=seconds()-.52)flight();
 if(introState==='flight'&&introTime>=seconds()){finishIntro();return}drawIntro();if(!calm()||introState!=='idle')introFrame=requestAnimationFrame(introTick)}
function resumeIntro(){if(!introFrame&&introState!=='closed'&&!document.hidden){introLast=0;introFrame=requestAnimationFrame(introTick)}}
function intro(){if(introState!=='closed')finishIntro();if(playing)pause();focusBefore=document.activeElement;introEl.hidden=false;introEl.classList.remove('out');introEl.classList.add('running');introLogo.style.opacity='0';introLogo.style.transform='none';introState='playing';introTime=0;introLast=0;lockIntro(true);setIntroMute(introMuted);clearTimeout(introWatchdog);introWatchdog=setTimeout(()=>{if(!document.hidden)finishIntro()},introTimeout());$('#skip').focus({preventScroll:true});try{introResize();drawIntro();resumeIntro();if(!document.hidden)introSound()}catch(e){console.warn('Abertura indisponível:',e.message);finishIntro()}}
// Autoplay is best effort. A natural interaction during the intro can unlock audio, but never gates the visuals.
function unlockIntroAudio(){if(introState==='playing'&&introTime<.6&&ctx&&ctx.state!=='running'&&!introMuted)ctx.resume().catch(()=>{})}
introEl.addEventListener('pointerdown',unlockIntroAudio,{passive:true});introEl.addEventListener('keydown',unlockIntroAudio);
$('#skip').onclick=endIntro;$('#introMute').onclick=()=>setIntroMute(!introMuted);
addEventListener('keydown',e=>{if(introState==='closed')return;if(e.key==='Escape'){e.preventDefault();finishIntro()}else if(e.key==='Tab'){const all=[...introEl.querySelectorAll('button')].filter(x=>!x.disabled&&!x.hidden),i=all.indexOf(document.activeElement);if(e.shiftKey&&i<=0){e.preventDefault();all.at(-1).focus()}else if(!e.shiftKey&&i===all.length-1){e.preventDefault();all[0].focus()}}});
addEventListener('resize',()=>{if(introState!=='closed'){introResize();drawIntro()}});document.fonts?.ready.then(()=>{if(introState==='playing'&&introTime<1.8){introResize();drawIntro()}});
document.addEventListener('visibilitychange',()=>{document.body.classList.toggle('motion-paused',document.hidden);if(document.hidden){cancelAnimationFrame(introFrame);introFrame=0;introLast=0;stopIntroAudio();introFlight?.pause()}else{introFlight?.play();resumeIntro();if(introState!=='closed'){clearTimeout(introWatchdog);introWatchdog=setTimeout(finishIntro,introTimeout())}}});
motionMedia.addEventListener?.('change',()=>{if(introState==='idle'){drawIntro();resumeIntro()}else if(introState!=='closed'&&calm())finishIntro()});
$('#headerHome').onclick=()=>navigate('home');$('#headerLibrary').onclick=()=>navigate('lib');$('#headerManage').onclick=()=>navigate('manage');$('#headerSearch').onclick=openSearch;const HITS_ART='art-hits-art.webp';

const folderVisuals={"g:cinematico": ["Cinemático", "#79bfff", "Câmera de cinema"], "g:tecnologia": ["Tecnologia", "#69d6ff", "Chip em macro"], "g:realismo": ["Realismo", "#9bc8ff", "Microfone de campo"], "g:transicoes": ["Transições", "#c4a0ff", "Anel de vidro retorcido"], "g:atmosferas": ["Atmosferas", "#a5d5ff", "Ilha na névoa"], "g:retro": ["Retro", "#ffa1d4", "Toca-fitas"], "g:efeitos especiais": ["Efeitos especiais", "#ff737d", "Cristal explodindo"], "f:interface pro": ["Interface", "#78c8ff", "Painel de vidro"], "f:foley": ["Foley", "#9bc8ff", "Bota sobre cascalho"], "f:efeitos pro": ["Fogo e CO₂", "#ff737d", "Cilindro soltando fumaça"], "f:diegetic": ["Diegetic", "#9abfff", "Porta antiga"], "f:whoosh pro": ["Whoosh", "#97d7ff", "Tecido ao vento"], "f:risers pro": ["Risers", "#c7a0ff", "Espiral subindo"], "f:reverb pro": ["Reverb", "#b4dfff", "Arcos em eco"], "f:retro pro": ["Retro", "#ffa1d4", "Toca-discos"], "f:tonalidade pro": ["Tonalidade", "#9bc8ff", "Violino"], "f:transitions pro": ["Transitions", "#c4a0ff", "Prismas"], "f:hits pro": ["Hits", "#ff565f", "Pedra fraturada com fragmentos"], "f:natureza pro": ["Natureza", "#a6d5ff", "Rocha com musgo e chuva"], "f:huds pro": ["HUDs", "#76caff", "Visor holográfico"]},folderArt={"g:cinematico": "art-g-cinematico.webp", "g:tecnologia": "art-g-tecnologia.webp", "g:realismo": "art-g-realismo.webp", "g:transicoes": "art-g-transicoes.webp"};
folderArt['f:hits pro']=HITS_ART;
// Capas escolhidas pelo usuário, originais convertidos para WebP sem alterações visuais.
Object.assign(folderArt,{"g:retro":"art-g-retro.webp","g:atmosferas":"art-g-atmosferas.webp","g:efeitos especiais":"art-g-efeitos-especiais.webp","f:retro pro":"art-f-retro-pro.webp","f:interface pro":"art-f-interface-pro.webp","f:foley":"art-f-foley.webp","f:tonalidade pro":"art-f-tonalidade-pro.webp","f:diegetic":"art-f-diegetic.webp","f:reverb pro":"art-f-reverb-pro.webp","f:huds pro":"art-f-huds-pro.webp","f:risers pro":"art-f-risers-pro.webp","f:whoosh pro":"art-f-whoosh-pro.webp"});
for(const [k,alt] of Object.entries({"g:retro":"Cidade litorânea com palmeiras ao pôr do sol","g:atmosferas":"Interior do metrô","g:efeitos especiais":"Cabine telefônica vintage","f:retro pro":"Mesa de investigação vintage","f:interface pro":"Console clássico e televisão de tubo","f:foley":"Estúdio de gravação de efeitos sonoros","f:tonalidade pro":"Produtor musical de fones diante da janela","f:diegetic":"Pessoa sentada em uma paisagem de flores e céu azul","f:reverb pro":"Instalação luminosa imersiva","f:huds pro":"Silhueta dentro de uma estação espacial","f:risers pro":"Astronauta em close","f:whoosh pro":"Nave espacial sobre horizonte planetário"}))folderVisuals[k][2]=alt;

function visualKey(n,k){return (k==='group'?'g:':'f:')+posterKey(n,k)}
// Final three original covers and individually matched color palettes.
Object.assign(folderArt,{"f:efeitos pro":"art-f-efeitos-pro.webp","f:transitions pro":"art-f-transitions-pro.webp","f:natureza pro":"art-f-natureza-pro.webp"});
for(const [k,alt] of Object.entries({"f:efeitos pro": "Trem na estação iluminada pelo sol", "f:transitions pro": "Silhueta diante de rastros luminosos alaranjados", "f:natureza pro": "Floresta verde com pássaros em voo"}))folderVisuals[k][2]=alt;
const folderPalette={"g:cinematico":["#79bfff","#07111d"],"g:tecnologia":["#69d6ff","#04141a"],"g:realismo":["#9bc8ff","#09131e"],"g:transicoes":["#c4a0ff","#160b23"],"g:atmosferas":["#e9c08d","#21150f"],"g:retro":["#ffa5c8","#26162f"],"g:efeitos especiais":["#98d4de","#11272e"],"f:interface pro":["#e4a0d1","#22121f"],"f:foley":["#e8c08b","#20170f"],"f:efeitos pro":["#f4cf91","#20170d"],"f:diegetic":["#b5d7f6","#14221f"],"f:whoosh pro":["#ffba75","#24140c"],"f:risers pro":["#c8d3ca","#111d1e"],"f:reverb pro":["#e5bc83","#201d14"],"f:retro pro":["#e9c28d","#261b11"],"f:tonalidade pro":["#d7d7a3","#182018"],"f:transitions pro":["#ffb279","#2b140c"],"f:hits pro":["#ff565f","#0a080b"],"f:natureza pro":["#b9df82","#0e200c"],"f:huds pro":["#a2d3f5","#091521"]};
for(const [k,p] of Object.entries(folderPalette))folderVisuals[k][1]=p[0];

function displayCollection(n){return folderVisuals[visualKey(n,'folder')]?.[0]||String(n).replace(/^SFX\s+/i,'').replace(/\s+PRO$/i,'')}
function activeVisual(){let k=category?visualKey(category,'group'):visualKey(folder,'folder');return {key:k,name:folderVisuals[k]?.[0]||displayCollection(folder||category),color:folderVisuals[k]?.[1]||'#8dc5ed',alt:folderVisuals[k]?.[2]||'',art:folderArt[k]||'',group:!!category}}
function rgbHex(c){return [1,3,5].map(i=>parseInt(c.slice(i,i+2),16)).join(',')}

const HITS_AUDIT=['Impacto Grave','Impacto Curto','Explosão'];
const HITS_COUNT=24;
const hitsDur=new Map();let hitsDepth=null;let hitsFav=new Set(read('hits-favorites',[])),hitsVolume=1,hitsMuted=false,hitsScene=null,hitsLoadVersion=0;
function isHits(){return page==='lib'&&!query&&!!(folder||category)&&(type==='sfx'?!!folderVisuals[category?visualKey(category,'group'):visualKey(folder,'folder')]:!!folder)}
function hitsTracks(){if(token&&posterPhase()!=='live')return [];const match=t=>t.type===type&&(category?inGroup(groups[category],t.collection):type==='sfx'&&collections.some(c=>collectionKey(c[0])===collectionKey(folder))?collectionKey(t.collection)===collectionKey(folder):t.collection===folder);if(loaded)return tracks.filter(t=>match(t)&&(!subpath||t.path===subpath||t.path.startsWith(subpath+'/')));return !category&&collectionKey(folder)==='hits pro'?HITS_AUDIT.map((name,i)=>({id:'hits-audit-'+i,name,collection:'Hits PRO',demo:true,type:'sfx'})):samples.filter(match)}
function hitsDuration(t){const d=hitsDur.get(t.id)||(current?.id===t.id&&buffer?buffer.duration:0)||Number(t.profile?.duration)||0;return d?clock(d):'—'}
function hitsMini(){return `<div class="hits-mini">${activeVisual().art?`<img src="${activeVisual().art}" alt="">`:''}<button data-hctl="prev" aria-label="Anterior"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-8 7 8 7"/></svg></button><button data-hctl="toggle" aria-label="Reproduzir ou pausar"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5.8c-.7-.4-1.5.1-1.5.9v10.6c0 .8.8 1.3 1.5.9l9-5.3a1 1 0 0 0 0-1.8z" fill="currentColor" stroke="none"/></svg></button><button data-hctl="next" aria-label="Próximo"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m9 5 8 7-8 7"/></svg></button><span class="hits-mini-name">Nenhum áudio</span><span class="hits-mini-time">—</span><button data-hctl="mute" aria-label="Silenciar"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3zM16 8q5 4 0 8"/></svg></button><input class="hits-volume" type="range" min="0" max="100" value="${hitsVolume*100}" aria-label="Volume"><button data-hctl="menu" aria-label="Ajustes do player"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/></svg></button><input class="hits-progress" type="range" min="0" max="1000" value="0" aria-label="Posição do áudio"></div>`}
function hitsSync(){if(!document.body.classList.contains('hits-active'))return;if(current&&buffer)hitsDur.set(current.id,buffer.duration);if(gain&&Math.abs(gain.gain.value-(hitsMuted?0:hitsVolume))>.001)gain.gain.setValueAtTime(hitsMuted?0:hitsVolume,ctx.currentTime);document.querySelectorAll('.hits-mini').forEach(m=>{m.querySelector('.hits-mini-name').textContent=current?.name||'Nenhum áudio';m.querySelector('.hits-mini-time').textContent=current&&buffer?clock(position())+' / '+clock(buffer.duration):'—';samukaPlayIcon(m.querySelector('[data-hctl=toggle]'),playing);samukaSetIcon(m.querySelector('[data-hctl=mute]'),hitsMuted?'mute':'volume',hitsMuted?'Ativar som':'Silenciar');const progress=m.querySelector('.hits-progress');if(document.activeElement!==progress)progress.value=buffer?Math.round(position()/buffer.duration*1000):0;progress.style.setProperty('--progress',Number(progress.value)/10+'%')});document.querySelectorAll('[data-hdur]').forEach(el=>{const t=hitsTracks().find(t=>t.id===el.dataset.hdur);if(t)el.textContent=hitsDuration(t)});}
function hitsBindMini(){document.querySelectorAll('.hits-mini').forEach(m=>{m.querySelectorAll('[data-hctl]').forEach(b=>b.onclick=()=>{const k=b.dataset.hctl,ts=hitsTracks().filter(t=>!t.demo),idx=ts.findIndex(t=>t.id===current?.id);if(k==='toggle'){if(current)$('#toggle').click();else if(ts.length)play(ts[0])}else if(k==='prev'||k==='next'){if(ts.length)play(ts[(idx<0?0:(idx+(k==='prev'?-1:1)+ts.length)%ts.length)])}else if(k==='mute'){hitsMuted=!hitsMuted;if(gain)gain.gain.setValueAtTime(hitsMuted?0:hitsVolume,ctx.currentTime);hitsSync()}else if(k==='menu'){settings()}});m.querySelector('.hits-volume').oninput=e=>{hitsVolume=Number(e.target.value)/100;if(gain)gain.gain.setValueAtTime(hitsMuted?0:hitsVolume,ctx.currentTime)};m.querySelector('.hits-progress').oninput=e=>{if(!buffer)return;$('#seek').value=e.target.value;$('#seek').dispatchEvent(new Event('input'))}});hitsSync()}
function hitsRelease(){hitsDepth?.dispose();hitsDepth=null;hitsLoadVersion++;if(hitsScene){hitsScene.dispose();hitsScene=null}document.querySelector('.hits-mini-wrap')?.remove();document.body.classList.remove('hits-active');document.body.style.removeProperty('--hits-accent');document.body.style.removeProperty('--folder-rgb');document.body.style.removeProperty('--folder-base');document.body.style.removeProperty('--folder-base-rgb')}
function hitsRender(el,incremental=false){incremental=incremental&&!!el.querySelector('.hits-page');if(!incremental){hitsRelease();document.body.classList.add('hits-active');document.querySelector('.shell').scrollTop=0;}let visual=activeVisual(),ts=hitsTracks(),phase=posterPhase(),real=phase==='live',count=real?ts.length:phase==='reference'?(category?posterGroupCount(category,ts):type==='sfx'?(collections.find(c=>collectionKey(c[0])===collectionKey(folder))?.[1]??0):0):null,featured=ts.slice(0,3),virtualTags=[...new Set(ts.flatMap(t=>(t.profile?.tags||[]).filter(x=>norm(x)!==norm(t.collection))))].sort((a,b)=>a.localeCompare(b,'pt-BR')),paths=loaded?[...new Set(tracks.filter(t=>t.type===type&&(category?inGroup(groups[category],t.collection):collectionKey(t.collection)===collectionKey(folder))).map(t=>t.path).filter(Boolean))]:[];if(!incremental){document.body.style.setProperty('--hits-accent',visual.color);document.body.style.setProperty('--folder-rgb',rgbHex(visual.color));document.body.style.setProperty('--folder-base',folderPalette[visual.key]?.[1]||'#0a080b');document.body.style.setProperty('--folder-base-rgb',rgbHex(folderPalette[visual.key]?.[1]||'#0a080b'));const header=document.createElement('div');header.className='hits-mini-wrap';header.innerHTML=hitsMini();document.querySelector('.editorial-head').append(header);}const hitsHTML=`<section class="hits-page"><div class="hits-mobile-mini">${hitsMini()}</div><section class="hits-banner"><div class="hits-art">${visual.art?`<img src="${visual.art}" alt="${esc(visual.alt)}">`:""}</div><div class="hits-gl" aria-label="Objeto tridimensional"></div><div class="hits-content"><button id="back" class="hits-back"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m15 5-8 7 8 7"/></svg> Biblioteca</button><div class="hits-kicker">${visual.group?"Mundo sonoro":type==='music'?"Coleção de trilhas":"Coleção de efeitos"}</div><h2 class="hits-title" ${visual.key==='f:hits pro'?'data-hits-original':''} ${visual.name.split(/\s+/).some(w=>w.length>=10)?'data-long-title':''}>${esc(visual.name.toUpperCase())}.</h2><p class="hits-meta">${count===null?(phase==='error'?'Indisponível':'Carregando…'):`${count} ${type==='music'?'trilhas':'sons'}${phase==='reference'?' · inventário auditado':''}`}</p><div class="hits-featured">${featured.map(t=>`<button data-hfeatured="${esc(t.id)}" ${t.demo?'disabled':''}><b>${esc(t.name)}</b><small>${esc(displayCollection(t.collection))} · <span data-hdur="${esc(t.id)}">${hitsDuration(t)}</span></small></button>`).join('')}</div><button class="hits-outline" id="hitsAll">Todos os sons <svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg></button><p class="hits-model-note" id="hitsModelNote" hidden aria-hidden="true">Imagem de reserva · modelo GLB ainda não fornecido.${real?'':' Conecte o Drive para reproduzir.'}</p></div><div class="hits-tools"><button id="hitsModel" hidden tabindex="-1" aria-hidden="true">Carregar GLB</button><button id="hitsMotion" hidden>Ativar movimento</button><input id="hitsFile" type="file" accept=".glb,model/gltf-binary" hidden></div></section><section class="hits-list" id="hitsList"><div class="hits-list-head"><h2>Todos os sons.</h2><span class="hits-list-count">${real?ts.length+' sons':phase==='reference'?ts.length+' exemplos auditados':''}</span></div>${virtualTags.length?`<div class="chips smart-virtual"><small>Subcoleções por afinidade</small>${virtualTags.map(tag=>`<button data-affinity="${esc(tag)}">${esc(tag)}</button>`).join('')}</div>`:''}${renameFolderButton()}${paths.length?`<div class="chips folder-paths"><button data-hpath="" aria-pressed="${!subpath}">Todas as subpastas</button>${paths.map(p=>`<button data-hpath="${esc(p)}" aria-pressed="${subpath===p}">${esc(p)}</button>`).join('')}</div>`:''}${real?'':phase==='reference'?'<p class="notice">Prévia dos nomes auditados. Conecte o Drive para acessar os arquivos e as durações reais.</p>':posterNotice()}${ts.length?ts.slice(0,limit).map((t,i)=>`<div class="hits-row"><span class="hits-index">${String(i+1).padStart(2,'0')}</span><button data-play="${esc(t.id)}" ${t.demo?'disabled':''} aria-label="Reproduzir ${esc(t.name)}"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><path d="M9 5.8c-.7-.4-1.5.1-1.5.9v10.6c0 .8.8 1.3 1.5.9l9-5.3a1 1 0 0 0 0-1.8z" fill="currentColor" stroke="none"/></svg></button><div class="hits-name">${esc(t.name)}<small>${esc(displayCollection(t.collection))} · ${esc(t.original?.split('.').pop()?.toUpperCase()||'MP3')}</small>${profileHTML(t)}</div><canvas data-wave="${esc(t.id)}" aria-label="Onda sonora real após análise"></canvas><span class="hits-duration" data-hdur="${esc(t.id)}">${hitsDuration(t)}</span><button data-hfav="${esc(t.id)}" aria-label="Favoritar ${esc(t.name)}" aria-pressed="${hitsFav.has(t.id)}" ${t.demo?'disabled':''}>${samukaIcon(hitsFav.has(t.id)?'favorite':'heart')}</button><button data-download="${esc(t.id)}" ${t.demo?'disabled':''} aria-label="Baixar ${esc(t.name)}"><svg class="samuka-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12m-5-5 5 5 5-5M5 17v4h14v-4"/></svg></button></div>`).join(''):'<p class="notice">Nenhum áudio nesta coleção.</p>'}${ts.length>limit?'<button id="hitsMore" class="hits-outline">Mostrar mais</button>':''}</section></section>`;if(incremental){const t=document.createElement('template');t.innerHTML=hitsHTML;for(const sel of ['.hits-meta','.hits-featured','#hitsList']){const old=el.querySelector(sel),next=t.content.querySelector(sel);if(old&&next)patchChildren(old,next.innerHTML)}}else el.innerHTML=hitsHTML;$('#back').onclick=()=>motionSwap(()=>{folder='';subpath='';category='';query='';limit=60});$('#hitsAll').onclick=()=>$('#hitsList').scrollIntoView({block:'start',behavior:'auto'});bindRenameFolder(el);el.querySelectorAll('[data-hpath]').forEach(b=>b.onclick=()=>{subpath=b.dataset.hpath;limit=60;results();$('#hitsList').scrollIntoView({block:'start',behavior:'auto'})});el.querySelectorAll('[data-affinity]').forEach(b=>b.onclick=()=>{query=b.dataset.affinity;limit=60;const search=$('#search');if(search)search.value=query;results()});$('#hitsModel').onclick=()=>$('#hitsFile').click();$('#hitsFile').onchange=e=>{if(e.target.files[0])hitsLoadGLB(e.target.files[0])};$('#hitsMore')&&($('#hitsMore').onclick=()=>{limit+=60;results()});el.querySelectorAll('[data-hfeatured],[data-play]').forEach(b=>b.onclick=()=>play(ts.find(t=>t.id===(b.dataset.hfeatured||b.dataset.play))));el.querySelectorAll('[data-download]').forEach(b=>b.onclick=()=>download(ts.find(t=>t.id===b.dataset.download)));el.querySelectorAll('[data-hfav]').forEach(b=>b.onclick=()=>{const id=b.dataset.hfav;hitsFav.has(id)?hitsFav.delete(id):hitsFav.add(id);save('hits-favorites',[...hitsFav]);b.setAttribute('aria-pressed',String(hitsFav.has(id)));samukaSetIcon(b,hitsFav.has(id)?'favorite':'heart')});if(!incremental){hitsBindMini();bindImageDepth()}drawRows()}



let motionAuthorized=false;
async function authorizeMotion(){if(!('DeviceOrientationEvent' in window))return false;try{motionAuthorized=typeof DeviceOrientationEvent.requestPermission!=='function'||await DeviceOrientationEvent.requestPermission()==='granted';return motionAuthorized}catch{return false}}
function bindImageDepth(){
 const host=$('.hits-banner'),art=$('.hits-art'),motion=$('#hitsMotion');if(!host||!art||!art.querySelector('img'))return;
 let frame=0,visible=true,drag=null,tx=0,ty=0,x=0,y=0,enabled=false,origin=null,clean=[],quiet=()=>reduced||matchMedia('(prefers-reduced-motion: reduce)').matches;
 const cap=v=>Math.max(-9,Math.min(9,v));
 const listen=(el,key,fn,opts)=>{el.addEventListener(key,fn,opts);clean.push(()=>el.removeEventListener(key,fn,opts))};
 function reset(){tx=ty=0;wake()}
 function tick(){frame=0;if(quiet()||document.hidden||!visible){x=y=0;art.style.setProperty('--depth-x','0px');art.style.setProperty('--depth-y','0px');return}x+=(tx-x)*.16;y+=(ty-y)*.16;art.style.setProperty('--depth-x',x.toFixed(2)+'px');art.style.setProperty('--depth-y',y.toFixed(2)+'px');if(Math.abs(tx-x)+Math.abs(ty-y)>.08)frame=requestAnimationFrame(tick);else host.classList.remove('moving')}
 function wake(){if(!frame&&!quiet()&&!document.hidden&&visible){host.classList.add('moving');frame=requestAnimationFrame(tick)}}
 listen(host,'pointerdown',e=>{if(quiet()||e.target.closest('button,input,a')||e.button>0)return;drag={id:e.pointerId,x:e.clientX,y:e.clientY,active:false}});
 listen(host,'pointermove',e=>{if(!drag||e.pointerId!==drag.id)return;const dx=e.clientX-drag.x,dy=e.clientY-drag.y;if(!drag.active){if(Math.abs(dy)>Math.abs(dx)&&Math.abs(dy)>8){drag=null;reset();return}if(Math.abs(dx)<6)return;drag.active=true;try{host.setPointerCapture(e.pointerId)}catch{}}tx=cap(dx*.085);ty=cap(dy*.045);wake()});
 const end=()=>{drag=null;reset()};for(const ev of ['pointerup','pointercancel','lostpointercapture','pointerleave'])listen(host,ev,end);
 const obs=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible){cancelAnimationFrame(frame);frame=0;tx=ty=0}else wake()});obs.observe(host);
 listen(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(frame);frame=0;drag=null;tx=ty=0}else wake()});
 if(motion&&!quiet()&&'DeviceOrientationEvent' in window&&matchMedia('(pointer: coarse)').matches){const enable=()=>{if(enabled)return;enabled=true;motion.hidden=true;listen(window,'deviceorientation',e=>{if(quiet()||drag||!visible||document.hidden||e.beta==null||e.gamma==null)return;if(!origin)origin=[e.beta,e.gamma];tx=cap((e.gamma-origin[1])*.35);ty=cap((e.beta-origin[0])*.25);wake()})};if(motionAuthorized||typeof DeviceOrientationEvent.requestPermission!=='function')enable();else{motion.hidden=false;motion.onclick=async()=>{if(await authorizeMotion())enable();else motion.textContent='Movimento não autorizado'}}}

 hitsDepth={dispose(){cancelAnimationFrame(frame);obs.disconnect();clean.forEach(fn=>fn());motion&&(motion.onclick=null)}}
}

async function hitsLoadGLB(file){const ver=++hitsLoadVersion,note=$('#hitsModelNote');if(file.size>20*1024*1024){note.textContent='Modelo acima de 20 MB. Envie um GLB otimizado.';return}note.textContent='Carregando modelo 3D…';let renderer,scene,observer,ro,raf=0,cleanup=[];try{const T=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js');const {GLTFLoader}=await import('https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js');const gltf=await new GLTFLoader().parseAsync(await file.arrayBuffer(),'');if(ver!==hitsLoadVersion||!isHits())return;hitsDepth?.dispose();hitsDepth=null;const host=$('.hits-gl');scene=new T.Scene();const camera=new T.PerspectiveCamera(36,1,.01,100);renderer=new T.WebGLRenderer({alpha:true,antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,1.5));renderer.outputColorSpace=T.SRGBColorSpace;renderer.toneMapping=T.ACESFilmicToneMapping;host.append(renderer.domElement);const model=gltf.scene,box=new T.Box3().setFromObject(model),center=box.getCenter(new T.Vector3()),dims=box.getSize(new T.Vector3()),scale=2.5/Math.max(dims.x,dims.y,dims.z,.01);model.position.sub(center);const pivot=new T.Group();pivot.add(model);pivot.scale.setScalar(scale);scene.add(pivot);camera.position.set(0,0,5.5);scene.add(new T.HemisphereLight(0xffe4e7,0x220a12,1.8));for(const [color,power,x,y,z] of [[0xff273e,6,3,2,2],[0xffb7a8,3,-3,1,4],[0x8f2b52,5,0,2,-3]]){const l=new T.DirectionalLight(color,power);l.position.set(x,y,z);scene.add(l)}host.classList.add('ready');$('.hits-art').classList.add('has-model');let visible=true,tx=0,ty=0,drag=null,quiet=matchMedia('(prefers-reduced-motion: reduce)').matches||reduced;const cap=v=>Math.max(-25,Math.min(25,v))*Math.PI/180;const listen=(obj,k,fn,opt)=>{obj.addEventListener(k,fn,opt);cleanup.push(()=>obj.removeEventListener(k,fn,opt))};function resize(){const w=host.clientWidth,h=host.clientHeight;if(w&&h){renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();renderer.render(scene,camera)}}ro=new ResizeObserver(resize);ro.observe(host);function tick(){raf=0;if(document.hidden||!visible)return;pivot.rotation.y+=(ty-pivot.rotation.y)*.13;pivot.rotation.x+=(tx-pivot.rotation.x)*.13;renderer.render(scene,camera);if(!quiet&&(drag||Math.abs(ty-pivot.rotation.y)+Math.abs(tx-pivot.rotation.x)>.002))raf=requestAnimationFrame(tick)}const wake=()=>{if(!raf&&!quiet&&!document.hidden&&visible)raf=requestAnimationFrame(tick)};observer=new IntersectionObserver(es=>{visible=es[0].isIntersecting;if(!visible){cancelAnimationFrame(raf);raf=0}else wake()});observer.observe(host);listen(document,'visibilitychange',()=>{if(document.hidden){cancelAnimationFrame(raf);raf=0}else wake()});listen(host,'pointerdown',e=>{if(quiet)return;drag={x:e.clientX,y:e.clientY,id:e.pointerId};host.setPointerCapture(e.pointerId)});listen(host,'pointermove',e=>{if(!drag||quiet)return;ty=cap((e.clientX-drag.x)*.22);tx=cap((e.clientY-drag.y)*.12);wake()});const end=()=>{drag=null;tx=ty=0;wake()};listen(host,'pointerup',end);listen(host,'pointercancel',end);const motion=$('#hitsMotion');if(!quiet&&window.DeviceOrientationEvent){motion.hidden=false;motion.onclick=async()=>{try{if(typeof DeviceOrientationEvent.requestPermission==='function'&&await DeviceOrientationEvent.requestPermission()!=='granted'){note.textContent='Movimento não autorizado. Arrasto disponível.';return}listen(window,'deviceorientation',e=>{if(!drag){ty=cap((e.gamma||0)*.3);tx=cap(((e.beta||0)-45)*.15);wake()}});motion.hidden=true;note.textContent='Modelo 3D · movimento ativado.'}catch{note.textContent='Movimento indisponível. Arrasto disponível.'}}}hitsScene={dispose(){cancelAnimationFrame(raf);observer?.disconnect();ro?.disconnect();cleanup.forEach(fn=>fn());scene.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[])){for(const v of Object.values(m))if(v?.isTexture)v.dispose();m.dispose?.()}});renderer.dispose();renderer.domElement.remove()}};resize();note.textContent=quiet?'Modelo 3D · movimento reduzido.':'Modelo 3D · arraste para explorar.'}catch(e){if(ver===hitsLoadVersion&&note.isConnected)note.textContent='Não foi possível abrir o GLB. Imagem de reserva mantida.';renderer?.dispose();observer?.disconnect();ro?.disconnect();cleanup.forEach(fn=>fn())}}
const hitsOriginalDraw=drawRows;drawRows=function(){hitsOriginalDraw();hitsSync()};

function forgetSession(){clearTimeout(sessionTimer);sessionTimer=0;try{localStorage.removeItem('ssl.session')}catch{}}
function endSession(){profileCache.clear();profileAccount='';profileWarning='';managementData=null;managementError='';managementRevision=null;managementLocator=null;managementFailures=0;batchSummaries.clear();batchControlPending.clear();batchControlStamps.clear();cancelledBatches.clear();batchLastList=0;clearTimeout(managementTimer);sessionGeneration++;authPending=false;forgetSession();stop();token='';expires=0;root='';tracks=[];sourceList=[];sourceErrors=[];loaded=false;posterLoad='idle';peaks.clear();hitsDur.clear();motionCancel();render()}
function keepSession(){clearTimeout(sessionTimer);sessionTimer=setTimeout(endSession,Math.max(0,expires-Date.now()-5000))}
function restoreSession(){const saved=read('session',null);if(saved&&typeof saved.token==='string'&&saved.token&&Number.isFinite(saved.expires)&&saved.expires>Date.now()+60000&&clientId&&(!saved.clientId||saved.clientId===clientId)){token=saved.token;expires=saved.expires;keepSession()}else forgetSession()}
addEventListener('storage',e=>{if(e.key==='ssl.session'&&token){const saved=read('session',null);if(!saved||saved.token!==token){sessionGeneration++;clearTimeout(sessionTimer);stop();token='';expires=0;root='';tracks=[];sourceList=[];sourceErrors=[];loaded=false;posterLoad='idle';peaks.clear();hitsDur.clear();motionCancel();render()}}});
$('#homeNav').onclick=()=>navigate('home');$('#libNav').onclick=()=>navigate('lib');$('#manageNav').onclick=()=>navigate('manage');$('#connect').onclick=auth;$('#settings').onclick=settings;restoreSession();render();intro();if(token)refresh().catch(e=>{if(token)error(e)});
