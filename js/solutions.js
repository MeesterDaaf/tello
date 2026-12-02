/* Voorbeeldoplossingen per level (Python), voor de docent. Wordt alleen geladen in docentmodus
   (Tello-simulator.html?docent). Elke oplossing haalt alle checks van zijn level. */
const SOLUTIONS={
l1:`from djitellopy import Tello

tello = Tello()
tello.connect()

tello.takeoff()
tello.move_forward(250)
tello.land()
`,
l2:`from djitellopy import Tello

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
l2l:`from djitellopy import Tello

tello = Tello()
tello.connect()
tello.takeoff()
for i in range(4):
    tello.move_forward(150)
    tello.rotate_clockwise(90)
tello.land()
`,
l3:`from djitellopy import Tello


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
l4:`import math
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
l5:`from djitellopy import Tello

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
l6:`import math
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
