// Generuje blok « PALETTE » w assets/css/synteza.css z tools/lib/palette.mjs.
// Użycie: node tools/palette-css.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { cssPalette } from './lib/palette.mjs';

const plik = join(dirname(fileURLToPath(import.meta.url)), '..', 'assets', 'css', 'synteza.css');
const css = readFileSync(plik, 'utf8');
const poczatek = '/* PALETTE:DEBUT — bloc généré par `node tools/palette-css.mjs`, ne pas éditer à la main */';
const koniec = '/* PALETTE:FIN */';
const i = css.indexOf(poczatek), j = css.indexOf(koniec);
if (i < 0 || j < 0) throw new Error('Nie znaleziono znaczników PALETTE w synteza.css');
const { clair, sombre } = cssPalette();
const blok = `${poczatek}
/* Tryb jasny: oryginalne kolory schematów. Tryb ciemny: odcień « lustrzany » (50↔950, 100↔900, 700→300…). */
:root{
  ${clair};
  --p-blanc:#fff;
}
:root[data-theme="dark"]{
  ${sombre};
  --p-blanc:var(--papier);
}
`;
writeFileSync(plik, css.slice(0, i) + blok + css.slice(j));
console.log('Paleta wygenerowana w synteza.css');
