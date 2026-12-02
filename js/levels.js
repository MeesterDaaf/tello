/* Levels: opdracht, ringen, platforms, checklist en starterscode. Alleen data.
   Volgorde = speelvolgorde: een level gaat open als het vorige gehaald is (of geen checklist heeft).
   modes = toegestane editors, eerste is de standaard; zonder modes alleen Python. */
const LEVELS=(()=>{
function codeLines(c){return c.split('\n').filter(l=>l.trim()&&!l.trim().startsWith('#')).length;}
const ringsAlong=(pts,h)=>pts.slice(1).map((p,i)=>{const a=pts[i],dx=p[0]-a[0],dy=p[1]-a[1];return{x:(a[0]+p[0])/2,y:(a[1]+p[1])/2,h,d:Math.atan2(dx,dy)*180/Math.PI};});
function poly(n,side){const pts=[[0,0]];let x=0,y=0,h=0;for(let i=0;i<n;i++){x+=Math.sin(h*Math.PI/180)*side;y+=Math.cos(h*Math.PI/180)*side;pts.push([x,y]);h+=360/n;}return pts;}
const WP4=[[0,0],[100,180],[280,120],[250,-120],[0,-100]],WP6=[[0,0],[-200,150],[-150,350],[100,300],[0,100]];
const HEAD=`from djitellopy import Tello

tello = Tello()
tello.connect()
`;
return [
 {id:'vrij',name:'Vrij oefenen',goal:'Geen opdracht: probeer van alles uit. Vlieg bijvoorbeeld door de drie ringen.',
  rings:[{x:0,y:200,h:120,d:0},{x:100,y:300,h:120,d:90},{x:200,y:400,h:170,d:0}],pads:[],checks:[],
  modes:['blocks','code']},
 {id:'l1',name:'Level 1 · Eerste vlucht',goal:'Stijg op bij H, vlieg 250 cm recht vooruit en land precies op platform B.',
  rings:[],pads:[{id:'B',x:0,y:250}],
  checks:[['Opgestegen',r=>r.tookoff],['Geland op platform B',r=>r.landedOn==='B'],['Geen botsing',r=>!r.crashed]],
  py:HEAD+`
tello.takeoff()
# TODO: vlieg naar platform B (250 cm recht vooruit)

tello.land()
`},
 {id:'l2',name:'Level 2 · Vierkant (zonder lus)',goal:'Vlieg rechtsom een vierkant met zijden van 150 cm door alle 4 de ringen en land weer op H. Schrijf elke beweging uit: nog zonder lus.',
  rings:ringsAlong(poly(4,150),80),pads:[],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op H',r=>r.landedOn==='H'],['Nog geen lus gebruikt',r=>!/\b(for|while|repeat)\b/.test(r.code)]],
  py:HEAD+`tello.takeoff()

# TODO: vlieg een vierkant van 150 cm rechtsom.
# Schrijf elke beweging en elke draai uit, nog zonder lus.

tello.land()
`},
 {id:'l2l',name:'Level 3 · Vierkant met lus',goal:'Hetzelfde vierkant als level 2, maar nu met een lus. Je code mag maximaal 10 regels zijn (lege regels en commentaar tellen niet mee).',
  rings:ringsAlong(poly(4,150),80),pads:[],
  checks:[['Alle 4 ringen gehaald',r=>r.rings===4],['Geland op H',r=>r.landedOn==='H'],['Code gebruikt een lus',r=>/\b(for|while|repeat)\b/.test(r.code)],['Maximaal 10 regels code',r=>codeLines(r.code)<=10]],
  py:()=>{const own=store.get('tello-py-l2');return(own?'# Je code van level 2. Maak hem korter met een lus.\n'+own:HEAD+`tello.takeoff()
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
 {id:'l3',name:'Level 4 · Zeshoek',goal:'Schrijf een functie veelhoek(tello, n, zijde) en vlieg daarmee een zeshoek met zijden van 120 cm door alle 6 ringen. Land weer op H.',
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
 {id:'l4',name:'Level 5 · Waypoints',goal:'Vlieg op 100 cm hoogte de route (0, 0) → (100, 180) → (280, 120) → (250, -120) → (0, -100) door alle 4 de ringen en land op platform C. Bereken afstand en richting met math.',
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
 {id:'l5',name:'Level 6 · Zoek de tafel',goal:'Recht voor je staat een tafel, maar waar en hoe hoog verschilt bij elke reset. Stijg op naar 150 cm, zoek de tafel met get_distance_tof() en land erop.',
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
 {id:'l6',name:'Level 7 · Veilige controller',goal:'Bouw class DroneController en vlieg op 120 cm hoogte de route (0, 0) → (-200, 150) → (-150, 350) → (100, 300) → (0, 100) door alle 4 de ringen. Land op platform D, en zorg met try/finally dat de drone altijd landt.',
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
