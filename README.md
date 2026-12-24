# Abracadabra

Zeg één woord. Het wordt een land.

De letters die je typt rijzen op uit zee als eilanden, met bergruggen langs elke haal en binnenzeeën in elk oog. Er landt een boot met eenenveertig mensen. Zij weten niet dat ze op een woord wonen. Alles wat ze ooit zullen zeggen, van dorpsnamen tot slaapliedjes, bestaat uit de letters die jij ze gaf. Na ongeveer negenhonderd jaar kunnen ze hun eigen kaart lezen. En dan zeggen ze iets terug, met alleen jouw letters.

- Van recht boven lees je een woord. Zoom in en je staat in een landschap.
- Tik op een dorp voor de naam, wat die betekent en hoe hij versleet. Fluister er een woord en kijk wat het na een paar eeuwen betekent.
- Houd je vinger op het land en het gaat regenen. Ze zullen er een theorie over hebben.
- Houd het jaartal vast om eeuwen voorbij te laten gaan. Doe de app dicht en ze leven door.

## Techniek

Een PWA zonder bouwstap of afhankelijkheden: WebGL2, Web Audio en gewone modules. Alles gebeurt op je eigen toestel en werkt offline. Hetzelfde woord geeft altijd hetzelfde land.

| Bestand | Wat het doet |
| --- | --- |
| `js/land.js` | letters → afstandsveld → gebergte, erosie, rivieren |
| `js/taal.js` | de taal: woordvorming, klankwetten, leenwoorden |
| `js/volk.js`, `js/verhalen.js` | duizend jaar geschiedenis, volledig herhaalbaar |
| `js/antwoord.js` | wat je met zo weinig letters nog kunt zeggen |
| `js/wereld3d.js` | het beeld |
| `js/klank.js` | het eiland zingt zijn eigen woord, duizenden keren vertraagd |

Lokaal proberen: `python3 -m http.server` en open de pagina. Schermafdrukken maken: `node tools/kijk.mjs uit moeder`.

De app is in vijftig rondes gegroeid, telkens met een onafhankelijke beoordelaar. Dat staat in [ITERATIES.md](ITERATIES.md).

Lettertype: Averia van Dan Sayers (SIL OFL), het gemiddelde van alle lettertypen.
