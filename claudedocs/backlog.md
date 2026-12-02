# Backlog Tello-simulator

Geparkeerde ideeën. Nog niet gebouwd.

## Voortgang van studenten bijhouden

**Doel:** als docent zien hoe ver elke student is.

**Huidige situatie:** voortgang staat alleen in de browser van de student (localStorage):

- `tello-done`: lijst met gehaalde level-id's, bijvoorbeeld `l1,l2`.
- `tello-py-<levelId>`: de Python-code per level.
- `tello-level`: het laatst gekozen level.

Dit gaat verloren bij een andere computer of als de browser gewist wordt. De docentlink `?alles` is nu de noodoplossing.

**Open vragen:**

- Wat wil je zien: alleen gehaalde levels, of ook de code, het aantal pogingen en de tijd per level?
- Hoe weet de simulator wie de student is: inloggen, een naam of studentnummer invullen, of een klascode?
- Live een overzicht per klas, of volstaat het dat studenten iets inleveren?
- Privacy (AVG): het gaat om gegevens van studenten. Waar mag dat staan en wie mag het zien?

**Mogelijke richtingen, van simpel naar uitgebreid:**

1. **Exporteren en inleveren:** de student downloadt een voortgangsbestand of kopieert een code en levert die in via de ELO. Geen server nodig.
2. **Gedeelde opslag met een klascode:** de simulator stuurt de voortgang naar een kleine database. De docent ziet een overzichtspagina per klas.
3. **Koppelen aan de ELO of school-login:** het meeste werk, en vereist afspraken met de ICT-afdeling.

## Uit de code-review van 2 december 2026 (nog open)

Al opgelost: tabblad bevriest bij geneste repeats, knoppen die vast bleven staan, Stop tijdens `wait`, Python opnieuw laden na een mislukte poging, checks die op commentaar afgingen, Python-lussen met `except Exception`, contrast van knop, focusring en statuskleuren.

**Python-simulatie (verschilt van de echte drone):**

- `move_down` onder de 20 cm wordt stil aangepast; de echte Tello geeft een fout.
- Twee keer `takeoff()` geeft geen fout; djitellopy wel.
- Ontbrekende methodes: `is_flying`, `stop()`, `query_battery()`, `get_current_state()`.
- `time.sleep` telt mee voor de grens van 400 commando's.
- Echt waterdicht stoppen van oneindige lussen, ook met een kale `except:`, kan alleen met Python in een Web Worker (`terminate()`).

**Gedrag:**

- Na wisselen van browsertab "teleporteert" de drone en worden botsingen en ringen overgeslagen.
- "Opnieuw beginnen" tijdens een missie stopt alleen; een tweede klik is nodig om te resetten.

**Toegankelijkheid:**

- Tab in de editor zet spaties; toetsenbordgebruikers komen er alleen met Shift+Tab uit.
- Tabbladen missen pijltjestoetsen en ARIA-koppelingen (tabpanel).
- De missielog wordt niet voorgelezen (`role="log"`).
- De suggestielijst is geen volledig combobox-patroon.
- Rondkijken in de 3D-zaal kan alleen met slepen.

**Performance (zwakke laptops):**

- De 3D-zaal tekent altijd 60 keer per seconde, ook als er niets beweegt.
- Grafisch geheugen lekt bij het wisselen van level (geen `dispose()`).
- Blockly en Three.js blokkeren het laden van de pagina (geen `defer`).

**Onderhoud:**

- Commando's staan op ongeveer 7 plekken. Eén commandotabel in `commands.js` maakt dat er ongeveer 4.
- Spelregels zoals 80 cm opstijghoogte, minimaal 20 cm hoogte en flippen boven 50% staan dubbel, in `flight.js` en in `python.js`.
- Een klein Node-testscript (`scripts/check.js`) voor `commands.js`, `flight.js` en de levels, zonder build-stap.

**Privacy:** Google Fonts stuurt IP-adressen van studenten naar Google. Zelf hosten lost dat op.

## Kleinere ideeën

- **FPV tijdens een flip:** het camerabeeld draait nu niet mee met de salto (bewuste keuze). Eventueel als optie.
- **Meer suggesties in de editor:** nu alleen na `tello.`. Ook voor `time.sleep`, `print` en eigen variabelen zou een echte code-editor nodig zijn (bijvoorbeeld CodeMirror).
- **Docentlink `?alles`:** studenten kunnen deze ontdekken. Bij echte voortgangsregistratie vervangen door iets dat alleen de docent kan.
