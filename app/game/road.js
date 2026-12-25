import * as T from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
const { sin, cos, PI } = Math;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
const bend = (d) => 5 * sin(d * 0.027);
const spacing = 54;
export function road(host, input, speed, km) {
  const renderer = new T.WebGLRenderer({
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });

  host.append(renderer.domElement);
  const scene = new T.Scene(),
    camera = new T.PerspectiveCamera(52, 1, 0.04, 155);
  scene.fog = new T.FogExp2(0xffd5ac, 0.011);
  const hemi = new T.HemisphereLight(0xfff1ea, 0x9a889e, 2);
  const sun = new T.DirectionalLight(0xffdeb7, 2.25);
  sun.position.set(-9, 10, 4);
  scene.add(hemi, sun);
  const world = new T.Group(),
    bike = new T.Group();
  scene.add(world, bike);
  const cube = new T.BoxGeometry(),
    round = new RoundedBoxGeometry(1, 1, 1, 2, 0.16),
    cyl = new T.CylinderGeometry(0.5, 0.5, 1, 16),
    ball = new T.IcosahedronGeometry(0.5, 1),
    peak = new T.ConeGeometry(0.5, 1, 7),
    wheel = new T.TorusGeometry(0.225, 0.073, 10, 32);
  const paints = new Map(),
    textures = [];
  let seed = 14;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  function add(parent, geo, color, x, y, z, w, h, d, lit = false) {
    const key = color + "-" + lit;
    if (!paints.has(key))
      paints.set(
        key,
        lit
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshLambertMaterial({ color, flatShading: true }),
      );
    const o = new T.Mesh(geo, paints.get(key));
    o.position.set(x, y, z);
    o.scale.set(w, h, d);
    parent.add(o);
    return o;
  }
  const box = (...args) => add(world, cube, ...args);
  function label(text, x, y, z, width, height, angle = 0, parent = world) {
    const canvas = document.createElement("canvas");
    canvas.width = 768;
    canvas.height = 144;
    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#0c2131";
    ctx.fillRect(0, 0, 768, 144);
    ctx.fillStyle = "#ffe4aa";
    ctx.font = "bold 82px sans-serif";
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.fillText(text, 384, 78, 710);
    const map = new T.CanvasTexture(canvas);
    map.colorSpace = T.SRGBColorSpace;
    textures.push(map);
    const sign = new T.Mesh(
      new T.PlaneGeometry(width, height),
      new T.MeshBasicMaterial({ map }),
    );
    sign.position.set(x, y, z);
    sign.rotation.y = angle;
    parent.add(sign);
  }
  const sky = new T.Mesh(
    new T.SphereGeometry(150, 40, 20),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { night: { value: 0 } },
      vertexShader:
        "varying vec3 dir; void main(){dir=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
      fragmentShader: `varying vec3 dir;uniform float night;
 void main(){
 vec3 v=normalize(dir);
 float h=smoothstep(-.05,.65,v.y);
 vec3 a=mix(vec3(1.,.69,.42),vec3(.12,.49,.82),h);
 vec3 b=mix(vec3(.79,.27,.34),vec3(.045,.065,.24),sqrt(h));
 float r=length(v-normalize(vec3(-.24,.195-night*.16,-1.)));
 vec3 col=mix(a,b,night)+vec3(1.,.51,.18)*(.34*exp(-7.*r)+.25*exp(-20.*r));
 col=mix(col,vec3(1.,.96,.76),1.-smoothstep(.054,.055,r));
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  );
  scene.add(sky);
  box(0x2893a4, -105, -1.35, -230, 240, 0.2, 760);
  for (let i = 0; i < 740; i++)
    box(
      0x89c9cc,
      -7 - random() * 60,
      -1.23,
      -random() * 600,
      1 + random() * 6,
      0.015,
      0.09,
    );
  for (let i = 0; i < 62; i++) {
    const z = 40 - i * 10;
    add(
      world,
      peak,
      i % 2 ? 0xa47771 : 0x916876,
      38 + random() * 23,
      3,
      z,
      42,
      16 + random() * 34,
      45,
    ).rotation.y = random();
    if (i % 7 === 0) add(world, peak, 0x798da2, -48, 0, z, 48, 15, 29);
  }
  function palm(x, z, h) {
    add(world, cyl, 0x754a37, x, h / 2, z, 0.25, h, 0.25);
    for (let k = 0; k < 8; k++) {
      const a = (k * PI) / 4;
      const frond = add(
        world,
        ball,
        k % 2 ? 0x28816c : 0x27574c,
        x + cos(a) * 0.95,
        h + 0.1,
        z + sin(a) * 0.95,
        2.55,
        0.26,
        0.68,
      );
      frond.rotation.order = "YXZ";
      frond.rotation.y = -a;
      frond.rotation.z = k % 2 ? 0.37 : -0.14;
    }
  }
  for (let i = -42; i < 570; i += 2) {
    const x = bend(i),
      yaw = -Math.atan(0.135 * cos(i * 0.027));
    const strip = (color, dx, y, w, h, length = 2.12) => {
      const o = box(color, x + dx, y, -i, w, h, length);
      o.rotation.y = yaw;
      o.position.z -= sin(yaw) * dx;
    };
    strip(0x414759, 0, -0.1, 8.4, 0.2);
    strip(0xe4bc91, 9, -0.18, 15, 0.3, 2.45);
    strip(0xd19a73, -4.5, -0.84, 2, 1.65, 2.4);
    for (const side of [-1, 1]) {
      strip(0xffefcc, side * 3.46, 0.008, 0.105, 0.012);
      strip(i % 4 === 0 ? 0xf4e8c9 : 0xca4d37, side * 4, 0.07, 0.32, 0.16);
    }
    if (i % 6 === 0) strip(0xffcd70, 0, 0.015, 0.14, 0.012, 2.9);
    const entry = Math.abs(((i + spacing - 16) % (spacing * 2)) - spacing) < 8;
    if (!entry) strip(0xb3c2ca, -4.78, 0.61, 0.13, 0.16);
    if (!entry && i % 4 === 0)
      box(0x677687, x - 4.78, 0.29, -i, 0.16, 0.65, 0.16);
    if (i % 18 === 0) {
      if (!entry) palm(x - 5, -i, 4 + random() * 2);
      box(0x20334a, x + 4.6, 2.6, -i, 0.1, 5.2, 0.1);
      box(0x20334a, x + 4, 5.2, -i, 1.3, 0.11, 0.18);
      box(0xffdf91, x + 3.55, 5.11, -i, 0.66, 0.08, 0.2, true);
    }
    if (i % 8 === 0) {
      const tall = i > 170 && i < 405;
      const h = 2 + random() * (tall ? 21 : 6),
        bx = x + 17 + random() * 6;
      box(tall ? 0x425777 : 0xe7bb93, bx, h / 2, -i, 7, h, 7);
      for (let k = 1; k < h; k += 2)
        box(
          k % 3 ? 0x283d5d : 0xffc377,
          bx - 3.52,
          k,
          -i,
          0.07,
          0.65,
          5,
          k % 3 === 0,
        );
    }
  }
  // Seafront terraces between the open stretches of coastline.
  for (let i = -1; i < 9; i++) {
    const d = spacing * i + 37,
      x = bend(d) - 10;
    box(0xb58568, x, -0.71, -d, 12, 1.55, 13);
    for (const k of [-1, 1]) {
      const h = 3 + random() * 4,
        z = -d + k * 2.8;
      box(i % 2 ? 0xffe1b6 : 0xf1ede2, x, h / 2, z, 7, h, 5.4);
      box(0x2d6e87, x, h, z, 7.3, 0.24, 5.6);
      for (let y = 1.4; y < h - 0.2; y += 2.1) {
        box(0x19677a, x + 3.52, y, z, 0.14, 1.25, 3.2);
        box(0xf6c494, x + 3.8, y - 0.65, z, 0.8, 0.15, 4.1);
        for (let w = -1; w <= 1; w++)
          box(0x245770, x + w * 1.9, y, z + 2.73, 1.05, 1.17, 0.09);
      }
    }
    palm(x + 4, -d + 5, 5);
  }
  const names = [
    "DAR ADAM",
    "ENSAH",
    "N+ONE",
    "PROJECTS LAB",
    "E-CHARGE",
    "GOOGLE AI",
    "ARENA",
    "AI LAB",
    "AL HOCEIMA",
  ];
  names.forEach((name, i) => {
    const side = i % 2 === 0 ? -1 : 1;
    const d = i * spacing + (i === 0 ? 19 : 16),
      x = bend(d) + side * 9,
      z = -d;
    const dark = 0x182f4a,
      cream = 0xffecd3,
      accent = [
        0x178e9f, 0x20758a, 0xfba636, 0x50d4ff, 0x44ffd1, 0xffbd37, 0xff7943,
        0xb494ff, 0x49cbe4,
      ][i];
    const canopy = [4, 6, 8].includes(i),
      h = canopy ? 3.8 : i === 2 ? 7 : 5;
    if (side < 0) box(0xc89270, x, -0.74, z, 11, 1.5, 13);
    box(0xd6bd9e, x, 0.05, z, 9, 0.12, 11);
    if (!canopy) box(i < 2 ? cream : dark, x, h / 2, z, 7, h, 7);
    for (let k = -1; k <= 1; k++) {
      if (!canopy) {
        box(0x275372, x + 2 * k, 1.52, z + 3.51, 1.5, 2.95, 0.1);
        box(0x2e516a, x - side * 3.52, 1.55, z + k * 2, 0.12, 2.7, 1.55);
        if (i === 2 || i === 3 || i === 7)
          box(accent, x + 2 * k, 1.5, z + 3.6, 0.08, 2.8, 0.09, true);
      } else {
        box(cream, x + 2.7 * k, h / 2, z - 1, 0.2, h, 0.25);
        if (i === 4) {
          box(dark, x + 2.7 * k, 1, z + 1, 0.76, 2, 0.7);
          box(accent, x + 2.7 * k, 1.4, z + 1.38, 0.51, 0.52, 0.08, true);
        }
      }
    }
    box(cream, x, h, z, 7.6, 0.3, 7.6);
    box(accent, x, h + 0.2, z, 7.7, 0.14, 7.7, true);
    if (i === 0 || i === 1) {
      add(world, peak, accent, x, h + 0.85, z, 7.6, 1.6, 7.6).rotation.y = 0.4;
      box(cream, x + 2, h + 0.75, z, 1.4, 3, 1.4);
    }
    if (i === 5 || i === 7)
      add(
        world,
        i === 5 ? cyl : ball,
        accent,
        x,
        h + 1.35,
        z,
        2.2,
        2.2,
        2.2,
        true,
      );
    if (i === 6) {
      box(0xb75b36, x, 0.14, z, 7, 0.04, 7);
      box(cream, x, 2, z, 6, 0.18, 0.07);
      add(world, ball, 0xff8727, x, 3, z, 1, 1, 1);
    }
    label(name, x - side * 0.5, h - 0.55, z + 3.87, 6.4, 1.18);
    palm(x + side * 3.8, z + 4, 5.8);
    palm(x - side * 3.6, z - 5, 4.5);
  });
  // Batch the fixed scenery by geometry. Only the rider and camera move.
  world.updateMatrixWorld(true);
  const batches = new Map();
  for (const mesh of [...world.children]) {
    if (mesh.material.map) continue;
    const key =
      mesh.geometry.uuid +
      mesh.material.type +
      Math.floor(mesh.position.z / 42);
    if (!batches.has(key)) batches.set(key, []);
    batches.get(key).push(mesh);
    world.remove(mesh);
  }
  for (const list of batches.values()) {
    const m = list[0],
      material = m.material.clone();
    material.color.set(0xffffff);
    const batch = new T.InstancedMesh(m.geometry, material, list.length);
    list.forEach((o, i) => {
      batch.setMatrixAt(i, o.matrix);
      batch.setColorAt(i, o.material.color);
    });
    world.add(batch);
  }
  // Scenery never moves. Avoid walking all its transforms on every frame.
  world.updateMatrixWorld(true);
  world.traverse((object) => {
    object.matrixAutoUpdate = false;
    object.matrixWorldAutoUpdate = false;
  });
  const ink = 0x141722,
    grey = 0x596476,
    navy = 0x122855,
    skin = 0xc08057;
  const part = (...args) => add(bike, round, ...args);
  function rod(color, a, b, r) {
    const p = new T.Vector3(...a),
      q = new T.Vector3(...b),
      v = q.clone().sub(p);
    const o = add(
      bike,
      cyl,
      color,
      ...p.lerp(q, 0.5).toArray(),
      r,
      v.length(),
      r,
    );
    o.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), v.normalize());
  }
  const wheels = [];
  for (const z of [-0.72, 0.72]) {
    const tire = add(bike, wheel, 0x10101a, 0, 0.3, z, 1, 1, 1);
    tire.rotation.y = PI / 2;
    const hub = add(bike, cyl, 0x343845, 0, 0.3, z, 0.33, 0.17, 0.33);
    hub.rotation.z = PI / 2;
    for (let j = 0; j < 5; j++) {
      const a = (j * PI) / 5;
      const spoke = part(0x939ba9, 0, 0.3, z, 0.18, 0.023, 0.33);
      wheels.push([spoke, a]);
    }
  }
  part(ink, 0, 0.3, -0.14, 0.52, 0.16, 0.92);
  part(grey, 0, 0.54, 0.4, 0.57, 0.5, 0.92);
  part(0x1a2030, 0, 0.84, 0.34, 0.62, 0.16, 1.03);
  part(grey, 0, 0.72, -0.61, 0.54, 0.83, 0.26).rotation.x = 0.28;
  part(grey, 0, 1.1, -0.57, 0.65, 0.26, 0.32);
  part(0xfff1cc, 0, 1.11, -0.74, 0.47, 0.13, 0.03, true);
  part(ink, 0, 0.49, 0.9, 0.27, 0.43, 0.06);
  label("AF  212", 0, 0.455, 0.942, 0.31, 0.084, 0, bike);
  label("YADEA", 0, 0.786, 0.87, 0.31, 0.063, 0, bike);
  const brake = part(0xff253c, 0, 0.688, 0.89, 0.49, 0.093, 0.05, true);
  for (const s of [-1, 1]) {
    rod(grey, [s * 0.12, 0.3, -0.72], [s * 0.12, 0.88, -0.54], 0.07);
    rod(ink, [s * 0.14, 0.3, 0.72], [s * 0.22, 0.65, 0.42], 0.085);
    rod(ink, [0, 1.2, -0.5], [s * 0.39, 1.19, -0.47], 0.055);
    rod(ink, [s * 0.32, 1.19, -0.52], [s * 0.49, 1.4, -0.57], 0.021);
    part(ink, s * 0.49, 1.42, -0.57, 0.2, 0.125, 0.07);
    part(0x99b8c6, s * 0.49, 1.42, -0.53, 0.155, 0.088, 0.012);
    part(0xffad46, s * 0.26, 0.655, 0.86, 0.075, 0.07, 0.045, true);
    part(ink, s * 0.235, 0.43, -0.28, 0.17, 0.14, 0.36);
    part(0xf9f2e1, s * 0.235, 0.38, -0.28, 0.175, 0.055, 0.38);
    rod(ink, [s * 0.23, 0.47, -0.22], [s * 0.26, 0.89, -0.28], 0.19);
    rod(ink, [s * 0.26, 0.89, -0.28], [s * 0.16, 0.99, 0.21], 0.23);
    rod(navy, [s * 0.225, 1.42, 0.11], [s * 0.32, 1.15, -0.06], 0.18);
    rod(navy, [s * 0.32, 1.15, -0.06], [s * 0.35, 1.2, -0.43], 0.147);
    part(skin, s * 0.35, 1.2, -0.45, 0.12, 0.12, 0.12);
  }
  const torsoStart = bike.children.length;
  part(navy, 0, 1.25, 0.145, 0.54, 0.64, 0.395).rotation.x = -0.14;
  add(bike, ball, 0x1c366b, 0, 1.475, 0.297, 0.55, 0.35, 0.285);
  part(0x0d1d3c, 0, 1.1, 0.34, 0.48, 0.065, 0.045);
  const torso = bike.children.slice(torsoStart);
  const headStart = bike.children.length;
  part(skin, 0, 1.675, 0.063, 0.335, 0.39, 0.32);
  part(ink, 0, 1.726, -0.11, 0.367, 0.023, 0.04);
  for (const s of [-1, 1]) {
    part(ink, s * 0.09, 1.7, -0.109, 0.15, 0.102, 0.034);
    part(0x597180, s * 0.09, 1.7, -0.129, 0.114, 0.066, 0.012);
    part(skin, s * 0.173, 1.668, 0.094, 0.061, 0.094, 0.06);
    // Black in-ear buds with a short stem.
    part(0x090a10, s * 0.201, 1.67, 0.094, 0.04, 0.056, 0.053);
    part(0x0e1017, s * 0.21, 1.634, 0.09, 0.02, 0.071, 0.026);
  }
  add(bike, ball, 0x171421, 0, 1.837, 0.086, 0.43, 0.265, 0.44);
  part(0x201923, 0, 1.746, 0.2, 0.354, 0.23, 0.131);
  // Open-face helmet, rear stripe and AF monogram.
  add(bike, ball, 0x263449, 0, 1.91, 0.073, 0.504, 0.35, 0.515);
  part(0x27334a, 0, 1.82, 0.237, 0.4, 0.2, 0.175);
  part(0xffc065, 0, 1.788, 0.328, 0.326, 0.018, 0.012, true);
  label("AF", 0, 1.85, 0.333, 0.125, 0.048, 0, bike);
  const head = bike.children.slice(headStart);
  const dash = part(ink, 0, 1.292, -0.56, 0.34, 0.158, 0.048);
  dash.rotation.x = -0.69;
  const display = document.createElement("canvas");
  display.width = 384;
  display.height = 150;
  const panel = display.getContext("2d"),
    texture = new T.CanvasTexture(display);
  texture.colorSpace = T.SRGBColorSpace;
  textures.push(texture);
  const screenPanel = new T.Mesh(
    new T.PlaneGeometry(0.297, 0.128),
    new T.MeshBasicMaterial({ map: texture }),
  );
  screenPanel.rotation.x = -0.69;
  screenPanel.position.set(0, 1.318, -0.53);
  bike.add(screenPanel);
  let reading = -1;
  function dashboard(n) {
    if (n === reading) return;
    reading = n;
    panel.fillStyle = "#091627";
    panel.fillRect(0, 0, 384, 150);
    panel.fillStyle = "#64ffe7";
    panel.font = "bold 22px monospace";
    panel.fillText("E8S", 16, 36);
    panel.fillStyle = "#ffffff";
    panel.font = "bold 100px monospace";
    panel.fillText(String(n).padStart(2, "0"), 120, 110);
    panel.font = "bold 19px monospace";
    panel.fillText("km/h", 250, 108);
    for (let i = 0; i < 7; i++) {
      panel.fillStyle = i < 6 ? "#67fada" : "#253649";
      panel.fillRect(282 + i * 12, 18, 9, 19);
    }
    texture.needsUpdate = true;
  }
  const shadow = add(scene, cyl, 0x222738, 0, 0.034, 0, 1.05, 0.01, 2.25);
  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  const track = host.closest("#atlas");
  let raf,
    last = 0,
    progress = 0,
    yaw = 0,
    pitch = 0,
    lane = 0,
    velocity = 0,
    dirty = true,
    raw = 0,
    previousSteer = 0;
  function measureRoute() {
    const rect = track.getBoundingClientRect();
    raw = clamp(-rect.top / Math.max(1, rect.height - host.clientHeight)) * 8;
  }
  window.addEventListener("scroll", measureRoute, { passive: true });
  const resize = new ResizeObserver(() => {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    // Keep the render target near 1080p even on high-DPI displays.
    renderer.setPixelRatio(
      Math.min(devicePixelRatio, 1.3, Math.sqrt(2073600 / (w * h))),
    );
    renderer.setSize(w, h, false);
    measureRoute();
    camera.aspect = w / h;
    camera.fov = w < h ? 68 : 51;
    camera.updateProjectionMatrix();
    dirty = true;
  });
  resize.observe(host);
  const dawn = new T.Color(0xffd6b0),
    dusk = new T.Color(0xb06a8b);
  function tick(time) {
    raf = requestAnimationFrame(tick);
    if (input.paused && !dirty) {
      last = time;
      return;
    }
    const dt = clamp((time - last) / 1000, 0.001, 0.08);
    last = time;

    // A short, smooth slowdown at each stop, with no scroll lock.
    const fraction = raw - Math.floor(raw);
    const target =
      Math.floor(raw) +
      fraction * 0.32 +
      0.68 * fraction * fraction * (3 - 2 * fraction);
    const ease = reduced.matches ? 1 : 1 - Math.exp(-dt * 10);
    const prev = progress;
    progress += (target - progress) * ease;
    const steer = input.paused ? 0 : input.steer || 0;
    if (
      !dirty &&
      !steer &&
      previousSteer === steer &&
      Math.abs(progress - prev) < 0.00001 &&
      Math.abs(yaw - input.yaw) < 0.0005 &&
      Math.abs(pitch - input.pitch) < 0.0005 &&
      velocity < 0.1
    )
      return;
    previousSteer = steer;
    dirty = false;
    yaw += (input.yaw - yaw) * ease;
    pitch += (input.pitch - pitch) * ease;
    lane = clamp(lane + steer * dt * 2.5, -3.55, 2.05);
    const p = progress * spacing,
      x = bend(p) + 1 + lane;
    velocity +=
      (Math.min(52, (Math.abs(progress - prev) / dt) * 37) - velocity) * ease;
    const distanceLabel = (progress * 2).toFixed(1) + " / 16 km";
    if (reading !== Math.round(velocity))
      speed.textContent = Math.round(velocity);
    if (km.textContent !== distanceLabel) km.textContent = distanceLabel;
    brake.material.color.set(velocity > 3 ? 0xde273b : 0xff5148);
    bike.position.set(
      x,
      0.016 + sin(p * 2) * Math.min(0.014, velocity * 0.0006),
      -p,
    );
    shadow.position.set(x + 0.14, 0.034, -p);
    bike.rotation.y = -Math.atan(0.135 * cos(p * 0.027));
    bike.rotation.z = -steer * 0.115;
    wheels.forEach(([o, a]) => (o.rotation.x = a - p / 0.3));
    const mobile = camera.aspect < 0.95;
    const view = reduced.matches
      ? Number(progress > 0.35)
      : T.MathUtils.smoothstep(progress, 0.035, 0.66);
    const angle = yaw + (mobile ? 0.3 : 0.09);
    const distance = mobile ? 4.25 : 3.94;
    // Swing up over the helmet, then settle at the rider's eye line.
    const rise = sin(view * PI);
    const eye = 0.1,
      heading = bike.rotation.y;
    camera.position.set(
      x + sin(angle) * distance * (1 - view) + sin(heading) * eye * view,
      1.93 - 0.21 * view + 0.93 * rise + pitch * 1.2 * (1 - view),
      -p + cos(angle) * distance * (1 - view) + cos(heading) * eye * view,
    );
    for (const part of head) part.visible = view < 0.83;
    for (const part of torso) part.visible = view < 0.96;
    const side = Math.round(progress) % 2 === 0 ? -1 : 1;
    const focus = Math.pow(Math.cos(progress * PI), 4);
    const look =
      heading +
      yaw -
      side * focus * (mobile ? (side < 0 ? 0.39 : 0.34) : 0.065);
    camera.rotation.order = "YXZ";
    camera.rotation.y = angle * (1 - view) + look * view;
    camera.rotation.x = -0.187 - 0.044 * view - 0.15 * rise + pitch;
    camera.rotation.z = -steer * 0.03 * view;
    const fov = (mobile ? 68 : 51) + (mobile ? 18 : 24) * view;
    if (camera.fov !== fov) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
    dashboard(Math.round(velocity));
    sky.position.copy(camera.position);
    const night = progress / 8;
    sky.material.uniforms.night.value = night;
    scene.fog.color.lerpColors(dawn, dusk, night);
    sun.intensity = 2.2 - night * 1.65;
    hemi.intensity = 2.1 - night * 1.12;
    renderer.render(scene, camera);
  }
  raf = requestAnimationFrame(tick);
  return () => {
    window.removeEventListener("scroll", measureRoute);
    resize.disconnect();
    cancelAnimationFrame(raf);
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.isMesh) {
        o.geometry.dispose();
        o.material.dispose();
      }
    });
    [...paints.values(), ...textures].forEach((t) => t.dispose());
    renderer.dispose();
    renderer.domElement.remove();
  };
}
