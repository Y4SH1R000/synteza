// Wczytanie syntezy (syntezy/<id>/data.js) w Node, w piaskownicy (vm).
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

export const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

/** Wczytuje data.js : `sciezka` to folder względem katalogu głównego (domyślnie syntezy/<id>). */
export function wczytajSynteze(id, sciezka = join('syntezy', id)) {
  const plik = join(sciezka, 'data.js');
  const ctx = { window: {} };
  vm.runInNewContext(readFileSync(join(RACINE, plik), 'utf8'), ctx, { filename: plik.replace(/\\/g, '/') });
  return ctx.window.SYNTHESE;
}

/** Czysty tekst z fragmentu HTML (do porównywania tytułów i odpowiedzi). */
export function tekst(html) {
  return String(html).replace(/<[^>]+>/g, '').replace(/&nbsp;/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'").replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
}
