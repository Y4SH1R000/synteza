// Wspólne narzędzia testów Playwright.
import { readFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import vm from 'node:vm';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
export const ZRZUTY = join(RACINE, 'tests', 'captures');
mkdirSync(ZRZUTY, { recursive: true });

export const url = (sciezka) => pathToFileURL(join(RACINE, sciezka)).href;

function wykonaj(plik) {
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(join(RACINE, plik), 'utf8'), ctx);
  return ctx.window;
}
export function katalog() { return wykonaj('katalog.js').CATALOGUE; }
/** Syntezy do przetestowania : wszystkie z katalogu + wzór (docs/wzor), żeby silnik był zawsze testowany. */
export function syntezyDoTestow() {
  return [{ id: 'wzor', code: 'WZÓR', chemin: 'docs/wzor/index.html' }, ...katalog()];
}
export function synteza(karta) { return wykonaj(karta.chemin.replace(/index\.html$/, 'data.js')).SYNTHESE; }

/**
 * Przygotowuje stronę : zbiera błędy konsoli / wyjątki i blokuje wszystkie żądania sieciowe
 * (strona musi działać offline, przez file://). Zwraca { bledy, zewnetrzne }.
 */
export async function obserwuj(page) {
  const wynik = { bledy: [], zewnetrzne: [] };
  page.on('console', (m) => { if (m.type() === 'error') wynik.bledy.push(m.text()); });
  page.on('pageerror', (e) => wynik.bledy.push(String(e)));
  await page.route('**/*', (route) => {
    const u = route.request().url();
    if (u.startsWith('file:') || u.startsWith('data:')) return route.continue();
    wynik.zewnetrzne.push(u);
    return route.abort();
  });
  return wynik;
}
