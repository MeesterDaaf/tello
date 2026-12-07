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
async function fly(id,txt,code=txt){
 const lv=LEVELS.find(l=>l.id===id);Flight.reset(lv);Flight.ctl.stopReq=false;
 const p=Commands.parse(txt);if(p.err)throw new Error(p.err);
 for(const c of p.cmds){
  if(Flight.S.crashed)break;
  let done=false,err=null;Flight.exec(c).then(()=>done=true,e=>{err=e;done=true;});
  while(!done){clock+=16;Flight.step(0.016,clock);await new Promise(r=>setImmediate(r));}
  if(err)throw err;}
 const res={...Flight.result(),code};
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
 const sq=n=>`repeat 4\nforward ${n}\ncw 90\nend`;
 /* Per level: een vlucht in tekstcommando's die de ringen en het platform haalt.
    `code` is de Python-code waar de codechecks (lus, def, variabelen) naar kijken. */
 const flights=[
  ['1a','takeoff\nforward 250\nland','tello.move_forward(250)'],
  ['1b','takeoff\nforward 200\ncw 180\nforward 200\nland','tello.move_forward(200)\ntello.rotate_clockwise(180)'],
  ['1c','takeoff\nup 70\nforward 300\nland','tello.move_up(70)'],
  ['2a','takeoff\nforward 80\nforward 80\nforward 80\nland','afstand = 80\ntello.move_forward(afstand)\ntello.move_forward(afstand)\ntello.move_forward(afstand)'],
  ['2b','takeoff\nforward 200\ncw 90\nforward 100\ncw 90\nforward 200\ncw 90\nforward 100\nland','lengte = 200\nbreedte = 100\ntello.move_forward(lengte)\ntello.move_forward(breedte)\ntello.move_forward(lengte)\ntello.move_forward(breedte)'],
  ['3a',`takeoff\n${sq(150)}\nland`,'tello.move_forward(150)'],
  ['3b',`takeoff\n${sq(150)}\nland`,'for i in range(4):\n    tello.move_forward(150)'],
  ['3c','takeoff\nrepeat 4\nforward 80\nup 30\nend\nland','for i in range(4):\n    tello.move_forward(80)\n    tello.move_up(30)'],
  ['3d','takeoff\nforward 80\ncw 90\nforward 160\ncw 90\nforward 240\ncw 90\nforward 320\ncw 90\nland','for i in range(1, 5):\n    tello.move_forward(80 * i)'],
  ['4a',`takeoff\n${sq(100)}\nforward 200\n${sq(100)}\nland`,'def vierkant():\n    pass\nvierkant()\nvierkant()'],
  ['4b',`takeoff\n${sq(100)}\nup 50\n${sq(200)}\nland`,'def vierkant(zijde):\n    pass\nvierkant(100)\nvierkant(200)'],
  ['4c','takeoff\nrepeat 6\nforward 120\ncw 60\nend\nland','def veelhoek(tello, n, zijde):\n    pass'],
 ];
 for(const[id,txt,code]of flights){
  const r=await fly(id,txt,code),bad=r.checks.filter(([,v])=>!v).map(([l])=>l);
  ok(!bad.length,`${id}: haalbaar${bad.length?' — niet gehaald: '+bad.join(', '):''}`);}
 let r=await fly('1a','takeoff\nforward 200\nland');
 ok(!allOk(r)&&r.res.landedOn===null,'1a: 50 cm te kort landt niet op B');
 r=await fly('1b','takeoff\nforward 200\nback 200\nland','tello.move_forward(200)\ntello.move_back(200)');
 ok(!allOk(r),'1b: achteruit terugvliegen telt niet');
 r=await fly('2a','takeoff\nforward 240\nland','tello.move_forward(240)');
 ok(!allOk(r),'2a: zonder variabele niet gehaald');
 r=await fly('4a',`takeoff\n${sq(100)}\nforward 200\n${sq(100)}\nland`,'def vierkant():\n    pass\nvierkant()');
 ok(!allOk(r),'4a: functie maar één keer aangeroepen telt niet');
 r=await fly('vrij',Commands.PRESETS.rings);
 ok(r.res.rings===3&&!r.res.crashed,'voorbeeld "Ringenparcours" haalt de 3 ringen in Vrij oefenen');
 r=await fly('vrij','takeoff\nforward 500\nforward 500\nland');
 ok(r.res.crashed,'tegen de muur vliegen is een botsing');
 ok(new Set(LEVELS.map(l=>l.id)).size===LEVELS.length,'level-id\'s zijn uniek');

 console.log(fails?`\n${fails} controle(s) mislukt.`:'\nAlles in orde.');
 process.exit(fails?1:0);
})().catch(e=>{console.error(e);process.exit(1);});
