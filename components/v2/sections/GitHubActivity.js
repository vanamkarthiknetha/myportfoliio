import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import { FaGithub } from "react-icons/fa6";
import { HiOutlineArrowUpRight } from "react-icons/hi2";
import Container from "@/components/v2/ui/Container";
import { GITHUB_USER, SOCIAL_LINKS } from "@/components/v2/lib/constants";
import useContributions from "@/components/v2/lib/useContributions";

const GitHubCalendar = dynamic(
  () => import("react-github-calendar").then((m) => m.GitHubCalendar),
  { ssr: false }
);

// Empty cell, then four steps of LiveKit cyan.
const calendarTheme = {
  light: ["#131313", "#012A32", "#116172", "#17889F", "#1FD5F9"],
  dark: ["#131313", "#012A32", "#116172", "#17889F", "#1FD5F9"],
};

// Contribution graph in a LiveKit panel: a header bar with live status, the
// calendar, and a footer with the profile link.
const GitHubActivity = () => {
  const total = useContributions();
  return (
    <section id="activity" className="scroll-mt-20 py-12 lg:py-16">
      <Container>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.6 }}
          className="overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1"
        >
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-lk-sep1 px-5 py-3">
            <span className="flex items-center gap-2.5">
              <span className="live-dot h-1.5 w-1.5 rounded-full bg-lk-success" />
              <span className="eyebrow !text-xs">Open source activity</span>
            </span>
            <span className="font-mono text-xs text-lk-fg3">
              {total ? (
                <>
                  <span className="text-lk-fg0">{total.toLocaleString()}</span> contributions · last 12 months
                </>
              ) : (
                "last 12 months"
              )}
            </span>
          </div>
          <div className="overflow-x-auto px-5 py-6 text-lk-fg3">
            <GitHubCalendar
              username={GITHUB_USER}
              colorScheme="dark"
              theme={calendarTheme}
              blockSize={12}
              blockMargin={4}
              blockRadius={1}
              fontSize={12}
              showWeekdayLabels
              hideTotalCount
              errorMessage="Couldn't load GitHub activity."
            />
          </div>
          <div className="flex items-center justify-between border-t border-lk-sep1 px-5 py-3">
            <span className="flex items-center gap-2 text-sm text-lk-fg2">
              <FaGithub /> @{GITHUB_USER}
            </span>
            <a href={SOCIAL_LINKS.github} target="_blank" rel="noopener noreferrer" className="btn-secondary btn-sm">
              View profile
              <HiOutlineArrowUpRight className="btn-arrow btn-arrow-ne" />
            </a>
          </div>
        </motion.div>
      </Container>
    </section>
  );
};

export default GitHubActivity;
