"use client";
import { useEffect } from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";

export default function SmoothScroll({ children }) {
  useEffect(() => {
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    let scroll;
    const setup = () => {
      scroll?.destroy();
      scroll = preference.matches
        ? null
        : new Lenis({
            autoRaf: true,
            duration: 1.05,
            anchors: true,
            prevent: (el) => el.tagName === "DIALOG",
          });
    };
    setup();
    preference.addEventListener("change", setup);
    return () => {
      preference.removeEventListener("change", setup);
      scroll?.destroy();
    };
  }, []);
  return children;
}
