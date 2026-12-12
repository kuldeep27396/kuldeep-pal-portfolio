import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";

/**
 * One instance lives above the routes (see App), so it survives every page change:
 * - a new page starts at the top;
 * - a hash link (`/#contact`) lands on its section below the fixed header — jumping
 *   when the page itself changed, gliding when only the hash did;
 * - a load or reload without a hash keeps the browser's restored position.
 */
export const ScrollManager = () => {
  const { pathname, hash, key } = useLocation();
  const last = useRef<{ pathname: string; key: string } | null>(null);

  useEffect(() => {
    const previous = last.current;
    last.current = { pathname, key };

    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (!target) return;
      const samePage = previous?.pathname === pathname;
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      target.scrollIntoView({ block: "start", behavior: samePage && !reduceMotion ? "smooth" : "instant" });
      return;
    }

    if (previous) window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    // `key` changes even when the same link is pressed twice, so the section is re-found
  }, [pathname, hash, key]);

  return null;
};
