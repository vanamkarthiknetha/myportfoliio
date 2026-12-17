// Site-wide content and links. Section copy lives here so wording can change
// without touching layout code. Long-form data (roles, projects, skills) lives
// in /data as JSON.

// Absolute site origin, used to build canonical and Open Graph URLs for blog
// posts. Set NEXT_PUBLIC_SITE_URL in .env.local to override.
export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL || "https://karthikvanam.vercel.app";

// Resume link. Set NEXT_PUBLIC_RESUME_URL (.env.local locally, Vercel env vars
// in production) to update it without a code change. The site is a static
// export, so the value is baked in at build time: redeploy after changing it.
export const RESUME_URL =
  process.env.NEXT_PUBLIC_RESUME_URL ||
  "https://drive.google.com/file/d/1S0FyTWgqdB1L2wXoVhAwwiIYtLhPLPdA/view?usp=sharing";

export const EMAIL = "vanamkarthiknetha@gmail.com";
export const GITHUB_USER = "vanamkarthiknetha";

export const SOCIAL_LINKS = {
  linkedin: "https://www.linkedin.com/in/karthikvanam/",
  github: `https://github.com/${GITHUB_USER}`,
  email: `mailto:${EMAIL}`,
  resume: RESUME_URL,
  leetcode: "https://leetcode.com/u/vanamkarthiknetha/",
  gfg: "https://www.geeksforgeeks.org/user/vanamkartim21/",
};

// Sections the navbar scroll-spy and the command menu know about.
export const NAV_LINKS = [
  { id: "home", label: "Home" },
  { id: "experience", label: "Experience" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "contact", label: "Contact" },
];

// Navbar mega-menus, modelled on livekit.com's Products / Resources / Company.
export const NAV_MENUS = [
  {
    label: "Work",
    items: [
      { href: "#experience", title: "Experience", desc: "Five roles, from YC startup to voice AI platform", icon: "briefcase" },
      { href: "#projects", title: "Projects", desc: "Company products I helped build, and a side project", icon: "cube" },
      { href: "#skills", title: "The stack", desc: "Everything I build with: languages, frameworks, tools", icon: "layers" },
    ],
  },
  {
    label: "Resources",
    items: [
      { href: "/blog", title: "Writing", desc: "Notes on voice AI and building in production", icon: "book", internal: true },
      { href: RESUME_URL, title: "Resume", desc: "One page, PDF on Google Drive", icon: "doc", external: true },
      { href: SOCIAL_LINKS.leetcode, title: "LeetCode", desc: "Problem solving practice", icon: "code", external: true },
      { href: SOCIAL_LINKS.gfg, title: "GeeksforGeeks", desc: "More practice problems", icon: "code", external: true },
    ],
  },
  {
    label: "Connect",
    items: [
      { href: SOCIAL_LINKS.email, title: "Email", desc: EMAIL, icon: "mail", external: true },
      { href: SOCIAL_LINKS.linkedin, title: "LinkedIn", desc: "in/karthikvanam", icon: "linkedin", external: true },
      { href: SOCIAL_LINKS.github, title: "GitHub", desc: `@${GITHUB_USER}`, icon: "github", external: true },
      { href: "#contact", title: "Contact form", desc: "Replies within 24 hours", icon: "chat" },
    ],
  },
];

export const HERO = {
  words: ["Building", "software", "that", "holds", "up", "at", "scale."],
  highlight: ["scale."],
  sub: "I'm a software engineer with 2+ years at startups, building real-time systems that have handled 40M+ conversation minutes. I own features end to end, from the backend and dashboard to the call engine and the production release.",
};

const EXPERIENCE_START = "2024-11-01";
const yearsOfExperience = () => {
  const years =
    (new Date() - new Date(EXPERIENCE_START)) / (1000 * 60 * 60 * 24 * 365.25);
  return `${Math.floor(years)}+`;
};

export const CGPA = "8.78";

export const STATS = [
  { value: yearsOfExperience(), label: "Years of startup experience" },
];

export const EXTRA_SKILLS = {
  AI: {
    skills: [
      { label: "LangChain", slug: "LangChain" },
      { label: "LangGraph", slug: "LangGraph" },
      { label: "LlamaIndex", slug: "LlamaIndex" },
      { label: "OpenAI / Gemini / Vercel SDK", slug: "LLM-SDKs" },
    ],
  },
};

export const SKILLS_ORDER = [
  "Voice & Telephony",
  "AI",
  "Languages",
  "Frontend",
  "Backend",
  "Cloud & DevOps",
  "Databases & Services",
  "Tools & Platforms",
];
