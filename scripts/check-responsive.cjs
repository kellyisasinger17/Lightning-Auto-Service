/* Optional QA tool. Uses an existing Playwright installation; adds no site dependencies.
 * PLAYWRIGHT_MODULE=/path/to/playwright CHROME_PATH=/path/to/chrome node scripts/check-responsive.cjs
 * Third-party integrations are blocked; only Google Fonts may access the network.
 */
const fs = require('fs');
const path = require('path');
const os = require('os');
const { chromium } = require(process.env.PLAYWRIGHT_MODULE || 'playwright');
const root = path.resolve(__dirname, '..');
const output = process.env.AUDIT_OUTPUT || path.join(os.tmpdir(), 'las-responsive-review');
const widths = [320, 375, 390, 430, 768, 1024, 1280, 1440, 1920, 2560,
  844, 720, 520, 620, 820, 821, 900, 901, 980, 981, 1100, 1101, 1120, 1121, 1200, 1201];

(async () => {
  fs.mkdirSync(output, { recursive: true });
  const browser = await chromium.launch({
    headless: true,
    ...(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {})
  });
  const context = await browser.newContext({ reducedMotion: 'reduce' });
  const missingFiles = new Set();
  await context.route('**/*', async (route) => {
    const url = new URL(route.request().url());
    if (['fonts.googleapis.com', 'fonts.gstatic.com'].includes(url.hostname)) return route.continue();
    if (url.hostname !== 'las.test') return route.abort();
    let pathname = decodeURIComponent(url.pathname);
    if (pathname === '/') pathname = '/index.html';
    if (!path.extname(pathname)) pathname += '.html';
    // PDF plugin rendering is unstable in headless Chrome. Media playback is a manual check.
    if (/\.(pdf|mp4)$/i.test(pathname)) return route.abort();
    const file = path.join(root, pathname);
    if (!file.startsWith(root + path.sep) || !fs.existsSync(file)) {
      missingFiles.add(pathname);
      return route.fulfill({ status: 404, body: 'Missing local asset' });
    }
    return route.fulfill({ path: file });
  });
  const results = [];
  try {
    for (const file of fs.readdirSync(root).filter((name) => name.endsWith('.html')).sort()) {
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await page.goto('http://las.test/' + file, { waitUntil: 'load' });
      await page.evaluate(async () => {
        await document.fonts.ready;
        await Promise.all([...document.images].map((image) => {
          image.loading = 'eager';
          return image.decode().catch(() => {});
        }));
      });
      for (const width of widths) {
        const height = width === 844 ? 390 : width === 720 ? 450 : 900;
        await page.setViewportSize({ width, height });
        await page.evaluate(() => new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(resolve))));
        const result = await page.evaluate(() => ({
          overflow: document.documentElement.scrollWidth - innerWidth,
          brokenImages: [...document.images].filter((image) => !image.naturalWidth).map((image) => image.getAttribute('src')),
          offenders: [...document.querySelectorAll('body *')].filter((element) => {
            const rect = element.getBoundingClientRect();
            return rect.width && getComputedStyle(element).visibility !== 'hidden' &&
              (rect.right > innerWidth + 1 || rect.left < -1) &&
              !element.closest('.testimonial-track, .background-video, .skip-link');
          }).slice(0, 15).map((element) => ({ tag: element.tagName, className: element.className }))
        }));
        results.push({ file, width, height, ...result, errors: [...errors] });
        if ([390, 1440].includes(width)) {
          await page.screenshot({ path: path.join(output, `${file}-${width}.png`), fullPage: true });
        }
      }
      await page.close();
    }
    const failures = results.filter((result) => result.overflow > 1 || result.brokenImages.length || result.errors.length);
    const report = { browser: browser.version(), checks: results.length, missingFiles: [...missingFiles], failures, results };
    fs.writeFileSync(path.join(output, 'viewports.json'), JSON.stringify(report, null, 2));
    console.log(JSON.stringify({ browser: report.browser, checks: report.checks, failures, missingFiles: report.missingFiles, output }, null, 2));
    if (failures.length || missingFiles.size) process.exitCode = 1;
  } finally {
    await browser.close();
  }
})().catch((error) => { console.error(error); process.exitCode = 1; });
