/* Vluchtsimulatie: toestand, bewegingen (tweens), botsingen, batterij, ringen en landingsplek.
   Geen DOM en geen THREE: meldingen gaan via Flight.on.say / Flight.on.log.
   Eenheden in meters zoals de 3D-zaal: x = rechts, y = hoogte, z = 2 - (vooruit in m).
   Levels (ringen, platforms, tafels) staan in cm met y = vooruit. */
const Flight=(()=>{
 const START={x:0,y:0,z:2,yaw:0,bat:100,flying:false,crashed:false,vy:0,tookoff:false,spin:0,flip:null};
 const S={...START};
 const ctl={running:false,stopReq:false,lowBat:false};
 const on={say(){},log(){}};
 let tables=[],rings=[],pads=[],tw=null;

 const toCm=()=>({x:S.x*100,y:(2-S.z)*100,h:S.y*100});
 const onTable=(t,c)=>Math.abs(c.x-t.x)<=t.w/2&&Math.abs(c.y-t.y)<=t.d/2;
 /* Hoogte (m) van de vloer of tafel recht onder de drone. */
 function surf(){const c=toCm();let h=0;for(const t of tables)if(onTable(t,c))h=Math.max(h,t.h);return h/100;}
 const fwd=()=>({x:-Math.sin(S.yaw),z:-Math.cos(S.yaw)}),rgt=()=>({x:Math.cos(S.yaw),z:-Math.sin(S.yaw)});
 const sleep=ms=>new Promise(r=>setTimeout(r,ms));

 function tween(to,ms,flip){return new Promise(res=>{tw={from:{...S},to:{...S,...to},t0:performance.now(),ms,res,flip};});}
 function endTween(){if(tw){const r=tw.res;tw=null;S.flip=null;r();}}

 async function takeoff(){
  if(S.flying){on.log('De drone vliegt al.');return;}
  if(S.bat<10)throw new Error('De batterij is te leeg om op te stijgen.');
  S.flying=true;S.tookoff=true;await tween({y:surf()+0.8},2000);}
 async function land(){if(!S.flying)return;await tween({y:surf()},Math.max(600,(S.y-surf())/0.4*1000));if(!S.crashed)S.flying=false;}
 /* Voert één commando {op, arg} uit; resolvet als de beweging klaar is. */
 async function exec(c){
  const{op,arg}=c;
  if(op==='print'){on.log(arg,'pr');return;}
  if(op==='takeoff')return takeoff();
  if(op==='land')return land();
  if(op==='wait'){const end=performance.now()+arg*1000;while(!ctl.stopReq&&performance.now()<end)await sleep(Math.min(100,end-performance.now()));return;} /* Stop werkt ook tijdens wachten */
  if(!S.flying)throw new Error('De drone moet eerst opstijgen (takeoff).');
  if(['forward','back','left','right'].includes(op)){
   const d=arg/100,f=fwd(),r=rgt(),v={forward:[f.x,f.z],back:[-f.x,-f.z],right:[r.x,r.z],left:[-r.x,-r.z]}[op];
   return tween({x:S.x+v[0]*d,z:S.z+v[1]*d},Math.max(400,d/0.5*1000));}
  if(op==='up'||op==='down'){const ny=Math.max(surf()+0.2,S.y+(op==='up'?1:-1)*arg/100);return tween({y:ny},Math.max(400,Math.abs(ny-S.y)/0.5*1000));}
  if(op==='go'){const[fx,fr,dz,sp]=arg,f=fwd(),r=rgt(),dist=Math.hypot(fx,fr,dz);
   const nx=S.x+(f.x*fx+r.x*fr)/100,nz=S.z+(f.z*fx+r.z*fr)/100;
   return tween({x:nx,z:nz,y:Math.max(0.2,S.y+dz/100)},Math.max(400,dist/sp*1000));}
  if(op==='cw'||op==='ccw')return tween({yaw:S.yaw+arg*Math.PI/180*(op==='cw'?-1:1)},Math.max(300,arg/90*1000));
  if(op==='flip'){if(S.bat<50)throw new Error('Flippen kan alleen als de batterij boven 50% is.');return tween({},900,arg);}
 }
 function crash(t){if(S.crashed)return;S.crashed=true;S.flying=false;S.vy=0;ctl.stopReq=true;endTween();on.say(t+' Klik op Opnieuw beginnen.','bad');on.log(t,'bad');}

 /* Eén simulatiestap: tween, val na crash, botsingen, batterij, ringen. */
 function step(dt,now){
  if(tw){
   const k=Math.min(1,(now-tw.t0)/tw.ms),e=k<.5?2*k*k:1-((-2*k+2)**2)/2;
   for(const p of ['x','y','z','yaw'])S[p]=tw.from[p]+(tw.to[p]-tw.from[p])*e;
   if(tw.flip){S.flip={dir:tw.flip,a:e*Math.PI*2};S.y+=Math.sin(k*Math.PI)*0.25;}
   if(k>=1)endTween();}
  if(S.crashed&&S.y>0){S.vy-=9.8*dt;S.y=Math.max(0,S.y+S.vy*dt);S.spin+=dt*4;}
  if(!S.flying)return;
  if(Math.abs(S.x)>4.85||Math.abs(S.z)>4.85){S.x=Math.max(-4.85,Math.min(4.85,S.x));S.z=Math.max(-4.85,Math.min(4.85,S.z));crash('Botsing! De drone vloog tegen de muur.');}
  else if(S.y>3.85)crash('Botsing! De drone raakte het plafond.');
  else if(tables.length&&S.y<surf()-0.01)crash('Botsing! De drone vloog tegen de tafel.');
  S.bat=Math.max(0,S.bat-dt*0.13);
  if(S.bat<8&&!ctl.lowBat){ctl.lowBat=true;ctl.stopReq=true;on.say('Batterij bijna leeg: de drone landt automatisch.','bad');}
  if(ctl.lowBat&&!tw&&!ctl.running&&S.flying)land();
  if(!S.flying)return;
  const dy=S.y+0.045; /* middelpunt van het dronemodel */
  rings.forEach((r,i)=>{if(!r.passed&&Math.hypot(r.x-S.x,r.y-dy,r.z-S.z)<0.3){r.passed=true;on.log(`Ring ${i+1} gehaald!`,'ok');}});}

 /* Zet alles terug naar de start van `level`; tafels krijgen bij random-levels een nieuwe plek. */
 function reset(level){
  ctl.stopReq=true;endTween();Object.assign(S,START);ctl.lowBat=false;
  tables=level.random?[{x:0,y:200+10*Math.floor(Math.random()*23),w:70,d:70,h:50+10*Math.floor(Math.random()*5)}]:[];
  rings=level.rings.map(r=>({x:r.x/100,y:r.h/100,z:2-r.y/100,passed:false}));
  pads=[{id:'H',x:0,y:0},...level.pads];}

 /* Uitkomst van de vlucht voor de checklist. */
 function result(){
  let landedOn=null;
  if(!S.flying&&!S.crashed&&S.tookoff){
   const c=toCm();
   for(const t of tables)if(onTable(t,c)&&Math.abs(c.h-t.h)<3)landedOn='tafel';
   if(!landedOn)for(const p of pads)if(Math.hypot(c.x-p.x,c.y-p.y)<25&&c.h<3)landedOn=p.id;}
  return{tookoff:S.tookoff,crashed:S.crashed,landedOn,rings:rings.filter(r=>r.passed).length};}

 /* Tabblad was verborgen sinds `since` (geen frames): zet de lopende beweging stil op dat moment,
    anders springt de drone naar het eind en slaat hij de botsingscontrole onderweg over. */
 function resume(since){if(tw)tw.t0+=performance.now()-Math.max(since,tw.t0);}
 return{S,ctl,on,exec,land,step,reset,result,surf,resume,
  get busy(){return!!tw;},get tables(){return tables;},get rings(){return rings;}};
})();
