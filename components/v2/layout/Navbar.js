import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { AnimatePresence, motion, useScroll, useSpring } from "framer-motion";
import { HiChevronDown, HiMagnifyingGlass, HiOutlineArrowRight } from "react-icons/hi2";
import { FaGithub } from "react-icons/fa6";
import Icon from "@/components/v2/ui/Icon";
import RollText from "@/components/v2/ui/RollText";
import {
  GITHUB_USER,
  NAV_MENUS,
  SOCIAL_LINKS,
} from "@/components/v2/lib/constants";
import useContributions, { formatCompact } from "@/components/v2/lib/useContributions";
import { trackEvent } from "@/components/v2/lib/analytics";
import { openCommandMenu } from "@/components/v2/layout/CommandMenu";

// Section anchors only exist on the homepage; elsewhere point them back at it.
const useHref = () => {
  const { pathname } = useRouter();
  const isHome = pathname === "/" || pathname === "/v2";
  return (href) => (href.startsWith("#") && !isHome ? `/${href}` : href);
};

const MenuLink = ({ item, onNavigate }) => {
  const toHref = useHref();
  const external = item.external;
  const Tag = item.internal ? Link : "a";
  return (
    <Tag
      href={toHref(item.href)}
      onClick={onNavigate}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className="group/item flex items-start gap-3 rounded-md p-2.5 transition-colors hover:bg-lk-bg2 focus:bg-lk-bg2 focus:outline-none"
    >
      <span className="flex h-8 w-8 flex-none items-center justify-center rounded-md border border-lk-sep1 bg-lk-bg0 text-lk-fg2 transition-colors group-hover/item:border-lk-accent/40 group-hover/item:text-lk-accent">
        <Icon name={item.icon} className="text-[15px]" />
      </span>
      <span className="min-w-0">
        <span className="flex items-center gap-1 text-sm font-semibold text-lk-fg0">
          {item.title}
          {external && (
            <Icon name="external" className="text-[11px] text-lk-fg4 transition-transform group-hover/item:-translate-y-px group-hover/item:translate-x-px" />
          )}
        </span>
        <span className="mt-0.5 block truncate text-xs text-lk-fg3">{item.desc}</span>
      </span>
    </Tag>
  );
};

// One top-level menu with a hover/focus dropdown panel.
const DesktopMenu = ({ menu }) => {
  const [open, setOpen] = useState(false);
  const timer = useRef();
  const show = () => {
    clearTimeout(timer.current);
    setOpen(true);
  };
  const hide = () => {
    timer.current = setTimeout(() => setOpen(false), 120);
  };
  useEffect(() => () => clearTimeout(timer.current), []);

  return (
    <li
      className="relative"
      onMouseEnter={show}
      onMouseLeave={hide}
      onFocus={show}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && hide()}
      onKeyDown={(e) => e.key === "Escape" && setOpen(false)}
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
        className={`flex h-8 items-center gap-1 rounded-md px-3 text-sm font-semibold transition-colors ${
          open ? "bg-lk-bg2 text-lk-fg0" : "text-lk-fg1 hover:text-lk-fg0"
        }`}
      >
        {menu.label}
        <HiChevronDown
          className={`text-xs text-lk-fg3 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
        />
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -4, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -4, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="absolute left-0 top-full z-50 pt-2"
          >
            <div className="grid w-[34rem] grid-cols-2 gap-0.5 rounded-lg border border-lk-sep1 bg-lk-bg1 p-1.5 shadow-[0_24px_60px_-12px_rgba(0,0,0,0.9)]">
              {menu.items.map((item) => (
                <MenuLink key={item.title} item={item} onNavigate={() => setOpen(false)} />
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </li>
  );
};

// LiveKit shows its repos with star counts on hover; this shows the GitHub
// profile with last-year contributions.
const GitHubCard = () => {
  const total = useContributions();
  return (
    <div className="group relative hidden xl:block">
      <a
        href={SOCIAL_LINKS.github}
        target="_blank"
        rel="noopener noreferrer"
        className="flex h-8 items-center gap-2 rounded-md px-2.5 text-sm font-semibold text-lk-fg1 transition-colors hover:bg-lk-bg2 hover:text-lk-fg0"
      >
        <FaGithub className="text-base" />
        {total !== null && total !== undefined && (
          <span className="rounded-full bg-lk-bg3 px-1.5 py-px font-mono text-xxs text-lk-fg2">
            {formatCompact(total)}
          </span>
        )}
      </a>
      <div className="pointer-events-none absolute right-0 top-full z-50 pt-2 opacity-0 transition-opacity duration-150 group-hover:pointer-events-auto group-hover:opacity-100 group-focus-within:pointer-events-auto group-focus-within:opacity-100">
        <div className="w-60 rounded-lg border border-lk-sep1 bg-lk-bg1 p-1 shadow-xl">
          <a
            href={SOCIAL_LINKS.github}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-between rounded px-2 py-1.5 text-sm font-semibold hover:bg-lk-bg2"
          >
            <span className="text-lk-fg1">{GITHUB_USER}</span>
            <Icon name="external" className="text-xs text-lk-sep2" />
          </a>
          {total ? (
            <p className="px-2 pb-1.5 font-mono text-xxs text-lk-fg3">
              {`${total.toLocaleString()} contributions this year`}
            </p>
          ) : null}
        </div>
      </div>
    </div>
  );
};

// Wordmark in the style of LiveKit's: one word, tight tracking, "Karthik"
// white and "Vanam" cyan, with a square dot on the "i" (a dotless ı with a
// drawn square).
const Logo = () => (
  <span
    aria-label="Karthik Vanam"
    className="font-display text-[19px] font-semibold leading-none tracking-[-0.03em] text-lk-fg0"
  >
    <span aria-hidden>
      Karth
      <span className="relative inline-block">
        ı
        <span className="absolute left-1/2 top-[0.02em] h-[0.17em] w-[0.17em] -translate-x-1/2 bg-current" />
      </span>
      k<span className="text-lk-accent">Vanam</span>
    </span>
  </span>
);

const MobileMenu = ({ open, onClose }) => {
  const [section, setSection] = useState(0);
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.15 }}
          className="fixed inset-x-0 bottom-0 top-16 z-40 overflow-y-auto border-t border-lk-sep1 bg-lk-bg0 px-6 pb-10 pt-4 lg:hidden"
        >
          <ul className="divide-y divide-lk-sep1">
            {NAV_MENUS.map((menu, i) => (
              <li key={menu.label} className="py-2">
                <button
                  type="button"
                  onClick={() => setSection(section === i ? -1 : i)}
                  aria-expanded={section === i}
                  className="flex w-full items-center justify-between py-2 text-base font-semibold text-lk-fg0"
                >
                  {menu.label}
                  <HiChevronDown
                    className={`text-lk-fg3 transition-transform ${section === i ? "rotate-180" : ""}`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {section === i && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="overflow-hidden"
                    >
                      <div className="grid gap-0.5 pb-2">
                        {menu.items.map((item) => (
                          <MenuLink key={item.title} item={item} onNavigate={onClose} />
                        ))}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </li>
            ))}
            <li className="py-2">
              <Link
                href="/blog"
                onClick={onClose}
                className="flex items-center justify-between py-2 text-base font-semibold text-lk-fg0"
              >
                Writing
                <HiOutlineArrowRight className="text-lk-fg3" />
              </Link>
            </li>
          </ul>
          <div className="mt-6 grid grid-cols-2 gap-3">
            <a
              href={SOCIAL_LINKS.resume}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("resume_download", { location: "mobile_nav" })}
              className="btn-secondary"
            >
              Resume
            </a>
            <a href={SOCIAL_LINKS.email} className="btn-primary group">
              Get in touch
            </a>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

const Navbar = () => {
  const router = useRouter();
  const toHref = useHref();
  const onBlog = router.pathname.startsWith("/blog");
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, { stiffness: 200, damping: 40 });

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [open]);

  useEffect(() => {
    const close = () => setOpen(false);
    router.events.on("routeChangeStart", close);
    return () => router.events.off("routeChangeStart", close);
  }, [router.events]);

  return (
    <>
      <div className="fixed inset-x-0 top-0 z-50">
        <header
          className={`relative border-b transition-colors duration-200 ${
            scrolled || open
              ? "border-lk-sep1 bg-lk-bg0/90 backdrop-blur-md"
              : "border-transparent bg-lk-bg0/40 backdrop-blur-sm"
          }`}
        >
          <nav className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between gap-4 px-6">
            <div className="flex items-center gap-6">
              <Link href={toHref("#home")} aria-label="Karthik Vanam, home">
                <Logo />
              </Link>
              <ul className="hidden items-center gap-0.5 lg:flex">
                {NAV_MENUS.map((m) => (
                  <DesktopMenu key={m.label} menu={m} />
                ))}
                <li>
                  <Link
                    href="/blog"
                    className={`flex h-8 items-center rounded-md px-3 text-sm font-semibold transition-colors ${
                      onBlog ? "text-lk-fg0" : "text-lk-fg1 hover:text-lk-fg0"
                    }`}
                  >
                    Writing
                  </Link>
                </li>
              </ul>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={openCommandMenu}
                aria-label="Search the site"
                className="hidden h-8 items-center gap-2 rounded-md border border-lk-sep1 bg-lk-bg1 pl-2.5 pr-1.5 text-xs text-lk-fg3 transition-colors hover:border-lk-sep2 hover:text-lk-fg1 md:flex"
              >
                <HiMagnifyingGlass className="text-sm" />
                <span className="pr-6">Search</span>
                <kbd className="rounded border border-lk-sep1 bg-lk-bg2 px-1.5 font-mono text-xxs text-lk-fg3">
                  ⌘K
                </kbd>
              </button>
              <GitHubCard />
              <a
                href={SOCIAL_LINKS.resume}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackEvent("resume_download", { location: "navbar" })}
                className="btn-secondary btn-sm hidden sm:inline-flex"
              >
                Resume
              </a>
              <a
                href={toHref("#contact")}
                className="btn-primary btn-sm group hidden sm:inline-flex"
              >
                <RollText>Get in touch</RollText>
              </a>
              <button
                type="button"
                onClick={openCommandMenu}
                aria-label="Search the site"
                className="btn-ghost btn-icon md:hidden"
              >
                <HiMagnifyingGlass />
              </button>
              <button
                type="button"
                onClick={() => setOpen((v) => !v)}
                aria-label={open ? "Close menu" : "Open menu"}
                aria-expanded={open}
                className="btn-ghost btn-icon lg:hidden"
              >
                <span className="relative block h-3 w-4">
                  <span className={`absolute left-0 h-[1.5px] w-4 bg-lk-fg0 transition-all duration-200 ${open ? "top-[5px] rotate-45" : "top-0"}`} />
                  <span className={`absolute left-0 top-[5px] h-[1.5px] w-4 bg-lk-fg0 transition-opacity ${open ? "opacity-0" : ""}`} />
                  <span className={`absolute left-0 h-[1.5px] w-4 bg-lk-fg0 transition-all duration-200 ${open ? "top-[5px] -rotate-45" : "top-[10px]"}`} />
                </span>
              </button>
            </div>
          </nav>
          {/* reading progress */}
          <motion.span
            aria-hidden
            style={{ scaleX: progress }}
            className="absolute inset-x-0 -bottom-px h-px origin-left bg-lk-accent/70"
          />
        </header>
      </div>
      <MobileMenu open={open} onClose={() => setOpen(false)} />
    </>
  );
};

export default Navbar;
