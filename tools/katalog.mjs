// Generuje katalog.js (karty na stronie głównej) z plików syntezy/*/data.js.
//   node tools/katalog.mjs             → zapisuje katalog.js
//   node tools/katalog.mjs --sprawdz   → błąd, jeśli katalog.js jest nieaktualny (używane przez `npm run check`)
// Data aktualizacji = data ostatniego commita w folderze syntezy
// (albo dzisiejsza, jeśli folder ma niezacommitowane zmiany lub projekt nie jest repozytorium Git).
import { readFileSync, writeFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { wczytajSynteze, RACINE } from './lib/synteza.mjs';

const sprawdz = process.argv.includes('--sprawdz');

function git(args) {
  try { return execFileSync('git', args, { cwd: RACINE, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return ''; }
}
const dzis = () => new Date().toISOString().slice(0, 10);
function dataAktualizacji(id) {
  const folder = `syntezy/${id}`;
  if (git(['status', '--porcelain', '--', folder])) return dzis();
  return git(['log', '-1', '--format=%cs', '--', folder]) || dzis();
}

const folderSyntez = join(RACINE, 'syntezy');
const ids = existsSync(folderSyntez)
  ? readdirSync(folderSyntez, { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(join(folderSyntez, d.name, 'data.js'))).map((d) => d.name)
  : [];

const karty = ids.map((id) => {
  const s = wczytajSynteze(id);
  // etykiety : trzy formy odmiany [1, 2–4, 5+] — silnik wybiera właściwą
  const inne = [];
  if (s.vraiFaux?.length) inne.push({ n: s.vraiFaux.length, libelle: ['prawda/fałsz', 'prawda/fałsz', 'prawda/fałsz'] });
  if (s.cartes?.length) inne.push({ n: s.cartes.length, libelle: ['fiszka', 'fiszki', 'fiszek'] });
  const mini = Object.values(s.miniQuiz || {}).reduce((t, l) => t + l.length, 0);
  if (mini) inne.push({ n: mini, libelle: ['pytanie w mini-quizach', 'pytania w mini-quizach', 'pytań w mini-quizach'] });
  const k = {
    id, code: s.code, titre: s.titre, accent: s.accent,
    chapitres: s.chapitres.filter((ch) => !ch.type).length,
    qcm: (s.qcm || []).length,
    autres: inne,
    chemin: `syntezy/${id}/index.html`,
  };
  if (s.nomChapitres) k.libelleChapitres = s.nomChapitres;
  if (s.motsCles) k.motsCles = s.motsCles;
  return k;
}).sort((a, b) => a.code.localeCompare(b.code, 'pl'));

// w trybie sprawdzania pomijamy daty (zmieniają się przy commicie) i porównujemy resztę
const plik = join(RACINE, 'katalog.js');
const stary = existsSync(plik) ? readFileSync(plik, 'utf8') : '';
const stareDaty = Object.fromEntries([...stary.matchAll(/"id":"([^"]+)"[^\n]*"maj":"([^"]+)"/g)].map((m) => [m[1], m[2]]));
karty.forEach((k) => { k.maj = sprawdz ? (stareDaty[k.id] || '') : dataAktualizacji(k.id); });

const tresc = `// Katalog syntez wyświetlany na stronie głównej — GENEROWANY przez \`node tools/katalog.mjs\`, nie edytować ręcznie.\n` +
  `window.CATALOGUE = [\n${karty.map((k) => '  ' + JSON.stringify(k)).join(',\n')}\n];\n`;

if (sprawdz) {
  if (tresc !== stary) { console.error('✗ katalog.js jest nieaktualny: uruchom `npm run katalog`.'); process.exit(1); }
  console.log('✓ katalog.js aktualny');
} else {
  writeFileSync(plik, tresc);
  console.log(`katalog.js: ${karty.length} ${karty.length === 1 ? 'synteza' : 'syntez(y)'}.`);
}
