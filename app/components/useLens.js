import { useEffect } from "react";

// Horizontal position of the glasses at each eighth turn in the original clip.
const track = [0.5, 0.572, 0.59, 0.568, 0.5, 0.431, 0.402, 0.427, 0.5];
export function useLens(hero, video, stop, reduce, clean) {
  useEffect(() => {
    const root = hero.current,
      clip = video.current;
    const title = root.querySelector(".heroText");
    let frame = 0,
      active = false;
    function paint() {
      frame = 0;
      const rect = root.getBoundingClientRect();
      const ratio = Math.max(1, (innerHeight * 1.778) / innerWidth);
      const p =
        reduce || clean
          ? 0
          : Math.max(
              0,
              Math.min(1, -rect.top / Math.max(1, rect.height - innerHeight)),
            );
      // Once the city covers the film, stop decoding until the return trip.
      if (p >= 0.74 || stop || document.hidden) {
        if (!clip.paused) clip.pause();
      } else if (clip.paused) clip.play().catch(() => {});
      const time = (clip.currentTime / clip.duration || 0) * 8;
      const i = Math.min(7, Math.floor(time));
      const x = track[i] + (track[i + 1] - track[i]) * (time - i);
      clip.style.transformOrigin =
        50 +
        (x - 0.5) * 100 * ratio +
        "% " +
        (innerWidth <= 760 ? "30%" : "36%");
      clip.style.transform = "scale(" + (1 + 2.5 * p ** 3) + ")";
      clip.style.opacity = Math.max(0, Math.min(1, (0.74 - p) * 4));
      title.style.opacity = Math.max(0, 1 - p * 2.5);
      title.toggleAttribute("inert", clean || p > 0.57);
    }
    function update() {
      if (active && !frame) frame = requestAnimationFrame(paint);
    }
    function sync() {
      if (!active || document.hidden) clip.pause();
      update();
    }
    const observer = new IntersectionObserver(([entry]) => {
      active = entry.isIntersecting;
      sync();
    });
    observer.observe(root);
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    document.addEventListener("visibilitychange", sync);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
      document.removeEventListener("visibilitychange", sync);
    };
  }, [hero, video, stop, reduce, clean]);
}
