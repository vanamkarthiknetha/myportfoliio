---
name: livekit-design
description: Build, restyle or extend any page, section or component of this portfolio in its livekit.com style (black canvas, LiveKit cyan, light display headlines, mono eyebrows, bordered panels). Use for any UI work on the site.
---

# Building UI in the site's LiveKit style

Read `docs/DESIGN_SYSTEM.md` first. It holds the tokens, type scale, component patterns and the LiveKit original behind each section.

## Before writing

1. Find the nearest existing example and copy its structure:
   - a homepage section → `components/v2/sections/Projects.js` (simple) or `Experience.js` (tabs)
   - a panel with a header bar → `GitHubActivity.js`
   - an interactive diagram → `Stack.js`, `HowItWorks.js`
   - a docs-style page → `pages/blog/[slug].js`
2. Put copy in `components/v2/lib/constants.js` (short strings) or `data/*.json` (records), not inline, when it's content Karthik may want to edit.

## Section template

```jsx
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";

const Thing = () => (
  <section id="thing" className="scroll-mt-20 py-24 lg:py-32">
    <Container>
      <SectionHeading
        eyebrow="Eyebrow"
        title="Short headline in sentence case"
        highlight={["headline"]}
        description="One or two plain sentences."
        action={<a href="#x" className="btn-secondary">Action</a>}
      />
      <div className="mt-12">{/* content */}</div>
    </Container>
  </section>
);
```

Then add it to `components/v2/V2Page.js`, and to `NAV_LINKS` in `constants.js` if it should appear in ⌘K search.

## Checklist

- Colours only from `lk-*` tokens; classes from `styles/globals.css` (`btn-primary` + `RollText` + `group`, `btn-secondary`, `btn-sm`, `card`, `card-hover`, `chip`, `field`, `label-mono`, `eyebrow`, `mono-caps`).
- Headlines: `font-display font-light tracking-tight`, via `WordHeading` where possible, with 1–3 highlighted words.
- One cyan focus per view.
- Mobile first: check 390px wide. Fixed-size diagrams hide below `lg` or get a stacked layout.
- Animation: framer-motion with `viewport={{ once: true }}`; ease `[0.23, 1, 0.32, 1]`; long-running loops respect `prefers-reduced-motion`.
- Browser-only APIs (`window`, `speechSynthesis`, `IntersectionObserver`) only inside `useEffect` or handlers; the site is statically exported.
- Finish with the `verify-site` skill and look at the screenshots.
