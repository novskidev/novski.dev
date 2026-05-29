import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const root = process.cwd();
const refsDir = path.join(root, 'docs/design-references');
const researchDir = path.join(root, 'docs/research/novian.com');

async function capture(page, url, width, fileName) {
  await page.setViewport({ width, height: 1200, deviceScaleFactor: 1, isMobile: width < 600 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  const metrics = await page.evaluate(() => ({
    title: document.title,
    bodyWidth: document.body.getBoundingClientRect().width,
    bodyHeight: document.body.getBoundingClientRect().height,
    scrollHeight: document.documentElement.scrollHeight,
    headerText: document.querySelector('header')?.innerText.replace(/\s+/g, ' ').trim() || '',
    sectionCount: document.querySelectorAll('header, main > *, footer').length,
  }));
  await page.screenshot({ path: path.join(refsDir, fileName), fullPage: true });
  return metrics;
}

async function main() {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/brave-browser',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  const originalDesktop = await capture(page, 'https://www.taniarascia.com/', 1440, 'qa-original-desktop-1440.png');
  const cloneDesktop = await capture(page, 'http://127.0.0.1:4321/', 1440, 'qa-clone-desktop-1440.png');
  const originalMobile = await capture(page, 'https://www.taniarascia.com/', 390, 'qa-original-mobile-390.png');
  const cloneMobile = await capture(page, 'http://127.0.0.1:4321/', 390, 'qa-clone-mobile-390.png');
  await browser.close();
  const result = { originalDesktop, cloneDesktop, originalMobile, cloneMobile };
  await fs.writeFile(path.join(researchDir, 'qa-summary.json'), JSON.stringify(result, null, 2));
  console.log(JSON.stringify(result, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
