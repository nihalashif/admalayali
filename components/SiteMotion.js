"use client";
import { useEffect } from "react";

// Elements that fade up as they enter the screen. Siblings are staggered.
const REVEAL = [
  ".dm-brands-heading", ".dm-brands-viewport",
  ".dm-cert-heading", ".dm-cert-viewport",
  ".dm-journey-head", ".dm-journey-item",
  ".dm-contact-cta",
  ".dm-knowledge-header", ".dm-knowledge-feature", ".dm-benefits-header",
  ".dm-awards-grid", ".dm-knowledge-strategy > *", ".dm-tool-card",
  ".dm-services-header", ".dm-service-card", ".dm-services-bottom",
  ".dm-faq-final__header", ".dm-faq-final__intro", ".dm-faq-final__item",
  ".dm-final-cta__content > *",
  ".dm-footer__intro", ".dm-footer__column",
].join(",");

const EASE = "cubic-bezier(.2,.7,.2,1)";

function setupReveal() {
  const els = [...document.querySelectorAll(REVEAL)].filter((el) => !el.dataset.shown);
  const io = new IntersectionObserver(
    (entries) => {
      const seen = new Map(); // parent -> how many of its children are appearing now
      entries.forEach(({ target, isIntersecting, boundingClientRect }) => {
        // Also show anything already scrolled past, e.g. after a menu jump
        if (!isIntersecting && boundingClientRect.top > 0) return;
        io.unobserve(target);
        target.dataset.shown = "1";
        target.classList.remove("sm-wait");
        if (!isIntersecting) return;
        const n = seen.get(target.parentElement) || 0;
        seen.set(target.parentElement, n + 1);
        target.animate(
          [{ opacity: 0, transform: "translateY(26px)" }, { opacity: 1, transform: "none" }],
          { duration: 650, delay: Math.min(n, 6) * 70, easing: EASE, fill: "backwards" }
        );
      });
    },
    { rootMargin: "0px 0px -8% 0px" }
  );
  els.forEach((el) => {
    el.classList.add("sm-wait");
    io.observe(el);
  });
  return () => {
    io.disconnect();
    els.forEach((el) => el.classList.remove("sm-wait"));
  };
}

// Looping strips: drag or swipe to move them, arrows glide one card
function setupMarquee(viewport, track, signal) {
  const anim = track.getAnimations()[0];
  const glide = (px) => {
    const { duration: total, direction } = anim.effect.getTiming();
    const shift = (px / (track.scrollWidth / 2)) * total * (direction === "reverse" ? -1 : 1);
    return (from) => (((from + shift) % total) + total) % total;
  };

  let frame = 0;
  const slide = (direction) => {
    const card = track.firstElementChild;
    const step = direction * (card.offsetWidth + parseFloat(getComputedStyle(card).marginRight));
    if (!anim) return viewport.scrollBy({ left: step });
    cancelAnimationFrame(frame);
    const from = anim.currentTime;
    const start = performance.now();
    const tick = (now) => {
      const t = Math.min(1, Math.max(0, (now - start) / 500));
      anim.currentTime = glide(step * (1 - (1 - t) ** 3))(from);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
  };
  const section = viewport.parentElement;
  section.querySelector(".dm-cert-prev")?.addEventListener("click", () => slide(-1), { signal });
  section.querySelector(".dm-cert-next")?.addEventListener("click", () => slide(1), { signal });

  if (!anim) return;
  let drag = null;
  viewport.addEventListener("pointerdown", (e) => {
    if (e.button) return;
    cancelAnimationFrame(frame);
    drag = { x: e.clientX, from: anim.currentTime, moved: false };
  }, { signal });
  viewport.addEventListener("pointermove", (e) => {
    if (!drag) return;
    const dx = e.clientX - drag.x;
    if (!drag.moved) {
      if (Math.abs(dx) < 6) return;
      drag.moved = true;
      drag.from = anim.currentTime;
      drag.x = e.clientX;
      viewport.setPointerCapture(e.pointerId);
      viewport.classList.add("sm-paused", "sm-dragging");
      return;
    }
    anim.currentTime = glide(-dx)(drag.from);
  }, { signal });
  const end = () => {
    if (drag?.moved) viewport.classList.remove("sm-paused", "sm-dragging");
    drag = null;
  };
  ["pointerup", "pointercancel", "pointerleave"].forEach((t) => viewport.addEventListener(t, end, { signal }));
  viewport.addEventListener("dragstart", (e) => e.preventDefault(), { signal });
}

// Endless animations only run while their section is on screen
function setupPausing() {
  const io = new IntersectionObserver((entries) =>
    entries.forEach((e) => e.target.classList.toggle("sm-paused", !e.isIntersecting))
  );
  document.querySelectorAll(".dm-brands-section, .dm-cert-slider, .dm-journey, .dm-final-cta").forEach((el) => io.observe(el));
  return () => io.disconnect();
}

// Underline the menu link of the section being read
function setupActiveLink() {
  const links = new Map();
  document.querySelectorAll('#dmPrimaryNavigation a[href^="#"]').forEach((a) => {
    const target = document.querySelector(a.getAttribute("href"));
    if (target) links.set(target, a);
  });
  const io = new IntersectionObserver(
    (entries) => entries.forEach((e) => links.get(e.target).classList.toggle("dm-current", e.isIntersecting)),
    { rootMargin: "-45% 0px -54% 0px" }
  );
  links.forEach((_, target) => io.observe(target));
  return () => io.disconnect();
}

export default function SiteMotion() {
  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const events = new AbortController();
    document.querySelectorAll(".dm-brands-viewport, .dm-cert-viewport").forEach((v) =>
      setupMarquee(v, v.firstElementChild, events.signal)
    );
    const cleanups = [setupPausing(), setupActiveLink()];
    if (!reduced) cleanups.push(setupReveal());
    return () => {
      events.abort();
      cleanups.forEach((fn) => fn());
    };
  }, []);
  return null;
}
