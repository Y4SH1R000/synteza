# Specyfikacja techniczna — „Syntezy wykładów”

Stan na 02.12.2026.

## 1. Cel

Statyczna strona (GitHub Pages lub `file://`) z syntezami wykładów po polsku:

- **strona główna** z kartą dla każdej syntezy, filtrem i „ostatnio otwartą syntezą”;
- **wspólny wygląd** w stylu „Materiałoznawstwo” i **wspólny silnik**: jeden CSS, jeden JS;
- każda synteza = **treść HTML + plik danych** (`data.js`);
- silnik i narzędzia pochodzą z projektu `synthese ulb` (syntezy po francusku); wygląd — z syntezy Materiałoznawstwa
  (gotowa strona HTML użytkownika z 01.12.2026).

| Folder | Przedmiot | Rozdziały | Test | Inne |
|---|---|---|---|---|
| `materialoznawstwo` | Materiałoznawstwo · od kamienia do betonu i ceramiki (wykłady I–IV, 18.10–28.11.2026) | 10 | 200 | mini-quiz w każdym rozdziale |
| `docs/wzor` (nie na stronie głównej) | Wzór syntezy: wszystkie elementy | 2 | 12 | 4 prawda/fałsz, 4 fiszki |

## 2. Architektura

```
index.html              strona główna (body[data-page="accueil"])
katalog.js              window.CATALOGUE — GENEROWANY przez tools/katalog.mjs
assets/css/synteza.css  jedyny CSS (strona główna + syntezy)
assets/js/engine.js     jedyny silnik (strona główna + syntezy)
assets/fonts/           Barlow, Barlow Condensed, JetBrains Mono, Caveat (woff2, latin + latin-ext) + licencje
assets/vendor/mathjax/  MathJax 3 (tex-svg.js + rozszerzenia), wczytywany tylko gdy math: true
syntezy/<id>/           index.html (treść) + data.js (dane) [+ skrypty przedmiotu, np. przekroj.js]
docs/wzor/              wzór syntezy (kopiuje się go dla nowego przedmiotu)
tools/                  katalog, weryfikator (sprawdz), paleta, kopiowanie zasobów, migracje (jednorazowe)
tools/reference/*.json  stan oryginałów przeniesionych syntez (zabezpieczenie przed stratą treści)
tests/                  Playwright (zainstalowany Edge, channel « msedge »), zrzuty w tests/captures/
sources/                materiały źródłowe — POZA repozytorium (.gitignore)
```

**Ograniczenia.** HTML/CSS/JS bez frameworka i bundlera. Działa na GitHub Pages **i** przez `file://`: żadnych zapytań
sieciowych (bez `fetch`, czcionki i MathJax lokalnie), dane to pliki `.js` z globalną zmienną.
`<meta name="robots" content="noindex, nofollow">` na każdej stronie + `robots.txt` (`Disallow: /`) + `.nojekyll`.

**Wczytywanie syntezy.** W `<head>`: `synteza.css`, `data.js`, skrypty przedmiotu, potem `engine.js`. Silnik od razu
ustawia motyw (bez mignięcia), a po wczytaniu DOM buduje pasek boczny, spis treści i quizy. Bez JavaScriptu treść jest czytelna.

**Pamięć przeglądarki.** Tylko dwa klucze, zawsze w `try/catch`: `syntezy.motyw` (`light`|`dark`)
i `syntezy.ostatnia` (id ostatnio otwartej syntezy).

## 3. Model danych (`syntezy/<id>/data.js`)

Klucze po francusku — silnik jest wspólny z projektem ULB.

```js
window.SYNTHESE = {
  id: "materialoznawstwo",        // = nazwa folderu
  code: "Materiałoznawstwo",      // nazwa przedmiotu (pasek boczny, karta na stronie głównej)
  titre: "Od kamienia do betonu i ceramiki",   // podtytuł
  accent: "#8b6b4a",              // kolor przedmiotu (karta, przyciski)
  math: false,                    // true → MathJax ; \( \) i \[ \] jako SVG
  nomChapitres: ["część","części","części"],   // opcjonalnie: etykieta na karcie (domyślnie rozdział/rozdziały/rozdziałów)
  motsCles: "…",                  // opcjonalnie: słowa do filtra strony głównej
  chapitres: [                    // jedna pozycja na <section class="chapitre">, w kolejności
    { id: "r1", num: "1", titre: "Wprowadzenie i klasyfikacja…", court: "Wprowadzenie", couleur: "#4f46e5" },
    { id: "test", num: "?", titre: "Test wielokrotnego wyboru", court: "Test", couleur: "#7c3aed", type: "quiz" }
  ],
  qcmConfig: { min: 10, max: 50, defaut: 20, presets: [10, 20, 30, 40, 50] },
  qcm: [ { ch: "r1", q: "…", bonne: "…", mauvaises: ["…"], explication: "…", indice: "", html: false } ],
  vraiFaux: [ { ch: "r2", texte: "…", vrai: false, explication: "…" } ],
  cartes:   [ { ch: "r2", question: "…", reponse: "…" } ],
  miniQuiz: { "klucz": [ { q: "…", bonne: "…", mauvaises: ["…"], explication: "…", indice: "…" } ] }
};
```

- `type: "quiz"`: część ćwiczeniowa (ukryta w druku, nie liczona na karcie). `partie`: nagłówek grupy w spisie treści.
  `qcmDefaut: false`: rozdział domyślnie odznaczony w teście.
- Tekst pytań: HTML jest escapowany, `` `kod` `` → `<code>`, ` ```blok``` ` → blok kodu, `\(…\)` przechodzi do MathJax.
  Z `html: true` tekst jest wstawiany bez zmian.
- Poprawna odpowiedź jest zawsze w `bonne`; kolejność odpowiedzi jest losowana (Fisher-Yates).

## 4. Treść syntezy (`syntezy/<id>/index.html`)

Słownictwo klas pochodzi z syntezy Materiałoznawstwa (pełny przykład: `docs/wzor/index.html`).

```html
<body data-page="synthese">
<main id="contenu">
  <header class="intro"> <div> <h1>…</h1> <p>…</p> <div class="chips">…</div> </div>
    <figure class="intro-rys"> <svg …></svg> <figcaption class="legenda">…</figcaption> </figure> </header>
  <section class="chapitre" id="r1">
    <h2>…</h2> <p class="chapitre-meta">Główny wątek</p> <p class="lead">…</p>
    <div class="sec"><h3 id="r1-1" data-court="Krótko"><span class="sn">1.1</span>Tytuł</h3> … </div>
    <div data-mini-quiz data-type="qcm" data-ch="r1" data-n="5"></div>
  </section>
  <section class="chapitre quiz" id="test"> <h2>Test wielokrotnego wyboru</h2> <div data-qcm></div> </section>
  <footer class="pied-synthese">…</footer>
</main>
```

- Silnik buduje nagłówek rozdziału (kwadrat z `num` w kolorze rozdziału + `chapitre-meta` + `h2`) i spis treści z
  `section.chapitre` oraz `h3[id]` / `h4[id]` (`data-court` = krótsza nazwa w spisie, `.sn` = numer).
- **Id**: `r<N>` dla rozdziałów, `r<N>-<k>` dla sekcji, nazwy dla części ćwiczeniowych (`test`, `fiszki`).
- **Elementy treści**: `.sec` (biała karta sekcji), `.t` (termin w kolorze rozdziału), `.up` / `.dn` (strzałki ↑ ↓),
  `.grid2` / `.grid3` + `.box` (`h4` = tytuł ; `style="--k:#hex"` = inny kolor), `.note egz|fix|tip|def|uwaga|przyklad|extra`
  z `.tag`, `.f` (wzór w ramce), `.scroll` > `table` (`td.r` = do prawej), `ol.steps` (I, II, III… ; `.arabskie` = 1, 2, 3),
  `.keynums`, `.egz-znacznik`, `.hand` (dopisek odręczny), `figure` + SVG z kolorami `--p-*`.

**Znaczniki wypełniane przez silnik:**

| Znacznik | Rola |
|---|---|
| `<div data-mini-quiz data-type="qcm" data-ch="r3" data-n="5">` | N losowych pytań rozdziału z bazy testu, sprawdzanie od razu, „Nowe pytania” |
| `<div data-mini-quiz data-type="dedie" data-cle="…" data-ch="r3" data-titre="…">` | własne pytania (`miniQuiz[klucz]`), przycisk 💡 Podpowiedź |
| `<div data-mini-quiz data-type="vf" [data-ch]>` | prawda/fałsz, zakładki rozdziałów + wynik |
| `<div data-mini-quiz data-type="cartes" [data-ch]>` | fiszki: odpowiedź po kliknięciu, filtr rozdziałów |
| `<div data-qcm>` | test do ustawienia (§ 6) |
| `<div data-exercices data-pages="16-24">` | strony `exercices/p-16.jpg`… ładowane po kliknięciu |
| `<div data-revision-formules>` (z `.fcard > .feq`) | tryb „Ukryj wzory” |

Mini-quizy są **zwinięte na start** i budowane przy pierwszym otwarciu.

## 5. Wygląd (`assets/css/synteza.css`)

- **Styl „Materiałoznawstwo”** (zeszyt laboratoryjny budowlańca): tło „ciepły beton” (`#f4f1ea`), białe karty
  (`#fffdf8`), tytuły Barlow Condensed 800, tekst Barlow 16,5 px; każdy rozdział ma swój kolor (pasek nad rozdziałem,
  kwadrat z numerem, tytuły sekcji, terminy, nagłówki tabel).
- **Pasek boczny** (ciemny w obu trybach): „← Wszystkie syntezy”, nazwa przedmiotu (`code`) i podtytuł (`titre`),
  przyciski motywu i druku, spis treści (kwadraty w kolorach rozdziałów, sekcje rozwinięte tylko dla bieżącego
  rozdziału, podświetlanie podczas przewijania). Poniżej 900 px: szuflada otwierana pływającym przyciskiem
  „☰ Spis treści” (Esc, kliknięcie w tło lub w link zamyka).
- **Zmienne** w `:root` (tło, papier, tusz, linie, pasek boczny…), nadpisywane w `:root[data-theme="dark"]`. Silnik
  ustawia `data-theme` według zapamiętanego wyboru, inaczej według `prefers-color-scheme`; druk zawsze jasny.
- **Odcienie** z koloru rozdziału `--c` lub przedmiotu `--accent` (`color-mix` z `--tusz`: w trybie ciemnym kolorowy
  tekst sam się rozjaśnia). Ramki mogą dostać własny kolor przez `--k`.
- **Paleta schematów** `--p-<kolor>-<odcień>` (Tailwind); w trybie ciemnym odcień „lustrzany”. `node tools/palette-css.mjs`.
- **Czcionki lokalne** z podzbiorem latin-ext (ą ę ł ś ż ź ć ń); litery greckie (ρ, λ) i indeksy (₀ ²) z czcionki
  systemowej — jak w oryginale z Google Fonts.
- **Druk** (przycisk „Drukuj / PDF”): A4, kolory zachowane, spis treści na początku, każdy rozdział od nowej strony,
  quizy i pasek boczny ukryte.

## 6. Quizy

**Test (wielokrotnego wyboru)**: liczba pytań (suwak + pole + szybki wybór, od `min` do `max`), rozdziały do zaznaczenia,
„Sprawdzaj od razu” (domyślnie wyłączone). Losowanie: **co najmniej 1 pytanie z każdego zaznaczonego rozdziału**,
reszta losowo bez powtórzeń. Pasek „x / N z odpowiedzią” + „Sprawdź”; pytania bez odpowiedzi: 1. kliknięcie = ostrzeżenie
i pomarańczowe ramki, 2. kliknięcie = sprawdzenie (liczone jako błędne). Wynik, % i komunikat (≥ 90 / ≥ 70 / ≥ 50),
wynik według rozdziałów z linkiem, filtry Wszystkie / Moje błędy / Poprawne, „Popraw moje błędy”, „Nowy test”, „Zmień ustawienia”.

**Mini-quizy**: 4 typy (§ 4), sprawdzanie od razu, podsumowanie (≥ 80 / ≥ 60).

## 7. Narzędzia

| Komenda | Rola |
|---|---|
| `npm run vendor` | kopiuje czcionki i MathJax z `node_modules` do `assets/` |
| `npm run katalog` | generuje `katalog.js` (liczby + data ostatniego commita folderu) |
| `npm run sprawdz` | sprawdza treść (niżej) |
| `npm test` | testy Playwright |
| `npm run check` | katalog aktualny + sprawdzenie + testy: **obowiązkowe przed commitem** |
| `node tools/migracja/<id>.mjs --force` | jednorazowa migracja gotowej strony HTML (nadpisuje index.html i data.js) |

**Weryfikator** (`tools/sprawdz.mjs`): poprawne pytania (niepusta treść i odpowiedź, różne odpowiedzi, istniejący
rozdział), brak strat względem `tools/reference/<id>.json` (liczba pytań w rozdziałach, tytuły h2–h4, liczba SVG),
linki `#kotwica`, unikalne id, sekcje ↔ `chapitres`, znaczniki, obrazy ćwiczeń, `lang="pl"`, meta robots, brak
`onclick=` i `alert/confirm/prompt`. Sprawdza też `docs/wzor`.

**Testy** (`tests/`), dla każdej syntezy i wzoru, przez `file://` z zablokowaną siecią: brak błędów konsoli i żądań
zewnętrznych; test z 10 pytaniami ze wszystkich rozdziałów, ostrzeżenie, sprawdzenie, wynik i filtry; każdy mini-quiz;
ściąga wzorów; telefon 390 px bez przewijania w poziomie + szuflada; tryb jasny/ciemny zapamiętany; polskie znaki
w lokalnych czcionkach; teksty schematów SVG w ramkach; strona główna (karty, filtr, „ostatnio otwarta”).

## 8. Decyzje

| Decyzja | Powód |
|---|---|
| Silnik i narzędzia z projektu ULB, teksty interfejsu po polsku | Sprawdzone funkcje (test, mini-quizy, druk, testy); poprawki łatwo przenosić |
| Wygląd „Materiałoznawstwo” zamiast „Carnet” z ULB | Wybór użytkownika (02.12.2026) |
| Nawigacja w ciemnym pasku bocznym, bez górnego paska | Jak w oryginale Materiałoznawstwa |
| Czcionki Barlow lokalnie, nie z Google Fonts | Działanie offline / `file://`, brak zapytań do Google |
| Klucze danych po francusku | Wspólny silnik z ULB |
| Mini-quiz (5 pytań z bazy) na końcu każdego rozdziału | Jak w ULB; oryginał miał tylko test końcowy |
| Rysunek przekroju betonu: ten sam algorytm, stały `viewBox` 480×300 | Ten sam rysunek, skaluje się ze stroną |

## 9. Uwagi o treści

- **Materiałoznawstwo**: treść i 200 pytań przeniesione dosłownie z `sources/Materiałoznawstwo – synteza.html`
  (skrypt sprawdza, że każde słowo oryginału jest obecne). Poprawka z oryginału (reakcja gaszenia wapna,
  „2CaO + 2H₂O → Ca(OH)₂ + O₂” w notatkach) pozostaje jako `note fix`. Dodane przez przeniesienie: mini-quizy w rozdziałach,
  przyciski motywu i druku, strona główna.
