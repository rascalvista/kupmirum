# kupmirum

## Verze 0.9.6

Česko-španělská hra s číselnými kameny. Hotový soubor `index.html` lze otevřít v moderním prohlížeči nebo umístit na statický web. Vše včetně písem funguje bez externích knihoven.

## Hraní
- Klepnutím na soupeřovo jméno zvolíš reakci. Online ji dostane soupeř a připojená TV, nejvýš jednou za 15 sekund od každého hráče. Na společném zařízení a proti počítači se přehraje přímo na místě. Vypnout ji lze v menu hry nebo na TV.
- V čekárně na TV i mobilu je šestimístný PIN. V nabídce Připojit se zadej PIN a jméno. PIN se po 30 minutách čekání mění a platí jen pro volná místa.
- Při jednom vítězi se ukáže Špička! Všichni hráči mohou po dohrání hlasovat o odvetě. Při jednomyslném souhlasu zůstávají online místa i TV připojené.
- „Cos udělal?“ přehraje na mobilu tahy soupeřů od tvého posledního tahu. TV ukáže až jedno celé kolo. Šipky zastaví automatické přehrávání. Ližba ukáže jen jazyk. Tyrkysový rámeček označuje kameny přidané ze stojánku. Po výpadku bez předchozího stavu se zobrazí jen výsledné řady s přidanými kameny.
- Po 19 sekundách klidu se na tahu může zavrtět jeden viditelný kámen z platného návrhu. Při rozpracovaném tahu je nápověda pozastavená.
- Na televizi otevři https://rascalvista.github.io/kupmirum/tv/ a vyber 2–4 hráče. Všichni načtou stejný QR kód. TV ukazuje jen potvrzené tahy a jména hráčů.
- Proti počítači, na jednom zařízení pro 2–4 hráče, nebo na dálku. Nápověda se žárovkou je dostupná jen ve cvičení Na jeden tah (Výzva). K vyložení všech 14 kamenů stačí stávající stůl a stojánek.
- V online hře pošli pozvánku ze hry všem spoluhráčům jednou. Odkaz dovolí komukoli obsadit volné místo. Návrat do hry vyžaduje stejný prohlížeč a zachované úložiště. Přístup vyprší po 90 dnech nečinnosti. Vypršené partie se mažou po dávkách při založení další hry.
- Tahy ověřuje samostatný Cloudflare Worker s D1. Klient dostává během hry jen pouze svůj stojánek. Při zavřené stránce nechodí oznámení. Aplikaci po návratu otevři znovu.
- Staré partie založené přes KMR1 lze dohrát přes Připojit se. Tyto staré kódy obsahují všechny stojánky.
- Partie se ukládají do místního úložiště prohlížeče včetně rozpracovaného tahu. Při změně adresy, prohlížeče či zařízení se historie nepřenese. V soukromém režimu nebo při otevírání místních souborů záleží na chování konkrétního prohlížeče.
- Kameny lze přetahovat za okraj řady nebo mezi sousedy. Žlutá čára ukazuje místo vložení. Při načtení staré partie se odkrytý kámen vrátí na dno zásoby.

## Vývoj
Zvuky ve `src/foley.wav` se při sestavení vloží do HTML. Hlasitosti a začátky jednotlivých efektů jsou v `src/audio.js`. Test zvuků spustíš příkazem `node tests/audio.test.js`.

Spusť `python3 build.py` pro sestavení jednoho HTML souboru a `node tests/core.test.js` pro testy pravidel a simulace (Node 24). Další testy spustíš příkazy `node tests/drag.test.js`, `node tests/draw.test.js` a `node tests/motion.test.js`. Sestavení používá jen standardní knihovnu Pythonu 3. Písma Barlow Condensed a DM Sans mají licence OFL v adresáři src a v sestaveném souboru.

## GitHub Pages

Pro publikování z větve zvol v Settings → Pages možnost Deploy from a branch, větev `main` a adresář `/ (root)`. Po změně zdrojů spusť `python3 build.py` a zahrň aktualizovaný `index.html` do stejného commitu.

## Animace a rychlý test
- `?test=effects` spustí místní přehrávač všech reakcí včetně vítězné Špičky. Výběr se po animaci vrací. `?test=win` připraví samotné zakončení partie tlačítkem Hotovo.
- Modely pro animace generuje Blender 4.3.2. Z kořene projektu spusť `sh art/render.sh`, pak `python art/pack.py` a nakonec `python build.py`. Pro úpravy hry bez změny modelů stačí poslední příkaz. Hotové podklady v souboru `src/cast.css` používá TV i mobil. Do mobilní verze se při sestavení vloží přímo.
