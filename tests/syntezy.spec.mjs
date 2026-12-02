// Testy każdej syntezy z katalogu (+ wzoru) i strony głównej. Uruchomienie: npx playwright test
// Zrzuty ekranu trafiają do tests/captures/.
import { test, expect } from '@playwright/test';
import { join } from 'node:path';
import { katalog, syntezyDoTestow, synteza, url, obserwuj, ZRZUTY } from './narzedzia.mjs';

async function czekajNaWzory(page, S) {
  if (S.math) await page.waitForFunction(() => window.MathJax && window.MathJax.startup && window.MathJax.startup.promise, null, { timeout: 20000 })
    .then(() => page.evaluate(() => window.MathJax.startup.promise));
}

for (const k of syntezyDoTestow()) {
  const S = synteza(k);
  const rozdzialyTestu = [...new Set(S.qcm.map((q) => q.ch))].sort();

  test.describe(`${k.code}`, () => {
    test('ładuje się bez błędów, offline, z pełnym spisem treści', async ({ page }) => {
      const o = await obserwuj(page);
      await page.goto(url(k.chemin));
      await expect(page.locator('.toc .toc-partie')).toHaveCount(S.chapitres.length);
      await expect(page.locator('.toc .barre-retour')).toHaveAttribute('href', /index\.html$/);
      await expect(page.locator('.toc-marka')).toHaveText(S.code);
      await czekajNaWzory(page, S);
      await page.waitForTimeout(300);
      expect(o.bledy, 'błędy konsoli').toEqual([]);
      expect(o.zewnetrzne, 'żądania sieciowe').toEqual([]);
    });

    test('test z 10 pytaniami ze wszystkich rozdziałów, potem sprawdzenie', async ({ page }) => {
      test.skip(S.qcm.length < 10, 'mniej niż 10 pytań testowych');
      const o = await obserwuj(page);
      await page.goto(url(k.chemin));
      const qcm = page.locator('.qcm');
      await qcm.locator('[data-tout="1"]').click();
      await qcm.locator('input[type="number"]').fill('10');
      await qcm.locator('.qcm-lancer').click();
      const ile = Math.max(10, rozdzialyTestu.length);
      const pytania = qcm.locator('.qcm-run .question');
      await expect(pytania).toHaveCount(ile);
      const obecne = await pytania.evaluateAll((els) => [...new Set(els.map((e) => e.dataset.ch))].sort());
      expect(obecne, 'każdy zaznaczony rozdział jest w teście').toEqual(rozdzialyTestu);

      // 1. kliknięcie bez odpowiedzi : ostrzeżenie + pytania w ramce
      await qcm.locator('.qcm-barre .btn').click();
      await expect(qcm.locator('.qcm-message')).toBeVisible();
      await expect(qcm.locator('.question.manquante')).toHaveCount(ile);

      // odpowiadamy na wszystko (1. odpowiedź), potem sprawdzenie
      for (const q of await pytania.all()) await q.locator('.option').first().click();
      await expect(qcm.locator('.question.manquante')).toHaveCount(0);
      await qcm.locator('.qcm-barre .btn').click();
      await expect(qcm.locator('.qcm-resultat')).toBeVisible();
      await expect(qcm.locator('.qcm-run .retour:visible')).toHaveCount(ile);
      const dobre = await qcm.locator('.qcm-run .retour.juste').count();
      await expect(qcm.locator('.score-grand')).toContainText(`${dobre} / ${ile}`);
      await qcm.locator('[data-f="erreurs"]').click();
      await expect(qcm.locator('.qcm-run .question:visible')).toHaveCount(ile - dobre);
      await qcm.locator('[data-f="toutes"]').click();
      await page.screenshot({ path: join(ZRZUTY, `${k.id}-test-wynik.png`) });
      expect(o.bledy).toEqual([]);
    });

    test('mini-quizy otwierają się i sprawdzają odpowiedzi', async ({ page }) => {
      const o = await obserwuj(page);
      await page.goto(url(k.chemin));
      const bloki = page.locator('.mini-quiz');
      const n = await bloki.count();
      test.skip(n === 0, 'brak mini-quizów');
      for (let i = 0; i < n; i++) {
        const b = bloki.nth(i), glowa = b.locator('.mq-tete');
        await expect(glowa).toHaveAttribute('aria-expanded', 'false');
        await glowa.click();
        await expect(glowa).toHaveAttribute('aria-expanded', 'true');
        const cialo = b.locator('.mq-corps');
        if (await cialo.locator('.option').count()) {
          await cialo.locator('.question').first().locator('.option').first().click();
          await expect(cialo.locator('.retour').first()).toBeVisible();
        } else if (await cialo.locator('.vf-item').count()) {
          await cialo.locator('.vf-item').first().locator('[data-v="1"]').click();
          await expect(cialo.locator('.vf-item .retour').first()).toBeVisible();
        } else {
          await cialo.locator('.carte button').first().click();
          await expect(cialo.locator('.carte-r').first()).toBeVisible();
        }
      }
      expect(o.bledy).toEqual([]);
    });

    test('ściąga wzorów i ćwiczenia (jeśli są)', async ({ page }) => {
      const o = await obserwuj(page);
      await page.goto(url(k.chemin));
      const sciagi = page.locator('[data-revision-formules]');
      const cwiczenia = page.locator('.exercices');
      test.skip(!(await sciagi.count()) && !(await cwiczenia.count()), 'brak takich komponentów');
      if (await sciagi.count()) {
        await page.locator('.revision-barre .btn').first().click();
        await expect(sciagi.first()).toHaveClass(/recall/);
        await sciagi.first().locator('.feq').first().click();
        await expect(sciagi.first().locator('.fcard').first()).toHaveClass(/shown/);
        await expect(page.locator('.revision-compte').first()).toContainText('1 /');
      }
      if (await cwiczenia.count()) {
        const blok = cwiczenia.first();
        await blok.locator('button').click();
        const img = blok.locator('img').first();
        await img.scrollIntoViewIfNeeded();
        await expect.poll(() => img.evaluate((i) => i.complete && i.naturalWidth)).toBeGreaterThan(0);
      }
      expect(o.bledy).toEqual([]);
    });

    test('telefon 390 px: nic nie wystaje, wysuwany spis treści', async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await obserwuj(page);
      await page.goto(url(k.chemin));
      const szerokosc = await page.evaluate(() => document.documentElement.scrollWidth);
      expect(szerokosc, 'szerokość strony').toBeLessThanOrEqual(390);
      await page.screenshot({ path: join(ZRZUTY, `${k.id}-telefon.png`) });
      const btn = page.locator('.btn-sommaire');
      await expect(btn).toBeVisible();
      await btn.click();
      await expect(page.locator('.toc')).toHaveClass(/ouvert/);
      await expect(btn).toHaveAttribute('aria-expanded', 'true');
      await page.waitForTimeout(350); // koniec animacji szuflady
      await page.screenshot({ path: join(ZRZUTY, `${k.id}-telefon-spis.png`) });
      await page.locator('.toc .toc-partie > a').nth(1).click();
      await expect(page.locator('.toc')).not.toHaveClass(/ouvert/);
    });

    test('tryb jasny i ciemny (zrzuty)', async ({ page }) => {
      await page.emulateMedia({ colorScheme: 'light' });
      await obserwuj(page);
      await page.goto(url(k.chemin));
      await czekajNaWzory(page, S);
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
      await page.screenshot({ path: join(ZRZUTY, `${k.id}-jasny.png`) });
      await page.locator('.toc [data-action="theme"]').click();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
      const pierwszy = S.chapitres.find((ch) => !ch.type);
      await page.evaluate((id) => document.getElementById(id).scrollIntoView(), pierwszy.id);
      await page.waitForTimeout(250);
      await page.screenshot({ path: join(ZRZUTY, `${k.id}-ciemny.png`) });
      // wybór jest zapamiętany
      await page.reload();
      await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    });

    test('polskie znaki mają własną czcionkę (nie systemową)', async ({ page }) => {
      await page.goto(url(k.chemin));
      await page.evaluate(() => document.fonts.ready);
      const brak = await page.evaluate(async () => {
        const proby = [['Barlow Condensed', 800, 'ąęłśżźćńó ĄĘŁŚŻŹĆŃÓ'], ['Barlow', 400, 'ąęłśżźćńó'], ['Barlow', 700, 'ąęłśżźćńó'], ['Caveat', 400, 'ąęłśżźćń'], ['JetBrains Mono', 400, 'ąęł']];
        const wynik = [];
        for (const [rodzina, waga, tekst] of proby) {
          await document.fonts.load(`${waga} 16px "${rodzina}"`, tekst);
          if (!document.fonts.check(`${waga} 16px "${rodzina}"`, tekst)) wynik.push(rodzina);
        }
        return wynik;
      });
      expect(brak).toEqual([]);
    });
  });
}

test.describe('Strona główna', () => {
  test('karty, filtr i ostatnio otwarta synteza', async ({ page }) => {
    const kat = katalog();
    const o = await obserwuj(page);
    await page.goto(url('index.html'));
    await expect(page.locator('.carte-cours')).toHaveCount(kat.length);
    await page.screenshot({ path: join(ZRZUTY, 'strona-glowna.png'), fullPage: true });
    if (!kat.length) {
      await expect(page.locator('.brak-syntez')).toBeVisible();
    } else {
      await expect(page.locator('.brak-syntez')).toBeHidden();
      const pole = page.locator('.recherche input');
      await pole.fill('zzz-nie-ma-takiego');
      await expect(page.locator('.aucun-resultat')).toBeVisible();
      await pole.fill(kat[0].code.toLowerCase());
      await expect(page.locator('.grille-cours li:visible')).toHaveCount(kat.filter((c) => c.code === kat[0].code).length);
      // otwieramy syntezę i wracamy : jest proponowana jako « ostatnio otwarta »
      await pole.fill('');
      await page.locator('.carte-cours').first().click();
      await page.locator('.barre-retour').click();
      await expect(page.locator('.reprendre')).toBeVisible();
      await expect(page.locator('.reprendre')).toContainText(kat[0].code);
    }
    expect(o.bledy).toEqual([]);
    expect(o.zewnetrzne).toEqual([]);
  });

  test('strona główna na telefonie', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(url('index.html'));
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
    await page.screenshot({ path: join(ZRZUTY, 'strona-glowna-telefon.png'), fullPage: true });
  });
});
