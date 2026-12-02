// JEDNORAZOWA migracja: sources/Materiałoznawstwo – synteza.html → syntezy/materialoznawstwo/ (index.html + data.js)
// oraz tools/reference/materialoznawstwo.json (stan oryginału: liczba pytań, tytuły, schematy).
//   node tools/migracja/materialoznawstwo.mjs --force
// Treść sekcji jest przenoszona DOSŁOWNIE ; zmienia się tylko obudowa (nagłówki rozdziałów, id sekcji → h3,
// kolory --cc → --k). Na końcu skrypt sprawdza, że każde słowo oryginału jest w nowej stronie.
// UWAGA: nie uruchamiać ponownie po ręcznych zmianach w syntezy/materialoznawstwo/ (nadpisze je).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import vm from 'node:vm';
import { parse } from 'node-html-parser';
import { RACINE } from '../lib/synteza.mjs';

const ID = 'materialoznawstwo';
const folder = join(RACINE, 'syntezy', ID);
if (existsSync(join(folder, 'index.html')) && !process.argv.includes('--force')) {
  console.error(`syntezy/${ID}/index.html już istnieje — dodaj --force, żeby nadpisać.`); process.exit(1);
}
const zrodlo = readFileSync(join(RACINE, 'sources', 'Materiałoznawstwo – synteza.html'), 'utf8');

// --- kolory rozdziałów (--c1…--c10 z oryginału) ---
const KOLORY = {};
for (const m of zrodlo.matchAll(/--c(\d+):(#[0-9a-f]{6})/gi)) KOLORY[m[1]] = m[2];
if (Object.keys(KOLORY).length !== 10) throw new Error('Oczekiwano 10 kolorów --c1…--c10');

// --- dane z <script> : Q (pytania) i CH (rozdziały, krótkie nazwy podrozdziałów) ---
const wytnij = (poczatek) => {
  const i = zrodlo.indexOf(poczatek); if (i < 0) throw new Error('Brak ' + poczatek);
  const j = zrodlo.indexOf('];', i);
  return vm.runInNewContext('(' + zrodlo.slice(i + poczatek.length - 1, j + 1) + ')');
};
const Q = wytnij('const Q=[');
const CH = wytnij('const CH=[');
if (Q.length !== 200 || CH.length !== 10) throw new Error(`Q=${Q.length}, CH=${CH.length}`);

// --- rozdziały : treść sekcji przenoszona dosłownie ---
const sekcje = [];
for (let n = 1; n <= 10; n++) {
  const re = new RegExp(`<section class="ch" id="r${n}" style="--cc:var\\(--c${n}\\)">([\\s\\S]*?)</section>`);
  const m = re.exec(zrodlo); if (!m) throw new Error('Brak sekcji r' + n);
  let h = m[1];
  // nagłówek rozdziału : <div class="chhead"><div class="big">N</div><div><small>…</small><h2>…</h2></div></div>
  h = h.replace(/<div class="chhead"><div class="big">\d+<\/div><div><small>([^<]*)<\/small><h2>([\s\S]*?)<\/h2><\/div><\/div>/,
    (_, maly, tytul) => `<h2>${tytul}</h2>\n <p class="chapitre-meta">${maly}</p>`);
  // sekcja : id przechodzi z <div class="sec"> na <h3> (spis treści silnika czyta h3[id]) ; krótka nazwa z CH
  h = h.replace(/<div class="sec" id="r(\d+)-(\d+)"><h3><span class="k">([^<]*)<\/span>/g, (_, r, k, nr) => {
    const krotka = CH[+r - 1][2][+k - 1];
    if (!krotka) throw new Error(`Brak krótkiej nazwy dla r${r}-${k}`);
    return `<div class="sec"><h3 id="r${r}-${k}" data-court="${krotka.replace(/"/g, '&quot;')}"><span class="sn">${nr}</span>`;
  });
  h = h.replace(/ style="--cc:var\(--c(\d+)\)"/g, (_, k) => ` style="--k:${KOLORY[k]}"`); // ramka w kolorze innego rozdziału
  h = h.replace(/ style="margin-bottom:10px"/g, '');                                     // odstęp daje CSS (.box+.box)
  if (/style="/.test(h.replace(/ style="--k:#[0-9a-f]{6}"/gi, ''))) throw new Error('Nieobsłużony style= w r' + n);
  h = h.replace(/\s*$/, '') + `\n <div data-mini-quiz data-type="qcm" data-ch="r${n}" data-n="5"></div>\n`;
  sekcje.push(`<!-- ============ R${n} ============ -->\n<section class="chapitre" id="r${n}">${h}</section>`);
}

// --- wstęp, stopka ---
const h1 = /<h1>([\s\S]*?)<\/h1>/.exec(zrodlo)[1];
const opis = /<header class="hero" id="start">[\s\S]*?<p>([\s\S]*?)<\/p>/.exec(zrodlo)[1]
  .replace('<b style="color:#e11d48">EGZ</b>', '<span class="egz-znacznik">EGZ</span>');
const przycisk = /<a class="btn" href="#test"[^>]*>([^<]*)<\/a>/.exec(zrodlo)[1];
const rysOpis = /<div class="fig" aria-label="([^"]*)">/.exec(zrodlo)[1];
const legenda = /<div class="legend">([\s\S]*?)<\/div>/.exec(zrodlo)[1];
const stopka = /<footer>([\s\S]*?)<\/footer>/.exec(zrodlo)[1];
const testSek = /<section class="ch" id="test"[^>]*>\s*<div class="chhead"><div class="big">\?<\/div><div><small>([^<]*)<\/small><h2>([^<]*)<\/h2>/.exec(zrodlo);
const chipsy = CH.map((c, i) => `<a class="chip" style="--c:${KOLORY[i + 1]}" href="#${c[1]}">${i + 1}. ${c[0]}</a>`).join('');
const gradient = 'linear-gradient(90deg,' + [1, 3, 5, 7, 9].map((k) => KOLORY[k]).join(',') + ') 1';

const html = `<!doctype html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex, nofollow">
<title>Materiałoznawstwo – synteza</title>
<link rel="stylesheet" href="../../assets/css/synteza.css">
<script src="data.js"></script>
<script src="przekroj.js"></script>
<script src="../../assets/js/engine.js"></script>
</head>
<body data-page="synthese">
<main id="contenu">
<header class="intro">
 <div>
  <h1>${h1}</h1>
  <p>${opis}</p>
  <div class="chips">${chipsy}</div>
  <p style="margin-top:16px"><a class="btn btn-principal" href="#test" style="--c:${KOLORY[8]}">${przycisk}</a></p>
 </div>
 <figure class="intro-rys">
  <svg id="beton" viewBox="0 0 480 300" role="img" aria-label="${rysOpis}"></svg>
  <figcaption class="legenda">${legenda}</figcaption>
 </figure>
</header>

${sekcje.join('\n\n')}

<!-- ============ TEST ============ -->
<section class="chapitre quiz" id="test" style="border-image:${gradient}">
 <h2>${testSek[2]}</h2>
 <p class="chapitre-meta">${testSek[1]}</p>
 <div data-qcm></div>
</section>
<footer class="pied-synthese">${stopka}</footer>
</main>
</body>
</html>
`;

// --- data.js ---
const tytuly = [];
for (let n = 1; n <= 10; n++) tytuly.push(/<h2>([\s\S]*?)<\/h2>/.exec(sekcje[n - 1])[1]);
const rozdzialy = CH.map((c, i) => ({ id: c[1], num: String(i + 1), titre: tytuly[i], court: c[0], couleur: KOLORY[i + 1] }));
rozdzialy.push({ id: 'test', num: '?', titre: testSek[2], court: 'Test', couleur: KOLORY[8], type: 'quiz' });
for (const q of Q) {
  if (!Array.isArray(q[2]) || q[2].length !== 4) throw new Error('Pytanie bez 4 odpowiedzi: ' + q[1]);
  if ([q[1], ...q[2], q[3]].some((t) => /`|\\\(/.test(t))) console.warn('⚠ znak specjalny (` lub \\() w pytaniu: ' + q[1]);
}
const pytania = Q.map((q) => ({ ch: 'r' + q[0], q: q[1], bonne: q[2][0], mauvaises: q[2].slice(1), explication: q[3] }));
const dane = `// Dane syntezy « Materiałoznawstwo » — wczytywane przez index.html przed assets/js/engine.js.
// Format: README.md (klucze po francusku, wspólne z silnikiem). Przeniesione z sources/Materiałoznawstwo – synteza.html
// (tools/migracja/materialoznawstwo.mjs) ; pytania: [0] oryginału = poprawna odpowiedź.
window.SYNTHESE = {
  id: ${JSON.stringify(ID)},
  code: "Materiałoznawstwo",
  titre: "Od kamienia do betonu i ceramiki",
  accent: ${JSON.stringify(KOLORY[4])},
  math: false,
  motsCles: "materialy budowlane beton cement kruszywa kamien wapno gips ceramika cegla domieszki dodatki wykład I-IV",
  chapitres: [
${rozdzialy.map((r) => '    ' + JSON.stringify(r)).join(',\n')}
  ],
  qcmConfig: {"min":10,"max":50,"defaut":20,"presets":[10,20,30,40,50]},
  qcm: [
${pytania.map((p, i) => (i && pytania[i - 1].ch !== p.ch ? '\n' : '') + '    ' + JSON.stringify(p)).join(',\n')}
  ]
};
`;

// --- przekroj.js (rysunek przekroju betonu, ten sam algorytm co w oryginale, stały rozmiar 480×300) ---
const skrypt = /\/\* przekrój betonu \*\/([\s\S]*?)const roB=/.exec(zrodlo)[1];
if (!skrypt.includes('seed=7')) throw new Error('Nie znaleziono algorytmu rysunku');

// --- sprawdzenie : żadne słowo oryginału nie zginęło ---
const slowa = (s) => s.replace(/<script[\s\S]*?<\/script>/g, ' ').replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ')
  .replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/&amp;/g, '&')
  .split(/\s+/).filter(Boolean);
const licz = (lista) => lista.reduce((m, w) => m.set(w, (m.get(w) || 0) + 1), new Map());
const cialoZrodla = zrodlo.slice(zrodlo.indexOf('<main>'), zrodlo.indexOf('</main>'))
  .replace(/<div class="big">[^<]*<\/div>/g, ''); // numery w kwadratach rozdziałów : teraz z data.js (num)
const przed = licz(slowa(cialoZrodla)), po = licz(slowa(html.slice(html.indexOf('<main'), html.indexOf('</main>'))));
const brakujace = [...przed].filter(([w, n]) => (po.get(w) || 0) < n).map(([w, n]) => `${w} (${n}→${po.get(w) || 0})`);
const DOZWOLONE = new Set();
const straty = brakujace.filter((b) => !DOZWOLONE.has(b.split(' (')[0]));
if (straty.length) { console.error('✗ Brakujące słowa: ' + straty.join(', ')); process.exit(1); }

// --- referencja ---
const parse1 = parse(cialoZrodla);
const ref = {
  zrodlo: 'sources/Materiałoznawstwo – synteza.html',
  qcm: { parChapitre: Object.fromEntries(CH.map((c) => [c[1], Q.filter((q) => 'r' + q[0] === c[1]).length])) },
  titres: [
    ...parse1.querySelectorAll('section.ch h2').map((h) => h.innerHTML.trim()),
    ...parse1.querySelectorAll('div.sec > h3').map((h) => h.innerHTML.replace(/<span class="k">[^<]*<\/span>/, '').trim()),
    ...parse1.querySelectorAll('.box > h4').map((h) => h.innerHTML.trim()),
  ],
  svg: parse1.querySelectorAll('svg').length,
};

mkdirSync(folder, { recursive: true });
writeFileSync(join(folder, 'index.html'), html);
writeFileSync(join(folder, 'data.js'), dane);
writeFileSync(join(folder, 'przekroj.js'), `// Rysunek we wstępie : przekrój betonu (zaczyn, kruszywo grube, piasek, pory).
// Ten sam algorytm co w oryginale (losowanie z ziarnem 7 → zawsze ten sam rysunek), ale stały rozmiar 480×300
// (viewBox), więc rysunek skaluje się razem ze stroną. Kolory to kolory prawdziwych materiałów : bez zmian w trybie ciemnym.
document.addEventListener('DOMContentLoaded', function () {
  var sv = document.getElementById('beton');
  if (!sv) return;
  var W = 480, H = 300;
${skrypt.trim().replace(/^const sv=document\.getElementById\('beton'\);\s*/, '').replace(/^const drawB=\(\)=>\{const W=sv\.clientWidth,H=sv\.clientHeight;if\(!W\)return;/, '  (function () {').replace(/;sv\.innerHTML=g\};?\s*$/, ';sv.innerHTML=g;\n  })();')}
});
`);
mkdirSync(join(RACINE, 'tools', 'reference'), { recursive: true });
writeFileSync(join(RACINE, 'tools', 'reference', ID + '.json'), JSON.stringify(ref, null, 1) + '\n');
console.log(`✓ syntezy/${ID}/ : ${sekcje.length} rozdziałów, ${pytania.length} pytań, ${ref.titres.length} tytułów w referencji ; słowa oryginału: wszystkie obecne.`);
