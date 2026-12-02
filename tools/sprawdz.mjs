// Obowiązkowe sprawdzenie przed każdym commitem: node tools/sprawdz.mjs [id…]
//  - każde pytanie: treść i poprawna odpowiedź niepuste, odpowiedzi różne, istniejący rozdział;
//  - opcjonalnie: brak STRAT względem oryginału (tools/reference/<id>.json — dla syntez przeniesionych
//    z gotowej strony HTML: liczba pytań, tytuły h2/h3/h4, liczba schematów SVG);
//  - wszystkie linki wewnętrzne #kotwica prowadzą do istniejącego id, id są unikalne;
//  - sekcje <section class="chapitre"> ↔ lista `chapitres` w data.js;
//  - znaczniki data-mini-quiz / data-qcm / data-exercices poprawne, obrazy ćwiczeń obecne;
//  - zasady strony: meta robots, lang="pl", brak alert/confirm/prompt, brak onclick="…" w HTML.
// Sprawdza też wzór syntezy (docs/wzor), żeby silnik był testowany nawet bez żadnej syntezy.
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'node-html-parser';
import { wczytajSynteze, tekst, RACINE } from './lib/synteza.mjs';

let bledy = 0, ostrzezenia = 0;
const blad = (id, msg) => { bledy++; console.log(`  ✗ [${id}] ${msg}`); };
const uwaga = (id, msg) => { ostrzezenia++; console.log(`  ⚠ [${id}] ${msg}`); };
const norm = (s) => tekst(String(s)).toLowerCase().replace(/[’']/g, "'").replace(/\s+/g, ' ').trim();
const policz = (lista, klucz = 'ch') => lista.reduce((r, x) => ((r[x[klucz]] = (r[x[klucz]] || 0) + 1), r), {});

function sprawdzPytanie(id, q, gdzie, rozdzialy, rozdzialWymagany = true) {
  if (rozdzialWymagany && !rozdzialy.has(q.ch)) blad(id, `${gdzie}: nieznany rozdział „${q.ch}”`);
  if (!q.q || !String(q.q).trim()) blad(id, `${gdzie}: pusta treść pytania`);
  if (!q.bonne || !String(q.bonne).trim()) blad(id, `${gdzie}: pusta poprawna odpowiedź`);
  if (!Array.isArray(q.mauvaises) || !q.mauvaises.length) blad(id, `${gdzie}: brak błędnych odpowiedzi`);
  else {
    // wielkość liter się liczy ; porównujemy po ujednoliceniu spacji
    const surowy = (o) => (q.html ? tekst(String(o)) : String(o).replace(/\s+/g, ' ').trim());
    const opcje = [q.bonne, ...q.mauvaises].map(surowy);
    if (new Set(opcje).size !== opcje.length) blad(id, `${gdzie}: powtórzone odpowiedzi (${opcje.join(' | ')})`);
    if (q.mauvaises.some((m) => !String(m).trim())) blad(id, `${gdzie}: pusta błędna odpowiedź`);
  }
  if (!q.explication || !String(q.explication).trim()) uwaga(id, `${gdzie}: brak wyjaśnienia`);
}

function sprawdzSynteze(id, folder = join('syntezy', id)) {
  console.log(`• ${id}`);
  const sciezka = join(RACINE, folder);
  let S;
  try { S = wczytajSynteze(id, folder); } catch (e) { blad(id, 'data.js nieczytelny: ' + e.message); return; }
  if (!S) { blad(id, 'data.js nie definiuje window.SYNTHESE'); return; }
  for (const pole of ['id', 'code', 'titre', 'accent', 'chapitres']) if (!S[pole]) blad(id, `data.js: brak pola „${pole}”`);
  if (S.id !== id) blad(id, `data.js: id „${S.id}” ≠ nazwa folderu „${id}”`);
  const rozdzialy = new Set();
  for (const c of S.chapitres || []) {
    if (rozdzialy.has(c.id)) blad(id, `rozdział powtórzony: ${c.id}`);
    rozdzialy.add(c.id);
    if (!c.titre || !/^#[0-9a-f]{6}$/i.test(c.couleur || '')) blad(id, `rozdział ${c.id}: brak tytułu lub koloru (#rrggbb)`);
  }

  // pytania
  const qcm = S.qcm || [], vf = S.vraiFaux || [], fiszki = S.cartes || [], mini = S.miniQuiz || {};
  qcm.forEach((q, i) => sprawdzPytanie(id, q, `qcm[${i}]`, rozdzialy));
  for (const [klucz, lista] of Object.entries(mini)) lista.forEach((q, i) => sprawdzPytanie(id, q, `miniQuiz.${klucz}[${i}]`, rozdzialy, false));
  vf.forEach((v, i) => {
    if (!rozdzialy.has(v.ch)) blad(id, `vraiFaux[${i}]: nieznany rozdział „${v.ch}”`);
    if (!v.texte || typeof v.vrai !== 'boolean') blad(id, `vraiFaux[${i}]: brak tekstu lub odpowiedzi (vrai: true/false)`);
  });
  fiszki.forEach((c, i) => {
    if (!rozdzialy.has(c.ch)) blad(id, `cartes[${i}]: nieznany rozdział „${c.ch}”`);
    if (!c.question || !c.reponse) blad(id, `cartes[${i}]: puste pytanie lub odpowiedź`);
  });
  const widziane = new Set();
  qcm.forEach((q, i) => { const k = q.q + '§' + q.bonne; if (widziane.has(k)) uwaga(id, `qcm[${i}]: pytanie powtórzone`); widziane.add(k); });
  const nMini = Object.values(mini).reduce((t, l) => t + l.length, 0);
  console.log(`    ${qcm.length} pytań testowych` + (vf.length ? `, ${vf.length} prawda/fałsz` : '') + (fiszki.length ? `, ${fiszki.length} fiszek` : '') +
    (nMini ? `, ${nMini} pytań w mini-quizach` : '') + ` · ${(S.chapitres || []).length} pozycji w spisie treści`);
  if (qcm.length && qcm.length < 10) uwaga(id, `tylko ${qcm.length} pytań testowych (test zaczyna się od 10)`);

  // oryginał (tools/reference/<id>.json) — tylko dla syntez przeniesionych z gotowej strony
  const fRef = join(RACINE, 'tools', 'reference', id + '.json');
  const ref = existsSync(fRef) ? JSON.parse(readFileSync(fRef, 'utf8')) : null;
  const conajmniej = (co, n, oryg) => {
    if (oryg == null) return;
    if (n < oryg) blad(id, `${co}: ${n} zamiast ${oryg} (strata względem oryginału)`);
    else if (n > oryg) console.log(`    ℹ ${co}: ${n} (o ${n - oryg} więcej niż w oryginale)`);
  };
  if (ref) {
    for (const [co, lista] of [['pytania testowe', qcm], ['prawda/fałsz', vf], ['fiszki', fiszki]]) {
      const klucz = { 'pytania testowe': 'qcm', 'prawda/fałsz': 'vraiFaux', fiszki: 'cartes' }[co];
      const r = ref[klucz];
      if (typeof r === 'number') conajmniej(co, lista.length, r);
      else if (r?.parChapitre) {
        const teraz = policz(lista);
        for (const [ch, n] of Object.entries(r.parChapitre)) if ((teraz[ch] || 0) < n) blad(id, `${co} w rozdziale ${ch}: ${teraz[ch] || 0} zamiast ${n} (strata)`);
      }
    }
    if (ref.miniQuiz != null) conajmniej('pytania w mini-quizach', nMini, ref.miniQuiz);
  }

  // strona HTML
  const fHtml = join(sciezka, 'index.html');
  if (!existsSync(fHtml)) { blad(id, 'brak index.html'); return; }
  const html = readFileSync(fHtml, 'utf8');
  const doc = parse(html);
  if (!doc.querySelector('meta[name="robots"][content="noindex, nofollow"]')) blad(id, 'brak meta robots noindex, nofollow');
  if (!doc.querySelector('html[lang="pl"]')) blad(id, 'brak <html lang="pl">');
  if (/\son[a-z]+="/i.test(html)) blad(id, 'obsługa zdarzeń w HTML (onclick=…): przenieś ją do JS');
  if (!doc.querySelector('body[data-page="synthese"]')) blad(id, 'brak body[data-page="synthese"]');
  for (const zas of ['../../assets/css/synteza.css', 'data.js', '../../assets/js/engine.js'])
    if (!html.includes(`"${zas}"`)) blad(id, `<head> nie wczytuje ${zas}`);

  const ids = new Set(doc.querySelectorAll('[id]').map((e) => e.getAttribute('id')));
  const sekcje = doc.querySelectorAll('main > section.chapitre').map((s) => s.getAttribute('id'));
  for (const s of sekcje) if (!rozdzialy.has(s)) blad(id, `sekcja #${s} bez wpisu w chapitres`);
  for (const c of rozdzialy) if (!sekcje.includes(c)) blad(id, `rozdział ${c} bez <section class="chapitre" id="${c}">`);
  const widzianeId = new Set();
  doc.querySelectorAll('[id]').forEach((e) => { const i = e.getAttribute('id'); if (widzianeId.has(i)) blad(id, `id powtórzone: ${i}`); widzianeId.add(i); });
  for (const link of doc.querySelectorAll('a[href^="#"]')) {
    const cel = decodeURIComponent(link.getAttribute('href').slice(1));
    if (cel && !ids.has(cel)) blad(id, `zepsuty link wewnętrzny: #${cel}`);
  }
  if (ref?.titres) {
    const tytuly = new Set(doc.querySelectorAll('h2, h3, h4').map((h) => norm(h.innerHTML.replace(/<span class="sn">[^<]*<\/span>/, ''))));
    for (const t of ref.titres) if (!tytuly.has(norm(t))) blad(id, `brak tytułu z oryginału: „${t}”`);
  }
  if (ref?.svg != null) {
    const n = doc.querySelectorAll('svg').length;
    if (n < ref.svg) blad(id, `${n} schematów SVG zamiast ${ref.svg}`);
  }

  // znaczniki
  const TYPY = ['qcm', 'dedie', 'vf', 'cartes'];
  for (const m of doc.querySelectorAll('[data-mini-quiz]')) {
    const t = m.getAttribute('data-type') || 'qcm', ch = m.getAttribute('data-ch'), klucz = m.getAttribute('data-cle');
    if (!TYPY.includes(t)) blad(id, `data-mini-quiz: nieznany typ „${t}”`);
    if (ch && !rozdzialy.has(ch)) blad(id, `data-mini-quiz: nieznany data-ch „${ch}”`);
    if (t === 'qcm' && !qcm.some((q) => q.ch === ch)) blad(id, `mini-quiz qcm bez pytań dla „${ch}”`);
    if (t === 'dedie' && !mini[klucz]) blad(id, `mini-quiz dedie: brak klucza „${klucz}” w miniQuiz`);
  }
  if (doc.querySelectorAll('[data-qcm]').length && !qcm.length) blad(id, 'jest <div data-qcm>, ale brak pytań w qcm');
  for (const m of doc.querySelectorAll('[data-exercices]')) {
    const p = /^(\d+)-(\d+)$/.exec(m.getAttribute('data-pages') || '');
    if (!p) { blad(id, 'data-exercices: niepoprawne data-pages'); continue; }
    for (let i = +p[1]; i <= +p[2]; i++) {
      const nazwa = `exercices/p-${String(i).padStart(2, '0')}.jpg`;
      if (!existsSync(join(sciezka, nazwa))) blad(id, `brak obrazu ćwiczenia: ${nazwa}`);
    }
  }
  if (S.math && !html.includes('\\(') && !html.includes('\\[') && !JSON.stringify(S).includes('\\\\(')) uwaga(id, 'math: true, ale nie znaleziono żadnego wzoru \\( \\)');
}

// zasady ogólne
function sprawdzStrone() {
  console.log('• strona');
  const idx = readFileSync(join(RACINE, 'index.html'), 'utf8');
  if (!idx.includes('<meta name="robots" content="noindex, nofollow">')) blad('strona główna', 'brak meta robots');
  if (!existsSync(join(RACINE, '.nojekyll'))) blad('strona', 'brak .nojekyll');
  if (!/Disallow:\s*\/\s*$/m.test(readFileSync(join(RACINE, 'robots.txt'), 'utf8'))) blad('strona', 'robots.txt musi zawierać Disallow: /');
  for (const f of readdirSync(join(RACINE, 'assets', 'js'))) {
    const js = readFileSync(join(RACINE, 'assets', 'js', f), 'utf8');
    if (/\b(alert|confirm|prompt)\s*\(/.test(js)) blad('strona', `assets/js/${f} używa alert/confirm/prompt`);
  }
  if (!existsSync(join(RACINE, 'assets', 'vendor', 'mathjax', 'tex-svg.js'))) blad('strona', 'brak MathJax (npm run vendor)');
}

const zadane = process.argv.slice(2).filter((a) => !a.startsWith('-'));
const folder = join(RACINE, 'syntezy');
const wszystkie = existsSync(folder) ? readdirSync(folder, { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name) : [];
sprawdzStrone();
if (!zadane.length) sprawdzSynteze('wzor', join('docs', 'wzor'));
for (const id of zadane.length ? zadane : wszystkie) sprawdzSynteze(id);
console.log(bledy ? `\n✗ błędy: ${bledy}, ostrzeżenia: ${ostrzezenia}` : `\n✓ Wszystko w porządku (ostrzeżenia: ${ostrzezenia})`);
process.exit(bledy ? 1 : 0);
