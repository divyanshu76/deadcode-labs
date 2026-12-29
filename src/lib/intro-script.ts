export const INTRO_SEEN_KEY = "deadcode-preloader-seen";

/**
 * Runs before first paint: visitors who have already seen the intro this
 * session, or who prefer reduced motion, never see the overlay flash.
 */
export const INTRO_SCRIPT = `try{if(sessionStorage.getItem("${INTRO_SEEN_KEY}")==="true"||matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.dataset.intro="skip"}catch(e){document.documentElement.dataset.intro="skip"}`;
