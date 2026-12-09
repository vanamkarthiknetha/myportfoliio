import { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { HiCheck, HiOutlineSquare2Stack } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import SectionHeading from "@/components/v2/ui/SectionHeading";

// LiveKit's "Quickly build voice agents": a tabbed code editor beside a list of
// links with small "Try it out" buttons. The snippets are simplified sketches
// of patterns from my work, not copied production code.
const FILES = [
  {
    name: "agent.py",
    lang: "py",
    code: `from pipecat.pipeline.pipeline import Pipeline
from pipecat.pipeline.task import PipelineTask

# One phone call, end to end
pipeline = Pipeline([
    transport.input(),      # SIP / WebRTC audio in
    stt,                    # speech → text, streaming
    context.user(),
    llm,                    # reasoning + tool calls
    tts,                    # text → speech, streaming
    transport.output(),     # back to the caller
    context.assistant(),
])

task = PipelineTask(pipeline, allow_interruptions=True)
await runner.run(task)`,
  },
  {
    name: "retries.py",
    lang: "py",
    code: `RETRY_ON = {"busy", "no_answer", "voicemail"}

def next_attempt(call, schedule):
    """When to dial this contact again, or None."""
    if call.outcome not in RETRY_ON:
        return None
    if call.callback_promised:   # a person promised to call back
        return None
    if call.attempt >= len(schedule):
        return None

    step = schedule[call.attempt]   # {"after": 1 day, "at": 10:00}
    due = call.ended_at + step["after"]
    if step.get("at"):
        due = due.replace(hour=step["at"].hour, minute=0)
    return due.astimezone(call.campaign.tz)`,
  },
  {
    name: "precall.ts",
    lang: "ts",
    code: `// Pre-call: load CRM data before the agent says hello
export async function POST(req: Request) {
  const { caller, agentId } = await req.json();
  const contact = await crm.lookup({ phone: caller });

  return Response.json({
    agentId,
    variables: {
      name: contact?.firstName ?? "there",
      lastOrder: contact?.orders.at(-1)?.id ?? null,
    },
    greeting: contact ? "returning" : "new",
  });
}`,
  },
];

const KEYWORDS = new Set([
  "from", "import", "def", "return", "if", "not", "in", "None", "await", "async",
  "export", "function", "const", "let", "new", "true", "false", "null", "for", "and", "or", "True", "False",
]);

// Tiny highlighter: comments, strings, numbers, keywords, function calls.
const TOKEN_RE =
  /(#.*$|\/\/.*$|"""[^"]*"""|"(?:[^"\\]|\\.)*"|'(?:[^'\\]|\\.)*'|\b\d[\d_.]*\b|\b[A-Za-z_][\w]*(?=\()|\b[A-Za-z_][\w]*\b)/g;

const colour = (tok) => {
  if (tok.startsWith("#") || tok.startsWith("//")) return "text-lk-fg4";
  if (/^["']/.test(tok)) return "text-lk-tts";
  if (/^\d/.test(tok)) return "text-amber-300";
  if (KEYWORDS.has(tok)) return "text-lk-llm";
  return null;
};

const Line = ({ text }) => {
  const out = [];
  let last = 0;
  text.replace(TOKEN_RE, (tok, _g, idx) => {
    if (idx > last) out.push(text.slice(last, idx));
    const isCall = /^[A-Za-z_]\w*$/.test(tok) && text[idx + tok.length] === "(";
    const cls = isCall && !KEYWORDS.has(tok) ? "text-lk-accent" : colour(tok);
    out.push(cls ? <span key={idx} className={cls}>{tok}</span> : tok);
    last = idx + tok.length;
    return tok;
  });
  if (last < text.length) out.push(text.slice(last));
  return out;
};

const CodeEditor = () => {
  const [active, setActive] = useState(0);
  const [copied, setCopied] = useState(false);
  const file = FILES[active];

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(file.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch {}
  };

  return (
    <div className="overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1">
      <div className="flex items-center justify-between border-b border-lk-sep1">
        <div role="tablist" className="hide-scrollbar flex overflow-x-auto">
          {FILES.map((f, i) => (
            <button
              key={f.name}
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`whitespace-nowrap border-r border-lk-sep1 px-4 py-2 font-mono text-sm leading-tight transition-colors ${
                i === active ? "bg-lk-bg2 text-lk-fg0" : "bg-lk-bg1 text-lk-fg3 hover:text-lk-fg1"
              }`}
            >
              {f.name}
            </button>
          ))}
        </div>
        <button type="button" onClick={copy} aria-label="Copy code" className="btn-ghost btn-sm mr-1.5 font-mono">
          {copied ? <HiCheck className="text-lk-success" /> : <HiOutlineSquare2Stack />}
          {copied ? "Copied" : "Copy"}
        </button>
      </div>
      <AnimatePresence mode="wait">
        <motion.pre
          key={file.name}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="min-h-[23rem] overflow-x-auto py-4 font-mono text-[12.5px] leading-[1.75] text-lk-fg1 sm:text-[13px]"
        >
          {file.code.split("\n").map((l, i) => (
            <div key={i} className="flex px-4 hover:bg-white/[0.02]">
              <span className="mr-5 w-5 flex-none select-none text-right text-lk-fg4/60">{i + 1}</span>
              <span className="whitespace-pre">
                <Line text={l} />
              </span>
            </div>
          ))}
        </motion.pre>
      </AnimatePresence>
    </div>
  );
};

const LINKS = [
  {
    title: "Sub-500ms voice latency",
    desc: "The latency budget behind an agent that feels instant.",
    href: "/blog/ai-voice-latency-sub-500ms",
    cta: "Read it",
    internal: true,
  },
  {
    title: "Picking a voice stack",
    desc: "LiveKit vs Pipecat vs Vapi vs Retell, and how I'd choose.",
    href: "/blog/voice-agent-frameworks-compared",
    cta: "Read it",
    internal: true,
  },
  {
    title: "OpenMic.ai",
    desc: "A voice agent platform for phone and web I helped build.",
    href: "https://openmic.ai",
    cta: "Try it out",
  },
  {
    title: "Talk to my agent",
    desc: "The demo at the top of this page runs in your browser.",
    href: "#home",
    cta: "Try it out",
  },
];

const LinkRow = ({ item }) => {
  const Tag = item.internal ? Link : "a";
  const ext = item.href.startsWith("http");
  return (
    <Tag
      href={item.href}
      {...(ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group flex items-center justify-between gap-4 rounded-lg border border-lk-sep1 bg-lk-bg1 p-5 transition-all duration-300 hover:scale-[1.01] hover:border-lk-sep2 hover:bg-lk-bg2"
    >
      <span className="min-w-0">
        <span className="block text-base font-semibold text-lk-fg0">{item.title}</span>
        <span className="mt-1 block text-sm text-lk-fg3">{item.desc}</span>
      </span>
      <span className="btn-secondary btn-sm flex-none">{item.cta}</span>
    </Tag>
  );
};

const CodeShowcase = () => (
  <section id="code" className="scroll-mt-20 py-24 lg:py-32">
    <Container>
      <SectionHeading
        eyebrow="Code I write"
        title="From caller to agent in one pipeline"
        highlight={["one", "pipeline"]}
      />
      <div className="mt-12 grid gap-4 lg:grid-cols-[1.35fr_1fr]">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="min-w-0"
        >
          <CodeEditor />
        </motion.div>
        <div className="grid content-start gap-3">
          {LINKS.map((l, i) => (
            <motion.div
              key={l.title}
              initial={{ opacity: 0, x: 12 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-80px" }}
              transition={{ duration: 0.5, delay: 0.08 * i }}
            >
              <LinkRow item={l} />
            </motion.div>
          ))}
        </div>
      </div>
    </Container>
  </section>
);

export default CodeShowcase;
