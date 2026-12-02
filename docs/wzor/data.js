// WZÓR SYNTEZY — dane (wczytywane przez index.html przed assets/js/engine.js).
// Nowy przedmiot: skopiuj folder docs/wzor do syntezy/<id>/ i zmień id, code, titre, accent, chapitres, pytania.
// Klucze są po francusku, bo silnik jest wspólny z projektem « synthese ulb » — znaczenie w README.md.
window.SYNTHESE = {
  id: "wzor",
  code: "Wzór",
  titre: "Wzór syntezy: wszystkie elementy strony",
  accent: "#8b6b4a",
  math: true,
  motsCles: "wzor szablon przyklad",
  chapitres: [
    {"id":"r1","num":"1","titre":"Tekst, ramki i tabele","court":"Tekst i ramki","couleur":"#4f46e5"},
    {"id":"r2","num":"2","titre":"Wzory i schematy","court":"Wzory","couleur":"#0f766e"},
    {"id":"fiszki","num":"★","titre":"Fiszki i prawda/fałsz","court":"Fiszki","couleur":"#ca8a04","type":"quiz"},
    {"id":"test","num":"?","titre":"Test wielokrotnego wyboru","court":"Test","couleur":"#7c3aed","type":"quiz"}
  ],
  qcmConfig: {"min":10,"max":12,"defaut":10,"presets":[10,12]},
  qcm: [
    {"ch":"r1","q":"Który plik zawiera pytania testowe syntezy?","bonne":"`data.js` w folderze syntezy","mauvaises":["`index.html` strony głównej","`assets/js/engine.js`","`katalog.js`"],"explication":"Treść jest w `index.html` syntezy, a pytania, rozdziały i kolory — w `data.js`."},
    {"ch":"r1","q":"Która klasa notatki oznacza temat egzaminacyjny?","bonne":"`note egz`","mauvaises":["`note fix`","`note tip`","`note extra`"],"explication":"egz = EGZ (temat egzaminacyjny), fix = Poprawka, tip = Zapamiętaj, extra = Dla ciekawych."},
    {"ch":"r1","q":"Co oznacza klucz `bonne` w pytaniu?","bonne":"Poprawną odpowiedź","mauvaises":["Błędne odpowiedzi","Wyjaśnienie","Rozdział pytania"],"explication":"`bonne` = poprawna odpowiedź, `mauvaises` = lista błędnych, `explication` = wyjaśnienie po sprawdzeniu."},
    {"ch":"r1","q":"Gdzie pojawia się kolor rozdziału?","bonne":"W spisie treści, numerze rozdziału i pytaniach z tego rozdziału","mauvaises":["Tylko na stronie głównej","Tylko w druku","Nigdzie, jest tylko w data.js"],"explication":"Kolor (`couleur`) zabarwia numer, spis treści, ramki „Jesteś tutaj” i etykiety pytań."},
    {"ch":"r1","q":"Co robi komenda `npm run katalog`?","bonne":"Aktualizuje karty na stronie głównej","mauvaises":["Publikuje stronę","Usuwa stare syntezy","Tłumaczy syntezę"],"explication":"Generuje `katalog.js` z plików `syntezy/*/data.js`."},
    {"ch":"r1","q":"Jaki jest pierwszy element listy w kluczu `mauvaises`?","bonne":"Jedna z błędnych odpowiedzi","mauvaises":["Poprawna odpowiedź","Numer rozdziału","Tytuł pytania"],"explication":"Wszystkie elementy `mauvaises` są błędne; kolejność odpowiedzi i tak jest losowana."},
    {"ch":"r2","q":"Jak zapisać wzór w linii (MathJax)?","bonne":"`\\( … \\)`","mauvaises":["`$$ … $$`","`<math>`","`[[ … ]]`"],"explication":"W tekście: \\(E = mc^2\\). Osobny, wyśrodkowany wzór: `\\[ … \\]`. Trzeba też ustawić `math: true`."},
    {"ch":"r2","q":"Ile wynosi \\(2^{10}\\)?","bonne":"\\(1024\\)","mauvaises":["\\(1000\\)","\\(512\\)","\\(2048\\)"],"explication":"\\(2^{10} = 1024\\)."},
    {"ch":"r2","q":"Do czego służy przycisk „Ukryj wzory”?","bonne":"Do powtórki: wzory są rozmyte, kliknięcie odkrywa jeden","mauvaises":["Do druku bez wzorów","Do usunięcia wzorów z data.js","Do zmiany czcionki"],"explication":"Tryb powtórki ściągi wzorów (`data-revision-formules`)."},
    {"ch":"r2","q":"Jak schemat SVG zmienia kolory w trybie ciemnym?","bonne":"Używa zmiennych `--p-<kolor>-<odcień>`, które się odwracają","mauvaises":["Nie zmienia ich","Przeglądarka sama odwraca obrazy","Trzeba narysować drugi schemat"],"explication":"Paleta `--p-*` w CSS ma lustrzane odcienie w trybie ciemnym (np. 100 ↔ 900)."},
    {"ch":"r2","q":"Które pole w data.js włącza MathJax?","bonne":"`math: true`","mauvaises":["`latex: true`","`wzory: true`","`mathjax: \"on\"`"],"explication":"Bez `math: true` MathJax nie jest wczytywany (szybsza strona)."},
    {"ch":"r2","q":"Ile wynosi pole koła o promieniu \\(r\\)?","bonne":"\\(\\pi r^2\\)","mauvaises":["\\(2\\pi r\\)","\\(\\pi d\\)","\\(r^2\\)"],"explication":"\\(P = \\pi r^2\\); obwód to \\(2\\pi r\\)."}
  ],
  vraiFaux: [
    {"ch":"r1","texte":"Notatka `fix` oznacza temat egzaminacyjny.","vrai":false,"explication":"`fix` to Poprawka; temat egzaminacyjny to `egz`."},
    {"ch":"r1","texte":"Strona działa bez internetu, po otwarciu `index.html`.","vrai":true,"explication":"Czcionki i MathJax są w `assets/`, nie ma żadnych zapytań do sieci."},
    {"ch":"r2","texte":"`\\( a^2 + b^2 = c^2 \\)` wyświetla się jako wzór, gdy `math: true`.","vrai":true,"explication":"MathJax zamienia go na SVG."},
    {"ch":"r2","texte":"Schematy muszą być obrazkami PNG.","vrai":false,"explication":"Najlepiej SVG wpisane w HTML: ostre, lekkie i z trybem ciemnym."}
  ],
  cartes: [
    {"ch":"r1","question":"Jak zapisać temat egzaminacyjny?","reponse":"<div class=\"note egz\"><span class=\"tag\">EGZ</span><div>…</div></div>"},
    {"ch":"r1","question":"Co zawiera `index.html` syntezy?","reponse":"Treść: rozdziały, ramki, schematy i znaczniki quizów."},
    {"ch":"r2","question":"Wzór w linii?","reponse":"`\\( … \\)` (z `math: true`)."},
    {"ch":"r2","question":"Wzór wyśrodkowany?","reponse":"`\\[ … \\]`."}
  ]
};
