import { useEffect } from "react";

// Horizontal position of the glasses in the original clip at each eighth turn.
const track = [0.5, 0.572, 0.59, 0.568, 0.5, 0.431, 0.402, 0.427, 0.5];
const clamp = (a, min = 0, max = 1) => Math.max(min, Math.min(max, a));

export function useLens(hero, video, stop, reduce, clean, state) {
  // Static preview servers without byte ranges can still scrub this short clip.
  useEffect(() => {
    const v = video.current;
    const source = v.src;
    const abort = new AbortController();
    let objectURL;
    async function ensureSeekable() {
      if (v.seekable.length && v.seekable.end(v.seekable.length - 1) > 0)
        return;
      try {
        const response = await fetch(source, {
          signal: abort.signal,
          cache: "force-cache",
        });
        if (!response.ok) return;
        const clip = await response.blob();
        if (abort.signal.aborted) return;
        objectURL = URL.createObjectURL(clip);
        v.setAttribute("src", objectURL);
      } catch {
        /* The original video remains available for normal playback. */
      }
    }
    if (v.readyState >= 2) ensureSeekable();
    else v.addEventListener("loadeddata", ensureSeekable, { once: true });
    return () => {
      abort.abort();
      v.removeEventListener("loadeddata", ensureSeekable);
      if (objectURL) {
        v.setAttribute("src", source);
        URL.revokeObjectURL(objectURL);
      }
    };
  }, [video]);
  useEffect(() => {
    const root = hero.current,
      v = video.current;
    const frame = root.querySelector(".frame"),
      canvas = root.querySelector("canvas"),
      ctx = canvas.getContext("2d");
    let raf,
      visible = false,
      progress = 0,
      last = 0,
      scrollUntil = 0,
      drag = null,
      aim = 0.5,
      pointer = 0.5,
      target = 0,
      dots = [],
      w,
      h,
      start = performance.now();
    if (state === "game") {
      v.pause();
      return;
    }
    const scan = state === "scan";
    const title = root.querySelector(".titleLink");
    title.inert = clean;
    function measure() {
      w = frame.clientWidth;
      h = frame.clientHeight;
      canvas.width = w;
      canvas.height = h;
      // Sample the actual title silhouette for the entrance and scatter.
      const base = frame.getBoundingClientRect();
      ctx.fillStyle = "white";
      for (const span of root.querySelectorAll("h1 span")) {
        const box = span.getBoundingClientRect();
        const size = parseFloat(getComputedStyle(span).fontSize);
        ctx.font = "900 " + size + 'px "Outfit Variable",sans-serif';
        ctx.letterSpacing = -size * 0.055 + "px";
        ctx.textAlign = "center";
        ctx.fillText(
          span.textContent,
          box.x - base.x + box.width / 2,
          box.y - base.y + size * 0.82,
        );
      }
      const data = ctx.getImageData(0, 0, w, h).data;
      dots = [];
      for (let n = 0; n < 19000; n++) {
        const x = Math.floor(Math.random() * w),
          y = Math.floor(Math.random() * h);
        if (data[(y * w + x) * 4 + 3] > 120)
          dots.push([
            x,
            y,
            Math.random() - 0.5,
            Math.random(),
            Math.random() * 1.9 + 0.5,
          ]);
      }
      ctx.clearRect(0, 0, w, h);
      update();
    }
    function update() {
      const rect = root.getBoundingClientRect();
      const before = progress;
      progress =
        reduce || clean ? 0 : clamp(-rect.top / Math.max(1, rect.height - h));
      if (progress !== before) {
        scrollUntil = performance.now() + 95;
        aim = 0.5;
        title.inert = clean || progress > 0.57;
      }
      if (visible && !raf) raf = requestAnimationFrame(tick);
    }
    function down(e) {
      if (
        !visible ||
        stop ||
        reduce ||
        clean ||
        scan ||
        e.button !== 0 ||
        !e.isPrimary ||
        e.target.closest("a,button")
      )
        return;
      drag = {
        id: e.pointerId,
        x: e.clientX,
        time: v.currentTime,
        moved: false,
      };
      frame.setPointerCapture(e.pointerId);
    }
    function point(e) {
      if (stop || clean || reduce || !visible || scan) return;
      if (drag && e.pointerId === drag.id) {
        if (Math.abs(e.clientX - drag.x) > 5) {
          drag.moved = true;
          frame.classList.add("scrubbing");
        }
        if (drag.moved && Number.isFinite(v.duration)) {
          target =
            (drag.time + ((e.clientX - drag.x) / w) * v.duration + v.duration) %
            v.duration;
        }
      } else if (!progress && e.pointerType === "mouse") {
        aim = clamp(e.clientX / w);
      }
    }
    function leave() {
      aim = 0.5;
    }
    function release(e) {
      if (e.pointerId !== drag?.id) return;
      drag = null;
      frame.classList.remove("scrubbing");
    }
    function tick(now) {
      raf = 0;
      if (!visible || state === "game") return;
      if (now - last < 32) {
        raf = requestAnimationFrame(tick);
        return;
      }
      last = now;
      const elapsed = (now - start) / 1000;
      // Normal pointer movement never interrupts decoding. Only direct
      // manipulation of the timeline or the glasses transition seeks.
      pointer += (aim - pointer) * 0.18;
      const pan = stop || reduce || clean || scan ? 0 : (pointer - 0.5) * -2.4;
      v.style.setProperty("--pan", pan.toFixed(3) + "%");
      v.style.setProperty(
        "--overscan",
        pan === 0 ? 0 : Math.min(0.03, Math.abs(pan) * 0.026).toFixed(4),
      );
      const seek =
        scan || (!stop && !clean && (drag?.moved || now < scrollUntil));
      const d = v.duration;
      if (seek || stop) {
        if (!v.paused) v.pause();
        if (seek && d > 0 && Number.isFinite(d) && !v.seeking) {
          if (scan) target = 0.01;
          else if (!drag?.moved) target = progress * (d - 0.05);
          if (
            v.seekable.length &&
            v.seekable.end(v.seekable.length - 1) >= target &&
            Math.abs(v.currentTime - target) > 0.03
          )
            v.currentTime = target;
        }
      } else if (v.paused && v.readyState > 1) v.play().catch(() => {});
      const sample = (v.currentTime / d || 0) * 8,
        i = Math.min(7, Math.floor(sample));
      const cx = clamp(
        0.5 +
          (track[i] + (track[i + 1] - track[i]) * (sample - i) - 0.5) *
            Math.max(1, (h * 1.778) / w),
        0.14,
        0.86,
      );
      const cy =
        w <= 760
          ? 0.3
          : clamp(0.42 - 0.055 * Math.max(1, w / 1.778 / h), 0.24, 0.4);
      const blend = scan ? clamp(elapsed / 0.96) : progress;
      root.style.setProperty("--lens-x", (cx * 100 + pan).toFixed(2) + "%");
      root.style.setProperty("--lens-y", cy * 100 + "%");
      root.style.setProperty(
        "--zoom",
        clean ? 1 : 1 + (scan ? 13 : 0.92) * blend ** 3,
      );
      root.style.setProperty("--scatter", scan ? clamp(blend * 2) : progress);
      ctx.clearRect(0, 0, w, h);
      if (!clean && !reduce && !stop) {
        const scatter = Math.max(
          scan ? clamp(blend * 2) : progress,
          clamp(1 - elapsed / 1.2),
        );
        ctx.fillStyle = "#ffda73";
        if (scatter > 0)
          for (const [x, y, a, b, r] of dots) {
            ctx.globalAlpha = Math.sin(scatter * Math.PI) * b;
            ctx.fillRect(
              x + a * scatter * w * 0.68,
              y - b * scatter * h * 0.58,
              r,
              r,
            );
          }
        for (let n = 1; n < 125; n++) {
          ctx.globalAlpha = 0.35 + 0.3 * Math.sin(now * 0.001 + n);
          const size = 1 + (n % 3) * 0.52;
          ctx.fillRect(
            ((n * 0.618) % 1) * w +
              Math.sin(n + now * 0.0005) * 17 +
              (pointer - 0.5) * (n % 60),
            h - ((n * 131 + now * 0.012) % h),
            size,
            size,
          );
        }
      }
      if (!stop || scan) raf = requestAnimationFrame(tick);
    }
    const observer = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      if (!visible || state === "game") {
        v.pause();
        cancelAnimationFrame(raf);
        raf = 0;
      } else update();
    });
    const size = new ResizeObserver(measure);
    size.observe(frame);
    observer.observe(root);
    window.addEventListener("scroll", update, { passive: true });
    frame.addEventListener("pointerdown", down);
    frame.addEventListener("pointermove", point);
    frame.addEventListener("pointerleave", leave);
    frame.addEventListener("lostpointercapture", release);
    document.fonts.addEventListener("loadingdone", measure);
    return () => {
      cancelAnimationFrame(raf);
      observer.disconnect();
      size.disconnect();
      window.removeEventListener("scroll", update);
      frame.removeEventListener("pointerdown", down);
      frame.removeEventListener("pointermove", point);
      frame.removeEventListener("pointerleave", leave);
      frame.removeEventListener("lostpointercapture", release);
      frame.classList.remove("scrubbing");
      document.fonts.removeEventListener("loadingdone", measure);
    };
  }, [hero, video, stop, reduce, clean, state]);
}
