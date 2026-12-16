"use client";

import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useGSAP } from "@gsap/react";

if (typeof window !== "undefined") {
  gsap.registerPlugin(ScrollTrigger, useGSAP);
}

export { gsap, ScrollTrigger, useGSAP };

/**
 * MotionPathPlugin is only needed by two below-the-fold animations (the
 * plane and the network map dots), so it loads on demand — registered once.
 */
let motionPath: Promise<void> | null = null;
let motionPathReady = false;
export function loadMotionPath() {
  motionPath ??= import("gsap/MotionPathPlugin").then(({ MotionPathPlugin }) => {
    gsap.registerPlugin(MotionPathPlugin);
    motionPathReady = true;
  });
  return motionPath;
}
export const isMotionPathReady = () => motionPathReady;

/** Shared motion language — keep every section on the same rhythm. */
export const EASE = {
  out: "power3.out",
  inOut: "power3.inOut",
  soft: "power2.out",
} as const;

export const DURATION = {
  fast: 0.4,
  base: 0.8,
  slow: 1.2,
} as const;

/** Stagger rhythm shared by the hero and section headings. */
export const STAGGER = {
  lines: 0.12,
  words: 0.045,
  items: 0.1,
} as const;

/** gsap.matchMedia conditions used across sections. */
export const MOTION_QUERIES = {
  motion: "(prefers-reduced-motion: no-preference)",
  reduced: "(prefers-reduced-motion: reduce)",
} as const;

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia(MOTION_QUERIES.reduced).matches;
}

const REVEAL_START = "top 80%";

/** ScrollTriggers waiting to be created in one batch (see onFirstEnter). */
let pending: (() => void)[] = [];
function flushPending() {
  const batch = pending;
  pending = [];
  batch.forEach((create) => create());
}

/**
 * Runs `build` once, the first time `trigger` reaches `start` (also when the
 * page loads already scrolled past it).
 *
 * Why not a tween with a scrollTrigger: such a tween renders its "from" state
 * at creation, and GSAP reads computed styles for every target while doing so.
 * With dozens of reveals on the page that meant hundreds of forced style and
 * layout passes during hydration: seconds of main-thread work on a phone.
 * Building the tween on enter spreads that work out and off the critical path.
 *
 * The ScrollTrigger itself is created in a batch on the next frame: a new
 * ScrollTrigger measures the layout right away, and every section sets up its
 * animations in the same commit, so creating them one by one between other
 * style writes forced a fresh layout for each. Batched, the browser lays out
 * once. The trigger still joins the caller's gsap context (useGSAP /
 * matchMedia), so it is killed with it.
 */
export function onFirstEnter(trigger: Element, build: () => void, start: string = REVEAL_START) {
  const ctx = gsap.context();
  pending.push(() => {
    if (ctx?.isReverted) return; // section unmounted (or motion turned off) before the flush
    let done = false;
    const go = (self: ScrollTrigger) => {
      if (done) return;
      done = true;
      build();
      self.kill();
    };
    const create = () => ScrollTrigger.create({ trigger, start, onEnter: go, onEnterBack: go, onLeave: go });
    if (ctx) ctx.add(create);
    else create();
  });
  if (pending.length === 1) requestAnimationFrame(flushPending);
}

/**
 * Resolves targets to elements now. Selector text is looked up inside the
 * trigger's section: the tween is built later, in a callback, outside the
 * useGSAP scope that would otherwise scope it.
 */
function resolve(targets: gsap.TweenTarget, trigger: Element): Element[] {
  if (typeof targets === "string") {
    const root = trigger.closest("section") ?? document;
    return Array.from(root.querySelectorAll(targets));
  }
  return gsap.utils.toArray<Element>(targets);
}

/**
 * Hides targets until they are revealed by giving them [data-reveal], which
 * globals.css hides only while motion is allowed: an attribute write, no style
 * reads (no forced reflow), and reduced-motion users still see everything.
 */
function preHide(els: Element[]) {
  for (const el of els) if (!el.hasAttribute("data-reveal")) el.setAttribute("data-reveal", "");
}

/**
 * Reveals animate `opacity` (never `autoAlpha`/visibility) so content stays
 * in the accessibility tree before it is revealed.
 *
 * Fade-and-rise reveal for any set of elements when they enter the
 * viewport. Call inside useGSAP so cleanup is automatic.
 */
export function revealOnScroll(
  targets: gsap.TweenTarget,
  trigger: Element,
  vars: gsap.TweenVars = {},
  distance = 32,
) {
  const els = resolve(targets, trigger);
  if (!els.length) return;
  preHide(els);
  return onFirstEnter(trigger, () =>
    gsap.fromTo(
      els,
      { opacity: 0, y: distance },
      { opacity: 1, y: 0, duration: DURATION.base, ease: EASE.out, stagger: 0.08, ...vars },
    ),
  );
}

/**
 * Reveals a <SectionHeading reveal /> inside `scope` when `trigger` enters:
 * eyebrow → title words (clipped slide-up, hero rhythm) → subtitle.
 * Call inside a gsap.matchMedia motion block in useGSAP.
 */
export function revealHeading(scope: Element, trigger: Element = scope) {
  const q = gsap.utils.selector(scope);
  // Only tween parts that exist (not every heading has an eyebrow/subtitle).
  // All of them carry data-reveal, so CSS keeps them hidden until then.
  const eyebrow = q("[data-heading-eyebrow]");
  const title = q("[data-heading-title]");
  const words = q("[data-heading-word]");
  const sub = q("[data-heading-sub]");
  return onFirstEnter(trigger, () => {
    const tl = gsap.timeline({ defaults: { ease: EASE.out } });
    if (eyebrow.length) tl.fromTo(eyebrow, { opacity: 0, y: 14 }, { opacity: 1, y: 0, duration: 0.6 }, 0);
    if (title.length) tl.set(title, { opacity: 1 }, 0.05);
    if (words.length) tl.fromTo(words, { yPercent: 115 }, { yPercent: 0, duration: 1.1, stagger: STAGGER.words }, 0.05);
    if (sub.length) tl.fromTo(sub, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.8 }, 0.45);
  });
}

/** Card/panel entrance: scale from 0.96 + fade when it enters the viewport. */
export function scaleIn(
  target: gsap.TweenTarget,
  trigger: Element,
  vars: gsap.TweenVars = {},
  from: gsap.TweenVars = {},
) {
  const els = resolve(target, trigger);
  if (!els.length) return;
  preHide(els);
  return onFirstEnter(trigger, () =>
    gsap.fromTo(
      els,
      { opacity: 0, scale: 0.96, y: 24, ...from },
      { opacity: 1, scale: 1, y: 0, duration: DURATION.slow, ease: EASE.out, ...vars },
    ),
  );
}

/** Rows/lines wipe up from the bottom (clip-path) with a stagger on enter. */
export function revealClip(targets: gsap.TweenTarget, trigger: Element, vars: gsap.TweenVars = {}) {
  const els = resolve(targets, trigger);
  if (!els.length) return;
  preHide(els);
  return onFirstEnter(trigger, () =>
    gsap.fromTo(
      els,
      { clipPath: "inset(100% 0% 0% 0%)", y: 24, opacity: 0 },
      {
        clipPath: "inset(0% 0% 0% 0%)",
        y: 0,
        opacity: 1,
        duration: 1,
        ease: EASE.out,
        stagger: STAGGER.items,
        ...vars,
      },
    ),
  );
}
