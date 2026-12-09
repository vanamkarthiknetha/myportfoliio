# Design system

The site follows the dark theme of livekit.com and docs.livekit.io. Values
below were taken from LiveKit's production CSS (Dec 2026) and converted from
oklch to hex.

## Colour (`tailwind.config.js`, namespace `lk`)

| Token | Hex | Use |
| --- | --- | --- |
| `bg0` | `#000000` | Page |
| `bg1` | `#070707` | Cards, panels, code blocks |
| `bg2` | `#131313` | Hover, selected tab |
| `bg3` | `#1F1F1F` | Unlit visualizer dots, pills inside cards |
| `fg0` | `#FFFFFF` | Headlines, active text |
| `fg1` | `#CCCCCC` | Body |
| `fg2` | `#B2B2B2` | Secondary body, descriptions |
| `fg3` | `#999999` | Eyebrows, inactive tabs |
| `fg4` | `#707070` | Captions, stat labels, timestamps |
| `sep1` | `#202020` | Default 1px border |
| `sep2` | `#303030` | Hover border, diagram lines |
| `accent` | `#1FD5F9` | LiveKit cyan: primary buttons, highlights, active states |
| `accent-2` | `#17889F` | Darker cyan |
| `accent-bg` / `accent-bg-2` | `#051518` / `#012A32` | Cyan-tinted fills, unlit meter bars |
| `accent-glow` | `#035C6D` | Drop shadow behind highlighted words |
| `stt` `llm` `tts` `tool` (+ `-bg`) | teal / magenta / lime / rose | Voice pipeline stages, as in LiveKit's agent observability UI |
| `success` | `#4ADE80` | Live dots |

Cyan is the only accent. Use it for one thing per view: the active item, the
primary button, or the highlighted words.

## Type

- **Display** (`font-display`): Geist, weight 300. LiveKit uses Everett Light, which is licensed, so Geist Light stands in. Headlines are always `font-light tracking-tight`.
- **Body** (`font-sans`): Public Sans, the same as livekit.com.
- **Mono** (`font-mono`): Commit Mono, the same as livekit.com (loaded from Fontsource in `pages/_document.js`).
- Sizes: hero `text-[2.6rem] sm:text-6xl lg:text-7xl`; section `text-3xl lg:text-4xl`; eyebrow `.eyebrow` (mono, bold, uppercase, `tracking-[0.2em]`, fg3); stat label `mono-caps text-xxs font-bold text-lk-fg4`; `text-xxs` is 0.63rem.

## Signature patterns

- **Word-reveal headline** (`ui/WordHeading`): one span per word, blur-and-rise in sequence on scroll. 1–3 words get `.word-glow` (cyan + teal drop shadow).
- **Eyebrow → headline → description** (`ui/SectionHeading`), with an optional action button pinned right.
- **Primary CTA** (`.btn-primary` + `ui/RollText` + `group` on the button): solid cyan; on hover the label rolls up and the button turns outlined.
- **Secondary** (`.btn-secondary`): white at 6% opacity, no visible border. Sizes: `.btn-sm` (h-7), default (h-9), `.btn-lg` (h-11).
- **Panels** (`.card`): `bg-lk-bg1 border-lk-sep1 rounded-lg`. Add `.card-hover` (or use `ui/GlassCard`) for the hover state: scale 1.01, bg2, sep2.
- **Panel headers**: a `border-b` bar with an `.eyebrow !text-xs` on the left and a mono status (often a `live-dot`) on the right.
- **Tabs**: bordered segmented row; the active tab is `bg-lk-bg2` with a 2px cyan bar (auto-advancing tabs animate that bar as a progress bar).
- **Bordered grids** for lists of short items: `grid gap-px bg-lk-sep1 border border-lk-sep1` with `bg-lk-bg0` cells.
- **Agent visualizer** (`ui/AgentVisualizer`): 11×11 grid of square dots; states `idle | connecting | listening | thinking | speaking`.
- **Dot grid / hero grid** backgrounds: `.dot-grid`, `.hero-grid` (masked fade).

## Homepage sections and their LiveKit originals

| Section file | LiveKit component it mirrors |
| --- | --- |
| `Hero` | "Talk to LiveKit Agent" dot-matrix card + headline. Two columns: copy left, a fixed-height agent console right (transcript scrolls inside it, so a call never shifts the page). Keep it fixed-height. |
| `LogoStrip` | "Powering billions of calls in production for:" rotating logo row |
| `Experience` | "Built for every kind of agent" use-case tabs |
| `CodeShowcase` | "Quickly build voice agents": code tabs + "Try it out" links |
| `Stack` | "The complete stack for Voice AI" checklist + interactive diagram |
| `HowItWorks` | "How it works": 300vh scroll track, sticky card, stepper + diagram |
| `Scale` | "Enterprise grade infrastructure": meters, stats, globe, regions |
| `Shipped` | Testimonial marquee (cards are real shipped work, not quotes) |
| `Contact` | "Ready to build?" closing CTA |
| `layout/Navbar` | Mega-menus, GitHub hover card, ⌘K search (no announcement bar, by choice) |
| `pages/blog/[slug].js` | docs.livekit.io page: sidebar, article, "On this page" |

## Motion

- Ease: `[0.23, 1, 0.32, 1]` (LiveKit's `ease-out-quint`). Durations 150–300ms for UI, 500–700ms for reveals.
- Reveal on scroll once (`viewport={{ once: true }}`).
- Continuous loops (visualizer, globe, marquee) pause or freeze under `prefers-reduced-motion`.
- **Phones (below `lg`) get calmer motion:** nothing may change a section's height while it animates (fixed-height logs and consoles, step details always shown instead of opening and closing); no auto-cycling highlights unless the thing they point at is on screen (the stack diagram cycles on desktop only; phones highlight on tap); timers tick a few times a second, never per frame, and pause briefly after a tap.
- Heavy media (GIFs, large SVGs) goes through `ui/LoadingImage`, which shows a dot-matrix "Loading preview" placeholder until the file arrives.
- Projects with several screenshots use `ui/ProjectSlideshow`: crossfade every 3.8s while on screen, pause on hover/touch, labelled tabs with a progress line, swipe on phones, only advances to loaded images, still under reduced motion.
- Blog tables sit in a `.table-scroll` box (added by the MDX `table` override) so wide tables scroll sideways on phones without the page scrolling.
