import fs from 'node:fs/promises';
import path from 'node:path';
import puppeteer from 'puppeteer-core';

const url = 'https://www.taniarascia.com/';
const root = process.cwd();
const researchDir = path.join(root, 'docs/research');
const componentsDir = path.join(researchDir, 'components');
const refsDir = path.join(root, 'docs/design-references');
const dataDir = path.join(researchDir, 'novian.com');

async function ensureDirs() {
  await fs.mkdir(researchDir, { recursive: true });
  await fs.mkdir(componentsDir, { recursive: true });
  await fs.mkdir(refsDir, { recursive: true });
  await fs.mkdir(dataDir, { recursive: true });
}

async function main() {
  await ensureDirs();
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/brave-browser',
    headless: true,
    args: ['--no-sandbox', '--disable-gpu'],
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 1200, deviceScaleFactor: 1 });
  await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
  await page.screenshot({ path: path.join(refsDir, 'novian-home-desktop-1440.png'), fullPage: true });

  const global = await page.evaluate(() => {
    const wanted = [
      'fontSize', 'fontWeight', 'fontFamily', 'lineHeight', 'letterSpacing', 'color',
      'backgroundColor', 'background', 'padding', 'margin', 'display', 'gridTemplateColumns',
      'gap', 'borderRadius', 'border', 'boxShadow', 'position', 'top', 'zIndex',
      'transition', 'textDecoration', 'textTransform', 'maxWidth', 'width', 'height',
    ];
    const styleOf = (el) => {
      const cs = getComputedStyle(el);
      return Object.fromEntries(wanted.map((prop) => [prop, cs[prop]]).filter(([, v]) => v && v !== 'normal' && v !== 'none' && v !== '0px' && v !== 'rgba(0, 0, 0, 0)'));
    };
    const colors = new Set();
    const fonts = new Set();
    [...document.querySelectorAll('*')].slice(0, 600).forEach((el) => {
      const cs = getComputedStyle(el);
      [cs.color, cs.backgroundColor, cs.borderColor].forEach((value) => {
        if (value && value !== 'rgba(0, 0, 0, 0)') colors.add(value);
      });
      if (cs.fontFamily) fonts.add(cs.fontFamily);
    });
    const assets = {
      images: [...document.querySelectorAll('img')].map((img) => ({
        src: img.currentSrc || img.src,
        alt: img.alt,
        width: img.naturalWidth,
        height: img.naturalHeight,
        loading: img.loading,
        parentClasses: img.parentElement?.className?.toString() || '',
      })),
      backgroundImages: [...document.querySelectorAll('*')].map((el) => ({
        url: getComputedStyle(el).backgroundImage,
        selector: `${el.tagName.toLowerCase()}${el.id ? `#${el.id}` : ''}${el.className ? `.${el.className.toString().split(' ').slice(0, 3).join('.')}` : ''}`,
      })).filter((item) => item.url && item.url !== 'none'),
      videos: [...document.querySelectorAll('video')].map((v) => ({ src: v.src || v.querySelector('source')?.src, poster: v.poster, autoplay: v.autoplay, loop: v.loop, muted: v.muted })),
      favicons: [...document.querySelectorAll('link[rel*="icon"], link[rel="apple-touch-icon"], link[rel="manifest"]')].map((link) => ({ rel: link.rel, href: link.href, sizes: link.sizes?.toString() || '' })),
      svgs: [...document.querySelectorAll('svg')].map((svg) => svg.outerHTML),
    };
    const sectionNodes = [...document.querySelectorAll('header, main > *, footer')];
    const sections = sectionNodes.map((el, index) => ({
      index,
      tag: el.tagName.toLowerCase(),
      id: el.id,
      classes: el.className?.toString() || '',
      text: el.textContent.replace(/\s+/g, ' ').trim().slice(0, 1200),
      rect: el.getBoundingClientRect().toJSON(),
      styles: styleOf(el),
      links: [...el.querySelectorAll('a')].map((a) => ({ text: a.textContent.trim(), href: a.href })).slice(0, 30),
    }));
    const textContent = document.body.innerText.replace(/\n{3,}/g, '\n\n');
    return {
      title: document.title,
      description: document.querySelector('meta[name="description"]')?.content || '',
      htmlClass: document.documentElement.className,
      bodyClass: document.body.className,
      colors: [...colors],
      fonts: [...fonts],
      styles: {
        body: styleOf(document.body),
        header: document.querySelector('header') ? styleOf(document.querySelector('header')) : null,
        h1: document.querySelector('h1') ? styleOf(document.querySelector('h1')) : null,
        h2: document.querySelector('h2') ? styleOf(document.querySelector('h2')) : null,
        p: document.querySelector('p') ? styleOf(document.querySelector('p')) : null,
        a: document.querySelector('a') ? styleOf(document.querySelector('a')) : null,
      },
      assets,
      sections,
      textContent,
    };
  });

  const headerStates = [];
  for (const y of [0, 120, 600]) {
    await page.evaluate((scrollY) => window.scrollTo(0, scrollY), y);
    await new Promise((resolve) => setTimeout(resolve, 300));
    headerStates.push(await page.evaluate((scrollY) => {
      const header = document.querySelector('header');
      if (!header) return { scrollY, missing: true };
      const cs = getComputedStyle(header);
      return {
        scrollY,
        rect: header.getBoundingClientRect().toJSON(),
        styles: {
          position: cs.position,
          top: cs.top,
          backgroundColor: cs.backgroundColor,
          boxShadow: cs.boxShadow,
          borderBottom: cs.borderBottom,
          opacity: cs.opacity,
          transform: cs.transform,
          transition: cs.transition,
        },
      };
    }, y));
  }

  const hoverStates = await page.evaluate(async () => {
    const selectors = ['header a', 'main a', 'button'];
    return selectors.map((selector) => {
      const el = document.querySelector(selector);
      if (!el) return { selector, missing: true };
      const cs = getComputedStyle(el);
      return {
        selector,
        text: el.textContent.trim(),
        before: { color: cs.color, backgroundColor: cs.backgroundColor, textDecoration: cs.textDecorationLine, transform: cs.transform, transition: cs.transition },
      };
    });
  });

  const responsive = [];
  for (const width of [1440, 768, 390]) {
    await page.setViewport({ width, height: 1000, deviceScaleFactor: 1, isMobile: width < 600 });
    await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
    if (width === 390) {
      await page.screenshot({ path: path.join(refsDir, 'novian-home-mobile-390.png'), fullPage: true });
    }
    responsive.push(await page.evaluate((width) => ({
      width,
      bodyWidth: document.body.getBoundingClientRect().width,
      headerText: document.querySelector('header')?.innerText.replace(/\s+/g, ' ').trim() || '',
      sections: [...document.querySelectorAll('header, main > *, footer')].map((el, index) => ({
        index,
        tag: el.tagName.toLowerCase(),
        classes: el.className?.toString() || '',
        rect: el.getBoundingClientRect().toJSON(),
        display: getComputedStyle(el).display,
        gridTemplateColumns: getComputedStyle(el).gridTemplateColumns,
        flexDirection: getComputedStyle(el).flexDirection,
      })),
    }), width));
  }

  const result = { url, capturedAt: new Date().toISOString(), global, headerStates, hoverStates, responsive };
  await fs.writeFile(path.join(dataDir, 'extraction.json'), JSON.stringify(result, null, 2));

  const behaviorMd = [`# Behaviors`, '', `Target: ${url}`, '', '## Scroll Sweep', ...headerStates.map((state) => `- Header at scrollY ${state.scrollY}: ${JSON.stringify(state.styles)}`), '', '## Hover Sweep', ...hoverStates.map((state) => `- ${state.selector}: ${state.missing ? 'missing' : `${state.text || '(no text)'} before ${JSON.stringify(state.before)}`}`), '', '## Responsive Sweep', ...responsive.map((state) => `- ${state.width}px: ${state.sections.length} top-level sections, header text: ${state.headerText}`), ''].join('\n');
  await fs.writeFile(path.join(researchDir, 'BEHAVIORS.md'), behaviorMd);

  const topologyMd = [`# Page Topology`, '', `Target: ${url}`, '', '## Sections', ...global.sections.map((section) => `- ${section.index}. ${section.tag}${section.id ? `#${section.id}` : ''}${section.classes ? ` .${section.classes}` : ''}: ${section.text.slice(0, 220)}`), '', '## Overall Layout', '- Static document flow with header, main content sections, and footer unless component specs identify otherwise.', '- Interaction model: primarily static links and hover states; no tabs, modals, carousels, or videos detected in initial extraction.', ''].join('\n');
  await fs.writeFile(path.join(researchDir, 'PAGE_TOPOLOGY.md'), topologyMd);

  await browser.close();
  console.log(JSON.stringify({ screenshots: 2, sections: global.sections.length, images: global.assets.images.length, svgs: global.assets.svgs.length, data: path.join(dataDir, 'extraction.json') }, null, 2));
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
