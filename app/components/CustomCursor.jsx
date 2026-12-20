"use client";
import { useEffect } from "react";
export default function CustomCursor() {
  useEffect(() => {
    const media = matchMedia(
      "(hover:hover) and (prefers-reduced-motion:no-preference)",
    );
    function point(event) {
      const box = event.target.closest(".skill,.chat");
      if (!box || !media.matches) return;
      const rect = box.getBoundingClientRect();
      box.style.setProperty("--x", event.clientX - rect.left + "px");
      box.style.setProperty("--y", event.clientY - rect.top + "px");
    }
    document.addEventListener("pointermove", point);
    return () => document.removeEventListener("pointermove", point);
  }, []);
  return null;
}
