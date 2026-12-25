"use client";
import { useEffect, useRef, useState } from "react";
import { Smartphone, RotateCcw, Gauge } from "lucide-react";
import { useLang } from "../components/Navbar";
import { route } from "./Tour";
import { road } from "./road";

const limit = (n, r) => Math.min(r, Math.max(-r, n));
export default function Ride({ paused, step, open }) {
  const l = useLang(),
    host = useRef(null),
    speed = useRef(null),
    km = useRef(null);
  const input = useRef({ yaw: 0, pitch: 0, lane: 0, paused: true });
  const [sensor, setSensor] = useState("off"),
    [failed, fail] = useState(false);
  useEffect(() => {
    Object.assign(input.current, { paused, step, open });
  }, [paused, step, open]);
  useEffect(() => {
    const el = host.current,
      c = input.current;
    let dispose, fallback;
    try {
      dispose = road(el, c, speed.current, km.current);
    } catch (error) {
      console.warn(error);
      fallback = requestAnimationFrame(() => fail(true));
    }
    const keys = new Set();
    function key(e) {
      if (e.type === "keyup") {
        keys.delete(e.code);
        return;
      }
      if (
        c.paused ||
        e.metaKey ||
        e.altKey ||
        e.ctrlKey ||
        e.target.matches("input,textarea,select")
      )
        return;
      if (
        ["KeyA", "KeyQ", "ArrowLeft", "KeyD", "ArrowRight"].includes(e.code)
      ) {
        e.preventDefault();
        keys.add(e.code);
      } else if (e.code === "KeyE" && !e.repeat) c.open(route[c.step][1]);
      else if (e.code === "Space" && !e.target.closest("button,a")) {
        e.preventDefault();
        window.scrollTo(0, window.scrollY);
      } else if (["KeyW", "KeyZ", "KeyS"].includes(e.code))
        window.scrollBy(0, e.code === "KeyS" ? -90 : 90);
    }
    function clear() {
      keys.clear();
      c.steer = 0;
    }
    function update(e) {
      key(e);
      const down = (...codes) => Number(codes.some((code) => keys.has(code)));
      c.steer = down("KeyD", "ArrowRight") - down("KeyA", "KeyQ", "ArrowLeft");
    }
    window.addEventListener("keydown", update);
    window.addEventListener("keyup", update);
    window.addEventListener("blur", clear);
    return () => {
      cancelAnimationFrame(fallback);
      dispose?.();
      window.removeEventListener("keydown", update);
      window.removeEventListener("keyup", update);
      window.removeEventListener("blur", clear);
    };
  }, []);
  async function tilt() {
    if (sensor === "on") {
      setSensor("off");
      return;
    }
    const orientation = window.DeviceOrientationEvent;
    if (!window.isSecureContext || !orientation) {
      setSensor("missing");
      return;
    }
    try {
      if (
        orientation.requestPermission &&
        (await orientation.requestPermission()) !== "granted"
      ) {
        setSensor("denied");
        return;
      }
      setSensor("on");
    } catch {
      setSensor("denied");
    }
  }
  useEffect(() => {
    if (sensor !== "on") return;
    const c = input.current;
    let start = null;
    const timer = setTimeout(() => setSensor("missing"), 3000);
    function orient(e) {
      if (e.beta == null || e.gamma == null) return;
      clearTimeout(timer);
      const angle = screen.orientation?.angle ?? window.orientation ?? 0;
      if (!start || start.angle !== angle)
        start = { a: e.alpha, b: e.beta, g: e.gamma, angle };
      const rad = (angle * Math.PI) / 180,
        dx = e.gamma - start.g,
        dy = e.beta - start.b;
      const heading =
        e.alpha == null || start.a == null
          ? 0
          : ((e.alpha - start.a + 540) % 360) - 180;
      c.yaw = limit(
        ((dx * Math.cos(rad) + dy * Math.sin(rad)) * 0.45 - heading) * 0.0175,
        1.35,
      );
      c.pitch = limit((dy * Math.cos(rad) - dx * Math.sin(rad)) * 0.008, 0.36);
    }
    window.addEventListener("deviceorientation", orient);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("deviceorientation", orient);
      c.yaw = c.pitch = 0;
    };
  }, [sensor]);
  const drag = useRef(null);
  return (
    <>
      <div
        ref={host}
        className="road"
        onPointerDown={(e) => {
          drag.current = [
            e.clientX,
            e.clientY,
            input.current.yaw,
            input.current.pitch,
          ];
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onLostPointerCapture={() => {
          drag.current = null;
        }}
        onPointerMove={(e) => {
          const c = input.current,
            d = drag.current;
          if (sensor === "on") return;
          if (d) {
            c.yaw = limit(d[2] + (d[0] - e.clientX) * 0.006, 2.9);
            c.pitch = limit(d[3] + (d[1] - e.clientY) * 0.003, 0.32);
          } else if (
            e.pointerType === "mouse" &&
            !matchMedia("(prefers-reduced-motion: reduce)").matches
          )
            c.yaw = (e.clientX / innerWidth - 0.5) * 0.32;
        }}
        onDoubleClick={() => {
          input.current.yaw = input.current.pitch = 0;
        }}
      ></div>
      {!failed && (
        <div className="tilt">
          <button onClick={tilt} aria-pressed={sensor === "on"}>
            <Smartphone size={16} /> {sensor === "on" ? "Gyro ✓" : "Gyro"}
          </button>
          <button
            aria-label={l ? "Recentrer" : "Recenter"}
            onClick={() => {
              setSensor("off");
              input.current.yaw = input.current.pitch = 0;
            }}
          >
            <RotateCcw size={15} />
          </button>
          {["missing", "denied"].includes(sensor) && (
            <p role="status">
              {sensor === "denied"
                ? l
                  ? "Accès refusé."
                  : "Access denied."
                : l
                  ? "Gyroscope indisponible."
                  : "Gyro unavailable."}{" "}
              {l
                ? "Glisse horizontalement pour regarder autour de toi."
                : "Swipe sideways to look around."}
            </p>
          )}
        </div>
      )}
      <div className="meter">
        <Gauge size={20} />
        <b ref={speed}>0</b> km/h <span ref={km}>0.0 / 16 km</span>
      </div>
      {failed && (
        <p className="noRoad">
          {l
            ? "3D indisponible. Défile pour explorer."
            : "3D unavailable. Scroll to explore."}
        </p>
      )}
    </>
  );
}
