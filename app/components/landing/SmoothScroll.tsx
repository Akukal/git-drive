"use client";

import { useEffect } from "react";

function canAncestorScroll(target: EventTarget | null, deltaY: number): boolean {
  let el = target instanceof HTMLElement ? target : null;
  while (el && el !== document.body && el !== document.documentElement) {
    const style = window.getComputedStyle(el);
    const overflowY = style.overflowY;
    const isScrollable =
      (overflowY === "auto" || overflowY === "scroll") &&
      el.scrollHeight > el.clientHeight;
    if (isScrollable) {
      const atTop = el.scrollTop <= 0 && deltaY < 0;
      const atBottom =
        el.scrollTop + el.clientHeight >= el.scrollHeight - 1 && deltaY > 0;
      if (!atTop && !atBottom) return true;
    }
    el = el.parentElement;
  }
  return false;
}

export function SmoothScroll() {
  useEffect(() => {
    let currentY = window.scrollY;
    let targetY = window.scrollY;
    let frameId = 0;
    let animating = false;

    const maxScroll = () =>
      Math.max(0, document.documentElement.scrollHeight - window.innerHeight);

    const tick = () => {
      const diff = targetY - currentY;
      if (Math.abs(diff) < 0.4) {
        currentY = targetY;
        window.scrollTo({ top: currentY, behavior: "instant" });
        animating = false;
        return;
      }

      currentY += diff * 0.12;
      window.scrollTo({ top: currentY, behavior: "instant" });
      frameId = requestAnimationFrame(tick);
    };

    const start = () => {
      if (!animating) {
        animating = true;
        currentY = window.scrollY;
        frameId = requestAnimationFrame(tick);
      }
    };

    const onWheel = (event: WheelEvent) => {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      if (canAncestorScroll(event.target, event.deltaY)) return;

      event.preventDefault();
      const multiplier =
        event.deltaMode === 1 ? 36 : event.deltaMode === 2 ? window.innerHeight : 1;
      targetY = Math.min(
        maxScroll(),
        Math.max(0, targetY + event.deltaY * multiplier),
      );
      start();
    };

    const onScroll = () => {
      if (!animating) {
        currentY = window.scrollY;
        targetY = window.scrollY;
      }
    };

    const onAnchorClick = (event: MouseEvent) => {
      const anchor =
        event.target instanceof Element
          ? event.target.closest('a[href^="#"]')
          : null;
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;
      const targetEl = document.querySelector(href);
      if (!targetEl) return;

      event.preventDefault();
      const top =
        targetEl.getBoundingClientRect().top + window.scrollY - 84;
      targetY = Math.min(maxScroll(), Math.max(0, top));
      start();
      history.replaceState(null, "", href);
    };

    window.addEventListener("wheel", onWheel, { passive: false });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("click", onAnchorClick);

    return () => {
      cancelAnimationFrame(frameId);
      window.removeEventListener("wheel", onWheel);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("click", onAnchorClick);
    };
  }, []);

  return null;
}
