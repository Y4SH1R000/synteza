// Kopiuje zasoby zewnętrzne z node_modules do assets/ (uruchomić po `npm install`, jeśli zmienia się wersja).
// Opublikowana strona używa tylko kopii w assets/.
//   - czcionki woff2 (tylko potrzebne podzbiory: latin + latin-ext, czyli polskie znaki) → assets/fonts/
//   - MathJax 3 (wyjście SVG) + rozszerzenia TeX ładowane na żądanie → assets/vendor/mathjax/
import { cpSync, mkdirSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const nm = join(RACINE, 'node_modules');

const barlow = [];
for (const z of ['latin', 'latin-ext']) {
  for (const w of [400, 500, 600, 700]) barlow.push(`barlow-${z}-${w}-normal`);
  barlow.push(`barlow-${z}-400-italic`);
}
const barlowCondensed = [];
for (const z of ['latin', 'latin-ext']) for (const w of [600, 700, 800]) barlowCondensed.push(`barlow-condensed-${z}-${w}-normal`);

const czcionki = {
  // pakiet z node_modules  →  pliki do zachowania
  '@fontsource/barlow': barlow,                                   // tekst
  '@fontsource/barlow-condensed': barlowCondensed,                // tytuły
  '@fontsource-variable/jetbrains-mono': ['jetbrains-mono-latin-wght-normal', 'jetbrains-mono-latin-ext-wght-normal', 'jetbrains-mono-latin-wght-italic', 'jetbrains-mono-greek-wght-normal'], // kod
  '@fontsource-variable/caveat': ['caveat-latin-wght-normal', 'caveat-latin-ext-wght-normal'], // dopiski odręczne
};

const folderCzcionek = join(RACINE, 'assets', 'fonts');
rmSync(folderCzcionek, { recursive: true, force: true });
mkdirSync(folderCzcionek, { recursive: true });
for (const [pakiet, pliki] of Object.entries(czcionki)) {
  for (const f of pliki) {
    const zrodlo = join(nm, pakiet, 'files', f + '.woff2');
    if (!existsSync(zrodlo)) throw new Error('Nie znaleziono czcionki: ' + zrodlo);
    cpSync(zrodlo, join(folderCzcionek, f + '.woff2'));
  }
  cpSync(join(nm, pakiet, 'LICENSE'), join(folderCzcionek, 'LICENSE-' + pakiet.split('/')[1] + '.txt'));
}

const mj = join(nm, 'mathjax', 'es5');
const folderMJ = join(RACINE, 'assets', 'vendor', 'mathjax');
rmSync(folderMJ, { recursive: true, force: true });
mkdirSync(join(folderMJ, 'input', 'tex'), { recursive: true });
cpSync(join(mj, 'tex-svg.js'), join(folderMJ, 'tex-svg.js'));
cpSync(join(mj, 'input', 'tex', 'extensions'), join(folderMJ, 'input', 'tex', 'extensions'), { recursive: true });
cpSync(join(nm, 'mathjax', 'LICENSE'), join(folderMJ, 'LICENSE.txt'));

console.log(`Czcionki (${readdirSync(folderCzcionek).filter((f) => f.endsWith('.woff2')).length} plików) i MathJax skopiowane do assets/.`);
