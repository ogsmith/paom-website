"use client";
import { useEffect } from "react";
import { usePathname } from "next/navigation";

const TARGETS = "[data-reveal], .card, .tile, .post, .newsitem, .board-card, .arc, .event, section .head, .panel, .price-card, .linkcard";

/**
 * Fades content up as it scrolls into view. Content is only hidden once this script runs
 * (html.reveal-on), so pages still show everything without JavaScript or with reduced motion.
 */
export function Reveal() {
  const path = usePathname();
  useEffect(() => {
    if (path.startsWith("/admin")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !("IntersectionObserver" in window)) return;
    const root = document.documentElement;
    const els = Array.from(document.querySelectorAll<HTMLElement>(`main ${TARGETS.split(", ").join(", main ")}`)).filter((el) => !el.closest(".admin") && !el.classList.contains("in"));
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add("in");
        io.unobserve(e.target);
      }),
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    els.forEach((el) => {
      const sibs = el.parentElement ? Array.from(el.parentElement.children).filter((c) => c.matches(TARGETS)) : [];
      el.style.setProperty("--d", `${Math.min(sibs.indexOf(el), 5) * 70}ms`);
      el.classList.add("rv");
      const r = el.getBoundingClientRect();
      if (r.top < window.innerHeight && r.bottom > 0) el.classList.add("in");
      else io.observe(el);
    });
    root.classList.add("reveal-on");
    // If someone jumps down the page (End key, anchor link), show anything already scrolled past.
    let raf = 0;
    const sweep = () => {
      raf = 0;
      document.querySelectorAll<HTMLElement>(".rv:not(.in)").forEach((el) => {
        if (el.getBoundingClientRect().top < window.innerHeight) { el.classList.add("in"); io.unobserve(el); }
      });
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(sweep); };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { io.disconnect(); window.removeEventListener("scroll", onScroll); if (raf) cancelAnimationFrame(raf); };
  }, [path]);
  return null;
}
