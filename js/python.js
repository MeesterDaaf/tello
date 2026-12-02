/* Python via Pyodide: een nep-djitellopy neemt alle commando's op, daarna vliegt de simulator ze na. */
const Python=(()=>{
const PYSETUP=String.raw`
import sys, types, math, json, time, traceback
_L = {'tables': []}
_rec = []
_st = {}
class TelloException(Exception):
    pass
# Noodstop bij te lange code. BaseException, zodat "except Exception" hem niet opvangt.
# ponytail: een kale "except:" in een lus vangt hem toch; echt waterdicht = Python in een Web Worker met terminate().
class _Stop(BaseException):
    pass
_dead = [False]
def _halt(msg):
    _dead[0] = True
    raise _Stop(msg)
def _line():
    f = sys._getframe(1)
    while f is not None and f.f_code.co_filename != '<missie>':
        f = f.f_back
    return f.f_lineno if f is not None else 0
def _surface(x, y):
    h = 0
    for t in _L['tables']:
        if abs(x - t['x']) <= t['w'] / 2 and abs(y - t['y']) <= t['d'] / 2:
            h = max(h, t['h'])
    return h
def _add(op, arg=None, dur=1.0):
    # wachten telt niet mee: een lus met time.sleep(0.1) die op een sensor wacht is geen oneindige lus
    if _dead[0] or sum(1 for r in _rec if r['op'] not in ('print', 'wait')) >= 400:
        _halt("Meer dan 400 commando's. Zit er een oneindige lus in je code?")
    _rec.append({'op': op, 'arg': arg, 'line': _line()})
    _st['bat'] = max(0.0, _st['bat'] - dur * 0.13)
def _int(v, lo, hi, name):
    if isinstance(v, bool) or not isinstance(v, int):
        raise TelloException(f"{name}: gebruik een geheel getal (int), geen {type(v).__name__} ({v!r}). Tip: int(round(...))")
    if v < lo or v > hi:
        raise TelloException(f"{name}({v}): de waarde moet tussen {lo} en {hi} liggen.")
class Tello:
    def __init__(self, host='192.168.10.1', *a, **k):
        self._conn = False
    def connect(self, *a, **k):
        self._conn = True
    def _c(self, name):
        if not self._conn:
            raise TelloException(f"{name}: roep eerst tello.connect() aan.")
    def _f(self, name):
        self._c(name)
        if not _st['fly']:
            raise TelloException(f"{name}: de drone vliegt niet. Roep eerst tello.takeoff() aan.")
    def takeoff(self):
        self._c('takeoff')
        if _st['fly']:
            return
        if _st['bat'] < 10:
            raise TelloException('takeoff: de batterij is te leeg.')
        _st['fly'] = True
        _st['z'] = _surface(_st['x'], _st['y']) + 80
        _add('takeoff', None, 2)
    def land(self):
        self._f('land')
        _st['fly'] = False
        _st['z'] = _surface(_st['x'], _st['y'])
        _add('land', None, 2)
    def _mv(self, op, cm, fx, fr):
        name = 'move_' + op
        self._f(name)
        _int(cm, 20, 500, name)
        a = math.radians(_st['yaw'])
        _st['x'] += (math.sin(a) * fx + math.cos(a) * fr) * cm
        _st['y'] += (math.cos(a) * fx - math.sin(a) * fr) * cm
        _add(op, cm, cm / 50)
    def move_forward(self, x): self._mv('forward', x, 1, 0)
    def move_back(self, x): self._mv('back', x, -1, 0)
    def move_right(self, x): self._mv('right', x, 0, 1)
    def move_left(self, x): self._mv('left', x, 0, -1)
    def move_up(self, x):
        self._f('move_up'); _int(x, 20, 500, 'move_up')
        _st['z'] += x
        _add('up', x, x / 50)
    def move_down(self, x):
        self._f('move_down'); _int(x, 20, 500, 'move_down')
        _st['z'] = max(_surface(_st['x'], _st['y']) + 20, _st['z'] - x)
        _add('down', x, x / 50)
    def move(self, direction, x):
        m = {'forward': self.move_forward, 'back': self.move_back, 'left': self.move_left,
             'right': self.move_right, 'up': self.move_up, 'down': self.move_down}
        if direction not in m:
            raise TelloException(f"move: onbekende richting {direction!r}.")
        m[direction](x)
    def rotate_clockwise(self, x):
        self._f('rotate_clockwise'); _int(x, 1, 360, 'rotate_clockwise')
        _st['yaw'] += x
        _add('cw', x, x / 90)
    def rotate_counter_clockwise(self, x):
        self._f('rotate_counter_clockwise'); _int(x, 1, 360, 'rotate_counter_clockwise')
        _st['yaw'] -= x
        _add('ccw', x, x / 90)
    def _flip(self, d):
        self._f('flip')
        if _st['bat'] < 50:
            raise TelloException('flip: kan alleen als de batterij boven 50% is.')
        _add('flip', d, 1)
    def flip_forward(self): self._flip('f')
    def flip_back(self): self._flip('b')
    def flip_left(self): self._flip('l')
    def flip_right(self): self._flip('r')
    def flip(self, d):
        if d not in ('f', 'b', 'l', 'r'):
            raise TelloException("flip: gebruik 'f', 'b', 'l' of 'r'.")
        self._flip(d)
    def go_xyz_speed(self, x, y, z, speed):
        self._f('go_xyz_speed')
        for v, n in ((x, 'x'), (y, 'y'), (z, 'z')):
            _int(v, -500, 500, 'go_xyz_speed ' + n)
        _int(speed, 10, 100, 'go_xyz_speed snelheid')
        if abs(x) <= 20 and abs(y) <= 20 and abs(z) <= 20:
            raise TelloException('go_xyz_speed: x, y en z mogen niet allemaal tussen -20 en 20 liggen.')
        a = math.radians(_st['yaw'])
        fx, fr = x, -y
        _st['x'] += math.sin(a) * fx + math.cos(a) * fr
        _st['y'] += math.cos(a) * fx - math.sin(a) * fr
        _st['z'] = max(_surface(_st['x'], _st['y']) + 20, _st['z'] + z)
        _add('go', [fx, fr, z, speed], math.sqrt(x * x + y * y + z * z) / speed)
    def get_height(self):
        return int(round(_st['z'])) if _st['fly'] else 0
    def get_distance_tof(self):
        return int(round(_st['z'] - _surface(_st['x'], _st['y']))) if _st['fly'] else 10
    def get_battery(self):
        return int(_st['bat'])
    def get_yaw(self):
        return int(round(((_st['yaw'] + 180) % 360) - 180))
    @property
    def is_flying(self):
        return _st['fly']
    def query_battery(self):
        return self.get_battery()
    def get_current_state(self):
        return {'bat': self.get_battery(), 'h': self.get_height(), 'tof': self.get_distance_tof(),
                'yaw': self.get_yaw(), 'pitch': 0, 'roll': 0, 'templ': 50, 'temph': 52, 'time': 0}
    def stop(self):
        self._f('stop')  # zweef op de plek: in de simulator verandert er niets
    def get_flight_time(self): return 0
    def get_temperature(self): return 50
    def set_speed(self, x): pass
    def streamon(self): pass
    def streamoff(self): pass
    def end(self): pass
    def send_rc_control(self, *a):
        raise TelloException('send_rc_control werkt niet in de simulator. Gebruik move_..., rotate_... of go_xyz_speed.')
    def __getattr__(self, name):
        raise AttributeError(f"Tello heeft geen functie '{name}' (in de simulator).")
class TelloSwarm:
    def __init__(self, *a, **k):
        raise TelloException('TelloSwarm werkt alleen met echte drones, niet in de simulator.')
    @classmethod
    def fromIps(cls, *a, **k):
        raise TelloException('TelloSwarm werkt alleen met echte drones, niet in de simulator.')
_m = types.ModuleType('djitellopy')
_m.Tello = Tello
_m.TelloException = TelloException
_m.TelloSwarm = TelloSwarm
sys.modules['djitellopy'] = _m
def _sleep(s):
    try:
        s = float(s)
    except Exception:
        raise TelloException('time.sleep: geef een getal.')
    if not s >= 0:  # vangt ook NaN
        raise TelloException('time.sleep: geef een positief getal.')
    _add('wait', min(s, 30.0), min(s, 30.0))  # batterij loopt even lang leeg als de simulator wacht
time.sleep = _sleep
def _print(*a, sep=' ', end='\n', **k):
    if _dead[0] or len(_rec) > 3000:
        _halt('Te veel print-uitvoer. Zit er een oneindige lus in je code?')
    _rec.append({'op': 'print', 'arg': sep.join(str(x) for x in a), 'line': _line()})
def _run(src, level_json):
    global _L
    _L = json.loads(level_json)
    _rec.clear()
    _dead[0] = False
    _st.clear()
    _st.update({'x': 0.0, 'y': 0.0, 'z': 0.0, 'yaw': 0.0, 'fly': False, 'bat': 100.0})
    cnt = [0]
    def tr(frame, event, arg):
        if frame.f_code.co_filename != '<missie>':
            return None
        if event == 'line':
            cnt[0] += 1
            if cnt[0] > 200000:
                _halt('Je code loopt te lang door. Zit er een oneindige lus in?')
        return tr
    try:
        code = compile(src, '<missie>', 'exec')
    except SyntaxError as e:
        return json.dumps({'rec': [], 'err': f'Syntaxfout: {e.msg}', 'line': e.lineno or 0})
    g = {'__name__': '__main__', 'print': _print}
    err = None
    sys.settrace(tr)
    try:
        exec(code, g)
    except SystemExit:
        pass  # exit() / sys.exit(): gewoon stoppen, geen fout
    except BaseException as e:
        ln = 0
        for fr in traceback.extract_tb(e.__traceback__):
            if fr.filename == '<missie>':
                ln = fr.lineno
        err = (str(e) if isinstance(e, _Stop) else f'{type(e).__name__}: {e}', ln)
    finally:
        sys.settrace(None)
    return json.dumps({'rec': _rec, 'err': err[0] if err else None, 'line': err[1] if err else 0, 'halt': _dead[0]})
`;
const PYODIDE='https://cdn.jsdelivr.net/pyodide/v0.26.4/full/';
let ready=null;
/* Laadt Pyodide eenmalig. Mislukt het (of duurt het > 2 min), dan probeert de volgende aanroep het opnieuw. */
function load(status){
 if(ready)return ready;
 status('Python wordt geladen… (eenmalig, ±10 MB)');
 const p=new Promise(res=>{
  const fail=(msg,e)=>{if(e)console.error(e);if(ready===p)ready=null;status(msg);res(null);};
  const timer=setTimeout(()=>fail('Python laden duurt te lang. Probeer het opnieuw, of gebruik Code of Blokken.'),120000);
  const go=async()=>{try{const py=await loadPyodide({indexURL:PYODIDE});py.runPython(PYSETUP);clearTimeout(timer);status('Python is klaar.');res(py);}
   catch(e){clearTimeout(timer);fail('Python kon niet laden. Probeer het opnieuw, of gebruik Code of Blokken.',e);}};
  if(window.loadPyodide){go();return;}
  const s=document.createElement('script');s.src=PYODIDE+'pyodide.js';s.onload=go;
  s.onerror=()=>{clearTimeout(timer);s.remove();fail('Python kon niet laden. Controleer je internet en probeer het opnieuw.');};
  document.head.appendChild(s);});
 ready=p;return p;}
function fmt(r){
 if(r.op==='takeoff'||r.op==='land')return r.op+'()';
 if(r.op==='wait')return `time.sleep(${r.arg})`;
 if(r.op==='flip')return Commands.FLIPN[r.arg]+'()';
 if(r.op==='go')return `go_xyz_speed(${r.arg[0]}, ${-r.arg[1]}, ${r.arg[2]}, ${r.arg[3]})`;
 if(r.op==='print')return 'print';
 return `${Commands.PYNAME[r.op]}(${r.arg})`;}
/* Voert src uit en geeft {cmds, pyErr} of {err} terug. */
async function run(src,tables,status){
 const py=await load(status);if(!py)return{err:'Python kon niet laden. Klik opnieuw op Missie starten om het nog eens te proberen.'};
 const out=JSON.parse(py.globals.get('_run')(src,JSON.stringify({tables})));
 const cmds=out.rec.map(r=>({op:r.op,arg:r.arg,line:r.line,raw:fmt(r)}));
 const pyErr=out.err?`${out.line?`Regel ${out.line}: `:''}${out.err}`:null;
 if(out.halt)return{err:pyErr+' De drone vliegt niet.'}; /* oneindige lus: niet eerst honderden commando's navliegen */
 if(!cmds.length)return{err:pyErr||'Je code geeft de drone geen enkel commando.'};
 return{cmds,pyErr};}
return{load,run};
})();
