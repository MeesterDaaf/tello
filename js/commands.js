/* Tekstcommando's: parser (tekst -> boom + platte lijst) en export naar Python. Geen DOM. */
const Commands=(()=>{
const PRESETS={
rings:`# Ringenparcours (level Vrij oefenen)
takeoff
up 40
forward 200
forward 100
cw 90
forward 200
up 50
ccw 90
forward 200
land`,
square:`# Een vierkant van 1 meter
takeoff
repeat 4
  forward 100
  cw 90
end
land`,
flips:`# Flipshow (batterij moet boven 50% zijn)
takeoff
up 50
flip f
wait 1
flip b
cw 360
flip l
land`,
empty:`takeoff
land`};
const RANGE={forward:[20,500],back:[20,500],left:[20,500],right:[20,500],up:[20,500],down:[20,500],cw:[1,360],ccw:[1,360],wait:[0.1,30],repeat:[1,20]};
function parse(txt){
 const root=[],stack=[root],lines=txt.split('\n');
 for(let i=0;i<lines.length;i++){
  const raw=lines[i].trim(),n=i+1;if(!raw||raw.startsWith('#'))continue;
  const parts=raw.toLowerCase().split(/\s+/),op=parts[0],a=parts[1],cur=stack[stack.length-1];
  if(parts.length>2)return{err:`Regel ${n}: te veel woorden in "${raw}".`};
  if(op==='end'){if(stack.length<2)return{err:`Regel ${n}: "end" zonder "repeat".`};stack.pop();continue;}
  if(op==='takeoff'||op==='land'){if(a)return{err:`Regel ${n}: "${op}" heeft geen getal nodig.`};cur.push({op,raw,line:n});continue;}
  if(op==='flip'){if(!['f','b','l','r'].includes(a))return{err:`Regel ${n}: gebruik flip f, flip b, flip l of flip r.`};cur.push({op,arg:a,raw,line:n});continue;}
  if(RANGE[op]){const v=Number(a),[lo,hi]=RANGE[op];
   if(!a||!isFinite(v)||v<lo||v>hi||(op!=='wait'&&!Number.isInteger(v)))return{err:`Regel ${n}: "${op}" heeft een ${op!=='wait'?'heel ':''}getal tussen ${lo} en ${hi} nodig.`};
   const node={op,arg:v,raw,line:n};cur.push(node);if(op==='repeat'){node.body=[];stack.push(node.body);}continue;}
  return{err:`Regel ${n}: onbekend commando "${parts[0]}".`};}
 if(stack.length>1)return{err:'Er mist een "end" bij een "repeat".'};
 /* Eerst tellen, dan pas uitrollen: geneste repeats (20^n) zouden anders het tabblad bevriezen. */
 const size=ns=>ns.reduce((n,x)=>n+(x.op==='repeat'?x.arg*size(x.body):1),0),total=size(root);
 if(!total)return{err:'Er staan nog geen commando\'s in de missie.'};
 if(total>400)return{err:'De missie is te lang (meer dan 400 stappen).'};
 const flat=[];(function f(ns){for(const x of ns){if(x.op==='repeat'){if(size(x.body))for(let k=0;k<x.arg;k++)f(x.body);}else flat.push(x);}})(root);
 return{tree:root,cmds:flat};}
const PYNAME={forward:'move_forward',back:'move_back',left:'move_left',right:'move_right',up:'move_up',down:'move_down',cw:'rotate_clockwise',ccw:'rotate_counter_clockwise'};
const FLIPN={f:'flip_forward',b:'flip_back',l:'flip_left',r:'flip_right'};
function toPy(tree){
 const out=['from djitellopy import Tello','import time','','tello = Tello()','tello.connect()','print("Batterij:", tello.get_battery(), "%")',''];
 (function w(ns,ind){for(const c of ns){
  if(c.op==='repeat'){out.push(`${ind}for i in range(${c.arg}):`);w(c.body,ind+'    ');}
  else if(c.op==='takeoff'||c.op==='land')out.push(`${ind}tello.${c.op}()`);
  else if(c.op==='wait')out.push(`${ind}time.sleep(${c.arg})`);
  else if(c.op==='flip')out.push(`${ind}tello.${FLIPN[c.arg]}()`);
  else out.push(`${ind}tello.${PYNAME[c.op]}(${c.arg})`);}})(tree,'');
 return out.join('\n');}
return{PRESETS,parse,toPy,PYNAME,FLIPN};
})();
