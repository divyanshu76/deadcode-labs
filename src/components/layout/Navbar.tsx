"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";

import { Button } from "@/components/ui/Button";
import { useIntroFinished } from "@/lib/intro";
import { EASE_OUT_EXPO } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { MobileNav } from "./MobileNav";

const NAV_LINKS = [
  { name: "Home", href: "/#home", id: "home" },
  { name: "Work", href: "/#work", id: "work" },
  { name: "Services", href: "/#services", id: "services" },
  { name: "Process", href: "/#process", id: "process" },
  { name: "About", href: "/#about", id: "about" },
];

const MOBILE_LINKS = [...NAV_LINKS, { name: "Start a Project", href: "/#start-project", id: "start-project" }];

function Wordmark({ onClick }: { onClick?: () => void }) {
  return (
    <Link href="/" onClick={onClick} className="title rounded-md text-[17px] text-ink">
      DEADCODE<span className="text-accent">.</span>LABS
    </Link>
  );
}

export function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState<string>("home");
  const pathname = usePathname();
  const started = useIntroFinished();
  const toggleRef = useRef<HTMLButtonElement>(null);

  const closeMenu = () => {
    setMobileMenuOpen(false);
    // Return focus to the toggle so keyboard users keep their place.
    toggleRef.current?.focus();
  };

  useEffect(() => {
    document.body.style.overflow = mobileMenuOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setMobileMenuOpen(false);
      toggleRef.current?.focus();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [mobileMenuOpen]);

  // Highlight the section currently crossing the upper half of the viewport
  useEffect(() => {
    if (pathname !== "/") return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        }
      },
      { rootMargin: "-30% 0px -60% 0px" }
    );
    document.querySelectorAll("section[id]").forEach((section) => observer.observe(section));
    return () => observer.disconnect();
  }, [pathname]);

  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (pathname !== "/") return;
    e.preventDefault();
    const id = href.replace("/#", "");
    if (id === "home") window.scrollTo({ top: 0, behavior: "smooth" });
    else document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <>
      <motion.header
        initial={{ opacity: 0, y: -24 }}
        animate={started ? { opacity: 1, y: 0 } : { opacity: 0, y: -24 }}
        transition={{ duration: 0.9, delay: 0.2, ease: EASE_OUT_EXPO }}
        className="tone-peach pointer-events-none fixed inset-x-3 top-3 z-[80] md:inset-x-6 md:top-4"
      >
        <div className="clay pointer-events-auto mx-auto flex h-[60px] max-w-[1240px] items-center justify-between rounded-full pl-6 pr-2 lg:h-[66px] lg:pl-7 lg:pr-2.5">
          <Wordmark />

          <nav aria-label="Main" className="clay-well hidden items-center rounded-full p-1.5 lg:flex">
            {NAV_LINKS.map((link) => {
              const isActive = pathname === "/" && activeSection === link.id;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  onClick={(e) => handleNavClick(e, link.href)}
                  aria-current={isActive ? "true" : undefined}
                  className={cn(
                    "relative rounded-full px-4 py-2 text-[14.5px] font-medium transition-colors duration-300 xl:px-5",
                    isActive ? "text-ink" : "text-ink-soft hover:text-ink"
                  )}
                >
                  {isActive && (
                    <motion.span
                      layoutId="nav-active"
                      transition={{ type: "spring", stiffness: 320, damping: 34 }}
                      className="clay-sm absolute inset-0 rounded-full"
                    />
                  )}
                  <span className="relative">{link.name}</span>
                </Link>
              );
            })}
          </nav>

          <div className="hidden items-center gap-5 lg:flex">
            <span className="hidden items-center gap-2 text-[13.5px] text-ink-soft xl:flex">
              <span className="h-2 w-2 rounded-full bg-rose motion-safe:animate-pulse" aria-hidden="true" />
              Available for selected projects
            </span>
            <Button size="sm" className="h-[46px]" asChild>
              <Link href="/#start-project" onClick={(e) => handleNavClick(e, "/#start-project")}>
                Start a Project
              </Link>
            </Button>
          </div>
        </div>
      </motion.header>

      {/* Stays above the drawer, where it doubles as the close control */}
      <motion.button
        ref={toggleRef}
        type="button"
        data-nav-toggle
        initial={{ opacity: 0 }}
        animate={{ opacity: started ? 1 : 0 }}
        transition={{ duration: 0.6, delay: 0.4 }}
        className="tone-peach clay-sm fixed right-[19px] top-[19px] z-[2100] flex h-11 w-11 items-center justify-center rounded-full text-ink md:right-[31px] md:top-[23px] lg:hidden"
        onClick={() => (mobileMenuOpen ? closeMenu() : setMobileMenuOpen(true))}
        aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
        aria-expanded={mobileMenuOpen}
        aria-controls="mobile-navigation"
      >
        <span className="relative block h-3 w-[18px]" aria-hidden="true">
          <span
            className={cn(
              "absolute right-0 h-0.5 w-[18px] rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              mobileMenuOpen ? "top-[5px] rotate-45" : "top-0"
            )}
          />
          <span
            className={cn(
              "absolute right-0 h-0.5 rounded-full bg-current transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)]",
              mobileMenuOpen ? "top-[5px] w-[18px] -rotate-45" : "top-2.5 w-3"
            )}
          />
        </span>
      </motion.button>

      <MobileNav isOpen={mobileMenuOpen} onClose={closeMenu} navLinks={MOBILE_LINKS} />
    </>
  );
}
