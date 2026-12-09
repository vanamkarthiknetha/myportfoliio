import Head from "next/head";
import SiteLayout from "@/components/v2/layout/SiteLayout";
import Hero from "@/components/v2/sections/Hero";
import LogoStrip from "@/components/v2/sections/LogoStrip";
import Experience from "@/components/v2/sections/Experience";
import Projects from "@/components/v2/sections/Projects";
import CodeShowcase from "@/components/v2/sections/CodeShowcase";
import Stack from "@/components/v2/sections/Stack";
import HowItWorks from "@/components/v2/sections/HowItWorks";
import Scale from "@/components/v2/sections/Scale";
import Skills from "@/components/v2/sections/Skills";
import Shipped from "@/components/v2/sections/Shipped";
import Writing from "@/components/v2/sections/Writing";
import GitHubActivity from "@/components/v2/sections/GitHubActivity";
import Contact from "@/components/v2/sections/Contact";
import { SITE_URL } from "@/components/v2/lib/constants";

// Homepage. Section order follows livekit.com: hero with a live agent, logo
// strip, use-case tabs, code, full stack, how it works, scale, social proof,
// closing CTA. Portfolio sections (projects, skills, writing) sit in between.
const V2Page = ({ posts = [] }) => {
  const title = "Karthik Vanam: voice AI engineer";
  const description =
    "Software engineer shipping real-time voice AI end to end: SIP and telephony, STT → LLM → TTS pipelines and the dashboards around them. Talk to my agent.";
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={SITE_URL} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={SITE_URL} />
        <meta property="og:image" content={`${SITE_URL}/avatars/prof_pic_trimmed.jpg`} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="theme-color" content="#000000" />
      </Head>
      <SiteLayout posts={posts}>
        <Hero />
        <LogoStrip />
        <Experience />
        <Projects />
        <CodeShowcase />
        <Stack />
        <HowItWorks />
        <Scale />
        <Skills />
        <Shipped />
        <Writing posts={posts} />
        <GitHubActivity />
        <Contact />
      </SiteLayout>
    </>
  );
};

export default V2Page;
