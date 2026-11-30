#!/usr/bin/env node
/* Screenshot (or probe) a page at a real viewport, via Playwright device emulation.
 *
 *   node scripts/screenshot.mjs <url> <out.png> [options]
 *     --width N       viewport width  (default 390 — an iPhone; <600 implies a phone)
 *     --height N      viewport height (default 844)
 *     --desktop       desktop emulation even below 600px
 *     --scroll        scroll to the bottom before shooting
 *     --click SEL     click the first match, wait a beat, then shoot
 *     --eval EXPR     evaluate EXPR in the page and print the JSON result
 *     --wait MS       settle time after load / click (default 3500 / 1000)
 *     --wait-for SEL  also wait (up to 15 s) until SEL is visible
 *     --theme T       light | dark — set localStorage `pf-theme` before the page's
 *                     own scripts run, so the first paint is already in that theme
 *
 * One-time setup per machine: `npx playwright install --only-shell chromium`
 * (Playwright's own headless Chromium, in ~/Library/Caches/ms-playwright).
 * It never touches /Applications/Google Chrome — launching the installed Chrome
 * from Claude Code made macOS report "2.1.x was prevented from modifying apps".
 *
 * Phones (< 600px) are emulated as touch devices, so `(hover: none)` matches as
 * on a real phone. Before shooting, the page gets up to 10 s to go network-idle
 * (images, the graph fetch), then the settle time. Prints scrollWidth × innerWidth
 * so a real horizontal overflow is a number, not an impression.
 */
import { chromium } from 'playwright';

const args = process.argv.slice(2);
const [url, out] = args;
const opt = (name, dflt) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? dflt : args[i + 1];
};
const has = (name) => args.includes(`--${name}`);
if (!url || !out) {
  console.error('usage: node scripts/screenshot.mjs <url> <out.png> [--width N] [--height N] [--desktop] [--scroll] [--click SEL] [--eval EXPR] [--wait MS] [--wait-for SEL] [--theme light|dark]');
  process.exit(2);
}
const width = +opt('width', 390);
const height = +opt('height', 844);
const mobile = has('desktop') ? false : width < 600;
const settle = +opt('wait', 3500);
const pause = (ms) => new Promise((r) => setTimeout(r, ms));

const browser = await chromium.launch(process.env.CHROME_BIN ? { executablePath: process.env.CHROME_BIN } : {});
let code = 0;
try {
  const context = await browser.newContext({
    viewport: { width, height },
    deviceScaleFactor: 2,
    isMobile: mobile,
    hasTouch: mobile,
  });
  const theme = opt('theme', null);
  if (theme) {
    await context.addInitScript((t) => {
      try { localStorage.setItem('pf-theme', t); } catch { /* storage blocked: shoot the default theme */ }
    }, theme);
  }
  const page = await context.newPage();
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForLoadState('networkidle', { timeout: 10_000 }).catch(() => {});
  const waitFor = opt('wait-for', null);
  if (waitFor) await page.locator(waitFor).first().waitFor({ state: 'visible', timeout: 15_000 });
  await pause(settle);

  const click = opt('click', null);
  if (click) {
    const target = page.locator(click).first();
    // a real click when the element is clickable; a dispatched one when it is hidden
    await target.click({ timeout: 5_000 }).catch(() => target.dispatchEvent('click'));
    await pause(+opt('wait', 1000));
  }
  if (has('scroll')) {
    await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
    await pause(600);
  }
  const expr = opt('eval', null);
  if (expr) console.log('eval:', JSON.stringify(await page.evaluate(expr)));
  const [scrollWidth, innerWidth] = await page.evaluate(() => [document.documentElement.scrollWidth, window.innerWidth]);
  console.log('overflow check: scrollWidth', scrollWidth, '· innerWidth', innerWidth);

  await page.screenshot({ path: out });
  console.log('wrote', out, `(${width}×${height}${mobile ? ' mobile' : ''})`);
} catch (e) {
  console.error(e.message);
  code = 1;
} finally {
  await browser.close();
}
process.exit(code);
