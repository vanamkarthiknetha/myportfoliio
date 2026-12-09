import { useState } from "react";
import { motion } from "framer-motion";
import { Slide, toast } from "react-toastify";
import { FaLinkedin } from "react-icons/fa6";
import { HiOutlineArrowRight, HiOutlineArrowUpRight } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import WordHeading from "@/components/v2/ui/WordHeading";
import RollText from "@/components/v2/ui/RollText";
import { EMAIL, SOCIAL_LINKS } from "@/components/v2/lib/constants";
import { trackEvent } from "@/components/v2/lib/analytics";

// livekit.com's closing "Ready to build?" block: a short headline with one
// glowing word, a line of copy, a rolling primary CTA and a secondary button.
// The contact form sits beside it.
const TOAST = { position: "bottom-center", theme: "dark", transition: Slide };

const Contact = () => {
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const tid = toast.info("Sending…", { ...TOAST, autoClose: false });
    try {
      const response = await fetch("https://api.web3forms.com/submit", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          access_key: process.env.NEXT_PUBLIC_WEB3_ACCESS_KEY,
          name: e.target.name.value,
          email: e.target.email.value,
          message: e.target.message.value,
        }),
      });
      const result = await response.json();
      toast.dismiss(tid);
      if (result.success) {
        trackEvent("contact_form_submit");
        toast.success("Message sent. Talk soon!", { ...TOAST, autoClose: 4000 });
        e.target.reset();
      } else {
        toast.error("Something went wrong. Try again?", { ...TOAST, autoClose: 4000 });
      }
    } catch {
      toast.dismiss(tid);
      toast.error("Network error. Try again?", { ...TOAST, autoClose: 4000 });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="scroll-mt-20 py-24 lg:py-32">
      <Container>
        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <div className="flex flex-col gap-10">
            <div className="max-w-prose space-y-4">
              <WordHeading text="Ready to build?" highlight={["build?"]} size="large" />
              <p className="pt-2 text-sm text-lk-fg2 lg:text-base">
                Hiring for voice AI, building something real-time, or just want
                to compare notes on latency? Send a message and I&apos;ll reply
                personally.
              </p>
            </div>
            <div className="flex flex-col gap-3">
              <div className="grid w-full grid-cols-1 gap-3 sm:w-auto sm:grid-cols-2 lg:max-w-md">
                <a
                  href={SOCIAL_LINKS.email}
                  onClick={() => trackEvent("email_click", { location: "contact" })}
                  className="btn-primary group"
                >
                  <RollText>Email me</RollText>
                </a>
                <a href={SOCIAL_LINKS.linkedin} target="_blank" rel="noopener noreferrer" className="btn-secondary">
                  <FaLinkedin />
                  Connect on LinkedIn
                </a>
              </div>
              <p className="text-sm text-lk-fg1">Replies within 24 hours, usually sooner.</p>
            </div>

            <dl className="grid max-w-md grid-cols-1 divide-y divide-lk-sep1 border-y border-lk-sep1 text-sm">
              {[
                { k: "Email", v: EMAIL, href: SOCIAL_LINKS.email },
                { k: "Resume", v: "View on Google Drive", href: SOCIAL_LINKS.resume, ext: true, track: "resume_download" },
                { k: "Code", v: "github.com/vanamkarthiknetha", href: SOCIAL_LINKS.github, ext: true },
              ].map((row) => (
                <div key={row.k} className="flex items-center justify-between gap-4 py-3">
                  <dt className="mono-caps text-xxs font-bold text-lk-fg4">{row.k}</dt>
                  <dd>
                    <a
                      href={row.href}
                      {...(row.ext ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                      onClick={() => row.track && trackEvent(row.track, { location: "contact" })}
                      className="group inline-flex items-center gap-1 text-lk-fg1 transition-colors hover:text-lk-accent"
                    >
                      <span className="break-all">{row.v}</span>
                      <HiOutlineArrowUpRight className="flex-none text-xs opacity-60 transition-transform group-hover:-translate-y-px group-hover:translate-x-px" />
                    </a>
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.6 }}
          >
            <form onSubmit={handleSubmit} className="overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1">
              <div className="flex items-center justify-between border-b border-lk-sep1 px-5 py-3">
                <span className="eyebrow !text-xs">Send a message</span>
                <span className="flex items-center gap-1.5 font-mono text-xxs text-lk-fg4">
                  <span className="live-dot h-1.5 w-1.5 rounded-full bg-lk-success" /> inbox open
                </span>
              </div>
              <div className="space-y-4 p-5 sm:p-6">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="name" className="label-mono">Name</label>
                    <input type="text" id="name" name="name" required placeholder="Your name" className="field" />
                  </div>
                  <div>
                    <label htmlFor="email" className="label-mono">Email</label>
                    <input type="email" id="email" name="email" required placeholder="you@company.com" className="field" />
                  </div>
                </div>
                <div>
                  <label htmlFor="message" className="label-mono">Message</label>
                  <textarea
                    id="message"
                    name="message"
                    rows={6}
                    required
                    placeholder="What are you building?"
                    className="field resize-none"
                  />
                </div>
              </div>
              <div className="flex flex-col-reverse items-stretch gap-3 border-t border-lk-sep1 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
                <p className="text-xs text-lk-fg4">No spam, ever. I read every message.</p>
                <button type="submit" disabled={submitting} className="btn-primary group">
                  {submitting ? (
                    <>
                      <span aria-hidden className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-black/30 border-t-black" />
                      Sending…
                    </>
                  ) : (
                    <>
                      <RollText>Send message</RollText>
                      <HiOutlineArrowRight className="btn-arrow" />
                    </>
                  )}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      </Container>
    </section>
  );
};

export default Contact;
