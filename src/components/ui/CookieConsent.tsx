"use client";

import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Button } from "@/components/ui/Button";

type ConsentState = {
  necessary: boolean; // always true
  analytics: boolean;
  marketing: boolean;
};

const defaultConsent: ConsentState = {
  necessary: true,
  analytics: false,
  marketing: false,
};

/** The visitor's saved choice, or null when there isn't a readable one. */
function savedConsent(): ConsentState | null {
  try {
    const stored = localStorage.getItem("deadcode-cookie-consent");
    return stored ? { ...defaultConsent, ...JSON.parse(stored) } : null;
  } catch {
    return null;
  }
}

export function CookieConsent() {
  const [isVisible, setIsVisible] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [consent, setConsent] = useState<ConsentState>(defaultConsent);

  useEffect(() => {
    if (savedConsent()) return;
    // Small delay before showing banner
    const t = setTimeout(() => setIsVisible(true), 1500);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const handleOpenSettings = () => {
      setConsent(savedConsent() ?? defaultConsent);
      setIsVisible(true);
      setShowSettings(true);
    };
    document.addEventListener("open-cookie-settings", handleOpenSettings);
    return () => document.removeEventListener("open-cookie-settings", handleOpenSettings);
  }, []);

  const saveConsent = (newConsent: ConsentState) => {
    localStorage.setItem("deadcode-cookie-consent", JSON.stringify(newConsent));
    setConsent(newConsent);
    setIsVisible(false);
    setShowSettings(false);
  };

  const acceptAll = () => saveConsent({ necessary: true, analytics: true, marketing: true });
  const rejectOptional = () => saveConsent({ necessary: true, analytics: false, marketing: false });
  
  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ y: 100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 100, opacity: 0, transition: { duration: 0.3 } }}
          className="fixed bottom-4 left-4 right-4 md:left-8 md:right-auto md:bottom-8 md:w-[440px] z-[9999]"
        >
          <div className="tone-peach clay flex max-h-[calc(100dvh-32px)] flex-col gap-4 overflow-y-auto rounded-[30px] p-6 md:p-7">
            
            {!showSettings ? (
              <>
                <div>
                  <h3 className="title mb-2 text-[21px]">We value your privacy</h3>
                  <p className="text-[15px] leading-relaxed text-ink-soft">
                    We use strictly necessary cookies to ensure our digital platform operates properly. We do not deploy intrusive advertising cookies without your explicit consent. 
                    Read our{" "}
                    <a href="/cookie-policy" className="font-semibold text-accent underline underline-offset-2">
                      Cookie Policy
                    </a>{" "}
                    for full transparency.
                  </p>
                </div>
                
                <div className="flex flex-col sm:flex-row gap-2.5 mt-1">
                  <Button 
                    variant="default" 
                    onClick={acceptAll} 
                    className="min-h-12 flex-1"
                  >
                    Accept All
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={rejectOptional} 
                    className="min-h-12 flex-1"
                  >
                    Reject Optional
                  </Button>
                </div>
                <button 
                  onClick={() => setShowSettings(true)}
                  className="self-center rounded px-2 py-1 text-[15px] font-medium text-ink-soft underline underline-offset-4"
                >
                  Customize Settings
                </button>
              </>
            ) : (
              <>
                <div className="flex items-center justify-between pb-3 border-b border-line">
                  <h3 className="title text-[21px]">Cookie Settings</h3>
                  <button 
                    onClick={() => setShowSettings(false)} 
                    className="clay-btn-soft flex h-10 w-10 items-center justify-center rounded-full text-base"
                    aria-label="Close settings"
                  >
                    ✕
                  </button>
                </div>
                
                <div className="space-y-4 my-1">
                  <div className="flex items-start justify-between gap-4 clay-well rounded-[18px] p-4">
                    <div>
                      <h4 className="text-base font-semibold text-ink">Strictly Necessary</h4>
                      <p className="mt-1 text-sm text-ink-soft">Essential for site security, navigation, and session continuity. Always active.</p>
                    </div>
                    <span className="clay-sm shrink-0 rounded-full px-3 py-1 text-sm font-semibold">
                      Active
                    </span>
                  </div>
                  
                  <div className="flex items-start justify-between gap-4 clay-well rounded-[18px] p-4">
                    <div>
                      <h4 className="text-base font-semibold text-ink">Analytics & Performance</h4>
                      <p className="mt-1 text-sm text-ink-soft">Anonymous telemetry to measure speed and platform reliability.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={consent.analytics}
                        onChange={(e) => setConsent(c => ({ ...c, analytics: e.target.checked }))}
                      />
                      <div className="h-7 w-12 rounded-full bg-dusty shadow-[inset_2px_3px_5px_rgba(84,58,68,0.4)] transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-ivory after:shadow-[inset_-1px_-2px_3px_rgba(168,122,124,0.5),1px_2px_4px_rgba(84,58,68,0.5)] after:transition-transform peer-checked:bg-[#7B505A] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"></div>
                    </label>
                  </div>
                  
                  <div className="flex items-start justify-between gap-4 clay-well rounded-[18px] p-4">
                    <div>
                      <h4 className="text-base font-semibold text-ink">Marketing & Advertising</h4>
                      <p className="mt-1 text-sm text-ink-soft">Used to evaluate audience engagement. Disabled by default.</p>
                    </div>
                    <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-0.5">
                      <input 
                        type="checkbox" 
                        className="sr-only peer"
                        checked={consent.marketing}
                        onChange={(e) => setConsent(c => ({ ...c, marketing: e.target.checked }))}
                      />
                      <div className="h-7 w-12 rounded-full bg-dusty shadow-[inset_2px_3px_5px_rgba(84,58,68,0.4)] transition-colors after:absolute after:left-1 after:top-1 after:h-5 after:w-5 after:rounded-full after:bg-ivory after:shadow-[inset_-1px_-2px_3px_rgba(168,122,124,0.5),1px_2px_4px_rgba(84,58,68,0.5)] after:transition-transform peer-checked:bg-[#7B505A] peer-checked:after:translate-x-5 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-accent"></div>
                    </label>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-2">
                  <Button 
                    variant="default" 
                    onClick={() => saveConsent(consent)} 
                    className="min-h-12 flex-1"
                  >
                    Save Preferences
                  </Button>
                </div>
              </>
            )}
            
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
