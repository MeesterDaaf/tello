/* Snelle controle zonder browser: node scripts/check.js
   Laadt util, levels, commands en flight zoals de pagina dat doet, met een nepklok,
   en vliegt een paar missies na. Faalt met exitcode 1 als iets niet klopt. */
const fs=require('fs'),path=require('path'),vm=require('vm');
let clock=0;
const ctx=vm.createContext({performance:{now:()=>clock},setTimeout,console});
for(const f of ['util','levels','commands','flight'])
 vm.runInContext(fs.readFileSync(path.join(__dirname,'..','js',f+'.js'),'utf8'),ctx,{filename:f+'.js'});
const{LEVELS,Commands,Flight}=vm.runInContext('({LEVELS,Commands,Flight})',ctx);

let fails=0;
const ok=(cond,msg)=>{console.log((cond?'  ok   ':'  FOUT ')+msg);if(!cond)fails++;};

/* Vliegt tekstcode in level `id` met stappen van 16 ms, zoals de pagina met requestAnimationFrame. */
async function fly(id,txt){
 const lv=LEVELS.find(l=>l.id===id);Flight.reset(lv);Flight.ctl.stopReq=false;
 const p=Commands.parse(txt);if(p.err)throw new Error(p.err);
 for(const c of p.cmds){
  if(Flight.S.crashed)break;
  let done=false,err=null;Flight.exec(c).then(()=>done=true,e=>{err=e;done=true;});
  while(!done){clock+=16;Flight.step(0.016,clock);await new Promise(r=>setImmediate(r));}
  if(err)throw err;}
 const res={...Flight.result(),code:txt};
 return{res,checks:lv.checks.map(([label,f])=>[label,f(res)])};}
const allOk=r=>r.checks.every(([,v])=>v);

(async()=>{
 console.log('Commands.parse');
 ok(Commands.parse('takeoff\nrepeat 20\nrepeat 20\nforward 20\nend\nend\nland').err?.includes('400'),'geneste repeats boven 400 stappen geven een fout (zonder te bevriezen)');
 ok(Commands.parse('takeoff\nrepeat 3\nend\nland').cmds?.length===2,'lege repeat wordt overgeslagen');
 ok(Commands.parse('takeoff\nforward 10').err?.startsWith('Regel 2'),'te kleine afstand geeft een fout met regelnummer');
 ok(Commands.parse('takeoff\nrepeat 2\nforward 50').err?.includes('end'),'ontbrekende end wordt gemeld');
 ok(Commands.toPy(Commands.parse('takeoff\nrepeat 2\ncw 90\nend\nland').tree).includes('for i in range(2):\n    tello.rotate_clockwise(90)'),'toPy maakt een for-lus van repeat');

 console.log('Vluchten');
 let r=await fly('l1','takeoff\nforward 250\nland');
 ok(allOk(r),'level 1: recht vooruit naar B haalt alle checks');
 r=await fly('l2l','takeoff\nrepeat 4\nforward 150\ncw 90\nend\nland');
 ok(allOk(r),'level 3: vierkant met repeat haalt alle checks');
 r=await fly('l2','takeoff\nforward 150\ncw 90\nforward 150\ncw 90\nforward 150\ncw 90\nforward 150\ncw 90\nland');
 ok(allOk(r),'level 2: uitgeschreven vierkant haalt alle checks');
 r=await fly('vrij',Commands.PRESETS.rings);
 ok(r.res.rings===3&&!r.res.crashed,'voorbeeld "Ringenparcours" haalt de 3 ringen in Vrij oefenen');
 r=await fly('vrij','takeoff\nforward 500\nforward 500\nland');
 ok(r.res.crashed,'tegen de muur vliegen is een botsing');
 r=await fly('l1','takeoff\nforward 200\nland');
 ok(!allOk(r)&&r.res.landedOn===null,'50 cm te kort landt niet op B');

 console.log(fails?`\n${fails} controle(s) mislukt.`:'\nAlles in orde.');
 process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
