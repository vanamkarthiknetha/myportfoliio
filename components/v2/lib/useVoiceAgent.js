import { useCallback, useEffect, useRef, useState } from "react";
import { GREETING, answer } from "@/components/v2/lib/agentKnowledge";
import { trackEvent } from "@/components/v2/lib/analytics";

// A browser-only voice agent session, shaped like a LiveKit agent:
//   idle → connecting → speaking ⇄ listening / thinking
// Speech out uses speechSynthesis; speech in uses (webkit)SpeechRecognition
// where the browser has it. `levelRef` (0..1) drives the visualizer.
//
// Transcript entries: { id, role: "agent" | "user", text, shown }
// `shown` is how many words of an agent line are revealed so far.

const MS_PER_WORD = 330; // ≈ 180 wpm at rate 1.05, used when no boundary events fire

// The agent always speaks with a female English voice. Best first: Edge's
// neural voices, Chrome's Google voice, then the OS voices on Windows, macOS
// and Android. Known male voices are never used. If the browser has no female
// voice at all, the agent answers in text only rather than in a male voice.
const FEMALE = [
  /Microsoft (Aria|Jenny|Ava|Emma|Michelle|Sonia|Libby|Natasha|Clara|Neerja).*Natural/i,
  /^Google US English$/i,
  /Google UK English Female/i,
  /Samantha/i,
  /Microsoft Zira/i,
  /Microsoft (Aria|Jenny|Hazel|Susan|Catherine|Heera)/i,
  /\b(Karen|Moira|Tessa|Fiona|Victoria|Allison|Ava|Susan|Serena|Veena)\b/i,
  /female/i,
];
const MALE = /\b(David|Mark|Guy|George|Ryan|Christopher|Eric|Roger|Steffan|Brian|Andrew|Daniel|Alex|Fred|Aaron|Arthur|Gordon|Lee|Oliver|Thomas|Ravi|Prabhat|Rishi)\b|Male/i;

let chosenVoice; // undefined = not decided yet, null = no female voice found

const pickVoice = () => {
  if (chosenVoice !== undefined) return chosenVoice;
  const voices = window.speechSynthesis?.getVoices?.() ?? [];
  if (!voices.length) return undefined; // list not loaded yet
  const en = voices.filter((v) => /^en[-_]/i.test(v.lang) && !MALE.test(v.name));
  for (const re of FEMALE) {
    const v = en.find((x) => re.test(x.name));
    if (v) return (chosenVoice = v);
  }
  return (chosenVoice = null);
};

// Resolves once the browser has listed its voices (Chrome loads them async).
const voicesReady = () =>
  new Promise((resolve) => {
    const synth = window.speechSynthesis;
    if (!synth || synth.getVoices().length) return resolve();
    const done = () => {
      synth.removeEventListener?.("voiceschanged", done);
      resolve();
    };
    synth.addEventListener?.("voiceschanged", done);
    setTimeout(done, 1500);
  });

const splitSentences = (text) =>
  text.match(/[^.!?]+[.!?]+["”’]?|\S[^.!?]*$/g)?.map((s) => s.trim()).filter(Boolean) ?? [text];

export default function useVoiceAgent() {
  const [state, setState] = useState("idle");
  const [transcript, setTranscript] = useState([]);
  const [muted, setMuted] = useState(false);
  const [interim, setInterim] = useState("");
  const [micSupported, setMicSupported] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [lastAction, setLastAction] = useState(null);

  const levelRef = useRef(0);
  const mutedRef = useRef(false);
  const activeRef = useRef(false);
  const timers = useRef([]);
  const recRef = useRef(null);
  const idRef = useRef(0);
  const speakTokenRef = useRef(0);

  mutedRef.current = muted;

  useEffect(() => {
    setMicSupported(
      typeof window !== "undefined" &&
        Boolean(window.SpeechRecognition || window.webkitSpeechRecognition)
    );
    // Chrome loads voices lazily; ask early so the first answer isn't delayed.
    if (window.speechSynthesis) voicesReady().then(pickVoice);
  }, []);

  // Call timer
  useEffect(() => {
    if (state === "idle") return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [state === "idle"]); // eslint-disable-line react-hooks/exhaustive-deps

  // Decay / jitter the voice level every frame.
  useEffect(() => {
    let raf;
    const tick = () => {
      raf = requestAnimationFrame(tick);
      if (state === "speaking") {
        const target = 0.35 + Math.random() * 0.6;
        levelRef.current += (target - levelRef.current) * 0.35;
      } else if (state === "listening" && micOn) {
        levelRef.current = Math.max(levelRef.current * 0.9, interim ? 0.3 + Math.random() * 0.25 : 0);
      } else {
        levelRef.current *= 0.85;
      }
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [state, micOn, interim]);

  const later = (fn, ms) => {
    const t = setTimeout(fn, ms);
    timers.current.push(t);
    return t;
  };
  const clearTimers = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  const push = (entry) => {
    const id = ++idRef.current;
    setTranscript((t) => [...t.slice(-12), { id, ...entry }]);
    return id;
  };
  const reveal = (id, shown) =>
    setTranscript((t) => t.map((e) => (e.id === id ? { ...e, shown } : e)));

  // Speak `reply` while revealing its words in the transcript.
  const speak = useCallback((reply) => {
    const token = ++speakTokenRef.current;
    const words = reply.text.split(/\s+/);
    const id = push({ role: "agent", text: reply.text, shown: 0 });
    setState("speaking");
    if (reply.action) setLastAction(reply.action);

    const finish = () => {
      if (token !== speakTokenRef.current || !activeRef.current) return;
      reveal(id, words.length);
      setState("listening");
    };

    // Word reveal on a clock; it also serves as the fallback when speech is
    // muted or unavailable.
    const total = words.length * MS_PER_WORD;
    const startedAt = performance.now();
    const step = () => {
      if (token !== speakTokenRef.current || !activeRef.current) return;
      const n = Math.min(words.length, Math.ceil((performance.now() - startedAt) / MS_PER_WORD));
      reveal(id, n);
      if (n < words.length) later(step, 90);
    };
    step();

    const synth = window.speechSynthesis;
    const textOnly = () => later(finish, total + 250);
    if (mutedRef.current || !synth || typeof SpeechSynthesisUtterance === "undefined") {
      textOnly();
      return;
    }

    const sayAloud = (voice) => {
      const parts = splitSentences(reply.say ?? reply.text);
      let done = 0;
      // Safety net: some engines never fire `onend`.
      const guard = later(finish, total + 4000);
      synth.cancel();
      parts.forEach((part) => {
        const u = new SpeechSynthesisUtterance(part);
        u.voice = voice;
        u.lang = voice.lang;
        u.rate = 1.05;
        u.pitch = 1;
        u.onboundary = () => {
          levelRef.current = 0.7 + Math.random() * 0.3;
        };
        const end = () => {
          done += 1;
          if (done === parts.length) {
            clearTimeout(guard);
            finish();
          }
        };
        u.onend = end;
        u.onerror = end;
        synth.speak(u);
      });
    };

    synth.cancel();
    voicesReady().then(() => {
      // A newer answer, an ended call or mute since we started: stay silent.
      if (token !== speakTokenRef.current || !activeRef.current) return;
      if (mutedRef.current) return textOnly();
      const voice = pickVoice();
      // Never fall back to the system default voice (often male).
      if (!voice) return textOnly();
      sayAloud(voice);
    });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const ask = useCallback(
    (question) => {
      const q = question.trim();
      if (!q || !activeRef.current) return;
      window.speechSynthesis?.cancel();
      clearTimers();
      speakTokenRef.current++;
      setTranscript((t) => t.map((e) => (e.role === "agent" ? { ...e, shown: e.text.split(/\s+/).length } : e)));
      push({ role: "user", text: q });
      setInterim("");
      setState("thinking");
      const reply = answer(q);
      trackEvent("agent_question", { intent: reply.id });
      later(() => activeRef.current && speak(reply), 550 + Math.random() * 350);
    },
    [speak] // eslint-disable-line react-hooks/exhaustive-deps
  );

  const stopMic = useCallback(() => {
    try {
      recRef.current?.stop();
    } catch {}
    recRef.current = null;
    setMicOn(false);
  }, []);

  const startMic = useCallback(() => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR || !activeRef.current) return;
    window.speechSynthesis?.cancel();
    speakTokenRef.current++;
    clearTimers();
    const rec = new SR();
    rec.lang = "en-US";
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (e) => {
      let text = "";
      let final = false;
      for (let i = e.resultIndex; i < e.results.length; i++) {
        text += e.results[i][0].transcript;
        if (e.results[i].isFinal) final = true;
      }
      setInterim(text);
      if (final) {
        stopMic();
        ask(text);
      }
    };
    rec.onerror = (e) => {
      stopMic();
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        push({ role: "agent", text: "I can't use your microphone here. Type a question or tap a suggestion instead.", shown: 999, system: true });
      }
    };
    rec.onend = () => setMicOn(false);
    try {
      rec.start();
      recRef.current = rec;
      setMicOn(true);
      setState("listening");
    } catch {
      setMicOn(false);
    }
  }, [ask, stopMic]); // eslint-disable-line react-hooks/exhaustive-deps

  // `firstQuestion` (optional) skips the greeting and answers it straight away,
  // so a suggestion clicked before the call starts still gets answered.
  const start = useCallback((firstQuestion) => {
    if (activeRef.current) return;
    activeRef.current = true;
    trackEvent("agent_start");
    setTranscript([]);
    setSeconds(0);
    setLastAction(null);
    setState("connecting");
    const q = typeof firstQuestion === "string" ? firstQuestion : null;
    later(() => {
      if (!activeRef.current) return;
      if (q) ask(q);
      else speak(GREETING);
    }, 1100);
  }, [speak, ask]); // eslint-disable-line react-hooks/exhaustive-deps

  const end = useCallback(() => {
    activeRef.current = false;
    speakTokenRef.current++;
    clearTimers();
    window.speechSynthesis?.cancel();
    stopMic();
    setInterim("");
    setState("idle");
  }, [stopMic]);

  const toggleMute = useCallback(() => {
    setMuted((m) => {
      if (!m) window.speechSynthesis?.cancel();
      return !m;
    });
  }, []);

  useEffect(() => () => end(), [end]);

  return {
    state,
    active: state !== "idle",
    transcript,
    interim,
    muted,
    micOn,
    micSupported,
    seconds,
    lastAction,
    levelRef,
    start,
    end,
    ask,
    startMic,
    stopMic,
    toggleMute,
  };
}
