const { chromium } = require('playwright');
(async () => {
  const [,, file, out, ep] = process.argv;
  const b = await chromium.launch(); const p = await b.newPage({ viewport: { width: 1600, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto('file://' + file + '#quiz=' + ep); await p.waitForTimeout(1500);
  const begin = p.locator('[role=button][aria-label="Begin"]'); if (await begin.count()) { await begin.focus(); await p.keyboard.press('Enter'); }
  await p.waitForTimeout(1200); await p.screenshot({ path: out + '-1.png' });
  console.log(errs.join('\n') || 'no errors'); await b.close();
})();
