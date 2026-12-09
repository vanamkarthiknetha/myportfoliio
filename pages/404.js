import Head from "next/head";
import Link from "next/link";
import { useRef } from "react";
import SiteLayout from "@/components/v2/layout/SiteLayout";
import AgentVisualizer from "@/components/v2/ui/AgentVisualizer";
import RollText from "@/components/v2/ui/RollText";
import { openCommandMenu } from "@/components/v2/layout/CommandMenu";

// "The number you have dialled…" A 404 with the agent visualizer idling.
export default function NotFound() {
  const level = useRef(0);
  return (
    <>
      <Head>
        <title>Page not found · Karthik Vanam</title>
        <meta name="robots" content="noindex" />
      </Head>
      <SiteLayout mainClassName="pt-16">
        <section className="relative overflow-hidden">
          <div aria-hidden className="hero-grid pointer-events-none absolute inset-0" />
          <div className="relative mx-auto flex min-h-[70vh] max-w-7xl flex-col items-center justify-center px-6 py-24 text-center">
            <div className="rounded-lg border border-lk-sep1 bg-lk-bg1">
              <AgentVisualizer state="connecting" levelRef={level} size={4} gap={11} className="m-5" />
            </div>
            <p className="eyebrow mt-8">Error 404</p>
            <h1 className="mt-3 font-display text-4xl font-light tracking-tight text-lk-fg0 lg:text-5xl">
              The number you dialled <span className="word-glow">isn&apos;t</span> in service
            </h1>
            <p className="mt-4 max-w-md text-lk-fg2">
              This page doesn&apos;t exist or has moved. Try the homepage, or search the site.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href="/" className="btn-primary group">
                <RollText>Back to home</RollText>
              </Link>
              <button type="button" onClick={openCommandMenu} className="btn-secondary">
                Search the site
                <kbd className="font-mono text-xxs text-lk-fg3">⌘K</kbd>
              </button>
            </div>
          </div>
        </section>
      </SiteLayout>
    </>
  );
}
