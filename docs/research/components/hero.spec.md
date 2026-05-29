# Hero Specification

## Overview
- **Target file:** `src/data/novian-body.html` rendered by `src/pages/index.astro`
- **Screenshot:** `docs/design-references/novian-home-desktop-1440.png`
- **Interaction model:** static links with hover styles inherited from original CSS

## DOM Structure
`header.hero.hero-index` contains the main `h1`, descriptive paragraphs, inline link to the blog, and CTA links for About Me and Email Newsletter.

## Computed Styles

### Hero Heading
- fontSize: 48px
- fontWeight: 700
- fontFamily: Outfit, -apple-system, BlinkMacSystemFont, "DM Sans", Avenir, Helvetica, Arial, sans-serif
- lineHeight: 57.6px
- color: rgb(251, 251, 251)
- margin: 0px 0px 24px
- width: 600px
- height: 57.5938px

### Paragraph Link
- fontSize: 16px
- fontWeight: 600
- lineHeight: 25.6px
- color: rgb(250, 145, 194)
- textDecoration: underline

## States & Behaviors
- **Hover:** content links use the original CSS theme pink `rgb(250, 145, 194)` and underline treatment.
- **Scroll:** no animation or scroll-triggered state detected.

## Assets
- None specific to this section.

## Text Content
Hey, I'm Novian!

I'm a software engineer, open-source creator, and former professional chef. I've been making websites since 1998 and writing on this blog for over ten years!

Everything on this site is written by me, not AI.

About Me

Email Newsletter

## Responsive Behavior
- **Desktop (1440px):** section width: 956px, left offset about 380px.
- **Tablet (768px):** section width: 704px, left offset 32px.
- **Mobile (390px):** section width: 342px, left offset 24px.
