"use client";
import { useEffect, useRef, useState } from "react";
import { useLang } from "../components/Navbar";
export default function Volley({ win }) {
  const l = useLang(),
    canvas = useRef(null),
    input = useRef({}),
    [score, set] = useState([0, 0]),
    [round, start] = useState(0);
  const over = Math.max(...score) >= 3;
  useEffect(() => {
    const view = canvas.current,
      g = view.getContext("2d"),
      keys = input.current;
    const floor = 294,
      gravity = 740;
    let frame,
      last = performance.now(),
      ball,
      ready = true,
      cool = 0,
      finished = false;
    const a = { x: 150, y: floor, vy: 0, color: "#ffd469" },
      b = { x: 476, y: floor, vy: 0, color: "#52e3ff" };
    const points = [0, 0];
    function serve() {
      ball = { x: a.x, y: floor - 97, vx: 0, vy: 0 };
      ready = true;
      cool = 0;
    }
    serve();
    function jump(p) {
      if (p.y >= floor) p.vy = -394;
    }
    function draw() {
      const bg = g.createLinearGradient(0, 0, 0, floor);
      bg.addColorStop(0, "#081126");
      bg.addColorStop(1, "#344d83");
      g.fillStyle = bg;
      g.fillRect(0, 0, 640, 350);
      g.fillStyle = "#ffcf77";
      g.beginPath();
      g.arc(500, 84, 31, 0, Math.PI * 2);
      g.fill();
      for (let i = 0; i < 20; i++) {
        g.fillStyle = "#151e3b";
        g.fillRect(i * 34, 225 + Math.cos(i * 12.7) * 38, 33, 120);
      }
      g.fillStyle = "#152d46";
      g.fillRect(0, floor, 640, 56);
      g.fillStyle = "#52e3ff";
      g.fillRect(0, floor, 640, 3);
      g.fillStyle = "#ede4c1";
      g.fillRect(317, 180, 6, 114);
      for (const p of [a, b]) {
        g.fillStyle = p.color;
        g.beginPath();
        g.roundRect(p.x - 24, p.y - 51, 48, 49, 14);
        g.fill();
        g.fillStyle = "#131b31";
        g.fillRect(p.x - 17, p.y - 41, 34, 14);
        g.fillStyle = "white";
        for (let j of [-8, 6]) g.fillRect(p.x + j, p.y - 38, 5, 7);
      }
      g.fillStyle = "#fff";
      g.beginPath();
      g.arc(ball.x, ball.y, 12, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = "#ffb536";
      g.fillRect(ball.x - 11, ball.y - 3, 22, 6);
      g.fillStyle = "#fff";
      g.textAlign = "center";
      g.font = "bold 26px sans-serif";
      g.fillText(points.join("    •    "), 320, 41);
      if (ready && !finished) {
        g.font = "bold 18px sans-serif";
        g.fillText(l ? "Touchez pour servir" : "Tap to serve", 320, 102);
      }
    }
    function tick(now) {
      const dt = Math.min(0.025, (now - last) / 1000);
      last = now;
      if (!finished) {
        const move = (keys.right ? 1 : 0) - (keys.left ? 1 : 0);
        if (move) keys.x = null;
        const velocity =
          move * 307 +
          (keys.x == null
            ? 0
            : Math.max(-315, Math.min(315, (keys.x - a.x) * 12)));
        a.x = Math.min(290, Math.max(27, a.x + velocity * dt));
        if (keys.jump) {
          if (ready) {
            ready = false;
            ball.vx = 244;
            ball.vy = -385;
          } else jump(a);
          keys.jump = false;
        }
        b.x +=
          Math.max(
            -147,
            Math.min(
              147,
              ((ball.x > 320 ? Math.max(350, Math.min(615, ball.x)) : 470) -
                b.x) *
                6,
            ),
          ) * dt;
        if (
          ball.x > 335 &&
          ball.y > 161 &&
          ball.vy > 0 &&
          Math.abs(ball.x - b.x) < 64
        )
          jump(b);
        for (const p of [a, b]) {
          p.vy += gravity * dt;
          p.y = Math.min(floor, p.y + p.vy * dt);
        }
        if (ready) ball.x = a.x;
        else {
          cool -= dt;
          const prev = ball.x;
          ball.vy += gravity * dt;
          ball.x += ball.vx * dt;
          ball.y += ball.vy * dt;
          if (ball.x < 12 || ball.x > 628) {
            ball.x = Math.max(12, Math.min(628, ball.x));
            ball.vx *= -1;
          }
          if (ball.y < 12) {
            ball.y = 12;
            ball.vy = Math.abs(ball.vy);
          }
          if (Math.abs(ball.x - 320) < 15 && ball.y > 168) {
            if (ball.y < 179 && ball.vy > 0) {
              ball.y = 168;
              ball.vy *= -0.74;
            } else {
              ball.x = prev < 320 ? 304 : 336;
              ball.vx = (prev < 320 ? -1 : 1) * Math.abs(ball.vx);
            }
          }
          for (const p of [a, b]) {
            const dx = ball.x - p.x;
            if (
              cool <= 0 &&
              Math.abs(dx) < 35 &&
              ball.y > p.y - 64 &&
              ball.y < p.y - 22 &&
              ball.vy > p.vy - 15
            ) {
              ball.y = p.y - 64;
              ball.vy = p.y < floor ? -442 : -400;
              ball.vx = (p === a ? 260 : -227) + dx * 2;
              cool = 0.14;
            }
          }
          if (ball.y > floor - 12) {
            const side = ball.x < 320 ? 1 : 0;
            points[side]++;
            set([...points]);
            finished = points[side] === 3;
            if (finished && side === 0) win();
            serve();
          }
        }
      }
      draw();
      if (!finished) frame = requestAnimationFrame(tick);
    }
    function key(e) {
      const cmd = {
        ArrowLeft: "left",
        KeyA: "left",
        ArrowRight: "right",
        KeyD: "right",
        Space: "jump",
      }[e.code];
      if (!cmd) return;
      if (
        e.target.tagName === "BUTTON" &&
        e.code === "Space" &&
        !e.target.closest(".volleyPad")
      )
        return;
      e.preventDefault();
      if (e.repeat || (cmd === "jump" && e.type === "keyup")) return;
      keys[cmd] = e.type === "keydown";
    }
    window.addEventListener("keydown", key);
    window.addEventListener("keyup", key);
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("keydown", key);
      window.removeEventListener("keyup", key);
    };
  }, [l, round, win]);
  return (
    <div className="volley">
      <p>
        {l
          ? "Tu joues en or. Premier à 3. Flèches pour bouger, espace pour servir ou sauter."
          : "You’re gold. First to 3 wins. Arrows move, space serves or jumps."}
      </p>
      <canvas
        ref={canvas}
        width="640"
        height="350"
        tabIndex={0}
        aria-label="Volleyball"
        onPointerDown={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          input.current.x = ((e.clientX - r.left) / r.width) * 640;
          input.current.jump = true;
        }}
      />
      {over ? (
        <button
          className="btn"
          onClick={() => {
            input.current = {};
            set([0, 0]);
            start(round + 1);
          }}
        >
          {score[0] === 3
            ? l
              ? "Victoire"
              : "You won"
            : l
              ? "Défaite"
              : "CPU won"}{" "}
          · {l ? "Rejouer" : "Replay"}
        </button>
      ) : (
        <div className="volleyPad">
          {["left", "jump", "right"].map((id, i) => (
            <button
              key={id}
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                input.current[id] = true;
              }}
              onLostPointerCapture={() => {
                if (id !== "jump") input.current[id] = false;
              }}
              onClick={(e) => {
                if (!e.detail && id === "jump") input.current.jump = true;
              }}
            >
              {["←", l ? "Servir / Sauter" : "Serve / Jump", "→"][i]}
            </button>
          ))}
        </div>
      )}
      <span className="scoreRead" aria-live="polite">
        {score.join(" – ")}
      </span>
    </div>
  );
}
