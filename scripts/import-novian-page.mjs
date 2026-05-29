import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { Buffer } from 'node:buffer';
import puppeteer from 'puppeteer-core';

const origin = 'https://www.taniarascia.com';
const url = `${origin}/`;
const root = process.cwd();
const outAssetDir = path.join(root, 'public/assets/novian');
const outDataDir = path.join(root, 'src/data');
const outStyleDir = path.join(root, 'src/styles');
const seoDir = path.join(root, 'public/seo');

const assetMap = new Map();

function absoluteUrl(value) {
  if (!value || value.startsWith('data:') || value.startsWith('#') || value.startsWith('mailto:')) return null;
  try {
    return new URL(value, origin).toString();
  } catch {
    return null;
  }
}

function isDownloadableAsset(assetUrl) {
  if (!assetUrl) return false;
  const pathname = new URL(assetUrl).pathname.toLowerCase();
  return /\.(avif|gif|ico|jpg|jpeg|json|png|svg|webmanifest|webp|woff2?)$/.test(pathname);
}

function filenameFor(assetUrl) {
  const parsed = new URL(assetUrl);
  const rawBase = path.basename(parsed.pathname) || 'asset';
  const cleanBase = rawBase.replace(/[^a-zA-Z0-9._-]/g, '-');
  const hash = crypto.createHash('sha1').update(assetUrl).digest('hex').slice(0, 8);
  const ext = path.extname(cleanBase);
  const stem = ext ? cleanBase.slice(0, -ext.length) : cleanBase;
  return `${stem}-${hash}${ext || '.bin'}`;
}

async function download(assetUrl, dir = outAssetDir) {
  if (!assetUrl || assetUrl.startsWith('data:')) return assetUrl;
  if (assetMap.has(assetUrl)) return assetMap.get(assetUrl).publicPath;
  const name = filenameFor(assetUrl);
  const filePath = path.join(dir, name);
  const publicPath = dir === seoDir ? `/seo/${name}` : `/assets/novian/${name}`;
  const response = await fetch(assetUrl);
  if (!response.ok) throw new Error(`Failed to download ${assetUrl}: ${response.status}`);
  const buffer = Buffer.from(await response.arrayBuffer());
  await fs.writeFile(filePath, buffer);
  assetMap.set(assetUrl, { filePath, publicPath });
  return publicPath;
}

function collectUrlsFromText(text) {
  const urls = new Set();
  for (const match of text.matchAll(/(?:src|poster)="([^"]+)"/g)) {
    const abs = absoluteUrl(match[1]);
    if (abs && new URL(abs).hostname.includes('taniarascia.com') && isDownloadableAsset(abs)) urls.add(abs);
  }
  for (const match of text.matchAll(/(?:srcset|srcSet)="([^"]+)"/g)) {
    match[1].split(',').forEach((candidate) => {
      const abs = absoluteUrl(candidate.trim().split(/\s+/)[0]);
      if (abs && new URL(abs).hostname.includes('taniarascia.com') && isDownloadableAsset(abs)) urls.add(abs);
    });
  }
  for (const match of text.matchAll(/url\((['"]?)([^'")]+)\1\)/g)) {
    const abs = absoluteUrl(match[2]);
    if (abs && new URL(abs).hostname.includes('taniarascia.com') && isDownloadableAsset(abs)) urls.add(abs);
  }
  return [...urls];
}

function replaceUrls(text) {
  let updated = text;
  [...assetMap.entries()].sort((a, b) => b[0].length - a[0].length).forEach(([assetUrl, { publicPath }]) => {
    const parsed = new URL(assetUrl);
    const variants = [assetUrl, assetUrl.replace('https://www.', 'https://')];
    if (parsed.pathname !== '/') variants.push(parsed.pathname);
    variants.forEach((variant) => {
      updated = updated.split(variant).join(publicPath);
    });
  });
  return updated;
}

async function main() {
  await fs.mkdir(outAssetDir, { recursive: true });
  await fs.mkdir(outDataDir, { recursive: true });
  await fs.mkdir(outStyleDir, { recursive: true });
  await fs.mkdir(seoDir, { recursive: true });

  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/brave-browser',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  const extracted = await page.evaluate(() => ({
    bodyHtml: document.body.innerHTML,
    css: [...document.querySelectorAll('style')].map((style) => style.textContent).join('\n'),
    favicons: [...document.querySelectorAll('link[rel*="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((link) => link.href),
  }));
  await browser.close();

  const cleanExtractedBody = extracted.bodyHtml
    .replace(/<!-- slice-start id="_gatsby-scripts-1" -->[\s\S]*?<!-- slice-end id="_gatsby-scripts-1" -->/gi, '')
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, '')
    .replace(/<noscript\b[^>]*>[\s\S]*?<\/noscript>/gi, '');
  const urls = new Set([...collectUrlsFromText(cleanExtractedBody), ...collectUrlsFromText(extracted.css)]);
  for (const favicon of extracted.favicons) urls.add(favicon);

  let downloaded = 0;
  for (const assetUrl of urls) {
    try {
      const dir = extracted.favicons.includes(assetUrl) ? seoDir : outAssetDir;
      await download(assetUrl, dir);
      downloaded += 1;
    } catch (error) {
      console.warn(error.message);
    }
  }

  const bodyHtml = replaceUrls(cleanExtractedBody);
  const css = replaceUrls(extracted.css)
    .replace(/gatsby-image-wrapper/g, 'gatsby-image-wrapper')
    .concat('\nhtml { background: var(--gray-11); }\n');

  await fs.writeFile(path.join(outDataDir, 'novian-body.html'), bodyHtml);
  await fs.writeFile(path.join(outStyleDir, 'novian.css'), css);
  await fs.writeFile(path.join(root, 'docs/research/novian.com/import-summary.json'), JSON.stringify({ downloaded, totalMapped: assetMap.size, cssBytes: css.length, htmlBytes: bodyHtml.length }, null, 2));
  console.log(JSON.stringify({ downloaded, totalMapped: assetMap.size, cssBytes: css.length, htmlBytes: bodyHtml.length }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
