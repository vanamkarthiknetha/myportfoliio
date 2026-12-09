import Link from "next/link";
import { useRouter } from "next/router";
import SocialLinks from "@/components/v2/ui/SocialLinks";
import { EMAIL, SOCIAL_LINKS } from "@/components/v2/lib/constants";

// LiveKit's footer: grouped link columns, a "Keep in touch" block, and a thin
// legal row. Here the legal row carries an availability status instead.
const Footer = () => {
  const { pathname } = useRouter();
  const isHome = pathname === "/" || pathname === "/v2";
  const s = (id) => (isHome ? `#${id}` : `/#${id}`);

  const groups = [
    {
      title: "Work",
      links: [
        { label: "Experience", href: s("experience") },
        { label: "Projects", href: s("projects") },
        { label: "How a call works", href: s("how-it-works") },
        { label: "The stack", href: s("stack") },
        { label: "Skills", href: s("skills") },
      ],
    },
    {
      title: "Resources",
      links: [
        { label: "Writing", href: "/blog", internal: true },
        { label: "Resume", href: SOCIAL_LINKS.resume, external: true },
        { label: "LeetCode", href: SOCIAL_LINKS.leetcode, external: true },
        { label: "GeeksforGeeks", href: SOCIAL_LINKS.gfg, external: true },
      ],
    },
    {
      title: "Connect",
      links: [
        { label: "Email", href: SOCIAL_LINKS.email, external: true },
        { label: "LinkedIn", href: SOCIAL_LINKS.linkedin, external: true },
        { label: "GitHub", href: SOCIAL_LINKS.github, external: true },
        { label: "Contact form", href: s("contact") },
      ],
    },
  ];

  return (
    <footer className="relative mt-24 border-t border-lk-sep1 bg-lk-bg0">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-[1.4fr_repeat(3,1fr)]">
        <div className="max-w-xs space-y-4">
          <p className="font-display text-2xl font-light tracking-tight text-lk-fg0">
            Karthik Vanam
          </p>
          <p className="text-sm leading-relaxed text-lk-fg3">
            Software engineer building real-time voice AI, from the phone line to
            the dashboard.
          </p>
          <div>
            <h2 className="mb-2 text-sm font-bold text-lk-fg0">Keep in touch</h2>
            <div className="-ml-2">
              <SocialLinks size="sm" withCoding />
            </div>
          </div>
        </div>
        {groups.map((g) => (
          <div key={g.title}>
            <h2 className="mb-4 text-sm font-semibold text-lk-fg0">{g.title}</h2>
            <ul className="space-y-2.5">
              {g.links.map((l) => {
                const cls =
                  "text-sm text-lk-fg3 transition-colors hover:text-lk-fg0";
                return (
                  <li key={l.label}>
                    {l.internal ? (
                      <Link href={l.href} className={cls}>
                        {l.label}
                      </Link>
                    ) : (
                      <a
                        href={l.href}
                        className={cls}
                        {...(l.external
                          ? { target: "_blank", rel: "noopener noreferrer" }
                          : {})}
                      >
                        {l.label}
                      </a>
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-lk-sep1">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-6 py-5 text-xs text-lk-fg4 sm:flex-row sm:items-center sm:justify-between">
          <span className="flex items-center gap-2">
            <span className="live-dot h-1.5 w-1.5 rounded-full bg-lk-success" />
            <span className="font-mono uppercase tracking-wider">
              Replies within 24 hours
            </span>
          </span>
          <span>
            © {new Date().getFullYear()} Karthik Vanam ·{" "}
            <a href={SOCIAL_LINKS.email} className="hover:text-lk-fg1">
              {EMAIL}
            </a>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
