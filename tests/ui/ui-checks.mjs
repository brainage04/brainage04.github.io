import process from 'node:process';
import { defineUiChecks } from '@brainage04/web-ui-checks';
import { PREVIEW_PORT } from './playwright.config.mjs';

defineUiChecks({
  baseURL: `http://127.0.0.1:${PREVIEW_PORT}`,
  routes: ['/', '/projects/', '/commissions/', '/blog/', '/blog/2026/01/12/my-third-blog.html', '/404.html'],
  executablePath: process.env.CHROMIUM_PATH,
  outputDir: 'test-results/ui-checks',
});
