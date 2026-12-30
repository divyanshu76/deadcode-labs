"use client";

import { useEffect, useRef } from "react";
import { motion, AnimatePresence, type Variants } from "motion/react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { EASE_OUT_EXPO } from "@/lib/motion";

const SOCIALS = [
  { label: "GitHub", href: "https://github.com/divyanshu76" },
  { label: "Instagram", href: "https://www.instagram.com/truly_divyanshu/" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/divyanshuverma09/" },
];

const sheet: Variants = {
  hidden: { opacity: 0, y: -28, scale: 0.97 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.55, ease: EASE_OUT_EXPO, staggerChildren: 0.045, delayChildren: 0.08 },
  },
  exit: { opacity: 0, y: -16, scale: 0.985, transition: { duration: 0.22, ease: "easeIn" } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EASE_OUT_EXPO } },
  exit: { opacity: 0 },
};

/** Clay sheet that unfolds from the navigation bar on small screens. */
export function MobileNav({
  isOpen,
  onClose,
  navLinks,
}: {
  isOpen: boolean;
  onClose: () => void;
  navLinks: { name: string; href: string }[];
}) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Move focus into the drawer when it opens, and keep Tab cycling inside it
  // (plus the toggle button, which doubles as the visible close control).
  useEffect(() => {
    if (!isOpen) return;
    const focusFirst = window.setTimeout(() => panelRef.current?.querySelector<HTMLElement>("a")?.focus(), 350);

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Tab" || !panelRef.current) return;
      const toggle = document.querySelector<HTMLElement>("[data-nav-toggle]");
      const items = [
        ...(toggle ? [toggle] : []),
        ...Array.from(panelRef.current.querySelectorAll<HTMLElement>("a[href], button")),
      ];
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      window.clearTimeout(focusFirst);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  const handleLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (href.startsWith("/#") && window.location.pathname === "/") {
      e.preventDefault();
      const id = href.replace("/#", "");
      onClose();
      setTimeout(() => {
        if (id === "home") {
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          const element = document.getElementById(id);
          if (element) {
            element.scrollIntoView({ behavior: "smooth" });
          }
        }
      }, 150);
    } else {
      onClose();
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          onClick={onClose}
          className="fixed inset-0 z-[1900] bg-mauve/70 lg:hidden"
        />
      )}
      {isOpen && (
        <motion.div
          key="sheet"
          ref={panelRef}
          id="mobile-navigation"
          role="dialog"
          aria-modal="true"
          aria-label="Site navigation"
          variants={sheet}
          initial="hidden"
          animate="visible"
          exit="exit"
          className="tone-dusty clay fixed inset-x-3 top-3 z-[2000] flex max-h-[calc(100dvh-24px)] origin-top flex-col overflow-y-auto rounded-[32px] p-3 md:inset-x-6 md:top-4 lg:hidden"
        >
          <p className="title flex h-11 shrink-0 items-center px-4 text-[17px]" aria-hidden="true">
            DEADCODE LABS
          </p>

          <nav aria-label="Mobile" className="mt-3 flex flex-col gap-2">
            {navLinks.map((link, i) => {
              const primary = i === navLinks.length - 1;
              return (
                <motion.div key={link.name} variants={item}>
                  <Link
                    href={link.href}
                    onClick={(e) => handleLinkClick(e, link.href)}
                    className={`title flex min-h-[58px] items-center justify-between rounded-[20px] px-5 text-[22px] ${primary ? "clay-btn" : "clay-sm text-ink"}`}
                  >
                    {link.name}
                    <ArrowRight className="h-5 w-5 opacity-70" aria-hidden="true" />
                  </Link>
                </motion.div>
              );
            })}
          </nav>

          <motion.div variants={item} className="mt-5 px-4 pb-3">
            <div className="flex flex-wrap gap-x-6 gap-y-2">
              {SOCIALS.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="py-1.5 text-[15px] font-medium text-ink underline decoration-ink/30 underline-offset-4"
                >
                  {social.label}
                </a>
              ))}
            </div>
            <p className="mt-2 text-sm text-ink-soft">Mirzapur, India · Remote / International</p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
