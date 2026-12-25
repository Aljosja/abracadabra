# Abracadabra

Zeg één woord. Het wordt een land.

De letters die je typt rijzen op uit zee als eilanden, met bergruggen langs elke haal en binnenzeeën in elk oog. Er landt een boot met eenenveertig mensen. Zij weten niet dat ze op een woord wonen. Alles wat ze ooit zullen zeggen, van dorpsnamen tot slaapliedjes, bestaat uit de letters die jij ze gaf. Na ongeveer negenhonderd jaar kunnen ze hun eigen kaart lezen. En dan zeggen ze iets terug, met alleen jouw letters.

- Van recht boven lees je een woord. Zoom in en je staat in een landschap.
- Tik op een dorp voor de naam, wat die betekent en hoe hij versleet. Fluister er een woord en kijk wat het na een paar eeuwen betekent.
- Houd je vinger op het land en het gaat regenen. Ze zullen er een theorie over hebben.
- Houd het jaartal vast om eeuwen voorbij te laten gaan. Doe de app dicht en ze leven door.

Meer staat er in de app nergens uitgelegd: de bewoners doen het voor. Wie het toch wil weten, leest hieronder verder. Wie liever ontdekt, niet.

<details><summary>Alles wat je kunt doen</summary>

- **Kloppen** op een dak. Ze doen open, en er staat niemand. Eeuwen later kloppen zij.
- **Blijven kijken** zonder iets te doen. Na een minuut valt er een zandbank droog.
- **Je ogen dicht** (het oogje): je voelt de kust, en in het donker zeggen mensen andere dingen.
- **Een vlek** op hun kaart: druk, en ze varen erheen om te kijken wat het is.
- **Een vinger op open zee** laten liggen, laat in de geschiedenis.
- **Een regel wegvegen** als de kroniek iets beweert wat jij anders zag gebeuren.
- **Iets in zee gooien**, via het museum, door te plakken, of op Android door een berichtje met de geïnstalleerde app te delen. Alleen hun letters spoelen aan.
- **Iets in hun eigen taal zeggen** tegen een dorp.
- **Een naam in de fles** doen, en het antwoord als brief versturen. De ander stuurt je precies één letter terug.
- **Een woord nog eens zeggen.** Dat land lag er nog.

</details>

## Techniek

Een PWA zonder bouwstap of afhankelijkheden: WebGL2, Web Audio en gewone modules. Alles gebeurt op je eigen toestel en werkt offline; er gaat niets naar een server. Hetzelfde woord geeft altijd hetzelfde land.

| Bestand | Wat het doet |
| --- | --- |
| `js/land.js`, `vorm.js`, `aard.js` | letters → afstandsveld → gebergte, erosie, rivieren; de vorm en het karakter van een woord |
| `js/taal.js` | de taal: woordvorming, klankwetten, leenwoorden |
| `js/volk.js`, `verhalen.js`, `hand.js`, `familie.js`, `bron.js` | duizend jaar geschiedenis, volledig herhaalbaar, bijgehouden door mensen die zich vergissen |
| `js/antwoord.js` | wat je met zo weinig letters nog kunt zeggen |
| `js/wereld3d.js`, `bebouwing.js`, `mensen.js` | het beeld |
| `js/klank.js` | het eiland zingt zijn eigen woord, duizenden keren vertraagd |
| `js/kaart.js`, `museum.js`, `depot.js` | hun kaarten en hun vondsten, ook die van jou |
| `js/klop.js`, `stok.js`, `donker.js`, `spreek.js`, `gebaren.js`, `voordoen.js`, `geheimen.js` | wat je kunt aanraken, en wie het je voordoet |
| `js/brief.js`, `eerder.js`, `komeet.js`, `dobber.js`, `drijf.js` | wat er van buiten komt, en wat er terugkomt |
| `js/schil.js`, `hoofd.js` | knoppen, bladen en al het verkeer |

Lokaal proberen: `python3 -m http.server` en open de pagina. Schermafdrukken maken: `node tools/kijk.mjs uit moeder`. Duizend jaar narekenen: `node tools/proef.mjs`.

Op GitHub Pages zetten: *Settings → Pages → Deploy from a branch → main → / (root)*.

De app is in vijftig rondes gegroeid, telkens met een onafhankelijke beoordelaar. Dat staat in [ITERATIES.md](ITERATIES.md).

Lettertype: Averia van Dan Sayers (SIL OFL), het gemiddelde van alle lettertypen.
