---
name: verify-site
description: Build the static site, serve it, and take headless-Chrome screenshots of pages and sections (desktop and mobile) to check a UI change actually works. Use after any visual or interactive change.
---

# Verifying the site

## 1. Build and lint

```bash
npx next lint --dir components/v2 --dir pages
npm run build
```

**Warning:** `next build` writes to `.next/`, the same folder `npm run dev` uses. If Karthik has a dev server running on :3000, a build breaks it (white page, HTTP 500 on `/_next/static/...`). Either ask first, or tell him afterwards to stop the dev server, delete `.next`, and run `npm run dev` again.

## 2. Serve the export

Serve `out/` from outside the folder, so the next build can replace it:

```bash
python -m http.server 4173 --directory out    # run in the background
```

## 3. Screenshot

Install `playwright-core` in a scratch directory (not in the project) and drive the installed Chrome:

```bash
mkdir -p "$TMP/shots" && cd "$TMP/shots" && npm init -y >/dev/null && npm i playwright-core@1
node .claude/skills/verify-site/screenshot.js http://localhost:4173 "$TMP/shots/png"
```

`screenshot.js` (next to this file) captures the hero, every homepage section, several "How it works" scroll positions, the blog, and a mobile pass, then prints page errors and the mobile `scrollWidth` (anything over 390 means horizontal overflow). Pass extra section ids as further arguments.

Run it from the project root (so the relative path resolves) with `NODE_PATH` pointing at the scratch `node_modules`, or copy the script into the scratch folder.

## 4. Look

Read the PNGs. Check for overflow, clipped text, overlapping elements, empty states, and that interactive pieces (agent, tabs, menus) reached the state you expected.
