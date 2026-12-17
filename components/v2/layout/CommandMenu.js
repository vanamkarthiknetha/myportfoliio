import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/router";
import { AnimatePresence, motion } from "framer-motion";
import { HiMagnifyingGlass, HiOutlineHashtag, HiOutlineDocumentText } from "react-icons/hi2";
import Icon from "@/components/v2/ui/Icon";
import { NAV_LINKS, NAV_MENUS } from "@/components/v2/lib/constants";

// ⌘K / Ctrl+K palette, like the search box on docs.livekit.io. Any component
// can open it with `openCommandMenu()`.
const EVENT = "kv:open-command-menu";
export const openCommandMenu = () => window.dispatchEvent(new Event(EVENT));

const CommandMenu = ({ posts = [] }) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const isHome = router.pathname === "/" || router.pathname === "/v2";

  const items = useMemo(() => {
    const sections = NAV_LINKS.map((l) => ({
      group: "Sections",
      title: l.label,
      href: isHome ? `#${l.id}` : `/#${l.id}`,
      icon: "hash",
    }));
    const writing = posts.map((p) => ({
      group: "Writing",
      title: p.title,
      hint: p.tags?.slice(0, 2).join(" · "),
      href: `/blog/${p.slug}`,
      icon: "post",
    }));
    const links = NAV_MENUS.flatMap((m) => m.items)
      .filter((i) => i.external || i.internal)
      .map((i) => ({
        group: "Links",
        title: i.title,
        hint: i.desc,
        href: i.href,
        external: i.external,
        icon: i.icon,
      }));
    return [...sections, { group: "Writing", title: "All writing", href: "/blog", icon: "book" }, ...writing, ...links];
  }, [posts, isHome]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return items;
    return items.filter((i) => `${i.title} ${i.hint ?? ""} ${i.group}`.toLowerCase().includes(q));
  }, [items, query]);

  useEffect(() => {
    const onOpen = () => setOpen(true);
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setOpen((v) => !v);
      }
    };
    window.addEventListener(EVENT, onOpen);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(EVENT, onOpen);
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      setTimeout(() => inputRef.current?.focus(), 10);
    }
  }, [open]);

  useEffect(() => setCursor(0), [query]);

  useEffect(() => {
    listRef.current
      ?.querySelector(`[data-index="${cursor}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [cursor]);

  const go = (item) => {
    setOpen(false);
    if (!item) return;
    if (item.external) window.open(item.href, "_blank", "noopener,noreferrer");
    else router.push(item.href);
  };

  const onKeyDown = (e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setCursor((c) => Math.min(c + 1, filtered.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setCursor((c) => Math.max(c - 1, 0));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(filtered[cursor]);
    } else if (e.key === "Escape") {
      setOpen(false);
    }
  };

  let lastGroup = null;

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.12 }}
          className="fixed inset-0 z-[100] flex items-start justify-center bg-black/70 px-4 pt-[12vh] backdrop-blur-sm"
          onMouseDown={(e) => e.target === e.currentTarget && setOpen(false)}
        >
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search"
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.15, ease: "easeOut" }}
            className="w-full max-w-xl overflow-hidden rounded-lg border border-lk-sep1 bg-lk-bg1 shadow-[0_30px_80px_-20px_rgba(0,0,0,1)]"
          >
            <div className="flex items-center gap-3 border-b border-lk-sep1 px-4">
              <HiMagnifyingGlass className="flex-none text-lk-fg3" />
              <input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={onKeyDown}
                placeholder="Search sections, posts and links…"
                aria-label="Search"
                className="h-12 w-full bg-transparent text-sm text-lk-fg0 outline-none placeholder:text-lk-fg4 focus-visible:outline-none"
              />
              <kbd className="rounded border border-lk-sep1 bg-lk-bg2 px-1.5 py-0.5 font-mono text-xxs text-lk-fg3">
                ESC
              </kbd>
            </div>
            <ul ref={listRef} className="max-h-[50vh] overflow-y-auto p-1.5">
              {filtered.length === 0 && (
                <li className="px-3 py-8 text-center text-sm text-lk-fg3">
                  No results for &ldquo;{query}&rdquo;
                </li>
              )}
              {filtered.map((item, i) => {
                const header = item.group !== lastGroup;
                lastGroup = item.group;
                return (
                  <li key={`${item.group}-${item.title}`}>
                    {header && (
                      <p className="px-2.5 pb-1 pt-3 font-mono text-xxs font-bold uppercase tracking-wider text-lk-fg4">
                        {item.group}
                      </p>
                    )}
                    <button
                      type="button"
                      data-index={i}
                      onMouseMove={() => setCursor(i)}
                      onClick={() => go(item)}
                      className={`flex w-full items-center gap-3 rounded-md px-2.5 py-2 text-left text-sm transition-colors ${
                        cursor === i ? "bg-lk-bg2 text-lk-fg0" : "text-lk-fg1"
                      }`}
                    >
                      <span className={`flex h-6 w-6 flex-none items-center justify-center rounded border ${cursor === i ? "border-lk-accent/40 text-lk-accent" : "border-lk-sep1 text-lk-fg3"}`}>
                        {item.icon === "hash" ? (
                          <HiOutlineHashtag className="text-xs" />
                        ) : item.icon === "post" ? (
                          <HiOutlineDocumentText className="text-xs" />
                        ) : (
                          <Icon name={item.icon} className="text-xs" />
                        )}
                      </span>
                      <span className="min-w-0 flex-1 truncate">{item.title}</span>
                      {item.hint && (
                        <span className="hidden max-w-[40%] truncate font-mono text-xxs text-lk-fg4 sm:block">
                          {item.hint}
                        </span>
                      )}
                      {cursor === i && <span className="font-mono text-xxs text-lk-fg3">↵</span>}
                    </button>
                  </li>
                );
              })}
            </ul>
            <div className="flex items-center gap-4 border-t border-lk-sep1 px-4 py-2 font-mono text-xxs text-lk-fg4">
              <span>↑↓ navigate</span>
              <span>↵ open</span>
              <span className="ml-auto">⌘K toggle</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default CommandMenu;
