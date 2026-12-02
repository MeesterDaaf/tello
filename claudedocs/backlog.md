# Backlog Tello-simulator

Geparkeerde ideeën. Nog niet gebouwd.

## Voortgang van studenten bijhouden

**Doel:** als docent zien hoe ver elke student is.

**Huidige situatie:** voortgang staat alleen in de browser van de student (localStorage):

- `tello-done`: lijst met gehaalde level-id's, bijvoorbeeld `l1,l2`.
- `tello-py-<levelId>`: de Python-code per level.
- `tello-level`: het laatst gekozen level.

Dit gaat verloren bij een andere computer of als de browser gewist wordt. De docentlink `?docent` (of `?alles`) is nu de noodoplossing.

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

Al opgelost: tabblad bevriest bij geneste repeats, knoppen die vast bleven staan, Stop tijdens `wait`, Python opnieuw laden na een mislukte poging, checks die op commentaar afgingen, Python-lussen met `except Exception`, contrast van knop, focusring en statuskleuren. In de tweede ronde: `is_flying`, `stop()`, `query_battery()` en `get_current_state()`; `time.sleep` telt niet meer mee voor de grens; de drone springt niet meer na een tabwissel; "Opnieuw beginnen" werkt in één klik tijdens een missie; Esc+Tab verlaat de editor; tabbladen met pijltjestoetsen en ARIA; missielog met `role="log"`; aantal suggesties wordt voorgelezen; knoppen om de camera te draaien.

**Python-simulatie (verschilt van de echte drone, bewust nog niet aangepast):**

- `move_down` onder de 20 cm wordt stil aangepast. Het is niet zeker of de echte Tello dan een fout geeft; eerst testen met een echte drone.
- Twee keer `takeoff()` geeft geen fout. Ook dit eerst nagaan op de echte drone.
- Echt waterdicht stoppen van oneindige lussen, ook met een kale `except:`, kan alleen met Python in een Web Worker (`terminate()`).

**Toegankelijkheid:**

- De suggestielijst is geen volledig combobox-patroon (het aantal wordt wel voorgelezen).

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
- **Docentlink `?docent`:** zet alle levels open en toont de knop "Oplossing (docent)". Studenten kunnen deze link ontdekken, en `js/solutions.js` is gewoon op te vragen. Bij echte voortgangsregistratie vervangen door iets dat alleen de docent kan.
