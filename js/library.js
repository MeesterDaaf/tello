/* Tello-bibliotheek: methodes van het tello-object, gegroepeerd, met snippet en uitleg. */
const Library=(()=>{
const LIB=[
 ['Verbinding',[
  ['Tello()','tello = Tello()','Maak een drone-object. Eén keer, bovenaan je code.',''],
  ['connect()','tello.connect()','Maak verbinding met de drone. Altijd als eerste aanroepen.',''],
  ['end()','tello.end()','Sluit de verbinding netjes af aan het eind van je programma.','']]],
 ['Opstijgen en landen',[
  ['takeoff()','tello.takeoff()','Stijg op naar ongeveer 80 cm.',''],
  ['land()','tello.land()','Land recht onder de drone. Eindig je missie hier altijd mee.',''],
  ['stop()','tello.stop()','Stop de huidige beweging en blijf zweven op de plek.','']]],
 ['Bewegen',[
  ['move_forward(x)','tello.move_forward(100)','Vlieg x cm vooruit.','20–500 cm, heel getal'],
  ['move_back(x)','tello.move_back(100)','Vlieg x cm achteruit.','20–500 cm, heel getal'],
  ['move_left(x)','tello.move_left(100)','Vlieg x cm naar links (zonder te draaien).','20–500 cm, heel getal'],
  ['move_right(x)','tello.move_right(100)','Vlieg x cm naar rechts (zonder te draaien).','20–500 cm, heel getal'],
  ['move_up(x)','tello.move_up(50)','Stijg x cm.','20–500 cm, heel getal'],
  ['move_down(x)','tello.move_down(50)','Daal x cm.','20–500 cm, heel getal'],
  ['move(richting, x)','tello.move("forward", 100)','Hetzelfde, met de richting als tekst: "forward", "back", "left", "right", "up" of "down".','20–500 cm, heel getal'],
  ['go_xyz_speed(x, y, z, snelheid)','tello.go_xyz_speed(100, 0, 0, 50)','Vlieg in één beweging naar een punt ten opzichte van de drone: x vooruit, y links, z omhoog.','-500–500 cm, snelheid 10–100 cm/s']]],
 ['Draaien',[
  ['rotate_clockwise(graden)','tello.rotate_clockwise(90)','Draai rechtsom.','1–360, heel getal'],
  ['rotate_counter_clockwise(graden)','tello.rotate_counter_clockwise(90)','Draai linksom.','1–360, heel getal']]],
 ['Flips',[
  ['flip_forward()','tello.flip_forward()','Maak een salto naar voren.','batterij boven 50%'],
  ['flip_back()','tello.flip_back()','Maak een salto naar achteren.','batterij boven 50%'],
  ['flip_left()','tello.flip_left()','Maak een salto naar links.','batterij boven 50%'],
  ['flip_right()','tello.flip_right()','Maak een salto naar rechts.','batterij boven 50%'],
  ['flip(richting)','tello.flip("f")','Salto met de richting als letter: "f", "b", "l" of "r".','batterij boven 50%']]],
 ['Sensoren (geven een getal terug)',[
  ['get_height()','hoogte = tello.get_height()','Hoogte in cm.','geeft een int'],
  ['get_distance_tof()','afstand = tello.get_distance_tof()','Afstand recht naar beneden in cm, tot de vloer of een tafel.','geeft een int'],
  ['get_battery()','batterij = tello.get_battery()','Batterij in procent.','geeft een int'],
  ['get_yaw()','draaiing = tello.get_yaw()','Hoeveel graden de drone gedraaid is sinds de start, van -180 tot 180.','geeft een int'],
  ['is_flying','if tello.is_flying:','True als de drone in de lucht is, anders False. Zonder haakjes: het is een eigenschap, geen functie.','geeft True of False']]],
 ['Instellingen en camera',[
  ['set_speed(x)','tello.set_speed(50)','Stel de vliegsnelheid in. Heeft in de simulator geen effect.','10–100 cm/s'],
  ['streamon()','tello.streamon()','Zet de videostream aan. Werkt alleen met de echte drone.',''],
  ['streamoff()','tello.streamoff()','Zet de videostream uit.','']]],
 ['Handig uit Python',[
  ['time.sleep(seconden)','time.sleep(1)','Wacht een aantal seconden. Zet import time bovenaan je code.',''],
  ['print(...)','print("Hoogte:", tello.get_height())','Toon tekst of een waarde in de missielog.','']]]];
function render(el,q,onPick){
 q=(q||'').trim().toLowerCase();el.innerHTML='';let n=0;
 for(const[grp,items]of LIB){
  const hit=items.filter(([nm,,ds])=>!q||nm.toLowerCase().includes(q)||ds.toLowerCase().includes(q)||grp.toLowerCase().includes(q));
  if(!hit.length)continue;
  const h=document.createElement('h3');h.textContent=grp;el.appendChild(h);
  for(const[nm,snip,ds,lim]of hit){n++;
   const b=document.createElement('button');b.className='m';b.type='button';b.title='Invoegen: '+snip;
   const t=document.createElement('b');t.textContent=nm;const d=document.createElement('span');d.textContent=ds;b.append(t,d);
   if(lim){const l=document.createElement('i');l.textContent=lim;b.appendChild(l);}
   b.addEventListener('click',()=>onPick(snip));el.appendChild(b);}}
 if(!n){const p=document.createElement('p');p.className='small';p.textContent='Geen methode gevonden.';el.appendChild(p);}}
/* Alle tello.-methodes als suggesties: {name, desc, call} met call = deel na "tello.". */
const methods=()=>LIB.flatMap(([,items])=>items).filter(([,s])=>s.includes('tello.'))
 .map(([name,snip,desc])=>({name,desc,call:snip.slice(snip.indexOf('tello.')+6).replace(/:$/,'')}));
return{render,methods};
})();
