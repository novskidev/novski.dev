# Content Sections Specification

## Overview
- **Target file:** `src/data/novian-body.html` rendered by `src/pages/index.astro`
- **Screenshot:** `docs/design-references/novian-home-desktop-1440.png`
- **Interaction model:** static article cards and links

## DOM Structure
The Blog and Notes areas use repeated `section.section-index` blocks with `header.heading` title/description groups followed by post preview links.

## Computed Styles

### Section Container
- display: block
- width: 956px at desktop
- transition: all

### Heading Title
- fontSize: 17.6px
- fontWeight: 600
- fontFamily: Outfit, -apple-system, BlinkMacSystemFont, "DM Sans", Avenir, Helvetica, Arial, sans-serif
- lineHeight: 22.88px
- color: rgb(251, 251, 251)
- margin: 0px 0px 12px

### Description Paragraph
- fontSize: 15px
- fontWeight: 400
- lineHeight: 24px
- color: rgb(212, 212, 216)
- margin: 16px 0px 0px

## States & Behaviors
- **Hover:** links inherit original CSS hover color `var(--color-primary)`.
- **Scroll:** no reveal animation, sticky transition, or snap behavior detected.

## Text Content
Blog: Guides, references, and tutorials. Posts include Enabling Apache ECharts in React for Data Visualization; Creating a Keyboard Shortcut Hook in React (Deep Dive); HTML Tables with Horizontal Scroll and Sticky Headers; How to Use WebSockets in a Redux Application; Understanding the GraphQL Type System.

Notes: Life, music, projects, and everything else. Posts include Year in Review: 2024 into 2025; Redesign: Version 7.0: Sidebars, light-dark, and Bluesky; Year in Review: 2023 into 2024; Year in Review: 2022 into 2023; The Lore of Animorphs (an Ode).

## Responsive Behavior
- **Desktop (1440px):** content width: 956px, left offset about 380px.
- **Tablet (768px):** content width: 704px, left offset 32px.
- **Mobile (390px):** content width: 342px, left offset 24px; list cards stack naturally.
