import { motion } from "framer-motion";
import { FaGithub } from "react-icons/fa6";
import { HiOutlineArrowUpRight } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import GlassCard from "@/components/v2/ui/GlassCard";
import SectionHeading from "@/components/v2/ui/SectionHeading";
import RollText from "@/components/v2/ui/RollText";
import LoadingImage from "@/components/v2/ui/LoadingImage";
import { SOCIAL_LINKS } from "@/components/v2/lib/constants";
import projects from "@/data/projects/projects";

// Project cards in the style of LiveKit's agent-demo cards: framed media on a
// dot grid, a mono tag, then title, copy, stack and actions. The first
// (featured) project is a full-width card with media left and text right;
// the rest sit two to a row. No card stretches past its content.
const ProjectCard = ({ name, data, index, featured }) => {
  const live = data.live && data.live !== "/404" ? data.live : null;
  const code = data.code && data.code !== "/404" ? data.code : null;
  const img = data.img ? `/projects/${data.img}` : `/projects/${name}.png`;

  return (
    <motion.li
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.55, delay: index * 0.08 }}
      className={featured ? "md:col-span-2" : ""}
    >
      <GlassCard className={`flex h-full flex-col ${featured ? "md:flex-row" : ""}`}>
        <div
          className={`dot-grid relative overflow-hidden border-b border-lk-sep1 bg-lk-bg0 ${
            featured ? "aspect-[16/10] md:w-[58%] md:flex-none md:border-b-0 md:border-r" : "aspect-[16/9]"
          }`}
        >
          <LoadingImage
            src={img}
            alt={`${name} preview`}
            className="absolute inset-0 h-full w-full object-contain p-4 transition-[opacity,transform] duration-700 ease-out group-hover:scale-[1.03]"
          />
          {data.tag && (
            <span className="mono-caps absolute left-3 top-3 rounded border border-lk-sep2 bg-lk-bg0/80 px-2 py-1 text-xxs font-bold text-lk-fg2 backdrop-blur">
              {data.tag}
            </span>
          )}
        </div>
        <div className={`flex flex-1 flex-col p-5 sm:p-6 ${featured ? "md:justify-center md:p-8 lg:p-10" : ""}`}>
          <h3 className={`font-display font-light tracking-tight text-lk-fg0 ${featured ? "text-2xl lg:text-3xl" : "text-xl"}`}>
            {name}
          </h3>
          <p className={`mt-2 leading-relaxed text-lk-fg2 ${featured ? "text-sm lg:text-base" : "text-sm"}`}>{data.desc}</p>
          <div className="mt-4 flex flex-wrap gap-1.5">
            {data.techstack.split(",").map((t) => (
              <span key={t.trim()} className="chip">
                {t.trim()}
              </span>
            ))}
          </div>
          <div className={`flex items-center gap-2 pt-6 ${featured ? "" : "mt-auto"}`}>
            {live ? (
              <a href={live} target="_blank" rel="noopener noreferrer" className="btn-primary btn-sm group">
                <RollText>Try it out</RollText>
              </a>
            ) : (
              <span className="mono-caps inline-flex h-7 items-center gap-1.5 rounded border border-dashed border-lk-sep2 px-3 text-xxs text-lk-fg4">
                Demo offline
              </span>
            )}
            {code && (
              <a href={code} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
                <FaGithub />
                Code
              </a>
            )}
          </div>
        </div>
      </GlassCard>
    </motion.li>
  );
};

const Projects = () => (
  <section id="projects" className="scroll-mt-20 py-24 lg:py-32">
    <Container>
      <SectionHeading
        eyebrow="Projects"
        title="Products I've shipped"
        highlight={["shipped"]}
        description="Built at work and on my own time. Each one is live, or was."
        action={
          <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="btn-secondary">
            <FaGithub />
            View all on GitHub
            <HiOutlineArrowUpRight className="btn-arrow btn-arrow-ne" />
          </a>
        }
      />
      <ul className="mt-12 grid gap-4 md:grid-cols-2">
        {Object.keys(projects).map((key, i) => (
          <ProjectCard key={key} name={key} data={projects[key]} index={i} featured={i === 0} />
        ))}
      </ul>
    </Container>
  </section>
);

export default Projects;
