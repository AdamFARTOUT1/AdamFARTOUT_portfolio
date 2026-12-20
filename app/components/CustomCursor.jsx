"use client";
import { useEffect, useRef } from "react";
import { motion, useSpring } from "framer-motion";

export default function CustomCursor() {
  const trail = useRef(null);
  const x = useSpring(-80, { stiffness: 450, damping: 33 }),
    y = useSpring(-80, { stiffness: 450, damping: 33 });
  useEffect(() => {
    const media = matchMedia(
      "(hover:hover) and (prefers-reduced-motion:no-preference)",
    );
    function point(event) {
      if (!media.matches) return;
      x.set(event.clientX);
      y.set(event.clientY);
      trail.current.style.opacity = 1;
      trail.current.classList.toggle(
        "over",
        !!event.target.closest("a,button,summary"),
      );
      const box = event.target.closest(".skill,.chat");
      if (!box) return;
      const rect = box.getBoundingClientRect();
      box.style.setProperty("--x", event.clientX - rect.left + "px");
      box.style.setProperty("--y", event.clientY - rect.top + "px");
    }
    function leave() {
      trail.current.style.opacity = 0;
    }
    document.addEventListener("pointermove", point);
    document.addEventListener("mouseleave", leave);
    return () => {
      document.removeEventListener("pointermove", point);
      document.removeEventListener("mouseleave", leave);
    };
  }, [x, y]);
  return (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      ref={trail}
      className="trail"
    />
  );
}
