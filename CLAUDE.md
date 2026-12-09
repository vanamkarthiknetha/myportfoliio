# Karthik Vanam: portfolio

Personal site of Karthik Vanam, a software engineer who builds real-time voice
AI. The design follows livekit.com: a black canvas, LiveKit cyan, light display
headlines, uppercase mono eyebrows and bordered panels.

## Stack

- Next.js 14 **pages router**, `output: "export"` (static HTML in `out/`, deployed to Vercel). There is no server: no API routes at runtime, no middleware.
- React 18, Tailwind CSS 3, framer-motion 12, react-icons.
- Blog: MDX via `next-mdx-remote`, Shiki (`rehype-pretty-code`), Mermaid.
- Node 24 (see `package.json` engines).

## Commands

- `npm run dev`: dev server on :3000
- `npm run build`: regenerates `public/llms.txt` (`scripts/generate-llms.mjs`, from the same JSON and MDX the site uses), then static-exports to `out/`. Run it before saying a change works, but stop a running `npm run dev` first: both use `.next/`, and building under a live dev server breaks it (white page, 500s).
- `npx next lint --dir components/v2 --dir pages`: lint

## Layout

| Path | What |
| --- | --- |
| `pages/index.js`, `pages/v2.js` | Homepage (both render `components/v2/V2Page.js`, with posts from `getStaticProps`) |
| `pages/blog/index.js`, `pages/blog/[slug].js` | Blog index and post (docs-style 3-column layout) |
| `pages/404.js` | Custom 404 |
| `pages/v1.js`, `components/*.js` (top level) | **Archived v1 site. Don't restyle or delete it.** |
| `components/v2/layout/` | `SiteLayout` (shared chrome), `Navbar`, `Footer`, `CommandMenu` (⌘K) |
| `components/v2/sections/` | One file per homepage section, in page order in `V2Page.js` |
| `components/v2/ui/` | Primitives: `Container`, `WordHeading`, `SectionHeading`, `RollText`, `GlassCard`, `AgentVisualizer`, `Icon`, `SocialLinks` |
| `components/v2/lib/constants.js` | Site copy and links (hero, nav menus, stack items, steps, stats, integrations) |
| `components/v2/lib/agentKnowledge.js` | What the hero's demo voice agent says |
| `components/v2/lib/useVoiceAgent.js` | The browser-only agent session (Web Speech API) |
| `data/about/*.json`, `data/projects/projects.json` | Roles, education, skills, projects |
| `content/blog/*.mdx` | Blog posts. See `docs/BLOG_AUTHORING.md` |
| `docs/DESIGN_SYSTEM.md` | Tokens, type, components and motion rules |

## Rules

- **Use the design tokens.** Colours are `lk-*` from `tailwind.config.js` (`bg-lk-bg1`, `border-lk-sep1`, `text-lk-fg2`, `text-lk-accent` …) and component classes from `styles/globals.css` (`btn-primary`, `btn-secondary`, `eyebrow`, `card`, `chip`, `field`). No raw hex in JSX except inside SVG/canvas drawing code. `ln-*` exists only as a legacy alias.
- **Section pattern:** `<section id="…" className="scroll-mt-20 py-24 lg:py-32">` → `Container` → `SectionHeading` (eyebrow + `WordHeading` with 1–3 `highlight` words). The fixed navbar is 64px tall (`pt-16` on pages that start under it). There is no announcement bar; Karthik removed it, so don't add one back.
- **Content is factual.** Every claim must trace to `data/about/*.json` or something Karthik said. No invented testimonials, metrics, employers or dates. Specifically:
  - Karthik is **not currently** at OmniDimension. Describe that role in the past tense; never write "currently" or "now at".
  - His voice AI work was at **OpenMic (Attack Capital)** and **OmniDimension** only. Don't describe Docable, Fluencer Digital, Talentrise or HealOS as voice AI work.
  - There is no intro video link anymore; don't re-add one.
- **Copy style:** plain, short, first person on the site ("I"), third person in the agent's answers ("he"). No hype.
- Respect `prefers-reduced-motion` (globals.css already shortens all animations; canvas/RAF loops check it too).
- Static export: anything that needs `fs` belongs in `getStaticProps`; browser APIs only inside `useEffect` or event handlers.
- Analytics: call `trackEvent` from `components/v2/lib/analytics.js` for meaningful clicks. Tracking is disabled on localhost.

## Project skills

In `.claude/skills/`:
- `livekit-design`: build or restyle any section or component in the site's LiveKit style.
- `update-content`: change roles, projects, skills, copy or the voice agent's answers.
- `write-blog-post`: add an MDX post.
- `verify-site`: build, serve `out/`, and screenshot pages in headless Chrome.
