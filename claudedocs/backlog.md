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

## Leerlijn

Hoofdstukken 1–4 zijn af (1a t/m 4c), met een lespakket-paneel in docentmodus dat een `?les=...`-link maakt.

**Nog te bouwen:**

- **5. Beslissen:** 5a batterijcheck voor een flip (`if/else`), 5b hoogte aanpassen aan de ring. 5c (tafel zoeken) bestaat al.
- **6. Lijsten:** 6a route als lijst afstanden (`for x in lijst`), 6b route als lijst van `("forward", 100)`. 6c (waypoints met `math`) bestaat al, als uitdaging.
- **7. Objecten:** 7a `class Piloot` met één methode, 7b klasse die zijn positie onthoudt. 7c (veilige controller) bestaat al.
- Eerst een les draaien met hoofdstuk 1–4 en bijsturen op wat studenten lastig vinden.

**Let op:** de level-id's zijn veranderd (`l1` werd `1a`, enzovoort). Voortgang en code die studenten onder de oude id's hadden, wordt niet overgenomen.

## Uit de code-review van 2 december 2026 (nog open)

Al opgelost: tabblad bevriest bij geneste repeats, knoppen die vast bleven staan, Stop tijdens `wait`, Python opnieuw laden na een mislukte poging, checks die op commentaar afgingen, Python-lussen met `except Exception`, contrast van knop, focusring en statuskleuren. In de tweede ronde: `is_flying`, `stop()`, `query_battery()` en `get_current_state()`; `time.sleep` telt niet meer mee voor de grens; de drone springt niet meer na een tabwissel; "Opnieuw beginnen" werkt in één klik tijdens een missie; Esc+Tab verlaat de editor; tabbladen met pijltjestoetsen en ARIA; missielog met `role="log"`; aantal suggesties wordt voorgelezen; knoppen om de camera te draaien.

**Python-simulatie (verschilt van de echte drone, bewust nog niet aangepast):**

- `move_down` onder de 20 cm wordt stil aangepast. Het is niet zeker of de echte Tello dan een fout geeft; eerst testen met een echte drone.
- Twee keer `takeoff()` geeft geen fout. Ook dit eerst nagaan op de echte drone.
- Echt waterdicht stoppen van oneindige lussen, ook met een kale `except:`, kan alleen met Python in een Web Worker (`terminate()`).

**Opgelost in de derde ronde:** de 3D-zaal tekent alleen nog als er iets verandert (bij stilstand 0 keer per seconde), grafisch geheugen wordt vrijgegeven bij een levelwissel, lettertypen staan lokaal in `fonts/` (niets meer naar Google Fonts) en `node scripts/check.js` controleert parser, vluchtsimulatie en levels in een kwart seconde.

**Bewust niet gedaan:**

- `defer` op de scripts: ze staan al onderaan de pagina, dus de pagina wordt niet later getoond. Levert niets op.
- De suggestielijst als volledig combobox-patroon: een `<textarea>` met `role="combobox"` wordt door schermlezers niet meer als tekst met meerdere regels voorgelezen. Kan pas goed met een echte code-editor (bijvoorbeeld CodeMirror).

**Onderhoud (nog open, eerst afwegen):**

- Commando's staan op ongeveer 7 plekken (parser, blokken, Python-export, nep-djitellopy, bibliotheek, vluchtsimulatie, levels). Eén commandotabel in `commands.js` maakt dat er ongeveer 4. Pas de moeite waard als er nieuwe commando's bijkomen.
- Spelregels zoals 80 cm opstijghoogte, minimaal 20 cm hoogte en flippen boven 50% staan dubbel, in `flight.js` en in `python.js`. Het zijn 5 getallen die niet veranderen; `scripts/check.js` dekt alleen de JavaScript-kant.

**Privacy (nog open):** Three.js, Blockly en Pyodide komen van cdnjs, unpkg en jsDelivr. Die zien dus nog steeds de IP-adressen van studenten. Zelf hosten kan, maar Pyodide is tientallen MB's. Alternatief: alles op de schoolserver of een USB-stick zetten.

## Kleinere ideeën

- **FPV tijdens een flip:** het camerabeeld draait nu niet mee met de salto (bewuste keuze). Eventueel als optie.
- **Meer suggesties in de editor:** nu alleen na `tello.`. Ook voor `time.sleep`, `print` en eigen variabelen zou een echte code-editor nodig zijn (bijvoorbeeld CodeMirror).
- **Docentlink `?docent`:** zet alle levels open en toont de knop "Oplossing (docent)". Studenten kunnen deze link ontdekken, en `js/solutions.js` is gewoon op te vragen. Bij echte voortgangsregistratie vervangen door iets dat alleen de docent kan.
