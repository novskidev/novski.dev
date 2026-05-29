# Navigation Specification

## Overview
- **Target file:** `src/data/novian-body.html` rendered by `src/pages/index.astro`
- **Screenshot:** `docs/design-references/novian-home-desktop-1440.png`
- **Interaction model:** static navigation links, search input shell, color theme button

## DOM Structure
The imported Gatsby DOM contains `header.navbar`, `.navbar-title`, `.navbar-container`, `.navbar-section-search`, `.navbar-menu`, and a `.sidebar` navigation region used on wide screens.

## Computed Styles

### Navbar
- position: fixed
- top: 0px
- zIndex: 10
- height: 60px
- width: 100%
- padding: 0px 11.2px 0px 32px
- gap: 16px
- backgroundColor: rgb(28, 28, 32)
- borderBottom: 1px solid rgb(50, 50, 57)
- color: rgb(212, 212, 216)
- fontFamily: -apple-system, BlinkMacSystemFont, Avenir, Helvetica, Arial, sans-serif

### First Link
- display: flex
- gap: 12px
- fontSize: 16px
- fontWeight: 600
- lineHeight: 25.6px
- color: rgb(238, 238, 238)

### Search Button
- color: rgb(251, 251, 251)
- backgroundColor: rgb(22, 22, 26)
- transition: 0.1s

## States & Behaviors
- **Scroll:** no visual change at scrollY 0, 120, or 600; fixed header remains unchanged.
- **Responsive:** desktop uses sidebar/header combination from original CSS; tablet and mobile show compact navbar text `Novian Nadari Color`.
- **Theme button:** implemented as a small Astro inline script toggling `document.documentElement.dataset.theme` between `dark` and `light`.

## Assets
- Inline base64 PNG logo icons are preserved from the source DOM.
- Inline SVG menu/color icons are preserved from the source DOM.

## Text Content
Novian Nadari, Go, Blog, Notes, Projects, About Me, Color, Theme, Stay Connected, Email signup, Bluesky, RSS feed.

## Responsive Behavior
- **Desktop (1440px):** extracted navbar display can be hidden while sidebar navigation is visible; content starts around x=380.
- **Tablet (768px):** navbar display: flex, width: 768px, height: 60px.
- **Mobile (390px):** navbar display: flex, width: 390px, height: 60px.
