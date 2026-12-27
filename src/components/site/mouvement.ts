import { useEffect, useLayoutEffect, useSyncExternalStore } from "react";

const query = "(prefers-reduced-motion: no-preference)";
const subscribe = (cb: () => void) => {
  const m = window.matchMedia?.(query);
  m?.addEventListener("change", cb);
  return () => m?.removeEventListener("change", cb);
};

/** False when the visitor asked their device for less motion: pages then show their final state. */
export const useMouvement = () => useSyncExternalStore(subscribe, () => Boolean(window.matchMedia?.(query).matches));

/** Everything driven by the scroll position. `data-epingle` marks a tall section with a pinned scene inside. */
const SELECTOR = ".revele, .cadre, .bande, .etapes, .titre, .phrase, .hero-photo, .signature, [data-epingle]";
const clamp = (n: number) => Math.min(1, Math.max(0, n));

interface Item { el: HTMLElement; p: number; t: number; start: boolean }

/**
 * Writes two numbers from 0 to 1 on each animated element, and lets CSS do the rest:
 * --p: arrival on screen (or progress through a pinned section), --t: whole crossing of the screen.
 * Values ease towards their target, so wheel steps stay smooth. Works in every browser, unlike CSS scroll timelines.
 */
export const useDefilement = (active: boolean, page: string) => {
  useLayoutEffect(() => {
    document.documentElement.classList.toggle("mouvement", active);
    return () => document.documentElement.classList.remove("mouvement");
  }, [active]);

  useEffect(() => {
    if (!active) return;
    const visible = new Set<Item>();
    const items = new Map<Element, Item>();
    let frame = 0;

    const tick = () => {
      frame = 0;
      const vh = window.innerHeight;
      const atEnd = window.scrollY + vh >= document.documentElement.scrollHeight - 2;
      let moving = false;
      const reads = [...visible].map((it) => ({ it, r: it.el.getBoundingClientRect() }));
      for (const { it, r } of reads) {
        const pinned = it.el.dataset.epingle !== undefined;
        // Usual arrival: complete once the top of the element has climbed 38 % of the screen.
        let p = pinned ? clamp(-r.top / Math.max(1, r.height - vh)) : clamp((vh - r.top) / (vh * 0.38));
        if (it.el.dataset.long !== undefined) p = clamp((vh - r.top) / (vh * 0.75));
        if (atEnd && !pinned && r.top < vh) p = 1;
        const t = clamp((vh - r.top) / (vh + r.height));
        const ease = (from: number, to: number) => (it.start || Math.abs(to - from) < 0.0008 ? to : from + (to - from) * 0.16);
        const np = ease(it.p, p);
        const nt = ease(it.t, t);
        if (np !== p || nt !== t) moving = true;
        if (np !== it.p || it.start) it.el.style.setProperty("--p", np.toFixed(4));
        if (nt !== it.t || it.start) it.el.style.setProperty("--t", nt.toFixed(4));
        if (p > 0.3) it.el.dataset.vu = "";
        it.p = np; it.t = nt; it.start = false;
      }
      if (moving) frame = requestAnimationFrame(tick);
    };
    const wake = () => { if (!frame) frame = requestAnimationFrame(tick); };

    const seen = new IntersectionObserver((entries) => {
      for (const e of entries) {
        const it = items.get(e.target);
        if (!it) continue;
        if (e.isIntersecting) { it.start = true; visible.add(it); }
        else {
          // Left the screen: settle on the final or initial state.
          visible.delete(it);
          const past = e.boundingClientRect.top < 0 ? "1" : "0";
          it.el.style.setProperty("--p", past);
          it.el.style.setProperty("--t", past);
          if (past === "1") it.el.dataset.vu = "";
        }
      }
      wake();
    }, { rootMargin: "2% 0px" });

    const collect = () => {
      for (const [el] of items) if (!el.isConnected) { const it = items.get(el); if (it) visible.delete(it); items.delete(el); seen.unobserve(el); }
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (items.has(el)) return;
        items.set(el, { el, p: 0, t: 0, start: true });
        seen.observe(el);
      });
    };
    collect();
    const changes = new MutationObserver(collect);
    changes.observe(document.getElementById("root") ?? document.body, { childList: true, subtree: true });
    window.addEventListener("scroll", wake, { passive: true });
    window.addEventListener("resize", wake);
    return () => {
      cancelAnimationFrame(frame);
      seen.disconnect();
      changes.disconnect();
      window.removeEventListener("scroll", wake);
      window.removeEventListener("resize", wake);
    };
  }, [active, page]);
};
