# Deep Dives Projects Footer Specification

## Overview
- **Target file:** `src/data/novian-body.html` rendered by `src/pages/index.astro`
- **Screenshot:** `docs/design-references/novian-home-desktop-1440.png`
- **Interaction model:** static article/project/footer links

## DOM Structure
Deep Dives uses a `section.section-index` with image-backed post links. Projects uses a plain `section` containing year labels, project names, descriptions, and Article/Demo/Source links. Footer uses `footer.footer` with external links and attribution.

## Computed Styles

### Footer
- fontSize: 14px
- fontWeight: 400
- fontFamily: -apple-system, BlinkMacSystemFont, Avenir, Helvetica, Arial, sans-serif
- lineHeight: 22.4px
- color: rgb(212, 212, 216)
- padding: 20px 0px
- width: 1116px
- height: 221.781px

### Deep Dive/Project Section
- display: block
- width: 956px at desktop
- color: rgb(212, 212, 216)
- background: transparent

## States & Behaviors
- **Hover:** card and footer links use original CSS link hover values from `src/styles/novian.css`.
- **Scroll:** no scroll-driven state, carousel, animation, or video detected.

## Assets
- 61 remote image/icon/static assets downloaded to `public/assets/novian/`.
- Inline SVGs remain embedded in `src/data/novian-body.html`.
- Favicons/static SEO assets downloaded to `public/seo/` when present.

## Text Content
Deep Dives: An Introduction to GraphQL; How to Structure and Organize a React Application; How to Set Up webpack 5 From Scratch; The Event Loop, Callbacks, Promises, and Async/Await in JavaScript; How to Use Redux and React; How to Set up a Mac for Development; A Complete Guide to CSS Concepts and Fundamentals; How to Use Vue, the JavaScript Framework; Everything I Know as a Software Developer Without a Degree (2019); How to Use React, the JavaScript Framework; Design for Developers: Specific Steps to Improve Your Website Design; How to Use the Command Line in Linux and macOS.

Projects: Keyboard Accordion; TakeNote; Chip8; Primitive; New Moon; MVC; Promises; Accordion; Tetris; Calculator.

Footer: Email signup, RSS feed, Bluesky, Buy me a coffee, Gatsby, GitHub, Netlify, Made with love by Novian Nadari.

## Responsive Behavior
- **Desktop (1440px):** Deep Dives height about 596px; Projects height about 479px; Footer width 1116px.
- **Tablet (768px):** Deep Dives and Projects expand vertically; footer width 768px.
- **Mobile (390px):** cards stack and page height increases; footer spans full viewport width.
