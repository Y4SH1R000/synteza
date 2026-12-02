# Syntezy wykładów (PL) — zasady projektu

Statyczna strona z syntezami wykładów **po polsku** (strona główna + jedna strona na przedmiot, quizy, test).
Siostrzany projekt: `../synthese ulb` (syntezy po francusku) — stąd pochodzą silnik i narzędzia.
Specyfikacja: `docs/SPEC.md`. Instrukcja: `README.md`. Wzór syntezy ze wszystkimi elementami: `docs/wzor/`.

## Zasady

- **Odpowiadaj i komentuj nowy kod po polsku.** `assets/js/engine.js` jest wspólny z projektem ULB: identyfikatory,
  klucze danych (`chapitres`, `qcm`, `bonne`, `mauvaises`…) i stare komentarze zostają po francusku (łatwiej przenosić
  poprawki), teksty interfejsu są po polsku (odmiana liczebników: `odm()` / `nPytan()`).
- **Styl graficzny: „Materiałoznawstwo”** (wybór użytkownika, 02.12.2026) — ciemny pasek boczny ze spisem treści,
  Barlow / Barlow Condensed, „ciepły beton” jako tło, każdy rozdział ma własny kolor, sekcje jako białe karty `.sec`,
  ramki `.box`, notatki z etykietą `.note egz|fix|tip|def|uwaga|przyklad|extra`, wzory `.f`. Nowe syntezy piszemy w tym stylu
  (wzór: `docs/wzor/index.html`). Nie zmieniaj wyglądu bez pokazania zrzutu ekranu.
- **HTML + CSS + czysty JavaScript**, bez frameworka i bundlera. Strona działa na GitHub Pages **i** przez `file://`:
  żadnych `fetch()` ani zasobów z internetu (czcionki i MathJax są w `assets/`), dane to pliki `.js` z globalną zmienną.
- **Nie przepisuj treści merytorycznej** (tekst, schematy, pytania) bez wyraźnej prośby. Błędy materiałów zaznaczone
  w tekście (`note fix` „Poprawka”) są celowe.
- Bez `alert` / `confirm` / `prompt`. Bez `onclick="…"` w HTML.
- `localStorage`: tylko `syntezy.motyw` i `syntezy.ostatnia`, zawsze w `try/catch`.
- **Przed każdym commitem**: `npm run check` (katalog aktualny + `tools/sprawdz.mjs` + testy Playwright). Wszystko musi przejść.
- Weryfikator zabrania **strat** względem oryginału (`tools/reference/<id>.json`, dla syntez przeniesionych z gotowej
  strony HTML); dodawanie pytań jest dozwolone.
- Nie uruchamiaj ponownie `tools/migracja/<id>.mjs --force`: skrypty były jednorazowe i nadpisałyby późniejsze zmiany.
- Nowe komponenty: jeden wspólny CSS (sekcja 10 „Komponenty dodatkowe”), kolory przez zmienne (`--c`, `--k`, `--p-*`),
  sprawdzone w trybie jasnym, ciemnym i na 390 px.
- Commity (jak w projekcie ULB): użytkownik ma być jedynym autorem — bez linii `Co-Authored-By` i podpisów narzędzi.
- `sources/` (PDF-y wykładów, gotowe syntezy) **nie trafia do repozytorium** (`.gitignore`).

## Nowy wykład

Użytkownik wrzuca materiały do `sources/` (PDF wykładu albo gotową syntezę HTML).
- **Gotowa synteza HTML** → skrypt migracji w `tools/migracja/<id>.mjs` (wzór: `materialoznawstwo.mjs`): treść przenoszona
  dosłownie + referencja w `tools/reference/<id>.json` + sprawdzenie, że żadne słowo nie zginęło.
- **PDF** → nowa synteza w `syntezy/<id>/` napisana na podstawie PDF (skopiuj `docs/wzor/`): rozdziały = wykłady lub
  działy, sekcje `.sec` z `h3[id]`, tematy egzaminacyjne jako `note egz`, błędy materiałów jako `note fix`,
  co najmniej ~15–20 pytań testowych na rozdział (z wyjaśnieniem), mini-quiz na końcu każdego rozdziału.
- Potem: `npm run katalog`, `npm run check`, zrzuty w `tests/captures/`.

## Organizacja

- `index.html` + `katalog.js` (generowany: `npm run katalog`): strona główna.
- `assets/css/synteza.css`: jedyny CSS. `assets/js/engine.js`: jedyny silnik (spis treści, quizy, test, motyw, druk).
- `syntezy/<id>/index.html` (treść + znaczniki `data-mini-quiz`, `data-qcm`…) i `data.js` (`window.SYNTHESE`);
  skrypty przedmiotu obok (np. `materialoznawstwo/przekroj.js`, rysunek we wstępie).
- `docs/wzor/`: wzór syntezy (nie ma go na stronie głównej, ale jest sprawdzany i testowany).
- `tools/`: katalog, weryfikator, paleta, kopiowanie zasobów, migracje (jednorazowe), `reference/`.
- `tests/`: Playwright (zainstalowany Edge, `channel: 'msedge'`), zrzuty w `tests/captures/` (poza repozytorium).

## Komendy

```
npm install          # narzędzia (opublikowana strona ich nie potrzebuje)
npm run vendor       # kopiuje czcionki + MathJax z node_modules do assets/
npm run katalog      # generuje katalog.js
npm run sprawdz      # sprawdza treść
npm test             # testy Playwright
npm run check        # wszystko przed commitem
```
