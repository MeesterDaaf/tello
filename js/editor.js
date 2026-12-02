/* Regelnummers links naast een textarea, plus een foutmarkering op één regel.
   refresh(): aanroepen na ta.value=... in code (typen wordt vanzelf bijgehouden).
   mark(regel, melding): nummer rood, lichtrode band over de regel, scrollt hem in beeld. Typen wist hem.
   Werkt omdat de editor niet afbreekt (white-space:pre): 1 regel = 1 nummer = 1 regelhoogte. */
function lineNumbers(ta){
 const g=document.createElement('div');g.className='gutter';g.setAttribute('aria-hidden','true');
 const nums=document.createElement('div'),num=document.createElement('div'),band=document.createElement('div');
 num.className='errnum';band.className='errband';num.hidden=band.hidden=true;
 g.append(num,nums);ta.before(g);ta.before(band);ta.parentElement.classList.add('lines');
 let n=0,bad=0;
 const geo=()=>{const cs=getComputedStyle(ta),lh=parseFloat(cs.lineHeight);return{lh,y:parseFloat(cs.paddingTop)+(bad-1)*lh};};
 const sync=()=>{g.scrollTop=ta.scrollTop;if(bad){const{lh,y}=geo();band.style.top=(ta.offsetTop+y-ta.scrollTop)+'px';band.style.height=lh+'px';}};
 const refresh=()=>{const m=ta.value.split('\n').length;if(m!==n){n=m;nums.textContent=Array.from({length:n},(_,i)=>i+1).join('\n');}sync();};
 const clear=()=>{bad=0;num.hidden=band.hidden=true;num.title='';};
 function mark(line,msg){
  if(!(line>=1&&line<=n))return;
  bad=line;const{lh,y}=geo();
  num.textContent=line;num.title=msg||'';num.style.top=y+'px';num.style.height=lh+'px';
  band.style.left=ta.offsetLeft+'px';num.hidden=band.hidden=false;
  if(y<ta.scrollTop||y+lh>ta.scrollTop+ta.clientHeight)ta.scrollTop=Math.max(0,y-ta.clientHeight/3);
  sync();}
 ta.addEventListener('input',()=>{clear();refresh();});
 ta.addEventListener('scroll',sync);
 refresh();return{refresh,mark,clear};}

/* Python-editor: bewaart code per opslagsleutel, Tab/Enter-inspringen, snippets invoegen
   en suggesties na "tello." (lijst komt via setCompletions). */
const PyEditor=(ta=>{
 let key='';
 const lines=lineNumbers(ta);
 const save=()=>{store.set(key,ta.value);lines.clear();lines.refresh();}; /* elke wijziging wist de foutmarkering */

 /* ---------- suggesties ---------- */
 let items=[],hits=[],act=0,cw=0;
 const box=document.createElement('ul');box.className='ac';box.id='ac';box.setAttribute('role','listbox');box.hidden=true;
 ta.parentElement.appendChild(box);
 /* aantal suggesties voor schermlezers */
 const live=document.createElement('span');live.className='sr-only';live.setAttribute('aria-live','polite');ta.parentElement.appendChild(live);
 ta.setAttribute('aria-autocomplete','list');ta.setAttribute('aria-controls','ac');
 /* "tello.mo" vlak voor de cursor -> match met het getypte deel in [1]. */
 const typed=()=>/\btello\.(\w*)$/.exec(ta.value.slice(0,ta.selectionStart));
 function hide(){live.textContent='';box.hidden=true;hits=[];ta.removeAttribute('aria-activedescendant');}
 function mark(){[...box.children].forEach((li,i)=>li.setAttribute('aria-selected',i===act));ta.setAttribute('aria-activedescendant','ac'+act);box.children[act].scrollIntoView({block:'nearest'});}
 /* Zet de lijst onder de cursor (of erboven als er onderin geen plek is). Monospace: kolom x tekenbreedte. */
 function place(){
  const cs=getComputedStyle(ta);
  if(!cw){const c=document.createElement('canvas').getContext('2d');c.font=cs.font;cw=c.measureText('M').width;}
  const lines=ta.value.slice(0,ta.selectionStart).split('\n'),row=lines.length-1,col=lines[row].length,lh=parseFloat(cs.lineHeight);
  let top=parseFloat(cs.paddingTop)+(row+1)*lh-ta.scrollTop;
  if(top+box.offsetHeight>ta.clientHeight)top-=lh+box.offsetHeight;
  const left=parseFloat(cs.paddingLeft)+col*cw-ta.scrollLeft;
  /* lijst staat in .ed, de textarea begint na de regelnummers: offsetLeft erbij */
  box.style.top=Math.max(0,top)+'px';box.style.left=ta.offsetLeft+Math.max(0,Math.min(ta.clientWidth-box.offsetWidth,left))+'px';}
 function show(){
  const m=typed();if(!m){hide();return;}
  const q=m[1].toLowerCase(),starts=i=>i.call.toLowerCase().startsWith(q);
  hits=items.filter(i=>i.call.toLowerCase().includes(q)).sort((a,b)=>starts(b)-starts(a));
  if(!hits.length){hide();return;}
  act=0;box.innerHTML='';
  hits.forEach((it,i)=>{
   const li=document.createElement('li');li.id='ac'+i;li.setAttribute('role','option');
   const b=document.createElement('b');b.textContent=it.name;const s=document.createElement('span');s.textContent=it.desc;li.append(b,s);
   li.addEventListener('mousedown',e=>{e.preventDefault();pick(i);});box.appendChild(li);});
  if(box.hidden)live.textContent=hits.length===1?'1 suggestie':hits.length+' suggesties';
  box.hidden=false;mark();place();}
 /* Vervangt het getypte deel door de aanroep en selecteert het eerste getal, zoals bij de bibliotheek. */
 function pick(i){
  const m=typed(),it=hits[i];hide();if(!m||!it)return;
  const end=ta.selectionStart,start=end-m[1].length;
  ta.setRangeText(it.call,start,end,'end');
  const num=/-?\d+/.exec(it.call);if(num)ta.setSelectionRange(start+num.index,start+num.index+num[0].length);
  save();}
 ta.addEventListener('blur',hide);ta.addEventListener('click',hide);ta.addEventListener('scroll',hide);

 ta.addEventListener('input',()=>{save();show();});
 let escOut=false; /* Esc en dan Tab: focus verlaat de editor (anders vangt Tab hem op) */
 ta.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&escOut){escOut=false;return;}
  escOut=e.key==='Escape'&&box.hidden;
  if(!box.hidden){
   if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();act=(act+(e.key==='ArrowDown'?1:-1)+hits.length)%hits.length;mark();return;}
   if(e.key==='Enter'||e.key==='Tab'){e.preventDefault();pick(act);return;}
   if(e.key==='Escape'){e.preventDefault();hide();return;}
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')hide();}
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end');save();}
  /* Enter vlak voor de laatste ")" (na het invullen van een getal) gaat eerst naar het eind van de regel. */
  if(e.key==='Enter'&&ta.selectionStart===ta.selectionEnd){const rest=ta.value.slice(ta.selectionStart).split('\n')[0];if(/^\)+$/.test(rest))ta.setSelectionRange(ta.selectionStart+rest.length,ta.selectionStart+rest.length);}
  if(e.key==='Enter'){const s=ta.selectionStart,line=ta.value.slice(0,s).split('\n').pop();let ind=line.match(/^\s*/)[0];if(/:\s*$/.test(line))ind+='    ';if(ind){e.preventDefault();ta.setRangeText('\n'+ind,s,ta.selectionEnd,'end');save();}}});

 /* Zet snip op de regel van de cursor (of eronder) en selecteert het eerste getal. */
 function insert(snip){
  const v=ta.value,pos=ta.selectionStart;
  const ls=v.lastIndexOf('\n',pos-1)+1,le=(v.indexOf('\n',pos)+1||v.length+1)-1,line=v.slice(ls,le),ind=line.match(/^\s*/)[0];
  let text,at;
  if(!line.trim()){text=ind+snip;ta.setRangeText(text,ls,le,'end');at=ls;}
  else{const ni=/:\s*$/.test(line)?ind+'    ':ind;text='\n'+ni+snip;ta.setRangeText(text,le,le,'end');at=le;}
  const num=/-?\d+/.exec(text);
  ta.focus();
  if(num)ta.setSelectionRange(at+num.index,at+num.index+num[0].length);
  save();}
 return{
  get value(){return ta.value;},
  /* Opent de code onder `k`; zonder opgeslagen code wordt def() gebruikt. */
  open(k,def){key=k;ta.value=store.get(k)??def();ta.scrollTop=0;lines.clear();lines.refresh();},
  set(v){ta.value=v;save();},
  insert,
  /* list: [{name, desc, call}], call = wat na "tello." komt, bv. "move_forward(100)". */
  setCompletions(list){items=list;},
  /* foutmarkering in de regelnummers */
  mark:(line,msg)=>lines.mark(line,msg),clearMark:()=>lines.clear()};
})($('#pycode'));
