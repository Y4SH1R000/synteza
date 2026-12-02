# Syntezy wykładów

Statyczna strona z syntezami wykładów do nauki: treść wykładu krok po kroku, ramki, tabele, mini-quizy
i test wielokrotnego wyboru. Działa też bez internetu: wystarczy otworzyć `index.html` w przeglądarce.

| Przedmiot | Folder |
|---|---|
| Materiałoznawstwo · od kamienia do betonu i ceramiki (wykłady I–IV) | `syntezy/materialoznawstwo/` |

Szczegóły techniczne: [`docs/SPEC.md`](docs/SPEC.md). Wzór syntezy ze wszystkimi elementami: [`docs/wzor/index.html`](docs/wzor/index.html).

## Jak to jest zrobione

- **HTML + CSS + JavaScript**, bez frameworka: jeden CSS (`assets/css/synteza.css`) i jeden silnik
  (`assets/js/engine.js`) dla wszystkich stron.
- Każda synteza = `syntezy/<id>/index.html` (treść wykładu) + `syntezy/<id>/data.js` (rozdziały i pytania).
- Silnik buduje pasek boczny ze spisem treści, mini-quizy, test, tryb ciemny i wersję do druku.

## Narzędzia (opcjonalne, do zmian na stronie)

Potrzebne: [Node.js](https://nodejs.org) i Microsoft Edge (do testów).

```
npm install          # raz
npm run check        # PRZED KAŻDYM COMMITEM: katalog + sprawdzenie + testy
npm run katalog      # aktualizuje katalog.js (karty na stronie głównej)
npm run sprawdz      # sprawdza pytania, tytuły, linki…
npm test             # testy w przeglądarce (zrzuty w tests/captures/)
```

## Dodanie pytań

Otwórz `syntezy/<id>/data.js` i dopisz linię w odpowiedniej tablicy. Klucze są po francusku (silnik jest wspólny
z innym projektem):

| Klucz | Znaczenie |
|---|---|
| `ch` | id rozdziału (z listy `chapitres`, np. `"r3"`) |
| `q` | treść pytania |
| `bonne` | **poprawna** odpowiedź (kolejność odpowiedzi i tak jest losowana) |
| `mauvaises` | lista błędnych odpowiedzi |
| `explication` | wyjaśnienie pokazywane po sprawdzeniu |
| `vraiFaux` / `vrai` | pytania prawda/fałsz / czy stwierdzenie jest prawdziwe (`true`/`false`) |
| `cartes` / `question` / `reponse` | fiszki: pytanie i odpowiedź |

```js
// test wielokrotnego wyboru
{"ch":"r7","q":"Jaki jest odczyn betonu?","bonne":"Zasadowy, pH ≈ 13","mauvaises":["Kwaśny, pH ≈ 4","Obojętny, pH = 7"],"explication":"Beton ma odczyn zasadowy (pH ≈ 13)."},
// prawda / fałsz
{"ch":"r2","texte":"Nasiąkliwość jest cechą zmienną.","vrai":false,"explication":"Zmienna jest wilgotność; nasiąkliwość to cecha stała."},
// fiszka
{"ch":"r8","question":"Wzór Bolomeya?","reponse":"f_cm,28 = A·(C/W − 0,5)"},
```

W tekstach: `` `kod` `` dla kodu, `\( … \)` dla wzorów LaTeX (gdy w `data.js` jest `math: true`).
Potem `npm run katalog` i `npm run check`.

## Dodanie rozdziału

1. W `data.js` dopisz pozycję do `chapitres`:
   `{"id":"r11","num":"11","titre":"Pełny tytuł","court":"Krótki tytuł (test)","couleur":"#0891b2"}`
2. W `index.html` dopisz sekcję (przed sekcją testu):

```html
<section class="chapitre" id="r11">
 <h2>Pełny tytuł</h2>
 <p class="chapitre-meta">Główny wątek</p>
 <p class="lead">Jedno zdanie o rozdziale (opcjonalnie).</p>

 <div class="sec"><h3 id="r11-1" data-court="Krótko"><span class="sn">11.1</span>Tytuł sekcji</h3>
  <p><span class="t">Termin</span> – wyjaśnienie. Wzór: <span class="f">ρ₀ = m / V₀</span></p>
  <div class="grid2"><div class="box"><h4>Ramka</h4>treść</div><div class="box" style="--k:#dc2626"><h4>Inny kolor</h4>treść</div></div>
  <div class="note egz"><span class="tag">EGZ</span><div>Temat egzaminacyjny.</div></div>
  <div class="note fix"><span class="tag">Poprawka</span><div>Błąd w materiałach i poprawna wersja.</div></div>
  <div class="note tip"><span class="tag">Zapamiętaj</span><div>Najważniejsza rzecz.</div></div>
 </div>
 <div data-mini-quiz data-type="qcm" data-ch="r11" data-n="5"></div>
</section>
```

Notatki: `egz` (EGZ), `fix` (Poprawka), `tip` (Zapamiętaj / Reguła), `def` (Definicja), `uwaga`, `przyklad`, `extra` (Dla ciekawych).
Inne elementy (tabele, etapy I–VII, kluczowe liczby, ściąga wzorów, schematy SVG): zobacz `docs/wzor/index.html`.

## Dodanie przedmiotu

1. Skopiuj `docs/wzor/` do `syntezy/<nowe-id>/` (małe litery, bez polskich znaków, np. `syntezy/geologia/`).
2. W `data.js`: zmień `id` (= nazwa folderu), `code` (nazwa przedmiotu), `titre` (podtytuł), `accent`, `chapitres`, pytania.
3. W `index.html`: zmień `<title>` i treść w `<main>`.
4. `npm run katalog` (karta pojawi się na stronie głównej), potem `npm run check`.

## Publikacja

Strona jest gotowa do GitHub Pages (gałąź `main`, katalog główny). Nie jest indeksowana przez wyszukiwarki
(`robots.txt` + `noindex`). Materiały źródłowe (`sources/`) nie trafiają do repozytorium.
