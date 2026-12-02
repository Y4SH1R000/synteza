// Testy w przeglądarce. Używamy zainstalowanego Microsoft Edge (channel « msedge »):
// nie trzeba pobierać żadnej przeglądarki. Strony są otwierane przez file://, jak lokalnie.
import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests',
  timeout: 60_000,
  fullyParallel: true,
  reporter: [['list']],
  use: {
    channel: process.env.PW_CHANNEL || 'msedge',
    viewport: { width: 1280, height: 860 },
    locale: 'pl-PL',
  },
});
