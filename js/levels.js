/* Levels: opdracht, ringen, platforms, checklist en starterscode. Alleen data.
   Volgorde = de leerlijn: een level gaat open als het vorige gehaald is (of geen checklist heeft).
   ch = hoofdstuk (index in CHAPTERS). modes = toegestane editors, eerste is de standaard; zonder modes alleen Python. */
const CHAPTERS=['Vrij oefenen','1. Eerste vluchten','2. Variabelen','3. Lussen','4. Functies','5. Beslissen','6. Lijsten','7. Objecten'];
const LEVELS=(()=>{
function codeLines(c){return c.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#')).length;}
const ringsAlong=(pts,h)=>pts.slice(1).map((p,i)=>{const a=pts[i],dx=p[0]-a[0],dy=p[1]-a[1];return{x:(a[0]+p[0])/2,y:(a[1]+p[1])/2,h,d:Math.atan2(dx,dy)*180/Math.PI};});
function poly(n,side){const pts=[[0,0]];let x=0,y=0,h=0;for(let i=0;i<n;i++){x+=Math.sin(h*Math.PI/180)*side;y+=Math.cos(h*Math.PI/180)*side;pts.push([x,y]);h+=360/n;}return pts;}
const shift=(pts,dx,dy)=>pts.map(([x,y])=>[x+dx,y+dy]);
/* Hoe vaak elke variabele (naam = getal) gebruikt wordt in een move_/rotate_-aanroep. */
function varUses(c){
 const u={};
 for(const[,n]of c.matchAll(/^\s*([a-z_]\w*)\s*=\s*\d+\s*$/gm))u[n]=(c.match(new RegExp(`(move_\\w+|rotate_\\w+)\\([^)\\n]*\\b${n}\\b`,'g'))||[]).length;
 return u;}
/* Naam van de eerste functie zonder (of met) parameters en hoe vaak die wordt aangeroepen (zonder de def). */
function fnCalls(c,withParam){
 const m=(withParam?/def\s+(\w+)\s*\(\s*\w+[^)]*\)/:/def\s+(\w+)\s*\(\s*\)/).exec(c);
 return m?(c.match(new RegExp(`\\b${m[1]}\\s*\\(`,'g'))||[]).length-1:0;}
const LUS=/\b(for|while)\b/;
const WP4=[[0,0],[100,180],[280,120],[250,-120],[0,-100]],WP6=[[0,0],[-200,150],[-150,350],[100,300],[0,100]];
const HEAD=`from djitellopy import Tello

tello = Tello()
tello.connect()
`;
const START=HEAD+`tello.takeoff()

`;
return [
 {id:'vrij',ch:0,name:'Vrij oefenen',goal:'Geen opdracht: probeer van alles uit. Vlieg bijvoorbeeld door de drie ringen.',
  rings:[{x:0,y:200,h:120,d:0},{x:100,y:300,h:120,d:90},{x:200,y:400,h:170,d:0}],pads:[],checks:[],
  modes:['blocks','code']},

 /* ---------- 1. Eerste vluchten: volgorde van commando's ---------- */
 {id:'1a',ch:1,name:'1a Rechtdoor naar B',goal:'Stijg op bij H, vlieg 250 cm recht vooruit en land precies op platform B.',
  rings:[],pads:[{id:'B',x:0,y:250}],
  checks:[['Opgestegen',r=>r.tookoff],['Geland op platform B',r=>r.landedOn==='B'],['Geen botsing',r=>!r.crashed]],
  py:START+`# TODO: vlieg naar platform B (250 cm recht vooruit)

tello.land()
`},
 {id:'1b',ch:1,name:'1b Heen en terug',goal:'Vlieg door de ring (150 cm vooruit) en een stukje verder. Draai dan om met rotate_clockwise en vlieg terug, opnieuw door de ring. Land weer op H. Niet achteruit vliegen!',
  rings:[{x:0,y:150,h:80,d:0}],pads:[],
  checks:[['Door de ring gevlogen',r=>r.rings===1],['Geland op H',r=>r.landedOn==='H'],['Omgedraaid met rotate_...()',r=>/rotate_(counter_)?clockwise\s*\(/.test(r.code)],['Niet achteruit gevlogen',r=>!/move_back\s*\(/.test(r.code)]],
  py:START+`# TODO: vlieg door de ring, draai om en vlieg terug naar H

tello.land()
`},
 {id:'1c',ch:1,name:'1c De hoge ring',goal:'De ring hangt op 150 cm hoogte, 150 cm voor je. Na takeoff zweef je op 80 cm. Stijg dus eerst, vlieg door de ring en land op platform B (300 cm vooruit).',
  rings:[{x:0,y:150,h:150,d:0}],pads:[{id:'B',x:0,y:300}],
  checks:[['Door de hoge ring gevlogen',r=>r.rings===1],['Geland op platform B',r=>r.landedOn==='B'],['Gestegen met move_up()',r=>/move_up\s*\(/.test(r.code)]],
  py:START+`# TODO: stijg naar 150 cm, vlieg door de ring en naar platform B

tello.land()
`},

 /* ---------- 2. Variabelen ---------- */
 {id:'2a',ch:2,name:'2a Drie gelijke stappen',goal:'Vlieg in drie gelijke stappen van 80 cm door de drie ringen en land op platform B. Zet de 80 in een variabele (afstand = 80) en gebruik die variabele in elke stap.',
  rings:[40,120,200].map(y=>({x:0,y,h:80,d:0})),pads:[{id:'B',x:0,y:240}],
  checks:[['Alle 3 ringen gehaald',r=>r.rings===3],['Geland op platform B',r=>r.landedOn==='B'],['Eén variabele 3 keer gebruikt',r=>Object.values(varUses(r.code)).some(n=>n>=3)]],
  py:HEAD+`afstand = 80

tello.takeoff()

# TODO: vlieg 3 keer vooruit, gebruik steeds de variabele afstand

tello.land()
`},
 {id:'2b',ch:2,name:'2b Rechthoek',goal:'Vlieg rechtsom een rechthoek van 200 cm lang en 100 cm breed door alle 4 de ringen en land weer op H. Gebruik twee variabelen: lengte en breedte.',
  rings:ringsAlong([[0,0],[0,200],[100,200],[100,0],[0,0]],80),pads:[],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op H',r=>r.landedOn==='H'],['Twee variabelen, elk 2 keer gebruikt',r=>Object.values(varUses(r.code)).filter(n=>n>=2).length>=2]],
  py:HEAD+`lengte = 200
breedte = 100

tello.takeoff()

# TODO: vlieg een rechthoek rechtsom (vooruit, draaien, opzij, ...)
# Gebruik lengte en breedte in plaats van de getallen.

tello.land()
`},

 /* ---------- 3. Lussen ---------- */
 {id:'3a',ch:3,name:'3a Vierkant (zonder lus)',goal:'Vlieg rechtsom een vierkant met zijden van 150 cm door alle 4 de ringen en land weer op H. Schrijf elke beweging uit: nog zonder lus.',
  rings:ringsAlong(poly(4,150),80),pads:[],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op H',r=>r.landedOn==='H'],['Nog geen lus gebruikt',r=>!/\b(for|while|repeat)\b/.test(r.code)]],
  py:START+`# TODO: vlieg een vierkant van 150 cm rechtsom.
# Schrijf elke beweging en elke draai uit, nog zonder lus.

tello.land()
`},
 {id:'3b',ch:3,name:'3b Vierkant met lus',goal:'Hetzelfde vierkant als 3a, maar nu met een lus. Je code mag maximaal 10 regels zijn (lege regels en commentaar tellen niet mee).',
  rings:ringsAlong(poly(4,150),80),pads:[],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op H',r=>r.landedOn==='H'],['Code gebruikt een lus',r=>/\b(for|while|repeat)\b/.test(r.code)],['Maximaal 10 regels code',r=>codeLines(r.code)<=10]],
  py:()=>{const own=store.get('tello-py-3a');return(own?'# Je code van 3a. Maak hem korter met een lus.\n'+own:HEAD+`tello.takeoff()
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.land()

# TODO: welke regels herhalen zich? Vervang ze door een for-lus.
`);}},
 {id:'3c',ch:3,name:'3c De trap',goal:'Vlieg een trap omhoog: 4 keer 80 cm vooruit en dan 30 cm omhoog. Zo haal je alle 4 de ringen, die steeds hoger hangen. Land op platform B. Gebruik een lus.',
  rings:[0,1,2,3].map(k=>({x:0,y:40+80*k,h:80+30*k,d:0})),pads:[{id:'B',x:0,y:320}],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op platform B',r=>r.landedOn==='B'],['Code gebruikt een lus',r=>LUS.test(r.code)],['Maar één move_forward in je code',r=>(r.code.match(/move_forward\s*\(/g)||[]).length===1]],
  py:START+`# TODO: herhaal 4 keer: 80 cm vooruit, 30 cm omhoog

tello.land()
`},
 {id:'3d',ch:3,name:'3d De spiraal',goal:'Vlieg een spiraal: elke zijde is 80 cm langer dan de vorige (80, 160, 240, 320) en na elke zijde draai je 90 graden rechtsom. Land op platform S. Gebruik de lusteller i om de afstand uit te rekenen, met maar één move_forward.',
  rings:ringsAlong([[0,0],[0,80],[160,80],[160,-160],[-160,-160]],80),pads:[{id:'S',x:-160,y:-160}],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op platform S',r=>r.landedOn==='S'],['Code gebruikt een lus',r=>LUS.test(r.code)],['Maar één move_forward in je code',r=>(r.code.match(/move_forward\s*\(/g)||[]).length===1]],
  py:START+`for i in range(1, 5):
    print("Ronde", i)
    # TODO: vlieg 80 * i cm vooruit en draai 90 graden rechtsom

tello.land()
`},

 /* ---------- 4. Functies ---------- */
 {id:'4a',ch:4,name:'4a Twee vierkanten',goal:'Vlieg twee vierkanten van 100 cm (rechtsom): één bij H, en één 200 cm verderop. Land op platform B. Zet het vierkant in een functie vierkant() en roep die twee keer aan.',
  rings:[...ringsAlong(poly(4,100),80),...ringsAlong(shift(poly(4,100),0,200),80)],pads:[{id:'B',x:0,y:200}],
  checks:[['Alle 8 ringen gehaald',r=>r.rings===8],['Geland op platform B',r=>r.landedOn==='B'],['Functie zonder parameters (def)',r=>/def\s+\w+\s*\(\s*\)/.test(r.code)],['Functie 2 keer aangeroepen',r=>fnCalls(r.code,false)>=2]],
  py:`from djitellopy import Tello


def vierkant():
    # TODO: vlieg een vierkant van 100 cm rechtsom
    pass


tello = Tello()
tello.connect()
tello.takeoff()

vierkant()
# TODO: vlieg 200 cm vooruit en vlieg nog een vierkant

tello.land()
`},
 {id:'4b',ch:4,name:'4b Klein en groot',goal:'Vlieg eerst een vierkant van 100 cm op 80 cm hoogte. Stijg 50 cm en vlieg dan een vierkant van 200 cm. Land weer op H. Gebruik één functie vierkant(zijde) met een parameter.',
  rings:[...ringsAlong(poly(4,100),80),...ringsAlong(poly(4,200),130)],pads:[],
  checks:[['Alle 8 ringen gehaald',r=>r.rings===8],['Geland op H',r=>r.landedOn==='H'],['Functie met een parameter',r=>/def\s+\w+\s*\(\s*\w+/.test(r.code)],['Functie 2 keer aangeroepen',r=>fnCalls(r.code,true)>=2]],
  py:`from djitellopy import Tello


def vierkant(zijde):
    # TODO: vlieg een vierkant met zijden van zijde cm (rechtsom)
    pass


tello = Tello()
tello.connect()
tello.takeoff()

# TODO: klein vierkant, 50 cm omhoog, groot vierkant

tello.land()
`},

 /* ---------- vanaf hier nog de oude levels; hoofdstuk 5-7 volgt ---------- */
 {id:'4c',ch:4,name:'4c Zeshoek',goal:'Schrijf een functie veelhoek(tello, n, zijde) en vlieg daarmee een zeshoek met zijden van 120 cm door alle 6 ringen. Land weer op H.',
  rings:ringsAlong(poly(6,120),80),pads:[],
  checks:[['Alle 6 ringen gehaald',r=>r.rings===6],['Geland op H',r=>r.landedOn==='H'],['Functie met parameters (def)',r=>/def\s+\w+\s*\(\s*\w+/.test(r.code)]],
  py:`from djitellopy import Tello


def veelhoek(tello, n, zijde):
    # TODO: vlieg een regelmatige veelhoek met n zijden (rechtsom)
    pass


tello = Tello()
tello.connect()
tello.takeoff()
veelhoek(tello, 6, 120)
tello.land()
`},
 {id:'5c',ch:5,name:'5c Zoek de tafel',goal:'Recht voor je staat een tafel, maar waar en hoe hoog verschilt bij elke reset. Stijg op naar 150 cm, zoek de tafel met get_distance_tof() en land erop.',
  rings:[],pads:[],random:true,
  checks:[['Geland op de tafel',r=>r.landedOn==='tafel'],['Gebruikt get_distance_tof()',r=>/get_distance_tof\s*\(/.test(r.code)],['Gebruikt een while-lus',r=>/\bwhile\b/.test(r.code)],['Geen botsing',r=>!r.crashed]],
  py:HEAD+`tello.takeoff()
tello.move_up(70)          # naar 150 cm hoogte

start = tello.get_distance_tof()
print("Afstand tot de vloer:", start, "cm")

# TODO: vlieg in stappen van 20 cm vooruit tot je boven de tafel bent
# while ...:

tello.land()
`},
 {id:'6c',ch:6,name:'6c Waypoints',goal:'Vlieg op 100 cm hoogte de route (0, 0) → (100, 180) → (280, 120) → (250, -120) → (0, -100) door alle 4 de ringen en land op platform C. Bereken afstand en richting met math.',
  rings:ringsAlong(WP4,100),pads:[{id:'C',x:0,y:-100}],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op platform C',r=>r.landedOn==='C'],['Route staat in een lijst',r=>/\[\s*\(/.test(r.code)]],
  py:`import math
from djitellopy import Tello

route = [(0, 0), (100, 180), (280, 120), (250, -120), (0, -100)]

tello = Tello()
tello.connect()
tello.takeoff()
tello.move_up(20)          # naar 100 cm hoogte

richting = 0               # kompasrichting: 0 = vooruit, 90 = rechts
for i in range(1, len(route)):
    x0, y0 = route[i - 1]
    x1, y1 = route[i]
    # TODO: bereken afstand en kompasrichting naar het volgende punt
    # TODO: draai naar die richting en vlieg de afstand
    pass

tello.land()
`},
 {id:'7c',ch:7,name:'7c Veilige controller',goal:'Bouw class DroneController en vlieg op 120 cm hoogte de route (0, 0) → (-200, 150) → (-150, 350) → (100, 300) → (0, 100) door alle 4 de ringen. Land op platform D, en zorg met try/finally dat de drone altijd landt.',
  rings:ringsAlong(WP6,120),pads:[{id:'D',x:0,y:100}],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op platform D',r=>r.landedOn==='D'],['Code gebruikt een klasse',r=>/^\s*class\s+\w+/m.test(r.code)],['Gebruikt try/finally',r=>/\btry\s*:[\s\S]*\bfinally\s*:/.test(r.code)]],
  py:`import math
from djitellopy import Tello

route = [(0, 0), (-200, 150), (-150, 350), (100, 300), (0, 100)]


class DroneController:
    def __init__(self, tello):
        self.tello = tello
        self.x = 0
        self.y = 0
        self.richting = 0

    def vlieg_naar(self, x, y):
        # TODO: draai en vlieg naar (x, y), werk daarna positie en richting bij
        pass

    def land(self):
        self.tello.land()


tello = Tello()
tello.connect()
drone = DroneController(tello)

# TODO: zet dit in try/finally zodat de drone altijd landt
tello.takeoff()
tello.move_up(40)          # naar 120 cm hoogte
for x, y in route[1:]:
    drone.vlieg_naar(x, y)
drone.land()
`}];
})();
