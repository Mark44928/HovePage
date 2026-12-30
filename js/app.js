(function(){
const DEFAULTS={
 name:'',focus:'',focusDate:'',theme:'dark',accent:'#22d3ee',cardstyle:'glass',font:"system-ui,-apple-system,'Segoe UI',sans-serif",
 radius:14,density:'comfortable',cols:'3',clockfmt:'24',seconds:'1',bgpreset:'none',bgurl:'',bgdim:'30',
 panelalpha:'68',panelblur:'8',searchnew:'0',lowgfx:'0',recent:[],
 clocksize:'100',iconradius:'15',pagewidth:'1240',layoutmode:'desktop',sidew:'340',divw:'1',divcolor:'#475569',divstyle:'solid',divlock:'0',placeholder:'',title:'HovePage',faviconemoji:'',linknewtab:'0',css:'',
 worldzones:'Asia/Manila,UTC',
 units:'celsius',city:'Manila',engine:'https://www.google.com/search?q=',customengine:'',
 countdowntarget:'',pomofocus:'25',pomobreak:'5',
 rssurl:'https://feeds.bbci.co.uk/news/world/rss.xml',ghrepo:'Mark44928/HovePage',
 cryptoids:'bitcoin,ethereum,solana',curbase:'USD',cursym:'EUR,GBP,JPY,PHP',
 bookmarks:[{name:'GitHub',url:'https://github.com'},{name:'Chess.com',url:'https://chess.com'},{name:'Reddit',url:'https://reddit.com'},{name:'Hacker News',url:'https://news.ycombinator.com'}],
 todos:[],notes:'',
 engines:[{name:'Google',url:'https://www.google.com/search?q='},{name:'DuckDuckGo',url:'https://duckduckgo.com/?q='},{name:'Bing',url:'https://www.bing.com/search?q='},{name:'YouTube',url:'https://www.youtube.com/results?search_query='},{name:'Wikipedia',url:'https://en.wikipedia.org/wiki/Special:Search?search='},{name:'GitHub',url:'https://github.com/search?q='},{name:'MDN',url:'https://developer.mozilla.org/en-US/search?q='}],
 layout:['weather','bookmarks','searchbox','todos','notes','calendar','countdown','pomodoro','hn','rss','github','crypto','currency','wiki','quote','calc','units','earthquakes','iss','space'],
 show:{weather:0,bookmarks:1,searchbox:1,todos:1,notes:1,calendar:1,countdown:0,pomodoro:0,hn:0,rss:0,github:0,crypto:0,currency:0,wiki:0,quote:0,calc:0,units:0,earthquakes:0,iss:0,space:0}
};
const WNAMES={weather:'Weather',bookmarks:'Bookmarks',searchbox:'Quick links',todos:'To-do',notes:'Notes',countdown:'Countdown',pomodoro:'Focus timer',calendar:'Calendar',hn:'Hacker News',rss:'RSS feed',github:'GitHub',crypto:'Crypto',currency:'Currency',wiki:'Wikipedia',quote:'Quote',calc:'Calculator',units:'Unit convert',earthquakes:'Earthquakes',iss:'ISS tracker',space:'Spaceflight news'};
let S={};
function normalizeS(){
 S.show=Object.assign({},DEFAULTS.show,S.show||{});
 S.layout=Array.isArray(S.layout)&&S.layout.length?S.layout:DEFAULTS.layout.slice();
 if(!Array.isArray(S.bookmarks))S.bookmarks=DEFAULTS.bookmarks.slice();
 if(!Array.isArray(S.todos))S.todos=[];
 if(!Array.isArray(S.engines)||!S.engines.length)S.engines=DEFAULTS.engines.slice();
 if(!S.collapsed||typeof S.collapsed!=='object')S.collapsed={};
 if(!Array.isArray(S.recent))S.recent=[];
 Object.keys(WNAMES).forEach(k=>{if(!S.layout.includes(k))S.layout.push(k);if(!(k in S.show))S.show[k]=DEFAULTS.show[k]||0;});
}
try{S=Object.assign({},DEFAULTS,JSON.parse(localStorage.getItem('hovepage')||'{}'));}catch(e){S=Object.assign({},DEFAULTS);}
normalizeS();
const $=id=>document.getElementById(id);
// Settings mirror into IndexedDB on every save and restore from it when
// localStorage comes up empty (cleaners and blocked storage wipe it alone),
// so a restart cannot drop the whole config back to defaults.
const save=()=>{try{localStorage.setItem('hovepage',JSON.stringify(S));}catch(e){toast(e&&e.name==='QuotaExceededError'?'storage full':'browser blocks site data - settings will not persist');}idbSet('cfg',JSON.stringify(S));};
let toastTimer=0;
function toast(msg){const t=$('toast');t.textContent=msg;t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),1900);}
let localBg='';
function idbOpen(){return new Promise((res,rej)=>{const r=indexedDB.open('hovepage',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('kv'))r.result.createObjectStore('kv');};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});}
async function idbGet(k){try{const db=await idbOpen();return await new Promise((res,rej)=>{const q=db.transaction('kv','readonly').objectStore('kv').get(k);q.onsuccess=()=>res(q.result||'');q.onerror=()=>rej(q.error);});}catch(e){return '';}}
async function idbSet(k,v){try{const db=await idbOpen();await new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});return true;}catch(e){return false;}}
async function idbDel(k){try{const db=await idbOpen();await new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}catch(e){}}
function setLocalBg(url){
 const a=Number(S.bgdim)/100;const c=themeNow()==='light'?'248,250,252':'2,6,23';
 const glow='radial-gradient(ellipse at 18% 12%,'+rgba(S.accent,themeNow()==='light'?'.18':'.24')+',transparent 58%)';
 document.body.style.backgroundImage=glow+',linear-gradient(rgba('+c+','+a+'),rgba('+c+','+a+')),url("'+url.replace(/"/g,'%22')+'")';
 document.body.style.backgroundSize='cover';document.body.style.backgroundPosition='center';
}
function handleBgFile(file){
 if(!file)return;
 const rd=new FileReader();
 rd.onload=()=>{
  const img=new Image();
  img.onload=()=>{
   const max=1920;let w=img.width,h=img.height;
   if(w>max||h>max){const s=Math.min(max/w,max/h);w=Math.round(w*s);h=Math.round(h*s);}
   const cv=document.createElement('canvas');cv.width=w;cv.height=h;
   cv.getContext('2d').drawImage(img,0,0,w,h);
   const data=cv.toDataURL('image/jpeg',.85);
   localBg=data;S.bgpreset='local';save();apply();
   idbSet('bg',data).then(ok=>toast(ok?'local background saved':'background too large to save'));
  };
  img.onerror=()=>toast('could not read image');
  img.src=rd.result;
 };
 rd.onerror=()=>toast('could not read file');
 rd.readAsDataURL(file);
}
function esc(s){const d=document.createElement('div');d.textContent=String(s==null?'':s);return d.innerHTML;}
function themeNow(){return S.theme==='auto'?(matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'):S.theme;}
function hexRgb(h){let s=String(h||'').replace('#','');if(s.length===3)s=s.split('').map(c=>c+c).join('');const n=parseInt(s,16);if(!isFinite(n)||s.length!==6)return [34,211,238];return [(n>>16)&255,(n>>8)&255,n&255];}
function rgba(hex,a){const c=hexRgb(hex);return 'rgba('+c[0]+','+c[1]+','+c[2]+','+a+')';}
function accentFg(hex){const c=hexRgb(hex);const lum=(0.299*c[0]+0.587*c[1]+0.114*c[2])/255;return lum>0.62?'#042f2e':'#f8fafc';}
function backgroundFor(){
 const a=S.accent,dark=themeNow()!=='light';
 const glow='radial-gradient(ellipse at 18% 12%,'+rgba(a,dark?'.34':'.26')+',transparent 58%),radial-gradient(ellipse at 85% 88%,'+rgba(a,dark?'.22':'.16')+',transparent 55%)';
 if(S.bgpreset==='aurora')return dark?glow+',linear-gradient(135deg,#0b1220,#1e3a8a 48%,#0f766e)':glow+',linear-gradient(135deg,#f8fafc,#dbeafe 48%,#ccfbf1)';
 if(S.bgpreset==='sunset')return dark?glow+',linear-gradient(160deg,#1c1917,#7c2d12 45%,#be185d)':glow+',linear-gradient(160deg,#fff7ed,#fed7aa 45%,#fbcfe8)';
 if(S.bgpreset==='ocean')return dark?glow+',linear-gradient(160deg,#082f49,#0e7490 55%,#155e75)':glow+',linear-gradient(160deg,#f0f9ff,#bae6fd 55%,#cffafe)';
 if(S.bgpreset==='forest')return dark?glow+',linear-gradient(160deg,#052e16,#166534 55%,#365314)':glow+',linear-gradient(160deg,#f0fdf4,#bbf7d0 55%,#dcfce7)';
 if(S.bgpreset==='neon')return dark?glow+',linear-gradient(135deg,#0b1220,#4a044e)':glow+',linear-gradient(135deg,#faf5ff,#fce7f3)';
 if(S.bgpreset==='paper')return dark?glow+',linear-gradient(160deg,#111827,#1f2937)':glow+',linear-gradient(160deg,#f8fafc,#e2e8f0)';
 return dark?glow+',radial-gradient(ellipse at 80% 20%,rgba(30,64,175,.38),transparent 55%),linear-gradient(160deg,#070b16,#101a33 48%,#0b1220)':glow+',radial-gradient(ellipse at 80% 20%,rgba(191,219,254,.65),transparent 55%),linear-gradient(160deg,#f8fafc,#e0e7ff 55%,#f1f5f9)';
}
function apply(){
 const r=document.documentElement;
 r.dataset.theme=themeNow();
 r.style.setProperty('--accent',S.accent);
 r.style.setProperty('--accent-fg',accentFg(S.accent));
 r.style.setProperty('--radius',S.radius+'px');
 r.style.setProperty('--font',S.font);
 r.style.setProperty('--cols',S.cols);
 r.style.setProperty('--panel-alpha',Number(S.panelalpha||68)/100);
 r.style.setProperty('--panel-blur',(S.panelblur||8)+'px');
 r.style.setProperty('--clock-scale',Number(S.clocksize||100)/100);
 r.style.setProperty('--iconradius',(Number(S.iconradius)||15)+'px');
 r.style.setProperty('--pagewidth',(Number(S.pagewidth)||1240)+'px');
 r.style.setProperty('--tablet-hero',(Number(S.sidew)||340)+'px');
 r.style.setProperty('--divider-w',(Number(S.divw)||1)+'px');
 r.style.setProperty('--divider-color',S.divcolor||'#475569');
 document.body.dataset.divstyle=S.divstyle||'solid';
 document.body.classList.toggle('lockdiv',S.divlock==='1');
 const tdiv=$('tabletDivider');if(tdiv){tdiv.title=S.divlock==='1'?'Split locked':'Drag to resize, double-click to reset';tdiv.style.cursor=S.divlock==='1'?'default':'';}
 if($('q'))$('q').placeholder=S.placeholder||'Search the web or jump with !bangs';
 document.title=S.title||'HovePage';
 let fav=document.getElementById('favlink');
 if(!fav){fav=document.createElement('link');fav.id='favlink';fav.rel='icon';document.head.appendChild(fav);}
 if(S.faviconemoji){fav.href='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><text y=".9em" font-size="90">'+S.faviconemoji+'</text></svg>');}
 else fav.href='icon.svg';
 let uc=document.getElementById('usercssel');
 if(!uc){uc=document.createElement('style');uc.id='usercssel';document.head.appendChild(uc);}
 uc.textContent=S.css||'';
 document.body.classList.toggle('compact',S.density==='compact');
 document.body.classList.toggle('lowgfx',S.lowgfx==='1');
 document.body.classList.toggle('tablet',S.layoutmode==='tablet');
 document.querySelectorAll('.panel').forEach(p=>{p.classList.toggle('glass',S.cardstyle==='glass');p.classList.toggle('minimal',S.cardstyle==='minimal');p.classList.toggle('collapsed',!!S.collapsed[p.dataset.w]);});
 if(S.bgpreset==='local'&&localBg){setLocalBg(localBg);}
 else if(S.bgpreset==='custom'&&S.bgurl){setLocalBg(S.bgurl);}
 else{const bg=backgroundFor();if(bg){document.body.style.backgroundImage=bg;document.body.style.backgroundSize='cover';document.body.style.backgroundPosition='center';}else{document.body.style.backgroundImage='';document.body.style.backgroundSize='';document.body.style.backgroundPosition='';}}
 if(S.lowgfx==='1'){document.body.style.backgroundImage='';document.body.style.backgroundSize='';document.body.style.backgroundPosition='';}
 $('analog').style.display=S.clockfmt==='analog'?'block':'none';
 $('clock').style.display=S.clockfmt==='analog'?'none':'block';
 renderRecent();
 const grid=$('grid');
 S.layout.forEach(k=>{const el=grid.querySelector('[data-w="'+k+'"]');if(!el)return;el.classList.toggle('hidden',!S.show[k]);grid.appendChild(el);});
 const presets=$('presets');if(presets)presets.classList.toggle('hidden',!S.show.searchbox);
 renderWorldZones();
}
function renderWorldZones(){
 const el=$('worldclocks');
 const zones=(S.worldzones||'').split(',').map(x=>x.trim()).filter(Boolean);
 el.innerHTML='';
 zones.forEach(z=>{try{const t=new Intl.DateTimeFormat('en-GB',{timeZone:z,hour:'2-digit',minute:'2-digit',hour12:false}).format(new Date());const d=document.createElement('span');const b=document.createElement('b');b.textContent=t;d.appendChild(b);d.appendChild(document.createTextNode(' '+z.split('/').pop().replace(/_/g,' ')));el.appendChild(d);}catch(e){}});
}
function tick(){
 const d=new Date();
 let h=d.getHours(),m=d.getMinutes(),s=d.getSeconds();
 const ampm=S.clockfmt==='12'?(h>=12?' PM':' AM'):'';
 if(S.clockfmt==='12')h=h%12||12;
 $('clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0')+(S.seconds==='1'?':'+String(s).padStart(2,'0'):'')+ampm;
 $('date').textContent=d.toDateString();
 const hh0=d.getHours();
 const greet=hh0<5?'Good night':hh0<12?'Good morning':hh0<18?'Good afternoon':'Good evening';
 if($('greeting'))$('greeting').textContent=greet+(S.name?', '+S.name:'');
 const sec=d.getSeconds(),min=d.getMinutes(),hour=d.getHours()%12;
 $('hH').setAttribute('transform','rotate('+(hour*30+min*0.5)+' 50 50)');
 $('hM').setAttribute('transform','rotate('+(min*6+sec*0.1)+' 50 50)');
 $('hS').setAttribute('transform','rotate('+(sec*6)+' 50 50)');
 const target=S.countdowntarget?new Date(S.countdowntarget).getTime():0;
 if(target){const diff=target-Date.now();if(diff<=0){$('countdown').textContent='Now!';$('countdownsub').textContent='the moment arrived';}else{const dd=Math.floor(diff/86400000),hh=Math.floor(diff%86400000/3600000),mm=Math.floor(diff%3600000/60000),ss=Math.floor(diff%60000/1000);$('countdown').textContent=dd+'d '+String(hh).padStart(2,'0')+':'+String(mm).padStart(2,'0')+':'+String(ss).padStart(2,'0');$('countdownsub').textContent=new Date(target).toLocaleString();}}
 else{$('countdown').textContent='--';$('countdownsub').textContent='set a target in Customize';}
 renderWorldZones();
 if(S.calOffset===undefined)S.calOffset=0;
}
function fillEngines(){
 const sel=$('engine');sel.innerHTML='';
 S.engines.forEach(e=>{const o=document.createElement('option');o.value=e.url;o.textContent=e.name;sel.appendChild(o);});
 if(S.customengine&&S.customengine.includes('%s')){const o=document.createElement('option');o.value=S.customengine;o.textContent='Custom';sel.appendChild(o);}
 sel.value=S.customengine&&S.customengine.includes('%s')?S.customengine:S.engine;
 const pref=$('enginepref');pref.innerHTML='';
 S.engines.forEach(e=>{const o=document.createElement('option');o.value=e.url;o.textContent=e.name;pref.appendChild(o);});
 pref.value=S.engine;
}
function renderRecent(){
 const dl=$('recentsearches');if(!dl)return;dl.innerHTML='';
 (S.recent||[]).forEach(q=>{const o=document.createElement('option');o.value=q;dl.appendChild(o);});
}
function openUrl(url,newTab){
 if(newTab){const w=window.open(url,'_blank');if(w)w.opener=null;return;}
 window.location.assign(url);
}
function go(){
 const q=$('q').value.trim();
 if(!q){toast('type something to search');$('q').focus();return;}
 const bang=q.match(/^!(\w+)\s+(.+)$/);
 const bangs={g:'https://www.google.com/search?q=',yt:'https://www.youtube.com/results?search_query=',w:'https://en.wikipedia.org/wiki/Special:Search?search=',wiki:'https://en.wikipedia.org/wiki/Special:Search?search=',ddg:'https://duckduckgo.com/?q=',gh:'https://github.com/search?q=',mdn:'https://developer.mozilla.org/en-US/search?q=',hn:'https://hn.algolia.com/api/v1/search?query=',maps:'https://www.google.com/maps/search/?api=1&query='};
 const term=bang&&bangs[bang[1]]?bang[2]:q;
 S.recent=[term].concat((S.recent||[]).filter(x=>x!==term)).slice(0,8);save();renderRecent();
 const encoded=encodeURIComponent(term);
 const base=bang&&bangs[bang[1]]?bangs[bang[1]]:(S.customengine&&S.customengine.includes('%s')?S.customengine:S.engine);
 const url=base.includes('%s')?base.replace('%s',encoded):base+encoded;
 openUrl(url,S.searchnew==='1');
}
function weatherText(code){const map={0:'clear sky',1:'mostly clear',2:'partly cloudy',3:'overcast',45:'fog',48:'freezing fog',51:'light drizzle',53:'drizzle',55:'dense drizzle',61:'light rain',63:'rain',65:'heavy rain',71:'light snow',73:'snow',75:'heavy snow',80:'rain showers',81:'showers',82:'violent showers',95:'thunderstorm',96:'thunderstorm with hail',99:'heavy thunderstorm with hail'};return map[code]||'weather';}
async function weather(){
 const box=$('weather');box.textContent='loading...';$('air').textContent='';
 const city=(S.city||'Manila').trim();
 const unit=S.units==='fahrenheit'?'&temperature_unit=fahrenheit&wind_speed_unit=mph':'';
 try{
  let lat=14.6,lon=120.98,label=city;
  try{const g=await (await fetch('https://geocoding-api.open-meteo.com/v1/search?name='+encodeURIComponent(city)+'&count=1')).json();if(g.results&&g.results[0]){lat=g.results[0].latitude;lon=g.results[0].longitude;label=g.results[0].name+(g.results[0].country?' - '+g.results[0].country:'');}}catch(e){}
  const j=await (await fetch('https://api.open-meteo.com/v1/forecast?latitude='+lat+'&longitude='+lon+'&current=temperature_2m,relative_humidity_2m,apparent_temperature,wind_speed_10m,weather_code&daily=temperature_2m_max,temperature_2m_min,weather_code&forecast_days=3&timezone=auto'+unit)).json();
  const c=j.current||{},u=S.units==='fahrenheit'?'F':'C',wu=S.units==='fahrenheit'?'mph':'km/h';
  let days='';
  if(j.daily&&j.daily.time){j.daily.time.forEach((t,i)=>{days+='<div class="sub">'+new Date(t+'T12:00:00').toLocaleDateString(undefined,{weekday:'short'})+': '+Math.round(j.daily.temperature_2m_max[i])+'&deg;/'+Math.round(j.daily.temperature_2m_min[i])+'&deg; '+weatherText(j.daily.weather_code[i])+'</div>';});}
  box.innerHTML='<div class="big">'+Math.round(c.temperature_2m)+'&deg;'+u+'</div><div>'+weatherText(c.weather_code)+'</div><div class="sub">'+esc(label)+' - feels '+Math.round(c.apparent_temperature)+'&deg; - wind '+Math.round(c.wind_speed_10m)+' '+wu+' - humidity '+c.relative_humidity_2m+'%</div>'+days;
  if($('heroWeather'))$('heroWeather').innerHTML='<b>'+Math.round(c.temperature_2m)+'&deg;'+u+'</b> '+weatherText(c.weather_code)+' - '+esc(label);
  try{const a=await (await fetch('https://air-quality-api.open-meteo.com/v1/air-quality?latitude='+lat+'&longitude='+lon+'&current=us_aqi,pm2_5,pm10')).json();if(a.current)$('air').textContent='air: US AQI '+a.current.us_aqi+' - PM2.5 '+a.current.pm2_5+' - PM10 '+a.current.pm10;}catch(e){}
 }catch(e){box.innerHTML='<div class="sub">weather unavailable offline - check the city in Customize</div>';if($('heroWeather'))$('heroWeather').textContent='weather offline';}
}
function linkItem(label,href,extra,buttons){
 const a=document.createElement('a');a.className='item';a.href=href;a.target=S.linknewtab==='1'?'_blank':'_self';a.rel='noopener';a.draggable=true;
 const s=document.createElement('span');s.textContent=label;a.appendChild(s);
 if(extra){const sm=document.createElement('small');sm.textContent=extra;a.appendChild(sm);}
 (buttons||[]).forEach(b=>{const btn=document.createElement('button');btn.type='button';btn.textContent=b.text;btn.onclick=ev=>{ev.preventDefault();ev.stopPropagation();b.run();};a.appendChild(btn);});
 return a;
}
let dragIndex=-1;
function renderBm(){
 const el=$('bookmarks');el.innerHTML='';
 if(!S.bookmarks.length){const d=document.createElement('div');d.className='empty';d.textContent='no bookmarks yet';el.appendChild(d);}
 S.bookmarks.forEach((b,i)=>{
  const a=linkItem(b.name,b.url,'',[
   {text:'edit',run:()=>{const n=prompt('Name',b.name);const u=prompt('URL',b.url);if(n&&u){S.bookmarks[i]={name:n,url:u};save();renderBm();}}},
   {text:'x',run:()=>{S.bookmarks.splice(i,1);save();renderBm();}}
  ]);
  a.dataset.index=i;
  a.addEventListener('dragstart',ev=>{dragIndex=i;ev.dataTransfer.setData('text/plain',String(i));a.classList.add('drag');});
  a.addEventListener('dragend',()=>{a.classList.remove('drag');dragIndex=-1;});
  a.addEventListener('dragover',ev=>ev.preventDefault());
  a.addEventListener('drop',ev=>{ev.preventDefault();let from=dragIndex;if(from<0||from>=S.bookmarks.length)from=Number(ev.dataTransfer.getData('text/plain'));if(Number.isInteger(from)&&from!==i&&from>=0&&from<S.bookmarks.length){const [m]=S.bookmarks.splice(from,1);S.bookmarks.splice(i,0,m);save();renderBm();}});
  el.appendChild(a);
 });
 renderPresets();
}
function renderPresets(){
 const el=$('presets');el.innerHTML='';
 S.bookmarks.slice(0,8).forEach(b=>{
  const a=document.createElement('a');a.className='speedtile';a.href=b.url;a.target=S.linknewtab==='1'?'_blank':'_self';a.rel='noopener';a.title=b.name;
  const ico=document.createElement('div');ico.className='ico';const letter=(b.name||'?').trim().charAt(0).toUpperCase();
  let host='';try{host=new URL(b.url).hostname;}catch(e){}
  if(host){const img=document.createElement('img');img.alt='';img.loading='lazy';img.src='https://www.google.com/s2/favicons?sz=64&domain='+encodeURIComponent(host);img.onerror=()=>{img.remove();ico.textContent=letter;};ico.appendChild(img);}
  else ico.textContent=letter;
  const sp=document.createElement('span');sp.textContent=b.name;
  a.appendChild(ico);a.appendChild(sp);el.appendChild(a);
 });
}
function renderTodos(){
 const el=$('todos');el.innerHTML='';
 if(!S.todos.length){const d=document.createElement('div');d.className='empty';d.textContent='nothing to do';el.appendChild(d);}
 S.todos.forEach((t,i)=>{const d=document.createElement('div');d.className='todo'+(t.done?' done':'');const cb=document.createElement('input');cb.type='checkbox';cb.checked=!!t.done;cb.onchange=()=>{t.done=cb.checked;save();renderTodos();};d.appendChild(cb);const s=document.createElement('span');s.textContent=t.text;d.appendChild(s);const x=document.createElement('button');x.type='button';x.textContent='x';x.onclick=()=>{S.todos.splice(i,1);save();renderTodos();};d.appendChild(x);el.appendChild(d);});
}
function addTodo(){const v=$('newtodo').value.trim();if(!v)return;S.todos.push({text:v,done:false});$('newtodo').value='';save();renderTodos();}
function renderNotes(){
 $('notes').value=S.notes||'';
 renderNotesPreview();
}
function md(src){
 let h=esc(src||'');
 h=h.replace(/^### (.*)$/gm,'<h3>$1</h3>').replace(/^## (.*)$/gm,'<h2>$1</h2>').replace(/^# (.*)$/gm,'<h1>$1</h1>');
 h=h.replace(/\*\*(.+?)\*\*/g,'<b>$1</b>').replace(/`([^`]+)`/g,'<code>$1</code>');
 h=h.replace(/^- (.*)$/gm,'&bull; $1').replace(/\n/g,'<br>');
 return h;
}
function renderNotesPreview(){
 const p=$('notespreview');if(!p)return;if(p.classList.contains('hidden'))return;p.innerHTML=md(S.notes||'');
}
function toggleNotesPreview(){const p=$('notespreview'),t=$('notes');const show=p.classList.contains('hidden');p.classList.toggle('hidden',!show);t.classList.toggle('hidden',show);if(show)p.innerHTML=md(S.notes||'');}
function renderCalendar(){
 const el=$('cal');if(!el)return;
 const now=new Date();const base=new Date(now.getFullYear(),now.getMonth()+(S.calOffset||0),1);
 const y=base.getFullYear(),m=base.getMonth();
 const first=new Date(y,m,1).getDay(),days=new Date(y,m+1,0).getDate();
 let h='';['Su','Mo','Tu','We','Th','Fr','Sa'].forEach(d=>h+='<div class="head">'+d+'</div>');
 for(let i=0;i<first;i++)h+='<div></div>';
 for(let d=1;d<=days;d++){const today=d===now.getDate()&&m===now.getMonth()&&y===now.getFullYear();h+='<div class="d'+(today?' today':'')+'">'+d+'</div>';}
 el.innerHTML=h;
}
async function fetchHN(){
 const el=$('hn');el.innerHTML='<div class="empty">loading...</div>';
 try{const j=await (await fetch('https://hn.algolia.com/api/v1/search?tags=front_page&hitsPerPage=8')).json();el.innerHTML='';if(!j.hits||!j.hits.length){el.innerHTML='<div class="empty">no stories</div>';return;}j.hits.forEach(h=>el.appendChild(linkItem(h.title,h.url||('https://news.ycombinator.com/item?id='+h.objectID),(h.points||0)+' pts')));}catch(e){el.innerHTML='<div class="empty">Hacker News unavailable</div>';}
}
async function fetchRSS(){
 const el=$('rss');el.innerHTML='<div class="empty">loading...</div>';
 const url=(S.rssurl||'').trim();if(!url){el.innerHTML='<div class="empty">set an RSS URL in Customize</div>';return;}
 try{const j=await (await fetch('https://api.rss2json.com/v1/api.json?count=13&rss_url='+encodeURIComponent(url))).json();if(j.status!=='ok'||!j.items){el.innerHTML='<div class="empty">feed failed</div>';return;}el.innerHTML='';j.items.slice(0,13).forEach(it=>el.appendChild(linkItem(it.title,it.link,it.pubDate?new Date(it.pubDate).toLocaleDateString():'')));}catch(e){el.innerHTML='<div class="empty">RSS unavailable</div>';}
}
async function fetchGH(){
 const el=$('github');const repo=(S.ghrepo||'').trim();if(!repo){el.textContent='set repo owner/name in Customize';return;}el.textContent='loading...';
 try{const r=await (await fetch('https://api.github.com/repos/'+repo)).json();if(r.message){el.textContent='GitHub: '+r.message;return;}el.innerHTML='<div class="big">'+r.stargazers_count+' &#9733;</div><div class="sub">'+esc(r.full_name)+' - '+r.forks_count+' forks - '+r.open_issues_count+' issues</div><div class="sub">'+esc(r.description||'')+'</div><a class="featurelink" href="'+esc(r.html_url)+'" target="_blank" rel="noopener">open repo</a>';}catch(e){el.textContent='GitHub unavailable';}
}
async function fetchCrypto(){
 const el=$('crypto');el.innerHTML='<div class="empty">loading...</div>';
 const ids=(S.cryptoids||'').trim();if(!ids){el.innerHTML='<div class="empty">set crypto ids in Customize</div>';return;}
 try{const j=await (await fetch('https://api.coingecko.com/api/v3/simple/price?ids='+encodeURIComponent(ids)+'&vs_currencies=usd')).json();el.innerHTML='';Object.keys(j).forEach(k=>{const a=document.createElement('div');a.className='item';a.innerHTML='<span></span><small></small>';a.firstChild.textContent=k;a.lastChild.textContent='$'+j[k].usd;a.style.cursor='default';el.appendChild(a);});if(!Object.keys(j).length)el.innerHTML='<div class="empty">no data</div>';}catch(e){el.innerHTML='<div class="empty">crypto unavailable</div>';}
}
async function fetchCurrency(){
 const el=$('currency');el.textContent='loading...';
 try{const base=(S.curbase||'USD').toUpperCase();const syms=(S.cursym||'').toUpperCase();const j=await (await fetch('https://api.frankfurter.dev/v1/latest?base='+encodeURIComponent(base)+'&symbols='+encodeURIComponent(syms))).json();if(!j.rates){el.textContent='currency failed';return;}el.innerHTML='';Object.entries(j.rates).forEach(([k,v])=>{const d=document.createElement('div');d.className='item';d.innerHTML='<span></span><small></small>';d.firstChild.textContent='1 '+base+' =';d.lastChild.textContent=Number(v).toFixed(3)+' '+k;d.style.cursor='default';el.appendChild(d);});}catch(e){el.textContent='currency unavailable';}
}
async function fetchWiki(){
 const el=$('wiki');el.textContent='loading...';
 try{const j=await (await fetch('https://en.wikipedia.org/api/rest_v1/page/random/summary')).json();el.innerHTML='<a class="featurelink" href="'+esc(j.content_urls&&j.content_urls.desktop&&j.content_urls.desktop.page||'https://en.wikipedia.org')+'" target="_blank" rel="noopener">'+esc(j.title||'Wikipedia')+'</a><div>'+esc((j.extract||'').slice(0,220))+'</div>';}catch(e){el.textContent='Wikipedia unavailable';}
}
async function fetchEarthquakes(){
 const el=$('earthquakes');el.innerHTML='<div class="empty">loading...</div>';
 try{const j=await (await fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/4.5_day.geojson')).json();el.innerHTML='';const f=(j.features||[]).slice(0,7);if(!f.length){el.innerHTML='<div class="empty">no 4.5+ quakes today</div>';return;}f.forEach(q=>{const p=q.properties||{};el.appendChild(linkItem('M'+(p.mag||'?')+' - '+(p.place||'earthquake'),p.url||'https://earthquake.usgs.gov',p.time?new Date(p.time).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):''));});}catch(e){el.innerHTML='<div class="empty">earthquakes unavailable</div>';}
}
async function fetchISS(){
 const el=$('iss');el.textContent='loading...';
 try{const j=await (await fetch('https://api.wheretheiss.at/v1/satellites/25544')).json();el.innerHTML='<div class="big">'+Number(j.latitude).toFixed(2)+'&deg;, '+Number(j.longitude).toFixed(2)+'&deg;</div><div>altitude '+Math.round(j.altitude)+' km - speed '+Math.round(j.velocity)+' km/h</div><a class="featurelink" href="https://wheretheiss.at/w/developer" target="_blank" rel="noopener">live map</a>';}catch(e){el.textContent='ISS unavailable';}
}
async function fetchSpace(){
 const el=$('space');el.innerHTML='<div class="empty">loading...</div>';
 try{const j=await (await fetch('https://api.spaceflightnewsapi.net/v4/articles/?limit=6')).json();el.innerHTML='';(j.results||[]).forEach(a=>el.appendChild(linkItem(a.title,a.url,a.news_site||'')));if(!(j.results||[]).length)el.innerHTML='<div class="empty">no articles</div>';}catch(e){el.innerHTML='<div class="empty">space news unavailable</div>';}
}
const QUOTES=[{t:'Nothing in life is to be feared, it is only to be understood.',a:'Marie Curie'},{t:'Simplicity is prerequisite for reliability.',a:'Edsger Dijkstra'},{t:'Well done is better than well said.',a:'Benjamin Franklin'},{t:'The best way out is always through.',a:'Robert Frost'},{t:'Make it simple, but significant.',a:'Don Draper'},{t:'Talk is cheap. Show me the code.',a:'Linus Torvalds'}];
function renderQuote(){const q=QUOTES[Math.floor(Math.random()*QUOTES.length)];const el=$('quote');el.innerHTML='&ldquo;'+esc(q.t)+'&rdquo;<br><br>- '+esc(q.a);}
let pomoRemaining=null,pomoMode='focus',pomoRunning=false,pomoTimer=0;
function pomoTotal(){return (pomoMode==='focus'?Number(S.pomofocus)||25:Number(S.pomobreak)||5)*60;}
function renderPomo(){
 const rem=pomoRemaining===null?pomoTotal():pomoRemaining;
 $('pomodoro').textContent=String(Math.floor(rem/60)).padStart(2,'0')+':'+String(rem%60).padStart(2,'0');
 $('pomolabel').textContent=pomoMode+(pomoRunning?' - running':'');
 $('pomostart').textContent=pomoRunning?'Pause':'Start';
}
function pomoTick(){
 if(!pomoRunning)return;
 pomoRemaining=(pomoRemaining===null?pomoTotal():pomoRemaining)-1;
 if(pomoRemaining<=0){pomoRunning=false;toast(pomoMode==='focus'?'Focus done, break time':'Break done, back to focus');pomoMode=pomoMode==='focus'?'break':'focus';pomoRemaining=pomoTotal();}
 renderPomo();
}
function calc(){
 const src=$('calcinput').value.trim();const out=$('calcresult');
 if(!src){out.textContent='';return;}
 if(!/^[0-9+\-*/().%\s^]+$/.test(src)){out.textContent='only numbers and + - * / ( ) %';return;}
 try{const v=Function('"use strict";return ('+src.replace(/\^/g,'**')+')')();out.textContent=String(v);}catch(e){out.textContent='error';}
}
const UNITS={km:1000,mi:1609.344,m:1,ft:0.3048,kg:1,lb:0.45359237};
function unitConvert(){
 const v=Number($('unitval').value);const f=$('unitfrom').value,t=$('unitto').value;const out=$('unitresult');
 if(!isFinite(v)){out.textContent='';return;}
 if((f==='c'&&t==='f')||(f==='f'&&t==='c')){const r=f==='c'?(v*9/5+32):((v-32)*5/9);out.textContent=v+' '+f.toUpperCase()+' = '+r.toFixed(2)+' '+t.toUpperCase();return;}
 if((f in UNITS)&&(t in UNITS)&&((f==='kg'||f==='lb')===(t==='kg'||t==='lb'))){const r=v*UNITS[f]/UNITS[t];out.textContent=v+' '+f+' = '+Number(r.toFixed(4))+' '+t;return;}
 out.textContent='pick compatible units';
}
let palSel=0,palList=[];
function paletteItems(){
 const links=S.bookmarks.map(b=>({label:b.name,hint:'link',run:()=>openUrl(b.url,S.linknewtab==='1')}));
 const actions=[
  {label:'Customize',hint:'action',run:()=>openCfg()},
  {label:'Toggle theme',hint:'action',run:()=>{S.theme=themeNow()==='dark'?'light':'dark';save();apply();fillCfg();toast('theme: '+S.theme);}},
  {label:'Add bookmark',hint:'action',run:()=>{const n=prompt('Link name');if(!n)return;const u=prompt('URL','https://');if(!u)return;S.bookmarks.push({name:n,url:u});save();renderBm();toast('bookmark added');}},
  {label:'Add task',hint:'action',run:()=>$('newtodo').focus()},
  {label:'Refresh widgets',hint:'action',run:()=>{weather();fetchHN();fetchRSS();fetchGH();fetchCrypto();fetchCurrency();fetchWiki();fetchEarthquakes();fetchISS();fetchSpace();toast('refreshing');}},
  {label:'Focus search',hint:'action',run:()=>$('q').focus()},
  {label:'Export settings',hint:'action',run:exportCfg},
  {label:'Reset HovePage',hint:'action',run:resetAll}
 ];
 return links.concat(actions);
}
function palRender(){
 const raw=$('cmpalette').value.trim();
 const q=raw.toLowerCase();
 palList=paletteItems().filter(x=>x.label.toLowerCase().includes(q));
 if(raw){const term=raw;palList.unshift({label:'Search web for: '+term,hint:'search',run:()=>{$('q').value=term;go();}});(S.recent||[]).filter(r=>r.toLowerCase().includes(q)&&r!==term).slice(0,3).forEach(r=>palList.push({label:'Recent: '+r,hint:'search',run:()=>{$('q').value=r;go();}}));}
 if(palSel>=palList.length)palSel=Math.max(0,palList.length-1);
 const el=$('cmresults');el.innerHTML='';
 palList.slice(0,14).forEach((x,i)=>{const d=document.createElement('div');d.className='cmresult'+(i===palSel?' sel':'');const s=document.createElement('span');s.textContent=x.label;const sm=document.createElement('small');sm.textContent=x.hint;d.appendChild(s);d.appendChild(sm);d.onclick=()=>{x.run();closePal();};el.appendChild(d);});
}
function openPal(){const cm=$('cm');cm.classList.add('open');$('cmpalette').value='';palSel=0;palRender();$('cmpalette').focus();}
function closePal(){$('cm').classList.remove('open');}
function fillCfg(){
 $('yourname').value=S.name||'';$('theme').value=S.theme;$('accent').value=S.accent;$('cardstyle').value=S.cardstyle;$('font').value=S.font;$('radius').value=S.radius;$('radiusv').textContent=S.radius+'px';$('density').value=S.density;$('cols').value=S.cols;$('clockfmt').value=S.clockfmt;$('seconds').value=S.seconds;$('bgpreset').value=S.bgpreset;$('bgurl').value=S.bgurl;$('bgdim').value=S.bgdim;$('bgdimv').textContent=S.bgdim+'%';$('panelalpha').value=S.panelalpha;$('panelalphav').textContent=S.panelalpha+'%';$('panelblur').value=S.panelblur;$('panelblurv').textContent=S.panelblur+'px';$('searchnew').value=S.searchnew;$('lowgfx').value=S.lowgfx;$('clocksize').value=S.clocksize;$('clocksizev').textContent=S.clocksize+'%';$('iconradius').value=S.iconradius;$('iconradiusv').textContent=S.iconradius+'px';$('pagewidth').value=S.pagewidth;$('pagewidthv').textContent=S.pagewidth+'px';$('layoutmode').value=S.layoutmode||'desktop';$('sidew').value=S.sidew;$('sidewv').textContent=S.sidew+'px';$('divw').value=S.divw;$('divwv').textContent=S.divw+'px';$('divcolor').value=S.divcolor;$('divstyle').value=S.divstyle;$('divlock').value=S.divlock||'0';$('placeholder').value=S.placeholder||'';$('tabtitle').value=S.title||'';$('faviconemoji').value=S.faviconemoji||'';$('linknewtab').value=S.linknewtab||'0';$('usercss').value=S.css||'';$('worldzones').value=S.worldzones;$('units').value=S.units;$('city').value=S.city;$('customengine').value=S.customengine;$('countdowntarget').value=S.countdowntarget;$('pomofocus').value=S.pomofocus;$('pomobreak').value=S.pomobreak;$('rssurl').value=S.rssurl;$('ghrepo').value=S.ghrepo;$('cryptoids').value=S.cryptoids;$('curbase').value=S.curbase;$('cursym').value=S.cursym;
 fillEngines();$('enginepref').value=S.engine;
 const tg=$('toggles');tg.innerHTML='';
 Object.keys(WNAMES).forEach(k=>{const f=document.createElement('div');f.className='field';const l=document.createElement('label');l.textContent=WNAMES[k];l.htmlFor='show_'+k;const sel=document.createElement('select');sel.id='show_'+k;const a=document.createElement('option');a.value='1';a.textContent='Show';const b=document.createElement('option');b.value='0';b.textContent='Hide';sel.appendChild(a);sel.appendChild(b);sel.value=String(S.show[k]?1:0);f.appendChild(l);f.appendChild(sel);tg.appendChild(f);});
 $('bmjson').value=JSON.stringify(S.bookmarks,null,1);
}
function collectCfg(){
 S.name=$('yourname').value.trim();S.theme=$('theme').value;S.accent=$('accent').value;S.cardstyle=$('cardstyle').value;S.font=$('font').value;S.radius=Number($('radius').value);S.density=$('density').value;S.cols=$('cols').value;S.clockfmt=$('clockfmt').value;S.seconds=$('seconds').value;S.bgpreset=$('bgpreset').value;S.bgurl=$('bgurl').value.trim();S.bgdim=$('bgdim').value;S.panelalpha=$('panelalpha').value;S.panelblur=$('panelblur').value;S.searchnew=$('searchnew').value;S.lowgfx=$('lowgfx').value;S.clocksize=$('clocksize').value;S.iconradius=$('iconradius').value;S.pagewidth=$('pagewidth').value;S.layoutmode=$('layoutmode').value;S.sidew=$('sidew').value;S.divw=$('divw').value;S.divcolor=$('divcolor').value;S.divstyle=$('divstyle').value;S.divlock=$('divlock').value;S.placeholder=$('placeholder').value;S.title=$('tabtitle').value;S.faviconemoji=$('faviconemoji').value;S.linknewtab=$('linknewtab').value;S.css=$('usercss').value;S.worldzones=$('worldzones').value;S.units=$('units').value;S.city=$('city').value.trim();S.customengine=$('customengine').value.trim();S.countdowntarget=$('countdowntarget').value;S.pomofocus=$('pomofocus').value;S.pomobreak=$('pomobreak').value;S.rssurl=$('rssurl').value.trim();S.ghrepo=$('ghrepo').value.trim();S.cryptoids=$('cryptoids').value.trim();S.curbase=$('curbase').value.trim();S.cursym=$('cursym').value.trim();S.engine=$('enginepref').value;
 Object.keys(WNAMES).forEach(k=>{const el=$('show_'+k);if(el)S.show[k]=el.value==='1'?1:0;});
}
function openCfg(){fillCfg();$('settingsmodal').classList.add('open');}
function closeCfg(){$('settingsmodal').classList.remove('open');}
function exportCfg(){const blob=new Blob([JSON.stringify(S,null,2)],{type:'application/json'});const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='hovepage.json';a.click();URL.revokeObjectURL(a.href);toast('exported hovepage.json');}
function importCfg(){const inp=document.createElement('input');inp.type='file';inp.accept='application/json';inp.onchange=()=>{const f=inp.files[0];if(!f)return;const rd=new FileReader();rd.onload=()=>{try{const j=JSON.parse(rd.result);S=Object.assign({},DEFAULTS,j);S.show=Object.assign({},DEFAULTS.show,S.show||{});S.collapsed=S.collapsed||{};S.recent=Array.isArray(S.recent)?S.recent:[];if(!Array.isArray(S.layout)||!S.layout.length)S.layout=DEFAULTS.layout.slice();if(!Array.isArray(S.engines)||!S.engines.length)S.engines=DEFAULTS.engines.slice();save();apply();fillCfg();renderBm();renderTodoList();renderNotes();weather();fetchHN();fetchRSS();fetchGH();fetchCrypto();fetchCurrency();fetchWiki();fetchEarthquakes();fetchISS();fetchSpace();toast('imported');}catch(e){toast('invalid JSON');}};rd.readAsText(f);};inp.click();}
function renderTodoList(){renderTodos();}
function resetAll(){if(!confirm('Reset HovePage settings, bookmarks, notes and todos?'))return;S=Object.assign({},DEFAULTS,{bookmarks:DEFAULTS.bookmarks.slice(),todos:[],notes:'',show:Object.assign({},DEFAULTS.show),layout:DEFAULTS.layout.slice(),engines:DEFAULTS.engines.slice(),collapsed:{},recent:[]});save();apply();fillCfg();renderBm();renderTodos();renderNotes();weather();fetchHN();fetchRSS();fetchGH();fetchCrypto();fetchCurrency();fetchWiki();fetchEarthquakes();fetchISS();fetchSpace();toast('reset');}
function applyPreset(name){
 const P={
  starter:{theme:'dark',cardstyle:'glass',cols:'3',bgpreset:'none'},
  minimal:{theme:'light',cardstyle:'minimal',cols:'2',bgpreset:'paper',density:'compact',show:{weather:1,bookmarks:1,searchbox:1,todos:1,notes:1,countdown:0,pomodoro:1,calendar:0,hn:0,rss:0,github:0,crypto:0,currency:0,wiki:0,quote:1,calc:1,units:0}},
  coding:{theme:'dark',cardstyle:'solid',cols:'3',bgpreset:'aurora',show:{weather:0,bookmarks:1,searchbox:1,todos:1,notes:1,countdown:0,pomodoro:1,calendar:0,hn:1,rss:1,github:1,crypto:0,currency:0,wiki:1,quote:0,calc:1,units:1}},
  data:{theme:'dark',cardstyle:'glass',cols:'4',bgpreset:'ocean',show:{weather:1,bookmarks:1,searchbox:0,todos:1,notes:0,countdown:1,pomodoro:0,calendar:1,hn:1,rss:1,github:1,crypto:1,currency:1,wiki:1,quote:0,calc:1,units:1}},
  calm:{theme:'auto',cardstyle:'glass',cols:'2',bgpreset:'forest',density:'comfortable',show:{weather:1,bookmarks:1,searchbox:1,todos:1,notes:1,countdown:1,pomodoro:1,calendar:1,hn:0,rss:0,github:0,crypto:0,currency:0,wiki:0,quote:1,calc:0,units:0}}
 };
 const p=P[name]||{};S.theme=p.theme||S.theme;S.cardstyle=p.cardstyle||S.cardstyle;S.cols=p.cols||S.cols;S.bgpreset=p.bgpreset||S.bgpreset;S.density=p.density||S.density;if(p.show)S.show=Object.assign({},DEFAULTS.show,p.show);save();apply();fillCfg();toast('preset: '+name);
}
function setupCollapse(){
 document.querySelectorAll('#grid .panel').forEach(sec=>{
  const head=sec.querySelector('.panelhead');if(!head||head.querySelector('.collapsebtn'))return;
  const b=document.createElement('button');b.type='button';b.className='mini collapsebtn';
  const upd=()=>{b.textContent=S.collapsed[sec.dataset.w]?'+':'\u2212';b.title=S.collapsed[sec.dataset.w]?'Expand':'Collapse';};
  b.onclick=()=>{S.collapsed[sec.dataset.w]=!S.collapsed[sec.dataset.w];save();upd();sec.classList.toggle('collapsed',!!S.collapsed[sec.dataset.w]);};
  upd();head.appendChild(b);
 });
}
function setupDrag(){
 let srcKey=null;
 document.querySelectorAll('#grid .panel').forEach(sec=>{
  const grip=sec.querySelector('.grip');if(!grip)return;
  grip.addEventListener('dragstart',ev=>{srcKey=sec.dataset.w;ev.dataTransfer.effectAllowed='move';ev.dataTransfer.setData('text/plain',srcKey);sec.classList.add('drag');});
  grip.addEventListener('dragend',()=>{sec.classList.remove('drag');srcKey=null;});
  sec.addEventListener('dragover',ev=>{ev.preventDefault();sec.classList.add('dragover');});
  sec.addEventListener('dragleave',()=>sec.classList.remove('dragover'));
  sec.addEventListener('drop',ev=>{ev.preventDefault();sec.classList.remove('dragover');const key=srcKey||ev.dataTransfer.getData('text/plain');const dst=sec.dataset.w;if(!key||key===dst)return;const from=S.layout.indexOf(key),to=S.layout.indexOf(dst);if(from<0||to<0)return;S.layout.splice(from,1);S.layout.splice(to,0,key);save();apply();});
 });
}
function bind(){
 $('searchbtn').onclick=go;$('q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();go();}});
 $('engine').onchange=()=>{S.engine=$('engine').value;S.customengine='';save();};
 $('settingsbtn').onclick=openCfg;$('closecfg').onclick=closeCfg;
 $('palettebtn').onclick=openPal;$('heroWeather').onclick=weather;
 $('grid').addEventListener('wheel',ev=>{if(!document.body.classList.contains('tablet'))return;if(Math.abs(ev.deltaY)>Math.abs(ev.deltaX)){ev.preventDefault();$('grid').scrollLeft+=ev.deltaY;}},{passive:false});
 const divEl=$('tabletDivider');
 let dragW=0,dragX=0,dragging=false;
 divEl.addEventListener('pointerdown',ev=>{if(S.divlock==='1')return;dragging=true;dragX=ev.clientX;dragW=Number(S.sidew)||340;divEl.setPointerCapture(ev.pointerId);ev.preventDefault();});
 divEl.addEventListener('pointermove',ev=>{if(!dragging)return;const w=Math.max(220,Math.min(640,dragW+ev.clientX-dragX));S.sidew=String(Math.round(w/10)*10);save();apply();if($('sidew'))$('sidew').value=S.sidew;if($('sidewv'))$('sidewv').textContent=S.sidew+'px';});
 const endDrag=()=>{dragging=false;};
 divEl.addEventListener('pointerup',endDrag);divEl.addEventListener('pointercancel',endDrag);
 divEl.addEventListener('dblclick',()=>{if(S.divlock==='1'){toast('split is locked');return;}S.sidew='340';save();apply();if($('sidew'))$('sidew').value='340';if($('sidewv'))$('sidewv').textContent='340px';toast('split reset');});
 $('settingsmodal').addEventListener('click',ev=>{if(ev.target.id==='settingsmodal')closeCfg();});
 $('savecfg').onclick=()=>{collectCfg();save();apply();closeCfg();weather();fetchRSS();fetchGH();fetchCrypto();fetchCurrency();toast('applied');};
 const modal=$('settingsmodal');
 let liveTimer=0;
 const liveChange=()=>{
  collectCfg();save();apply();
  const cs=$('clocksize'),ir=$('iconradius'),pw=$('pagewidth'),rd=$('radius'),bd=$('bgdim'),pa=$('panelalpha'),pb=$('panelblur');
  if($('sidewv'))$('sidewv').textContent=$('sidew').value+'px';
  if($('divwv'))$('divwv').textContent=$('divw').value+'px';
  if($('clocksizev'))$('clocksizev').textContent=cs.value+'%';
  if($('iconradiusv'))$('iconradiusv').textContent=ir.value+'px';
  if($('pagewidthv'))$('pagewidthv').textContent=pw.value+'px';
  if($('radiusv'))$('radiusv').textContent=rd.value+'px';
  if($('bgdimv'))$('bgdimv').textContent=bd.value+'%';
  if($('panelalphav'))$('panelalphav').textContent=pa.value+'%';
  if($('panelblurv'))$('panelblurv').textContent=pb.value+'px';
  renderPresets();
 };
 modal.addEventListener('input',liveChange);
 modal.addEventListener('change',()=>{liveChange();clearTimeout(liveTimer);liveTimer=setTimeout(()=>{weather();fetchRSS();fetchGH();},600);});
 const focusKey=()=>new Date(Date.now()-4*3600000).toISOString().slice(0,10);
 const loadFocus=()=>{if(S.focusDate!==focusKey()){S.focus='';S.focusDate=focusKey();save();}if($('focusinput'))$('focusinput').value=S.focus||'';};
 if($('focusinput'))$('focusinput').addEventListener('input',()=>{S.focus=$('focusinput').value;S.focusDate=focusKey();save();});
 loadFocus();
 $('exportcfg').onclick=exportCfg;$('importcfg').onclick=importCfg;$('resetcfg').onclick=resetAll;
 $('bmsave').onclick=()=>{try{const arr=JSON.parse($('bmjson').value);if(!Array.isArray(arr))throw 0;S.bookmarks=arr.filter(x=>x&&x.name&&x.url);save();renderBm();toast('bookmarks applied');}catch(e){toast('invalid bookmark JSON');}};
 document.querySelectorAll('[data-preset]').forEach(b=>b.onclick=()=>applyPreset(b.dataset.preset));
 document.querySelectorAll('[data-act]').forEach(b=>{b.onclick=()=>{const a=b.dataset.act;if(a==='weather')weather();if(a==='bmadd'){const n=prompt('Link name');if(!n)return;const u=prompt('URL','https://');if(!u)return;S.bookmarks.push({name:n,url:u});save();renderBm();toast('bookmark added');}if(a==='todoclear'){S.todos=S.todos.filter(t=>!t.done);save();renderTodos();}if(a==='notesprev')toggleNotesPreview();if(a==='calprev'){S.calOffset=(S.calOffset||0)-1;renderCalendar();}if(a==='calnext'){S.calOffset=(S.calOffset||0)+1;renderCalendar();}if(a==='hn')fetchHN();if(a==='rss')fetchRSS();if(a==='gh')fetchGH();if(a==='crypto')fetchCrypto();if(a==='wiki')fetchWiki();if(a==='quote')renderQuote();if(a==='eq')fetchEarthquakes();if(a==='iss')fetchISS();if(a==='space')fetchSpace();};});
 $('newtodo').addEventListener('keydown',e=>{if(e.key==='Enter')addTodo();});
 $('notes').addEventListener('input',()=>{S.notes=$('notes').value;save();renderNotesPreview();});
 $('pomostart').onclick=()=>{pomoRunning=!pomoRunning;if(pomoRemaining===null)pomoRemaining=pomoTotal();renderPomo();};
 $('pomoreset').onclick=()=>{pomoRunning=false;pomoRemaining=pomoTotal();renderPomo();};
 $('calcgo').onclick=calc;$('calcinput').addEventListener('keydown',e=>{if(e.key==='Enter')calc();});
 ['unitval','unitfrom','unitto'].forEach(id=>$(id).addEventListener('input',unitConvert));
 $('radius').addEventListener('input',()=>{$('radiusv').textContent=$('radius').value+'px';});
 $('bgdim').addEventListener('input',()=>{$('bgdimv').textContent=$('bgdim').value+'%';});
 $('panelalpha').addEventListener('input',()=>{$('panelalphav').textContent=$('panelalpha').value+'%';});
 $('panelblur').addEventListener('input',()=>{$('panelblurv').textContent=$('panelblur').value+'px';});
 $('bgfile').addEventListener('change',e=>handleBgFile(e.target.files&&e.target.files[0]));
 $('bgclear').onclick=()=>{localBg='';idbDel('bg');if(S.bgpreset==='local')S.bgpreset='none';save();apply();fillCfg();toast('local background removed');};
 document.addEventListener('keydown',ev=>{
  if((ev.ctrlKey||ev.metaKey)&&ev.key.toLowerCase()==='k'){ev.preventDefault();openPal();return;}
  if(ev.target.matches('input,textarea,select'))return;
  if(ev.key==='/'){ev.preventDefault();$('q').focus();return;}
  if(ev.key==='Escape'){closePal();closeCfg();}
 });
 $('cmpalette').addEventListener('input',()=>{palSel=0;palRender();});
 $('cmpalette').addEventListener('keydown',ev=>{
  if(ev.key==='ArrowDown'){ev.preventDefault();palSel=Math.min(palSel+1,Math.max(0,palList.length-1));palRender();}
  if(ev.key==='ArrowUp'){ev.preventDefault();palSel=Math.max(palSel-1,0);palRender();}
  if(ev.key==='Enter'){ev.preventDefault();if(palList[palSel]){palList[palSel].run();closePal();}}
  if(ev.key==='Escape')closePal();
 });
 $('cm').addEventListener('click',ev=>{if(ev.target.id==='cm')closePal();});
 matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{if(S.theme==='auto')apply();});
}
const boot=()=>{fillEngines();apply();renderBm();renderPresets();renderTodos();renderNotes();renderCalendar();renderQuote();renderPomo();bind();setupCollapse();setupDrag();tick();setInterval(tick,1000);setInterval(pomoTick,1000);unitConvert();weather();fetchHN();fetchRSS();fetchGH();fetchCrypto();fetchCurrency();fetchWiki();fetchEarthquakes();fetchISS();fetchSpace();};
idbGet('bg').then(v=>{if(v){localBg=v;if(S.bgpreset==='local')apply();}});
// localStorage empty (wiped by a cleaner or blocked): restore the whole config
// from the IndexedDB mirror BEFORE booting — a save() during boot (e.g.
// loadFocus) would otherwise write defaults over the mirror first — then run
// the normal boot so every widget renders the restored config.
let _storedCfg=null;try{_storedCfg=localStorage.getItem('hovepage');}catch(e){}
if(!_storedCfg)idbGet('cfg').then(v=>{try{if(v){S=Object.assign({},DEFAULTS,JSON.parse(v));normalizeS();save();fillCfg();toast('settings restored from backup');}}catch(e){}boot();});
else boot();
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
})();