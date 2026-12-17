import Head from "next/head";
import SiteLayout from "@/components/v2/layout/SiteLayout";
import Hero from "@/components/v2/sections/Hero";
import Experience from "@/components/v2/sections/Experience";
import Projects from "@/components/v2/sections/Projects";
import Skills from "@/components/v2/sections/Skills";
import Contact from "@/components/v2/sections/Contact";
import { SITE_URL } from "@/components/v2/lib/constants";

// Homepage: hero, experience tabs, projects, skills, contact.
const V2Page = ({ posts = [] }) => {
  const title = "Karthik Vanam: Software Engineer";
  const description =
    "Karthik Vanam, a software engineer with 2+ years at startups, building real-time systems that have handled 40M+ conversation minutes, end to end from backend to production release.";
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
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </SiteLayout>
    </>
  );
};

export default V2Page;
