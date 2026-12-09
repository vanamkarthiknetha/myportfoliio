// Writes public/llms.txt (https://llmstxt.org): a plain-markdown summary of the
// site for LLMs and AI search tools. Generated from the same data the site
// renders (data/*.json, content/blog/*.mdx), so it never drifts. Runs before
// every `npm run build`; run it alone with `node scripts/generate-llms.mjs`.
import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";

const root = process.cwd();
const read = (p) => JSON.parse(fs.readFileSync(path.join(root, p), "utf8"));

// Same rule as SITE_URL in components/v2/lib/constants.js. Ignore a localhost
// value (from .env files) so the file always carries public URLs.
const envUrl = process.env.NEXT_PUBLIC_SITE_URL;
const SITE = (envUrl && !/localhost|127\.0\.0\.1/.test(envUrl) ? envUrl : "https://karthikvanam.vercel.app").replace(/\/$/, "");
const RESUME =
  process.env.NEXT_PUBLIC_RESUME_URL ||
  "https://drive.google.com/file/d/1S0FyTWgqdB1L2wXoVhAwwiIYtLhPLPdA/view?usp=sharing";

const exp = read("data/about/exp.json");
const edu = read("data/about/edu.json");
const projects = read("data/projects/projects.json");
const skills = read("data/about/skills.json");

const blogDir = path.join(root, "content", "blog");
const posts = fs
  .readdirSync(blogDir)
  .filter((f) => f.endsWith(".mdx"))
  .map((f) => ({ slug: f.replace(/\.mdx$/, ""), ...matter(fs.readFileSync(path.join(blogDir, f), "utf8")).data }))
  .filter((p) => !p.draft)
  .sort((a, b) => String(b.date).localeCompare(String(a.date)));

const roles = Object.entries(exp).map(([role, d]) => {
  const summary = d.summary ? ` ${d.summary}.` : "";
  const tech = d.technologies?.length ? ` Stack: ${d.technologies.join(", ")}.` : "";
  return `- **${role}, ${d.org}** (${d.duration}${d.type ? `, ${d.type}` : ""}).${summary}${tech}`;
});

const b = edu["B.Tech"];

const out = `# Karthik Vanam

> Software engineer who builds real-time voice AI end to end: SIP and telephony, streaming STT → LLM → TTS pipelines, and the dashboards and APIs around them. Built voice AI at OpenMic (Attack Capital, YC W22) and OmniDimension.

This is Karthik Vanam's personal site and blog. The homepage has a demo voice agent that answers questions about his work in the browser.

## Experience

${roles.join("\n")}

## Education

- ${b.branch}, B.Tech, ${b.inst_name} (${b.duration})

## Projects

${Object.entries(projects)
  .map(([name, p]) => `- [${name}](${p.live}): ${p.desc} Built with ${p.techstack}.`)
  .join("\n")}

## Skills

${Object.entries(skills)
  .map(([cat, s]) => `- ${cat}: ${s.skills.map((x) => (typeof x === "string" ? x : x.label)).join(", ")}`)
  .join("\n")}

## Writing

${posts.map((p) => `- [${p.title}](${SITE}/blog/${p.slug}/): ${p.summary}`).join("\n")}

## Contact

- [Email](mailto:vanamkarthiknetha@gmail.com)
- [LinkedIn](https://www.linkedin.com/in/karthikvanam/)
- [GitHub](https://github.com/vanamkarthiknetha)
- [Resume](${RESUME})

## Optional

- [Homepage](${SITE}/)
- [All writing](${SITE}/blog/)
`;

fs.writeFileSync(path.join(root, "public", "llms.txt"), out);
console.log(`llms.txt: ${roles.length} roles, ${posts.length} posts → public/llms.txt (${SITE})`);
