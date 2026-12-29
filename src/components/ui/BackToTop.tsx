"use client";

import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";

export function BackToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    // On phones it only joins the other floating buttons once someone heads back up
    const phone = window.matchMedia("(max-width: 767px)");
    let last = window.scrollY;
    const handleScroll = () => {
      const y = window.scrollY;
      if (y <= 400) setIsVisible(false);
      else if (!phone.matches || y < last - 4) setIsVisible(true);
      else if (y > last + 4) setIsVisible(false);
      last = y;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="Back to top"
      className={`fixed right-[26px] z-50 flex items-center justify-center w-11 h-11 md:w-12 md:h-12 tone-peach clay-sm text-ink rounded-full transition-all duration-300 ${
        isVisible ? "opacity-100 scale-100 pointer-events-auto" : "opacity-0 scale-90 pointer-events-none"
      }`}
      style={{
        bottom: "calc(100px + env(safe-area-inset-bottom, 0px))",
      }}
    >
      <ArrowUp className="w-5 h-5" />
    </button>
  );
}
