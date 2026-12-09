// What the hero's demo voice agent knows. Answers are matched by keyword, not
// by an LLM, and the agent says so when asked. `say` (optional) is the spoken
// version when the written one reads badly aloud (emails, "ms", "Next.js").
// Keep answers true to data/about/*.json.

export const GREETING = {
  text: "Hi, I'm Karthik's voice agent. Ask me where he's built voice AI, what he builds with, or how to reach him.",
};

export const SUGGESTIONS = [
  "Where have you worked on voice AI?",
  "Tell me about Attack Capital",
  "What's your stack?",
  "How do you get under 500 ms?",
  "How do I reach you?",
  "How does this demo work?",
];

const INTENTS = [
  {
    id: "demo",
    keys: [/demo|this (agent|thing|bot)|how (do|does) (you|this) work|are you (real|an? (ai|llm|bot))|llm|gpt/i],
    text: "I'm a small demo that runs entirely in your browser: the Web Speech API listens and speaks, and keyword matching stands in for an LLM. The agents Karthik ships in production stream audio over SIP or WebRTC to STT, an LLM and TTS, then stream the reply back.",
  },
  {
    id: "contact",
    keys: [/reach|contact|email|mail|hire|hiring|talk to (him|karthik)|get in touch|connect|linkedin|resume|cv/i],
    text: "Email is fastest: vanamkarthiknetha@gmail.com. You can also use the contact form at the bottom of this page, or find him on LinkedIn as karthikvanam. He usually replies within a day.",
    say: "Email is fastest: vanam karthik netha at gmail dot com. You can also use the contact form at the bottom of this page, or find him on LinkedIn. He usually replies within a day.",
    action: "contact",
  },
  {
    id: "attack",
    keys: [/attack|openmic|open mic|\byc\b|combinator/i],
    text: "At Attack Capital, a YC W22 company, he was a full stack engineer on OpenMic, a voice AI platform. He owned its voice stack from telephony and SIP through STT, LLM and TTS, tuned for 300–500 ms responses, behind more than a million conversation minutes.",
    say: "At Attack Capital, a Y Combinator company, he was a full stack engineer on OpenMic, a voice AI platform. He owned its voice stack from telephony and SIP through speech to text, the LLM and text to speech, tuned for three to five hundred millisecond responses, behind more than a million conversation minutes.",
  },
  {
    id: "latency",
    keys: [/latency|fast|500|speed|quick|millisecond|ms\b|turn detection|interrupt/i],
    text: "It's a latency budget: streaming STT, fast end-of-turn detection, starting the LLM before the user has fully finished, and streaming TTS as tokens arrive. He wrote up the whole process in “How I reduced AI voice latency to sub-500ms”.",
    say: "It's a latency budget: streaming speech to text, fast end of turn detection, starting the LLM before the user has fully finished, and streaming text to speech as tokens arrive. He wrote up the whole process on his blog.",
    action: "latency",
  },
  {
    id: "stack",
    keys: [/stack|tech|skill|language|framework|tools?|python|typescript|pipecat|livekit|build with/i],
    text: "Python and TypeScript at the core. For voice: Pipecat, LiveKit, SIP, WebRTC, Twilio, Plivo and Jambonz. For product: Next.js, FastAPI, Express, Odoo, Postgres, Redis and RabbitMQ, on AWS and GCP with Grafana for alerts.",
    say: "Python and TypeScript at the core. For voice: Pipecat, LiveKit, SIP, WebRTC, Twilio, Plivo and Jambonz. For product: Next JS, Fast API, Express, Odoo, Postgres, Redis and Rabbit MQ, on AWS and GCP with Grafana for alerts.",
  },
  {
    id: "projects",
    keys: [/project|built|side|docable|cashflow|portfolio/i],
    text: "Four to look at: OmniDimension, a voice AI platform with 150K+ users; OpenMic.ai, a platform for voice agents over phone and web; Docable, a Notion-like editor that turns GitHub repos into live docs; and CashFlow, a finance app built on Plaid.",
    say: "Four to look at: OmniDimension, a voice AI platform with over a hundred and fifty thousand users; OpenMic dot AI, a platform for voice agents over phone and web; Docable, a Notion like editor that turns GitHub repos into live docs; and CashFlow, a finance app built on Plaid.",
  },
  {
    id: "education",
    keys: [/educat|college|degree|universit|b\.?tech|study|studied|graduat/i],
    text: "He studied Computer Science with a Cyber Security specialisation at Vignana Bharathi Institute of Technology, a B.Tech from 2022 to 2026.",
    say: "He studied Computer Science with a Cyber Security specialisation at Vignana Bharathi Institute of Technology, a B Tech from 2022 to 2026.",
  },
  {
    id: "work",
    keys: [/where|voice ai|now|current|working on|omni|job|role|work|do you do|experience/i],
    text: "Two places. At OmniDimension, a voice AI platform with 150K+ users and 20M+ conversations a month, he worked on bulk calling, live call quality, integrations like Salesforce and compliance, with 283 merged pull requests in seven weeks. Before that he built OpenMic's voice stack at Attack Capital.",
    say: "Two places. At OmniDimension, a voice AI platform with over a hundred and fifty thousand users and twenty million conversations a month, he worked on bulk calling, live call quality, integrations like Salesforce and compliance, with 283 merged pull requests in seven weeks. Before that he built OpenMic's voice stack at Attack Capital.",
    action: "experience",
  },
  {
    id: "who",
    keys: [/who|about|yourself|karthik|introduce/i],
    text: "Karthik is a software engineer who builds real-time voice AI end to end: phone lines and SIP, speech pipelines, and the dashboards around them, with 40M+ conversation minutes in production.",
    say: "Karthik is a software engineer who builds real-time voice AI end to end: phone lines and SIP, speech pipelines, and the dashboards around them, with over forty million conversation minutes in production.",
  },
  {
    id: "hello",
    keys: [/^(hi|hey|hello|yo|hola|namaste)\b/i],
    text: "Hello! Ask me about Karthik's work, his stack, or how to get in touch.",
  },
  {
    id: "thanks",
    keys: [/thank|bye|goodbye|that'?s all|cheers/i],
    text: "Thanks for stopping by. If you want to keep talking, Karthik's inbox is open.",
  },
];

const FALLBACK = {
  id: "fallback",
  text: "I'm a small demo agent, so I don't know that one. Try asking what he's working on, what his stack is, or how to reach him.",
};

export function answer(question) {
  const q = question.trim();
  return INTENTS.find((i) => i.keys.some((k) => k.test(q))) ?? FALLBACK;
}
