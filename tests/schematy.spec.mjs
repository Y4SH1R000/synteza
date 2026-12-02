// Teksty w schematach SVG nie mogą wystawać poza ramkę (rect, polygon…), w której się znajdują.
// Heurystyka : dla każdego <text> bierzemy najmniejszy kształt, którego pudełko zawiera środek tekstu,
// i sprawdzamy, czy pudełko tekstu mieści się w nim z marginesem co najmniej MARGINES jednostek SVG z każdej strony.
import { test, expect } from '@playwright/test';
import { syntezyDoTestow, url, obserwuj } from './narzedzia.mjs';

for (const k of syntezyDoTestow()) {
  test(`${k.code} › teksty schematów mieszczą się w ramkach`, async ({ page }) => {
    await obserwuj(page);
    await page.goto(url(k.chemin));
    await page.evaluate(() => document.fonts.ready);
    const problemy = await page.evaluate(() => {
      const MARGINES = 3, wynik = [];
      // wzory MathJax (mjx-container) to też SVG : sprawdzamy tylko schematy
      [...document.querySelectorAll('main svg')].filter((svg) => !svg.closest('mjx-container')).forEach((svg, n) => {
        const nazwa = svg.getAttribute('aria-label') || `schemat nr ${n + 1}`;
        const ksztalty = [...svg.querySelectorAll('rect, polygon, ellipse, circle')].map((f) => ({ f, b: f.getBBox() }))
          .filter(({ b }) => b.width > 0 && b.height > 0);
        svg.querySelectorAll('text').forEach((t) => {
          const tb = t.getBBox();
          if (!tb.width || !t.textContent.trim()) return;
          const cx = tb.x + tb.width / 2, cy = tb.y + tb.height / 2;
          const ramki = ksztalty.filter(({ b }) => cx >= b.x && cx <= b.x + b.width && cy >= b.y && cy <= b.y + b.height);
          if (!ramki.length) return;
          const { b } = ramki.reduce((a, x) => (a.b.width * a.b.height <= x.b.width * x.b.height ? a : x));
          const wystaje = Math.max(b.x - tb.x, tb.x + tb.width - (b.x + b.width));
          if (wystaje > -MARGINES) wynik.push(`${nazwa}: „${t.textContent.trim()}” ${wystaje > 0 ? 'wystaje o ' + wystaje.toFixed(1) : 'dotyka krawędzi (margines ' + (-wystaje).toFixed(1) + ')'}`);
        });
      });
      return wynik;
    });
    expect(problemy).toEqual([]);
  });
}
