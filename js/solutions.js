/* Voorbeeldoplossingen per level (Python), voor de docent. Wordt alleen geladen in docentmodus
   (Tello-simulator.html?docent). Elke oplossing haalt alle checks van zijn level. */
const SOLUTIONS={
'1a':`from djitellopy import Tello

tello = Tello()
tello.connect()

tello.takeoff()
tello.move_forward(250)
tello.land()
`,
'1b':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()

tello.move_forward(200)
tello.rotate_clockwise(180)
tello.move_forward(200)

tello.land()
`,
'1c':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()

tello.move_up(70)          # 80 + 70 = 150 cm
tello.move_forward(300)

tello.land()
`,
'2a':`from djitellopy import Tello

tello = Tello()
tello.connect()
afstand = 80

tello.takeoff()

tello.move_forward(afstand)
tello.move_forward(afstand)
tello.move_forward(afstand)

tello.land()
`,
'2b':`from djitellopy import Tello

tello = Tello()
tello.connect()
lengte = 200
breedte = 100

tello.takeoff()

tello.move_forward(lengte)
tello.rotate_clockwise(90)
tello.move_forward(breedte)
tello.rotate_clockwise(90)
tello.move_forward(lengte)
tello.rotate_clockwise(90)
tello.move_forward(breedte)
tello.rotate_clockwise(90)

tello.land()
`,
'3c':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()

for i in range(4):
    tello.move_forward(80)
    tello.move_up(30)

tello.land()
`,
'3d':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()

for i in range(1, 5):
    print("Ronde", i)
    tello.move_forward(80 * i)
    tello.rotate_clockwise(90)

tello.land()
`,
'4a':`from djitellopy import Tello


def vierkant():
    for i in range(4):
        tello.move_forward(100)
        tello.rotate_clockwise(90)


tello = Tello()
tello.connect()
tello.takeoff()

vierkant()
tello.move_forward(200)
vierkant()

tello.land()
`,
'4b':`from djitellopy import Tello


def vierkant(zijde):
    for i in range(4):
        tello.move_forward(zijde)
        tello.rotate_clockwise(90)


tello = Tello()
tello.connect()
tello.takeoff()

vierkant(100)
tello.move_up(50)
vierkant(200)

tello.land()
`,
'3a':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()

tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)
tello.move_forward(150)
tello.rotate_clockwise(90)

tello.land()
`,
'3b':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()
for i in range(4):
    tello.move_forward(150)
    tello.rotate_clockwise(90)
tello.land()
`,
'4c':`from djitellopy import Tello


def veelhoek(tello, n, zijde):
    for i in range(n):
        tello.move_forward(zijde)
        tello.rotate_clockwise(360 // n)


tello = Tello()
tello.connect()
tello.takeoff()
veelhoek(tello, 6, 120)
tello.land()
`,
'6c':`import math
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
    dx, dy = x1 - x0, y1 - y0
    afstand = round(math.hypot(dx, dy))
    doel = math.degrees(math.atan2(dx, dy))
    draai = round((doel - richting + 180) % 360 - 180)   # kortste draai, -180 tot 180
    if draai > 0:
        tello.rotate_clockwise(draai)
    elif draai < 0:
        tello.rotate_counter_clockwise(-draai)
    richting += draai
    tello.move_forward(afstand)

tello.land()
`,
'5c':`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()
tello.move_up(70)          # naar 150 cm hoogte

# boven de vloer meet je 150 cm, boven de tafel (50-90 cm hoog) hooguit 100 cm
while tello.get_distance_tof() > 120:
    tello.move_forward(20)
tello.move_forward(20)     # nog een stukje verder, zodat je niet op de rand landt
print("Boven de tafel:", tello.get_distance_tof(), "cm")
tello.land()
`,
'7c':`import math
from djitellopy import Tello

route = [(0, 0), (-200, 150), (-150, 350), (100, 300), (0, 100)]


class DroneController:
    def __init__(self, tello):
        self.tello = tello
        self.x = 0
        self.y = 0
        self.richting = 0

    def vlieg_naar(self, x, y):
        dx, dy = x - self.x, y - self.y
        doel = math.degrees(math.atan2(dx, dy))
        draai = round((doel - self.richting + 180) % 360 - 180)
        if draai > 0:
            self.tello.rotate_clockwise(draai)
        elif draai < 0:
            self.tello.rotate_counter_clockwise(-draai)
        self.richting += draai
        self.tello.move_forward(round(math.hypot(dx, dy)))
        self.x, self.y = x, y

    def land(self):
        self.tello.land()


tello = Tello()
tello.connect()
drone = DroneController(tello)

try:
    tello.takeoff()
    tello.move_up(40)          # naar 120 cm hoogte
    for x, y in route[1:]:
        drone.vlieg_naar(x, y)
finally:
    drone.land()               # landt ook als er onderweg iets misgaat
`};
