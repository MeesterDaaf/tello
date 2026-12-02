/* Python-editor: bewaart code per opslagsleutel, Tab/Enter-inspringen en snippets invoegen. */
const PyEditor=(ta=>{
 let key='';
 const save=()=>store.set(key,ta.value);
 ta.addEventListener('input',save);
 ta.addEventListener('keydown',e=>{
  if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();ta.setRangeText('    ',ta.selectionStart,ta.selectionEnd,'end');save();}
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
  open(k,def){key=k;ta.value=store.get(k)??def();},
  set(v){ta.value=v;save();},
  insert};
})($('#pycode'));
