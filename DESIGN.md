---
name: "PRLens — Editorial DevTools"
description: "A high-contrast, typographically sharp light-mode design system with electric lime accents and crisp monospace diff blocks for PRLens."
---

## Overview

PRLens turns raw GitHub pull request URLs into architectural clarity: executive summaries, breaking-risk detection, file-by-file intent, and an interactive AI diff chat. The visual language pairs editorial typographic precision with high-signal developer tooling—crisp off-white surfaces, deep obsidian ink, electric lime highlights for active states and primary CTAs, and purposeful motion graphics that make the static analysis pipeline feel alive.

## Colors

The palette preserves PRLens's signature electric lime (`lime-accent`) for primary interactive triggers and live status indicators, anchored against deep obsidian (`primary`) and warm off-white surfaces (`surface`). Risk alerts use high-contrast crimson (`risk`), while verified repository states use deep moss (`success`). Dark surface tokens are reserved for inline code diff viewers and terminal blocks.

```yaml
colors:
  lime-accent: "#B8F228"
  on-lime-accent: "#141F00"
  lime-tint: "#FAFFE5"
  lime-border: "#D7FF82"
  risk: "#BF0715"
  on-risk: "#FFFFFF"
  risk-container: "#FFEDEA"
  on-risk-container: "#410002"
  success: "#384E00"
  on-success: "#FFFFFF"
  success-container: "#D7FF82"
  on-success-container: "#141F00"
  light:
    primary: "#1B1B1E"
    on-primary: "#FFFFFF"
    surface: "#FAFBF7"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F3F4EE"
    surface-container: "#ECEEE6"
    surface-container-high: "#E4E6DC"
    on-surface: "#1B1B1E"
    on-surface-variant: "#5F5E61"
    outline: "#C8C5CA"
    outline-variant: "#E4E1E6"
  dark:
    primary: "#B8F228"
    on-primary: "#141F00"
    surface: "#141517"
    surface-container-lowest: "#0D0E10"
    surface-container-low: "#1B1C20"
    surface-container: "#23252A"
    on-surface: "#F3F0F4"
    on-surface-variant: "#ACAAAE"
    outline: "#47464A"
```

## Typography

A three-role Google Fonts system engineered for maximum scannability and editorial authority:
- **Wix Madefor Display** (`headline`): Geometric display sans with tight negative tracking for commanding hero statements and section headings.
- **Radio Canada Big** (`body`): Neo-grotesque workhorse with open counters and balanced x-height for effortless reading across summaries, explanations, and UI controls.
- **Spline Sans Mono** (`mono`): Crisp technical monospace with `tabular-nums` for GitHub URLs, branch refs, `+342 -28` diff counters, file paths, and code snippets.

```yaml
typography:
  display-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 64px
    fontWeight: 800
    lineHeight: 68px
    letterSpacing: -2px
  display-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 36px
    letterSpacing: -1px
  headline-lg:
    fontFamily: "Wix Madefor Display"
    fontSize: 42px
    fontWeight: 700
    lineHeight: 48px
    letterSpacing: -1.2px
  headline-lg-mobile:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.6px
  headline-md:
    fontFamily: "Wix Madefor Display"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.6px
  headline-sm:
    fontFamily: "Wix Madefor Display"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.3px
  title-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.1px
  title-md:
    fontFamily: "Radio Canada Big"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 18px
    fontWeight: 400
    lineHeight: 28px
    letterSpacing: 0px
  body-md:
    fontFamily: "Radio Canada Big"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 23px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 13px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Radio Canada Big"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Radio Canada Big"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Radio Canada Big"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Spline Sans Mono"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
```

## Layout & Spacing

Desktop uses a centered 1200px max-width container with generous vertical rhythm (`64px`–`96px` section spacing) and asymmetric 12-column splits where editorial prose pairs with interactive product previews. Mobile (`390px`) collapses multi-column grids to a single stack with `20px` page margins and `-mobile` display/headline tokens.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 64px
  page-margin: 24px
```

## Elevation & Depth

Surfaces rely on crisp hairline borders (`light-outline-variant`) and subtle tonal stepping (`light-surface` → `light-surface-container-lowest` → `light-surface-container-low`) rather than heavy drop shadows. Elevated interactive cards use a soft, tight ambient shadow only to lift the primary PR analyzer and live demo frames above the canvas.

## Shapes

Clean architectural radii: `8px` (`DEFAULT`) for inputs, buttons, and code blocks; `12px` (`md`) for inner alert/summary panels; `16px` (`lg`) for showcase cards; and `9999px` (`full`) for status pills and scenario chips.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and continuous where it illustrates data flow—such as animated SVG AST-diff data packets, live PR URL scanning beams, and step-by-step pipeline indicators. Interactive state changes land in `120ms`, while panel transitions and scenario switches decelerate smoothly over `240ms`. All motion honors `prefers-reduced-motion` and animates only `transform`, `opacity`, `stroke-dashoffset`, and color.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  pipeline-pulse:
    duration: 2400ms
    delay: 0ms
    timingFunction: linear
```

## Voice & Content Strategy

Direct, engineering-first, zero fluff. Headlines use short, punchy statements in sentence case with a period (`Pull requests, understood.`). Action buttons use concrete verb phrases (`Analyze PR`, `Inspect in Dashboard`, `Read documentation`). Technical identifiers (`authjs/next-auth #9412`, `src/auth/config.ts`, `+342 -28`) always render in monospace with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
