---
name: update-content
description: Change the portfolio's content - roles, education, projects, skills, homepage copy, stats, nav links, the announcement bar, or what the hero's demo voice agent says. Use whenever text or facts on the site change.
---

# Updating site content

## Where content lives

| Content | File |
| --- | --- |
| Roles (Experience tabs, Shipped marquee) | `data/about/exp.json`: `{ org, duration, summary?, points[] or sections[{title, points}], technologies[], type, links[] }` |
| Education | `data/about/edu.json`; CGPA shown comes from `CGPA` in `components/v2/lib/constants.js` |
| Projects | `data/projects/projects.json`; images in `public/projects/`. The first two projects get full-width cards. Add `"images": [{ "src": "folder/file.jpg", "label": "Short label" }, …]` (2+ entries) to show a crossfading slideshow with labelled tabs instead of the single `img`. Save screenshots as ~1440×810 JPEGs (16:9, dark mode where the product has one) |
| Skills | `data/about/skills.json` + `EXTRA_SKILLS` / `SKILLS_ORDER` in `constants.js`; icons at `public/skills/<Category>/<slug>.svg` |
| Hero, announcement, nav menus, stack list, "How it works" steps, scale stats, integrations, company strip | `components/v2/lib/constants.js` |
| Demo voice agent answers and suggestions | `components/v2/lib/agentKnowledge.js` |
| Resume link | `NEXT_PUBLIC_RESUME_URL` env var (fallback in `constants.js`) |

## Rules

- **Facts must be real.** Every number, employer, date or claim must come from Karthik or the JSON data. Never invent testimonials, metrics or quotes. If a change needs a fact you don't have, ask.
- Karthik is **not currently** at OmniDimension: past tense only, no "now"/"currently".
- Voice AI experience: **OpenMic (Attack Capital)** and **OmniDimension** only.
- No intro video link.
- Keep the agent's facts consistent with the JSON. Each intent has `text` (shown) and optional `say` (spoken: spell out emails, "ms", "Next.js"). After editing intents, test routing:

  ```bash
  cd components/v2/lib && node -e "
  const m=require('fs').readFileSync('agentKnowledge.js','utf8').replace(/export /g,'');
  eval(m+';global.answer=answer;global.S=SUGGESTIONS');
  for (const q of S) console.log(q,'=>',answer(q).id)"
  ```

  Intents are matched in order and the first regex hit wins, so put specific intents before broad ones.
- Metrics in role text are tinted automatically (`highlightMetrics` in `sections/Experience.js`), so no markup is needed in the JSON.
- Run `npm run build` afterwards. JSON syntax errors fail the build.
