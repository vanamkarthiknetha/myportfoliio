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
  { id: "stack", label: "Stack" },
  { id: "how-it-works", label: "How it works" },
  { id: "projects", label: "Projects" },
  { id: "skills", label: "Skills" },
  { id: "writing", label: "Writing" },
  { id: "contact", label: "Contact" },
];

// Navbar mega-menus, modelled on livekit.com's Products / Resources / Company.
export const NAV_MENUS = [
  {
    label: "Work",
    items: [
      { href: "#experience", title: "Experience", desc: "Five roles, from YC startup to voice AI platform", icon: "briefcase" },
      { href: "#projects", title: "Projects", desc: "Products I've shipped, live and open source", icon: "cube" },
      { href: "#how-it-works", title: "How a call works", desc: "The voice pipeline I build, step by step", icon: "wave" },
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
  words: ["Building", "voice", "AI", "that", "picks", "up", "the", "phone."],
  highlight: ["voice", "AI"],
  sub: "Software engineer shipping real-time voice agents end to end: SIP and telephony, STT → LLM → TTS pipelines, and the dashboards around them.",
};

// Cycled through the bordered logo strip under the hero.
export const COMPANIES = ["YC W22", "OmniDimension", "OpenMic", "Docable", "HealOS"];

// "The complete stack": each item lights up one cluster of the diagram.
export const STACK_ITEMS = [
  { id: "telephony", label: "Telephony and SIP trunks across Twilio, Plivo, Jambonz and 382 Communications" },
  { id: "realtime", label: "Realtime STT → LLM → TTS pipelines on Pipecat and LiveKit" },
  { id: "campaigns", label: "Bulk calling campaigns with retries and up to 150 concurrent calls" },
  { id: "product", label: "Dashboards, APIs and integrations in Next.js, FastAPI and Odoo" },
  { id: "observe", label: "Observability with Grafana alerts, transcripts and call logs" },
];

// "How a call works": the four steps of the scroll-driven section.
export const HOW_STEPS = [
  { title: "A caller dials in from a phone, browser or app", detail: "PSTN calls land on a SIP trunk; web and app calls join over WebRTC." },
  { title: "Their speech streams to the agent in real time", detail: "Audio is framed, denoised and streamed, with voice activity detection on every frame." },
  { title: "The agent transcribes, reasons and calls your tools", detail: "STT turns speech into text, the LLM decides, and tools hit the CRM, calendar or API." },
  { title: "It answers back in under 500 ms", detail: "TTS streams the reply as it is generated, and the caller can interrupt at any time." },
];

// "Built for scale" numbers. `to` drives the count-up; `fmt` renders it.
export const SCALE_STATS = [
  { to: 40, suffix: "M+", label: "Conversation minutes" },
  { to: 500, prefix: "<", suffix: "ms", label: "Response latency" },
  { to: 150, label: "Concurrent calls per campaign" },
  { to: 283, label: "PRs merged in 7 weeks" },
  { to: 99.9, suffix: "%+", decimals: 1, label: "Platform availability" },
];

// Shipped capabilities, shown with LiveKit's compliance meters.
export const SCALE_BADGES = ["Voicemail detection", "Warm transfers", "Do-not-contact"];

// Providers and integrations, shown in the grid beside the globe.
export const INTEGRATIONS = [
  "Twilio",
  "Plivo",
  "Jambonz",
  "382 Comms",
  "LiveKit",
  "Pipecat",
  "Sarvam",
  "Salesforce",
  "Google Meet",
  "Tavus",
  "Anam",
  "Daily",
  "GitHub",
  "Grafana",
  "RabbitMQ",
  "OpenAI",
];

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
