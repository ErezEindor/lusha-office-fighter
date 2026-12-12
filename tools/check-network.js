#!/usr/bin/env node
// Opens each page in headless Chromium and fails if it requests anything other than
// file:, data: or blob: URLs (CLAUDE.md: the page must stay self-contained).
// Outside requests are blocked, so a run never reaches the network.
// It also fails on uncaught page errors.
// Usage: node tools/check-network.js [page.html ...]   (default: index.html)
const path = require('path');
const { pathToFileURL } = require('url');
const { chromium } = require('playwright');

const LOCAL = /^(file|data|blob|about):/;
const pages = process.argv.slice(2);
if (!pages.length) pages.push('index.html');

(async () => {
  const browser = await chromium.launch();
  let failed = false;
  for (const page of pages) {
    const ctx = await browser.newContext();
    const p = await ctx.newPage();
    const outside = new Set();
    const errors = [];
    await ctx.route('**/*', route => {
      const url = route.request().url();
      if (LOCAL.test(url)) return route.continue();
      outside.add(url);
      return route.abort('blockedbyclient');
    });
    p.on('websocket', ws => outside.add(ws.url()));
    p.on('pageerror', e => errors.push(e.message));

    await p.goto(pathToFileURL(path.resolve(page)).href, { waitUntil: 'load' });
    // Start a match so the game loop runs and loads anything it loads lazily.
    const scr = await p.$('#scr');
    if (scr) {
      await scr.click();
      for (let i = 0; i < 4; i++) { await p.waitForTimeout(700); await p.keyboard.press('Enter'); }
    }
    await p.waitForTimeout(4000);
    await ctx.close();

    if (outside.size || errors.length) failed = true;
    console.log(`${outside.size || errors.length ? 'FAIL' : 'ok  '} ${page}`);
    for (const u of outside) console.log(`  outside request: ${u.slice(0, 200)}`);
    for (const e of errors) console.log(`  page error: ${e}`);
  }
  await browser.close();
  process.exit(failed ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
