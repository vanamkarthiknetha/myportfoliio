import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineArrowRight } from "react-icons/hi2";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import { STACK_ITEMS } from "@/components/v2/lib/constants";

// LiveKit's "The complete stack for Voice AI": a checklist beside an
// architecture diagram. Hovering an item lights its part of the diagram; with
// no hover the highlight cycles through the items on its own.

const W = 600;
const H = 470;

// Diagram nodes, in a 600×470 box. `group` matches a STACK_ITEMS id.
const NODES = [
  { id: "phone", group: "telephony", x: 16, y: 24, w: 160, h: 58, title: "Phone", sub: "PSTN caller" },
  { id: "web", group: "telephony", x: 16, y: 104, w: 160, h: 58, title: "Browser / app", sub: "WebRTC" },
  { id: "sip", group: "telephony", x: 236, y: 52, w: 220, h: 82, title: "SIP trunk", sub: "Twilio · Plivo · Jambonz" },
  { id: "campaign", group: "campaigns", x: 16, y: 196, w: 160, h: 82, title: "Campaigns", sub: "retries · 150 lines" },
  { id: "agent", group: "realtime", x: 236, y: 178, w: 348, h: 122, title: "Voice agent", sub: "Pipecat · LiveKit", pipeline: true },
  { id: "observe", group: "observe", x: 16, y: 352, w: 160, h: 82, title: "Observability", sub: "Grafana · call logs" },
  { id: "dash", group: "product", x: 236, y: 352, w: 164, h: 82, title: "Dashboard + API", sub: "Next.js · FastAPI" },
  { id: "crm", group: "product", x: 420, y: 352, w: 164, h: 82, title: "Integrations", sub: "Salesforce · CRM" },
];

const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
const right = (n) => [n.x + n.w, n.y + n.h / 2];
const left = (n) => [n.x, n.y + n.h / 2];
const bottom = (n, f = 0.5) => [n.x + n.w * f, n.y + n.h];
const top = (n, f = 0.5) => [n.x + n.w * f, n.y];

const elbowH = ([x1, y1], [x2, y2]) => {
  const mx = (x1 + x2) / 2;
  return `M${x1} ${y1} H${mx} V${y2} H${x2}`;
};
const elbowV = ([x1, y1], [x2, y2]) => {
  const my = (y1 + y2) / 2;
  return `M${x1} ${y1} V${my} H${x2} V${y2}`;
};

const EDGES = [
  { groups: ["telephony"], d: elbowH(right(byId.phone), left(byId.sip)) },
  { groups: ["telephony"], d: elbowH(right(byId.web), left(byId.sip)) },
  { groups: ["telephony", "realtime"], d: elbowV(bottom(byId.sip), top(byId.agent, 0.255)) },
  { groups: ["campaigns"], d: `M${right(byId.campaign)[0]} ${right(byId.campaign)[1]} H${byId.agent.x}` },
  // outbound dialling: campaign → SIP trunk, routed through the gutter between columns
  { groups: ["campaigns", "telephony"], d: `M${right(byId.campaign)[0]} ${right(byId.campaign)[1]} H${byId.sip.x - 30} V${byId.sip.y + byId.sip.h - 14} H${byId.sip.x}` },
  { groups: ["product"], d: elbowV(bottom(byId.agent, 0.24), top(byId.dash)) },
  { groups: ["product"], d: elbowV(bottom(byId.agent, 0.76), top(byId.crm)) },
  { groups: ["observe"], d: `M${left(byId.dash)[0]} ${left(byId.dash)[1]} H${right(byId.observe)[0]}` },
  { groups: ["observe", "realtime"], d: elbowV(bottom(byId.agent, 0.06), [right(byId.observe)[0] + 26, byId.observe.y + 18]) + ` H${right(byId.observe)[0]}` },
];

const PIPE = [
  { label: "STT", cls: "border-lk-stt/40 bg-lk-stt-bg text-lk-stt" },
  { label: "LLM", cls: "border-lk-llm/40 bg-lk-llm-bg text-lk-llm" },
  { label: "TTS", cls: "border-lk-tts/40 bg-lk-tts-bg text-lk-tts" },
  { label: "Tools", cls: "border-lk-tool/40 bg-lk-tool-bg text-lk-tool" },
];

const Diagram = ({ active }) => (
  <div className="dot-grid relative rounded-lg border border-lk-sep1 bg-lk-bg1/60" style={{ width: W + 32, height: H + 32 }}>
    <div className="absolute left-4 top-4" style={{ width: W, height: H }}>
      <svg className="absolute inset-0" width={W} height={H} fill="none" aria-hidden>
        {EDGES.map((e, i) => {
          const on = e.groups.includes(active);
          return (
            <path
              key={i}
              d={e.d}
              stroke={on ? "#1FD5F9" : "#303030"}
              strokeWidth={on ? 1.5 : 1}
              strokeDasharray={on ? "6 6" : "0"}
              className={on ? "animate-dash-flow" : ""}
              style={{ transition: "stroke 300ms" }}
            />
          );
        })}
      </svg>
      {NODES.map((n) => {
        const on = n.group === active;
        return (
          <div
            key={n.id}
            className={`absolute rounded-md border bg-lk-bg0 px-3 py-2.5 transition-all duration-300 ${
              on
                ? "border-lk-accent/70 shadow-[0_0_24px_-6px_rgba(31,213,249,0.45)]"
                : "border-lk-sep2 opacity-50"
            }`}
            style={{ left: n.x, top: n.y, width: n.w, height: n.h }}
          >
            <div className="flex items-center justify-between">
              <span className={`text-sm font-semibold ${on ? "text-lk-fg0" : "text-lk-fg2"}`}>{n.title}</span>
              {on && <span className="live-dot h-1.5 w-1.5 rounded-full bg-lk-accent" />}
            </div>
            <div className="mt-0.5 truncate font-mono text-xxs text-lk-fg3">{n.sub}</div>
            {n.pipeline && (
              <div className="mt-3 flex items-center gap-1.5">
                {PIPE.map((p, i) => (
                  <span key={p.label} className="flex items-center gap-1.5">
                    <span className={`rounded border px-2 py-1 font-mono text-xxs font-bold uppercase ${p.cls}`}>
                      {p.label}
                    </span>
                    {i < PIPE.length - 1 && <span className="text-lk-fg4">→</span>}
                  </span>
                ))}
              </div>
            )}
          </div>
        );
      })}
    </div>
  </div>
);

const Check = ({ on }) => (
  <svg viewBox="0 0 20 20" className={`h-5 w-5 flex-none transition-colors ${on ? "text-lk-accent" : "text-lk-fg4"}`} fill="none" aria-hidden>
    <rect x="1.5" y="1.5" width="17" height="17" rx="3" stroke="currentColor" strokeOpacity="0.5" />
    <path d="M6 10.2l2.6 2.6L14 7.4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Phones and tablets (below lg): the same layers stacked vertically, sized to
// the screen. No auto-cycling here: a tap on a checklist item (or a layer)
// highlights it, otherwise everything sits still at full brightness.
const MOBILE_LAYERS = [
  { group: "telephony", title: "Phone · Browser", sub: "PSTN and WebRTC callers" },
  { group: "telephony", title: "SIP trunk", sub: "Twilio · Plivo · Jambonz · 382" },
  { group: "realtime", title: "Voice agent", sub: "Pipecat · LiveKit", pipeline: true },
  { group: "campaigns", title: "Campaigns", sub: "retries · up to 150 concurrent calls" },
  { group: "product", title: "Dashboard, API, integrations", sub: "Next.js · FastAPI · Odoo · Salesforce" },
  { group: "observe", title: "Observability", sub: "Grafana alerts · transcripts · call logs" },
];

const MobileDiagram = ({ active, onSelect }) => (
  <ol className="dot-grid relative rounded-lg border border-lk-sep1 bg-lk-bg1/60 p-4">
    {MOBILE_LAYERS.map((l, i) => {
      const on = !active || active === l.group;
      return (
        <li key={l.title} className="relative">
          {i > 0 && <span aria-hidden className="mx-auto block h-3 w-px bg-lk-sep2" />}
          <button
            type="button"
            onClick={() => onSelect(active === l.group ? null : l.group)}
            className={`w-full rounded-md border bg-lk-bg0 px-3 py-2.5 text-left transition-[border-color,opacity] duration-300 ${
              active === l.group ? "border-lk-accent/70" : "border-lk-sep2"
            } ${on ? "opacity-100" : "opacity-40"}`}
          >
            <span className="block text-sm font-semibold text-lk-fg0">{l.title}</span>
            <span className="block font-mono text-xxs text-lk-fg3">{l.sub}</span>
            {l.pipeline && (
              <span className="mt-2 grid grid-cols-4 gap-1.5">
                {PIPE.map((p) => (
                  <span key={p.label} className={`rounded border py-1 text-center font-mono text-xxs font-bold uppercase ${p.cls}`}>
                    {p.label}
                  </span>
                ))}
              </span>
            )}
          </button>
        </li>
      );
    })}
  </ol>
);

const Stack = () => {
  const [hover, setHover] = useState(null);
  const [cycle, setCycle] = useState(0);
  const [wide, setWide] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setWide(mq.matches);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  // Auto-cycle only on wide screens, where the big diagram is visible.
  useEffect(() => {
    if (hover || !wide) return;
    const t = setInterval(() => setCycle((c) => (c + 1) % STACK_ITEMS.length), 2600);
    return () => clearInterval(t);
  }, [hover, wide]);

  const active = hover ?? (wide ? STACK_ITEMS[cycle].id : null);

  return (
    <section id="stack" className="relative scroll-mt-20 overflow-hidden border-y border-lk-sep1 py-24 lg:py-36">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 xl:grid-cols-[minmax(0,28rem)_1fr]">
        <div>
          <SectionHeading eyebrow="Full stack" title="The complete stack for voice AI" highlight={["complete"]} />
          <ul className="flex flex-col py-8 md:py-10" onMouseLeave={() => wide && setHover(null)}>
            {STACK_ITEMS.map((item, i) => {
              const on = active === item.id;
              return (
                <motion.li
                  key={item.id}
                  initial={{ opacity: 0, x: -8 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06 }}
                >
                  <button
                    type="button"
                    onMouseEnter={() => wide && setHover(item.id)}
                    onFocus={() => setHover(item.id)}
                    onClick={() => setHover(!wide && hover === item.id ? null : item.id)}
                    className={`flex w-full gap-3 py-2 text-left text-sm transition-colors duration-300 ${
                      on ? "text-lk-fg0" : "text-lk-fg1"
                    }`}
                  >
                    <Check on={on || !active} />
                    <span>{item.label}</span>
                  </button>
                </motion.li>
              );
            })}
          </ul>
          <a href="#skills" className="btn-secondary group">
            See the full toolkit
            <HiOutlineArrowRight className="btn-arrow" />
          </a>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.97 }}
          whileInView={{ opacity: 1, scale: 1 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="hidden justify-center lg:flex xl:justify-end"
        >
          <Diagram active={active} />
        </motion.div>

        <div className="lg:hidden">
          <MobileDiagram active={active} onSelect={setHover} />
        </div>
      </div>
    </section>
  );
};

export default Stack;
