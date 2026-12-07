/* App: koppelt de pagina aan levels, editors, Python, simulatie (Flight) en 3D-zaal (World). */
{
const S=Flight.S,ctl=Flight.ctl;
const routeEl=$('#route'),logEl=$('#log'),checksEl=$('#checks'),code=$('#code');
const world=createWorld($('#scene'));
const pyStatus=t=>{$('#pystat').textContent=t;};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const done=new Set((store.get('tello-done')||'').split(',').filter(Boolean));
const q=new URLSearchParams(location.search),DOCENT=q.has('docent')||q.has('alles'); /* docentlink: Tello-simulator.html?docent (alles werkt ook): alles open + oplossingknop */
if(DOCENT){const sc=document.createElement('script');sc.src='js/solutions.js';sc.onload=()=>setMode(mode);document.body.appendChild(sc);}
/* Lespakket van de docent: ?les=1a,1b,3a toont alleen die levels (plus Vrij oefenen), in de volgorde van de leerlijn. */
const les=q.get('les')?.split(','),PATH=les?LEVELS.filter(l=>!l.checks.length||les.includes(l.id)):LEVELS;
/* Open als het vorige level gehaald is of niets te halen heeft (zoals Vrij oefenen). */
function unlocked(l){const i=PATH.indexOf(l),prev=PATH[i-1];return DOCENT||!prev||!prev.checks.length||done.has(prev.id);}
const modesOf=l=>(l.modes||['python']).filter(m=>m!=='blocks'||Blocks);
const saved=PATH.find(l=>l.id===store.get('tello-level'));
let LV=saved&&unlocked(saved)?saved:PATH[0],mode='python';

/* ---------- meldingen ---------- */
function say(t,k){const m=$('#msg');m.textContent=t;m.className='hud'+(k?' '+k:'');}
function log(t,k){const e=logEl.querySelector('.empty');if(e)e.remove();const li=document.createElement('li');li.textContent=t;if(k)li.className=k;logEl.appendChild(li);while(logEl.children.length>120)logEl.firstChild.remove();logEl.scrollTop=logEl.scrollHeight;}
function showChecks(res){
 checksEl.innerHTML='';
 if(!LV.checks.length){const li=document.createElement('li');li.textContent='Geen checklist in dit level.';checksEl.appendChild(li);return;}
 for(const[t,f]of LV.checks){const li=document.createElement('li');li.textContent=t;if(res)li.className=f(res)?'ok':'bad';checksEl.appendChild(li);}}
Flight.on.say=say;Flight.on.log=log;
$('#zoomIn').addEventListener('click',()=>world?.zoom(0.8));
$('#zoomOut').addEventListener('click',()=>world?.zoom(1.25));
$('#orbL').addEventListener('click',()=>world?.orbit(-0.4));$('#orbR').addEventListener('click',()=>world?.orbit(0.4));
$('#view').addEventListener('change',e=>{for(const id of ['#zoomIn','#zoomOut','#orbL','#orbR'])$(id).hidden=e.target.value==='fpv';});
if(!world)say('De 3D-weergave kon niet laden. Controleer je internetverbinding en herlaad de pagina.','bad');

/* hoogte van kopbalk + leerlijn, zodat de werkplek precies in het venster past (zie style.css) */
new ResizeObserver(()=>document.documentElement.style.setProperty('--bars',$('.top').offsetHeight+routeEl.offsetHeight+'px')).observe(routeEl);

/* ---------- levels ---------- */
/* Leerlijn-balk: per hoofdstuk een groep knoppen (gehaald, huidig, open of op slot).
   Een level op slot blijft klikbaar en zegt welk level je eerst moet halen. */
const LOCK='<svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path fill="currentColor" d="M4 7V5a4 4 0 0 1 8 0v2h1v8H3V7zm2 0h4V5a2 2 0 0 0-4 0z"/></svg>';
function fillLevels(){
 routeEl.innerHTML='';let grp=null,ch=-1;
 for(const l of PATH){
  if(l.ch!==ch){ch=l.ch;grp=document.createElement('div');grp.className='leg';grp.setAttribute('role','group');
   const h=document.createElement('span');h.className='legname';h.id='leg'+ch;h.textContent=ch?CHAPTERS[ch]:'Zonder opdracht';
   grp.setAttribute('aria-labelledby',h.id);const row=document.createElement('div');row.className='stops';grp.append(h,row);routeEl.appendChild(grp);}
  const b=document.createElement('button'),open=unlocked(l),ok=done.has(l.id);
  b.type='button';b.className='stop'+(ok?' done':'')+(open?'':' locked');b.dataset.id=l.id;b.title=l.name;
  b.innerHTML=(ok?'✓ ':open?'':LOCK+' ')+(l.ch?l.id:l.name);
  b.setAttribute('aria-label',l.name+(ok?', gehaald':open?'':', op slot'));
  if(l===LV)b.setAttribute('aria-current','step');
  if(!open)b.setAttribute('aria-disabled','true');
  grp.lastChild.appendChild(b);}
 routeEl.querySelector('[aria-current]')?.scrollIntoView({block:'nearest',inline:'center'});}
routeEl.addEventListener('click',e=>{
 const b=e.target.closest('.stop');if(!b)return;
 if(ctl.running){say('Stop eerst de missie voordat je een ander level kiest.','bad');return;}
 const l=PATH.find(x=>x.id===b.dataset.id);
 /* noem het eerste level dat nog gehaald moet worden, niet alleen het vorige */
 if(!unlocked(l)){const todo=PATH.find(x=>x.checks.length&&!done.has(x.id));say(`Haal eerst ${todo.name}, dan gaat het volgende level open.`,'bad');return;}
 choose(l);});
const pyDefault=()=>typeof LV.py==='function'?LV.py():LV.py;
const loadPy=()=>{if(LV.py)PyEditor.open('tello-py-'+LV.id,pyDefault);};
/* Toont alleen de tabbladen die bij dit level horen en opent de eerste. */
function showModes(){
 const ms=modesOf(LV);
 $('#tabP').hidden=!ms.includes('python');$('#tabC').hidden=!ms.includes('code');$('#tabB').hidden=!ms.includes('blocks');
 setMode(ms[0]);}
function reset(quiet){
 Flight.reset(LV);world?.reset(LV,Flight.tables);
 $('#lvChap').textContent=LV.ch?CHAPTERS[LV.ch]:'';$('#lvTitle').textContent=LV.name;
 $('#goal').textContent=LV.goal;showChecks(null);$('#next').hidden=true;
 if(!quiet)say(LV.random?'Nieuwe vlucht: de tafel staat nu ergens anders.':'Klaar voor een nieuwe vlucht.');}
function choose(l){
 LV=l;store.set('tello-level',LV.id);fillLevels();loadPy();showModes();reset(true);
 logEl.innerHTML='<li class="empty">Nog niets gevlogen.</li>';say('Lees de opdracht en klik op Missie starten.');}
$('#next').addEventListener('click',()=>{const n=PATH[PATH.indexOf(LV)+1];if(n&&!ctl.running)choose(n);});

/* ---------- editors en tabs ---------- */
const codeLines=lineNumbers(code);
const setCode=v=>{code.value=v;codeLines.clear();codeLines.refresh();};
setCode(Commands.PRESETS.rings);
if(Blocks){Blocks.build(Commands.parse(code.value).tree);new ResizeObserver(()=>{if(!$('#edB').hidden)Blocks.resize();}).observe($('#edB'));}
$('#starter').addEventListener('click',()=>{PyEditor.set(pyDefault());say('Starterscode teruggezet.');});
$('#solution').addEventListener('click',()=>{PyEditor.set(SOLUTIONS[LV.id]);say('Oplossing geladen. Druk op Start om hem te laten vliegen.');});
$('#libq').addEventListener('input',e=>Library.render($('#lib'),e.target.value,PyEditor.insert));
Library.render($('#lib'),'',PyEditor.insert);
/* Bibliotheek: paneel over de zaal. Open tijdens het programmeren, dicht bij het vliegen. */
const libCard=$('#libCard'),libBtn=$('#libBtn');
function showLib(open,focusBack){
 libCard.hidden=!open;libBtn.setAttribute('aria-expanded',open);
 if(open)$('#libq').focus();else if(focusBack)libBtn.focus();}
libBtn.addEventListener('click',()=>showLib(libCard.hidden));
$('#libClose').addEventListener('click',()=>showLib(false,true));
libCard.addEventListener('keydown',e=>{if(e.key==='Escape'){e.preventDefault();showLib(false,true);}});
PyEditor.setCompletions(Library.methods());
const TABS=[[$('#tabP'),'python'],[$('#tabC'),'code'],[$('#tabB'),'blocks']];
function setMode(m){
 if(!modesOf(LV).includes(m))return;mode=m;
 for(const[t,v]of TABS){const on=v===m;t.setAttribute('aria-selected',on);t.tabIndex=on?0:-1;}
 $('#edP').hidden=m!=='python';$('#edC').hidden=m!=='code';$('#edB').hidden=m!=='blocks';
 $('#preset').hidden=m==='python';libBtn.hidden=$('#pyHint').hidden=m!=='python';if(m!=='python')showLib(false);$('#starter').hidden=m!=='python';$('#solution').hidden=!(m==='python'&&typeof SOLUTIONS!=='undefined'&&SOLUTIONS[LV.id]);$('#convRow').hidden=m==='python';
 $('#conv').textContent=m==='blocks'?'Toon als code':'Maak blokken van deze code';
 if(m==='blocks'){Blocks.resize();Blocks.home();}
 $('#pystat').hidden=m!=='python';
 if(m==='python')Python.load(pyStatus);}
for(const[t,v]of TABS)t.addEventListener('click',()=>setMode(v));
/* Tabbladen met pijltjes, Home en End (WAI-ARIA tabs-patroon); alleen de zichtbare tellen mee. */
$('.tabs').addEventListener('keydown',e=>{
 const vis=TABS.filter(([t])=>!t.hidden),i=vis.findIndex(([,v])=>v===mode),n=vis.length;
 const j={ArrowRight:i+1,ArrowLeft:i-1+n,Home:0,End:n-1}[e.key];if(j===undefined)return;
 e.preventDefault();const[t,v]=vis[j%n];setMode(v);t.focus();});
$('#conv').addEventListener('click',()=>{
 if(mode==='blocks'){setCode(Blocks.toText()||'# Zet blokken onder "bij start"');setMode('code');}
 else{const p=Commands.parse(code.value);if(p.err){say(p.err,'bad');return;}Blocks.build(p.tree);setMode('blocks');}});
$('#preset').addEventListener('change',e=>{const v=e.target.value;if(!v)return;setCode(Commands.PRESETS[v]);Blocks?.build(Commands.parse(code.value).tree);e.target.value='';say('Voorbeeld geladen.');});
/* Tekst van de huidige tekst/blokken-editor. */
const commandText=()=>mode==='blocks'?Blocks.toText():code.value;

/* ---------- missie ---------- */
function setUI(){$('#run').disabled=ctl.running;$('#stop').disabled=!ctl.running;routeEl.classList.toggle('busy',ctl.running);}
async function getMission(){
 if(mode==='python'){const m=await Python.run(PyEditor.value,Flight.tables,pyStatus);return m.err?m:{...m,text:PyEditor.value};}
 const txt=commandText();
 if(mode==='blocks'&&!txt.trim())return{err:'Zet je blokken onder "bij start".'};
 const p=Commands.parse(txt);if(p.err)return{err:p.err};
 return{cmds:p.cmds,text:txt};}
async function run(){
 showLib(false); /* je wilt de vlucht zien */
 if(ctl.running||Flight.busy)return;
 if(S.crashed||S.tookoff)reset(true);
 ctl.running=true;ctl.stopReq=false;setUI();logEl.innerHTML='';showChecks(null);
 const runMode=mode;let m=null,step=0,cur=null; /* tabwissel tijdens de vlucht verandert niets aan deze missie */
 /* Fout of crash op een regel: markeer die in de regelnummers van de editor waar de missie vandaan kwam. */
 PyEditor.clearMark();codeLines.clear();const ed=runMode==='python'?PyEditor:runMode==='code'?codeLines:null;
 const markLine=(msg,line)=>{const n=line||+(/^Regel (\d+):/.exec(msg)||[])[1];if(n)ed?.mark(n,msg);};
 try{
  m=await getMission();
  if(m.err){say(m.err,'bad');log(m.err,'bad');markLine(m.err);return;}
  say('Missie loopt…');
  for(const c of m.cmds){if(ctl.stopReq)break;
   if(c.op==='print'){await Flight.exec(c);continue;}
   step++;cur=c;log(`${runMode==='python'?`Regel ${c.line}`:`Stap ${step}`}: ${c.raw}`);$('#now').textContent=c.raw;
   if(runMode==='blocks')Blocks.highlight(c.line);
   await Flight.exec(c);if(S.crashed)break;await sleep(200);}
  if(S.crashed&&cur)markLine('Botsing',cur.line);
  if(m.pyErr&&!S.crashed&&!ctl.stopReq){say(m.pyErr,'bad');log(m.pyErr,'bad');markLine(m.pyErr);if(S.flying){log('Je programma stopte door een fout. De drone landt zelf.');await Flight.land();}}
  else if(ctl.stopReq&&!S.crashed&&S.flying){say('Missie gestopt. De drone landt.');await Flight.land();}
 }catch(e){console.error(e);say(e.message,'bad');log(e.message,'bad');markLine(e.message,cur?.line);if(S.flying&&!S.crashed)await Flight.land().catch(()=>{});}
 finally{Blocks?.highlight(null);ctl.running=false;$('#now').textContent='–';setUI();} /* knoppen nooit vast */
 if(resetAfter){resetAfter=false;reset();return;}
 if(!m||m.err)return;
 if(!ctl.stopReq||S.crashed||ctl.lowBat)finish(m);else if(!S.crashed)say('Missie gestopt.');}
/* Code zonder commentaar en tekst tussen aanhalingstekens, zodat "# gebruik een for-lus" geen check afvinkt. */
const codeForChecks=src=>src.replace(/("""[\s\S]*?"""|'''[\s\S]*?'''|"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|#[^\n]*)/g,t=>t[0]==='#'?'':'""');
function finish(m){
 const res={...Flight.result(),code:codeForChecks(m.text||'')};
 showChecks(res);
 if(S.crashed||m.pyErr)return;
 if(S.flying){say('Missie klaar, maar de drone zweeft nog. Eindig met land().','bad');return;}
 if(LV.checks.length&&LV.checks.every(([,f])=>f(res))){
  say(`${LV.name} gehaald!`,'ok');log('Level gehaald!','ok');
  const next=PATH[PATH.indexOf(LV)+1];
  if(!done.has(LV.id)){done.add(LV.id);store.set('tello-done',[...done].join(','));fillLevels();if(next)log(`${next.name} is nu open.`,'ok');}
  if(next){const b=$('#next');b.textContent='Volgend level: '+next.name;b.hidden=false;}}
 else if(LV.checks.length)say('Missie klaar, maar nog niet alles in de checklist is groen.','bad');
 else say('Missie voltooid!','ok');}
$('#run').addEventListener('click',run);
$('#stop').addEventListener('click',()=>{ctl.stopReq=true;});
let resetAfter=false; /* Opnieuw beginnen tijdens een missie: eerst stoppen/landen, dan resetten */
$('#reset').addEventListener('click',()=>{if(ctl.running){ctl.stopReq=true;resetAfter=true;}else reset();});
let hiddenAt=0;document.addEventListener('visibilitychange',()=>{if(document.hidden)hiddenAt=performance.now();else Flight.resume(hiddenAt);});

/* ---------- lespakket maken (docent) ---------- */
if(DOCENT){
 const pick=$('#lesPick'),link=$('#lesLink'),copy=$('#lesCopy');
 CHAPTERS.forEach((name,ch)=>{
  const ls=LEVELS.filter(l=>l.ch===ch&&l.checks.length);if(!ls.length)return;
  const fs=document.createElement('fieldset'),lg=document.createElement('legend');lg.textContent=name;fs.append(lg);
  for(const l of ls){const lb=document.createElement('label'),cb=document.createElement('input');
   cb.type='checkbox';cb.value=l.id;cb.checked=!les||les.includes(l.id);lb.append(cb,' '+l.name);fs.append(lb);}
  pick.append(fs);});
 const update=()=>{const ids=[...pick.querySelectorAll('input:checked')].map(c=>c.value);
  link.value=ids.length?location.href.split(/[?#]/)[0]+'?les='+ids.join(','):'';copy.disabled=!ids.length;};
 pick.addEventListener('change',update);update();
 copy.addEventListener('click',async()=>{
  try{await navigator.clipboard.writeText(link.value);say('Link gekopieerd. Zet hem in de ELO.','ok');}
  catch(_){link.select();say('Kopiëren lukte niet. De link is geselecteerd: kopieer hem met Cmd/Ctrl+C.','bad');}});
 $('#lesCard').hidden=false;}

/* ---------- export naar Python ---------- */
const ipEl=$('#droneIp'),IP_RE=/^((25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(25[0-5]|2[0-4]\d|1?\d?\d)$/;
ipEl.value=store.get('tello-ip')||'';
ipEl.addEventListener('input',()=>{store.set('tello-ip',ipEl.value.trim());ipEl.removeAttribute('aria-invalid');});
/* Zet het IP van de drone in een lege Tello(); een adres dat de student zelf schreef blijft staan. */
const withIp=(txt,ip)=>ip?txt.replace(/\bTello\(\s*\)/g,`Tello("${ip}")`):txt;
$('#py').addEventListener('click',async()=>{
 const pre=$('#pyout'),btn=$('#py'),ip=ipEl.value.trim();let txt;
 if(ip&&!IP_RE.test(ip)){ipEl.setAttribute('aria-invalid','true');ipEl.focus();say('Dat IP-adres klopt niet. Het ziet eruit als 192.168.50.103.','bad');return;}
 if(mode==='python')txt=PyEditor.value;
 else{const p=Commands.parse(commandText());if(p.err){say(p.err,'bad');return;}txt=Commands.toPy(p.tree);}
 txt=withIp(txt,ip);
 pre.textContent=txt;pre.hidden=false;
 try{await navigator.clipboard.writeText(txt);btn.textContent='Gekopieerd!';}
 catch(_){const r=document.createRange();r.selectNodeContents(pre);const s=getSelection();s.removeAllRanges();s.addRange(r);btn.textContent='Geselecteerd: kopieer met Cmd+C';}
 setTimeout(()=>{btn.textContent='Kopieer als Python';},2500);});

/* ---------- telemetrie ---------- */
function telemetry(){
 $('#tH').textContent=Math.round(S.y*100)+' cm';
 const b=Math.round(S.bat);$('#tB').textContent=b+'%';const bb=$('#tBb');bb.style.width=b+'%';bb.style.background=b<20?'var(--bad)':b<50?'var(--acc)':'var(--ok)';
 $('#tY').textContent=Math.round((((-S.yaw*180/Math.PI)%360)+360)%360)+'°';
 $('#tP').textContent=Math.round(S.x*100)+', '+Math.round((2-S.z)*100);
 const rings=Flight.rings;$('#tR').textContent=rings.length?rings.filter(r=>r.passed).length+' / '+rings.length:'–';
 $('#tS').textContent=S.crashed?'Crash':!S.flying?'Grond':'Vliegt';}

/* ---------- start ---------- */
fillLevels();loadPy();showModes();reset(true);
let last=performance.now(),tick=0;
const viewSel=$('#view');
function frame(now){
 requestAnimationFrame(frame); /* eerst plannen: één fout mag de lus (en dus de vlucht) niet stilzetten */
 const dt=Math.min(0.05,(now-last)/1000);last=now;
 try{
  Flight.step(dt,now);
  world?.render(S,Flight.rings,Flight.surf(),viewSel.value,dt);
  if(++tick%6===0)telemetry();
 }catch(e){console.error(e);}}
requestAnimationFrame(frame);
}
