"use client";
import { useRef, useEffect } from "react";
import { Mark } from "./Navbar";

export default function Hero3D({ paused }) {
  const scene = useRef(null);
  useEffect(() => {
    const canvas = scene.current,
      ctx = canvas.getContext("2d");
    if (!ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let x = 0,
      y = 0,
      tx = 0,
      ty = 0,
      frame,
      last = -100,
      visible = false;
    const tau = Math.PI * 2,
      { cos, sin } = Math;
    // Project a twisted toroidal bundle of filaments with a rotating cross section.
    const points = Array.from({ length: 211 }, (_, j) => {
      const a = (tau * j) / 210;
      return [cos(a), sin(a), cos(3 * a), sin(3 * a), sin(2 * a), cos(2 * a)];
    });
    const nodes = Array.from({ length: 108 }, () => [
      Math.random() * 600 - 300,
      Math.random() * 600 - 300,
      Math.random() * 100,
    ]);
    function draw(ms) {
      const t = paused || motion.matches ? 0 : ms * 0.00032;
      x += (tx - x) * 0.09;
      y += (ty - y) * 0.09;
      const light = document.documentElement.dataset.theme === "light";
      const color = light ? "149,85,5" : "255,191,86";
      ctx.clearRect(-300, -300, 600, 600);
      ctx.globalCompositeOperation = light ? "source-over" : "lighter";
      ctx.fillStyle = "rgb(" + color + ")";
      ctx.strokeStyle = ctx.fillStyle;
      for (const [i, [a, b, c]] of nodes.entries()) {
        const px = a + cos(t + c) * 7 + x * c * 0.4,
          py = b + sin(t + c) * 7 + y * c * 0.4;
        ctx.globalAlpha = 0.25 + 0.23 * sin(c + t);
        ctx.beginPath();
        ctx.arc(px, py, 0.6 + c * 0.009, 0, tau);
        ctx.fill();
        ctx.globalAlpha = 0.17;
        ctx.lineWidth = 0.65;
        ctx.beginPath();
        for (let j = 0; j < i; j++) {
          const [u, v, w] = nodes[j],
            dx = u + cos(t + w) * 7 + x * w * 0.4,
            dy = v + sin(t + w) * 7 + y * w * 0.4;
          if ((px - dx) ** 2 + (py - dy) ** 2 < 4300) {
            ctx.moveTo(px, py);
            ctx.lineTo(dx, dy);
          }
        }
        ctx.stroke();
      }
      const tilt = 0.38 + y * 0.38 + 0.14 * sin(t),
        turn = x * 0.48 - 0.22;
      for (let k = 0; k < 84; k++) {
        const phase = t + k * 0.024 + (Math.floor(k / 28) * tau) / 3,
          cp = cos(phase),
          sp = sin(phase);
        const thick = 42 + 14 * cos(k * 0.225);
        ctx.lineWidth = k % 14 === 0 ? 1.35 : 0.64;
        ctx.globalAlpha = k % 14 === 0 ? 0.66 : 0.22;
        ctx.beginPath();
        for (const [u, v, a, b, c, d] of points) {
          const r =
            180 + thick * (a * cp - b * sp) + 14 * (c * cos(t) + d * sin(t));
          const z = thick * (b * cp + a * sp) + 32 * b;
          const Y = r * v * cos(tilt) - z * sin(tilt),
            Z = r * v * sin(tilt) + z * cos(tilt);
          const X = r * u * cos(turn) + Z * sin(turn),
            p = 800 / (800 - Z * cos(turn) + r * u * sin(turn));
          ctx.lineTo(X * p, Y * p);
        }
        ctx.closePath();
        ctx.stroke();
      }
      ctx.globalAlpha = 1;
    }
    function loop(ms) {
      if (ms - last > 32) {
        draw(ms);
        last = ms;
      }
      if (visible && !motion.matches && !paused)
        frame = requestAnimationFrame(loop);
    }
    function restart() {
      cancelAnimationFrame(frame);
      if (visible) {
        last = -100;
        frame = requestAnimationFrame(loop);
      }
    }
    function move(e) {
      const b = canvas.getBoundingClientRect();
      tx = Math.max(-1, Math.min(1, ((e.clientX - b.left) / b.width) * 2 - 1));
      ty = Math.max(-1, Math.min(1, ((e.clientY - b.top) / b.height) * 2 - 1));
    }
    const resize = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.min(
        1350,
        Math.ceil(canvas.clientWidth * devicePixelRatio),
      );
      ctx.setTransform(
        canvas.width / 600,
        0,
        0,
        canvas.width / 600,
        canvas.width / 2,
        canvas.width / 2,
      );
      restart();
    });
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      restart();
    });
    const colors = new MutationObserver(restart);
    resize.observe(canvas);
    observer.observe(canvas);
    colors.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    window.addEventListener("pointermove", move);
    motion.addEventListener("change", restart);
    return () => {
      visible = false;
      cancelAnimationFrame(frame);
      resize.disconnect();
      observer.disconnect();
      colors.disconnect();
      window.removeEventListener("pointermove", move);
      motion.removeEventListener("change", restart);
    };
  }, [paused]);
  return (
    <div className="scene" aria-hidden="true">
      <canvas ref={scene} />
      <Mark />
    </div>
  );
}
