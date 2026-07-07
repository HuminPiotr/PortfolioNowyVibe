import puppeteer from 'puppeteer-core';

const OUT = process.env.OUT || '/private/tmp/claude-501/-Users-whomean-Desktop-Portfolio/7bc8421e-f37a-4266-aea4-a6ed63178627/scratchpad';
const URL = 'http://localhost:5173/';

const browser = await puppeteer.launch({
  executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  headless: 'new',
  args: ['--hide-scrollbars', '--force-color-profile=srgb'],
});

async function capture(name, { width = 1440, height = 900, lang = 'en', scrollTo = null, wait = 2600 } = {}) {
  const page = await browser.newPage();
  await page.setViewport({ width, height, deviceScaleFactor: 1 });
  await page.evaluateOnNewDocument((l) => localStorage.setItem('humin-lang', l), lang);
  const errors = [];
  page.on('pageerror', (e) => errors.push('PAGEERROR: ' + e.message));
  page.on('console', (m) => { if (m.type() === 'error') errors.push('CONSOLE: ' + m.text()); });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, wait));
  if (scrollTo) {
    await page.evaluate((sel) => {
      document.querySelector(sel)?.scrollIntoView({ behavior: 'instant', block: 'start' });
      window.scrollBy(0, -60);
    }, scrollTo);
    await new Promise((r) => setTimeout(r, 1800));
  }
  await page.screenshot({ path: `${OUT}/${name}.png` });
  if (errors.length) console.log(`[${name}]`, errors.join(' | '));
  await page.close();
}

await capture('01-hero-en');
await capture('02-manifest', { scrollTo: '.manifest' });
await capture('03-works', { scrollTo: '.works' });
await capture('04-works-lower', { scrollTo: '.work[data-project="2"]' });
await capture('05-about', { scrollTo: '.about' });
await capture('06-contact', { scrollTo: '.contact' });
await capture('07-hero-pl', { lang: 'pl' });

// overlay open
{
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });
  await page.goto(URL, { waitUntil: 'networkidle0' });
  await new Promise((r) => setTimeout(r, 2600));
  await page.evaluate(() => document.querySelector('.work[data-project="0"] .work__card').click());
  await new Promise((r) => setTimeout(r, 1200));
  await page.screenshot({ path: `${OUT}/08-overlay.png` });
  await page.close();
}

await capture('09-mobile-hero', { width: 390, height: 844 });
await capture('10-mobile-works', { width: 390, height: 844, scrollTo: '.works' });

await browser.close();
console.log('done');
