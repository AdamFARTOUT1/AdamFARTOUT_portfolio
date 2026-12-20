import * as T from "three";

const blue = 0x4edfff,
  gold = 0xffc05c,
  ink = 0x172549,
  slate = 0x304577,
  stone = 0xb8afd3,
  teal = 0x117378;
const hues = [gold, blue, 0xa59bff, 0xff8d62, 0x54ffe0, gold];
const { sin, cos, PI, hypot } = Math;
const clamp = (n, r) => Math.max(-r, Math.min(r, n));

export function city(host, labels, controls, portrait, reduce) {
  const renderer = new T.WebGLRenderer({
    antialias: false,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.65));
  const scene = new T.Scene(),
    camera = new T.OrthographicCamera(-16, 16, 10, -10, 0.1, 150);
  const canvas = renderer.domElement;
  // The orthographic camera is fixed between resizes. Cache the static city
  // once, leaving only the avatar and moving objects on the live canvas.
  const backdrop = document.createElement("canvas");
  const paint = backdrop.getContext("2d");
  host.append(backdrop, canvas);
  scene.fog = new T.FogExp2(0x14214b, 0.006);
  scene.add(new T.HemisphereLight(0xb2d9ff, 0x8a76bc, 1.85));
  const key = new T.DirectionalLight(0xffdfb9, 2.1);
  key.position.set(-14, 20, 9);
  scene.add(key);
  const side = new T.DirectionalLight(0x61adff, 1.3);
  side.position.set(12, 7, -12);
  scene.add(side);
  const mats = new Map(),
    batches = new Map();
  const cube = new T.BoxGeometry(),
    column = new T.CylinderGeometry(1, 1, 1, 12),
    gem = new T.OctahedronGeometry(1),
    ring = new T.TorusGeometry(1, 0.048, 7, 40),
    sphere = new T.IcosahedronGeometry(1, 1),
    pyramid = new T.ConeGeometry(1, 1, 4);
  function group(parent = scene, x = 0, y = 0, z = 0) {
    const obj = new T.Group();
    obj.position.set(x, y, z);
    parent.add(obj);
    return obj;
  }
  const still = group();
  function mesh(parent, shape, color, x, y, z, w, h, d, glow = false) {
    const id = color + "-" + glow;
    if (!mats.has(id))
      mats.set(
        id,
        glow
          ? new T.MeshBasicMaterial({ color })
          : new T.MeshLambertMaterial({
              color,

              flatShading: true,
            }),
      );
    const obj = new T.Mesh(shape, mats.get(id));
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    parent.add(obj);
    return obj;
  }
  const box = (p, ...args) => mesh(p, cube, ...args);
  const disc = (p, c, x, y, z, r, h, lit = false) =>
    mesh(p, column, c, x, y, z, r, h, r, lit);
  const band = (p, c, x, y, z, r) => mesh(p, ring, c, x, y, z, r, r, r, true);
  const W = portrait ? 8 : 13.7,
    D = portrait ? 12.7 : 8.1;
  const locations = hues.map((color, i) => {
    const s = i < 3 ? -1 : 1,
      a = (i % 3) - 1;
    const x = portrait ? s * 5 : a * 8.8,
      z = portrait ? a * 8 : s * 5.1;
    return {
      x,
      z,
      dx: portrait ? s * 1.94 : x,
      dz: portrait ? z : s * 2.26,
      color,
    };
  });
  let seed = 77;
  function random() {
    seed = (seed * 16807) % 2147483647;
    return seed / 2147483647;
  }
  // Night sea, reflections and the coastal skyline.
  box(still, 0x0b2851, 0, -1.28, 0, 100, 0.2, 100);
  for (let i = 0; i < 650; i++) {
    const x = (random() - 0.5) * 68,
      z = (random() - 0.5) * 58;
    box(
      still,
      [0x264a81, 0x115883, 0x213d72, 0x30628a][i % 4],
      x,
      -1.16,
      z,
      0.15 + random() * 1.4,
      0.018,
      0.02 + random() * 0.045,
      true,
    );
  }
  for (let i = 0; i < 52; i++) {
    const x = (random() - 0.5) * 70,
      z = -D - 4 - random() * 8,
      h = 0.8 + random() * 7;
    box(still, 0x152043, x, h / 2 - 1, z, 1.9, h, 1.8);
    for (let n = 0; n < h * 2; n++)
      for (let j = -1; j <= 1; j++)
        if (random() < 0.5)
          box(
            still,
            random() > 0.6 ? 0xbd8950 : 0x3870a0,
            x + j * 0.45,
            n * 0.44 - 0.7,
            z + 0.92,
            0.21,
            0.11,
            0.04,
            true,
          );
  }
  box(still, ink, 0, -0.68, 0, W * 2, 1.18, D * 2);
  box(still, 0x273964, 0, -0.1, 0, W * 2 + 0.12, 0.18, D * 2 + 0.12);
  for (let s of [-1, 1]) {
    box(still, blue, 0, -0.35, s * D, W * 2, 0.042, 0.05, true);
    box(still, blue, s * W, -0.35, 0, 0.05, 0.042, D * 2, true);
  }
  for (let x = -Math.floor(W); x <= W; x++)
    for (let z = -Math.floor(D); z <= D; z++) {
      if (Math.abs(x) < W - 0.2 && Math.abs(z) < D - 0.2)
        box(
          still,
          (x + z) % 2 === 0 ? 0x263761 : 0x23345b,
          x,
          0,
          z,
          0.987,
          0.024,
          0.987,
        );
    }
  for (let s of [-1, 1]) {
    if (portrait)
      box(still, 0x43bcca, s * 2.65, 0.026, 0, 0.04, 0.014, D * 1.8, true);
    else box(still, 0x43bcca, 0, 0.026, s * 2.76, W * 1.84, 0.014, 0.04, true);
    for (let j = -1; j < 2; j++) {
      for (let n = 0; n < 5; n++) {
        const h = n * 0.38 + 0.42;
        box(
          still,
          0x8d8057,
          portrait ? s * h : j * 8.8,
          0.027,
          portrait ? j * 8 : s * h,
          portrait ? 0.23 : 0.1,
          0.02,
          portrait ? 0.1 : 0.23,
          true,
        );
      }
    }
  }
  for (let i = 0; i < 2; i++) {
    const star = box(still, 0x70634c, 0, 0.028, 0, 2.1, 0.015, 2.1);
    star.rotation.y = (i * PI) / 4;
  }
  disc(still, ink, 0, 0.04, 0, 1, 0.04);
  band(still, gold, 0, 0.08, 0, 1.02).rotation.x = PI / 2;
  function palm(x, z, s) {
    const palm = group(still, x, 0, z);
    palm.scale.setScalar(s);
    disc(palm, 0x634638, 0, 1, 0, 0.11, 2);
    disc(palm, slate, 0, 0.15, 0, 0.48, 0.3);
    for (let i = 0; i < 8; i++) {
      const stem = group(palm, 0, 2, 0);
      stem.rotation.y = (i * PI) / 4;
      mesh(
        stem,
        gem,
        i % 2 ? 0x167275 : 0x2cab8c,
        0.5,
        0.1,
        0,
        0.84,
        0.16,
        0.25,
      ).rotation.z = i % 2 ? 0.49 : -0.26;
    }
  }
  for (const s of [-1, 1])
    for (const j of [-1, 1]) {
      if (portrait) {
        palm(s * 6.6, j * 4, 0.93);
        palm(s * 3, j * 4, 0.69);
      } else {
        palm(j * 4.35, s * 5.1, 1.15);
        palm(j * 12.3, s * 5, 0.78);
      }
    }
  const moving = [];
  locations.forEach(({ x, z, dx, dz, color: c }, i) => {
    const p = group(still, x, 0, z);
    box(p, ink, 0, 0.13, 0, 5, 0.24, 4.05);
    box(p, c, 0, 0.27, 0, 4.93, 0.06, 4, true);
    box(p, slate, 0, 0.36, 0, 4.84, 0.14, 3.92);
    disc(still, ink, dx, 0.06, dz, 0.64, 0.08);
    band(still, c, dx, 0.13, dz, 0.56).rotation.x = PI / 2;
    if (i === 0) {
      // Arcade, glazed roof and square Moroccan tower.
      box(p, stone, 0, 1.19, -0.2, 3.86, 1.52, 2.5);
      box(p, teal, 0, 2, -0.2, 4.16, 0.2, 2.7);
      for (let j = -1; j <= 1; j++) {
        box(p, ink, j * 1.15, 0.92, 1.06, 0.82, 0.94, 0.1);
        disc(p, ink, j * 1.15, 1.36, 1.07, 0.413, 0.12).rotation.x = PI / 2;
        box(p, c, j * 1.15, 0.92, 1.126, 0.12, 0.64, 0.02, true);
        box(p, c, j * 1.15, 2.15, 1.06, 0.82, 0.045, 0.05, true);
      }
      mesh(p, pyramid, 0x138577, 0, 2.5, -0.2, 1.68, 1, 1.5).rotation.y =
        PI / 4;
      box(p, stone, -1.65, 1.98, -0.72, 0.87, 3.15, 0.87);
      box(p, c, -1.65, 3.37, -0.72, 0.93, 0.14, 0.93, true);
      mesh(p, pyramid, teal, -1.65, 3.95, -0.72, 0.76, 0.8, 0.76).rotation.y =
        PI / 4;
      disc(p, c, -1.65, 4.43, -0.72, 0.04, 0.4, true);
    } else if (i === 1) {
      for (const j of [-1, 1]) {
        box(p, ink, j * 1.5, 1.37, 0, 1.16, 1.94, 2.8);
        for (let k = 0; k < 4; k++)
          box(p, c, j * 1.5, 0.73 + 0.44 * k, 1.41, 0.85, 0.068, 0.03, true);
      }
      box(p, stone, 0, 1.65, -0.71, 3.62, 2.48, 1.1);
      box(p, ink, 0, 2.21, 0.04, 2.69, 1.7, 0.42);
      for (const j of [-1, 1])
        for (const k of [-1, 1])
          box(
            p,
            c,
            j * 0.63,
            2.22 + k * 0.16,
            0.28,
            0.55,
            0.105,
            0.05,
            true,
          ).rotation.z = -j * k * 0.69;
      box(p, c, 0, 2.23, 0.28, 0.115, 0.94, 0.06, true).rotation.z = -0.32;
      box(p, 0x46658f, 0, 0.94, 0.72, 1.45, 1.12, 1.07);
      box(p, c, 0, 0.79, 1.27, 1.1, 0.48, 0.03, true);
    } else if (i === 2) {
      for (let j = -1; j <= 1; j++) {
        const h = j === 0 ? 3.72 : 2.67;
        box(p, ink, j * 1.26, 0.43 + h / 2, 0, 1.14, h, 2.34);
        box(p, slate, j * 1.26, 0.45 + h, 0, 1.19, 0.19, 2.42);
        for (let k = 0; k < h * 3 - 1; k++) {
          box(p, 0x0b152d, j * 1.26, 0.71 + k * 0.32, 1.18, 1, 0.22, 0.03);
          box(
            p,
            k % 3 === 0 ? gold : c,
            j * 1.26 - 0.28,
            0.72 + k * 0.32,
            1.21,
            0.24,
            0.065,
            0.025,
            true,
          );
        }
        box(p, c, j * 1.26, 0.57 + h, 0, 1, 0.04, 0.11, true);
        for (const a of [-1, 1])
          box(p, c, j * 1.26 + a * 0.58, h / 2 + 0.42, 0, 0.028, h, 0.09, true);
      }
    } else if (i === 3) {
      box(p, 0xb85436, 0, 0.46, 0, 4.2, 0.07, 2.65);
      for (const s of [-1, 1]) {
        box(p, 0xffebcb, 0, 0.504, s * 1.27, 4, 0.02, 0.04, true);
        box(p, 0xffebcb, s * 2, 0.504, 0, 0.04, 0.02, 2.55, true);
        box(p, 0xffebcb, s * 0.82, 0.504, 0, 0.035, 0.02, 2.55, true);
        disc(p, c, 0, 1.14, s * 1.36, 0.045, 1.34, true);
      }
      for (let n = 0; n < 6; n++)
        box(p, stone, 0, 1.19 + n * 0.092, 0, 0.03, 0.027, 2.7);
      for (let n = 0; n < 15; n++)
        box(p, stone, 0, 1.43, n * 0.18 - 1.26, 0.03, 0.49, 0.02);
      const ball = mesh(
        scene,
        sphere,
        gold,
        x + 0.97,
        2,
        z,
        0.28,
        0.28,
        0.28,
        true,
      );
      moving.push([ball, "bounce"]);
    } else if (i === 4) {
      for (let n = 0; n < 3; n++) {
        disc(p, ink, 0, 0.58 + n * 0.22, 0, 1.82 - n * 0.22, 0.25);
        disc(p, c, 0, 0.7 + n * 0.22, 0, 1.82 - n * 0.22, 0.05, true);
      }
      const core = group(scene, x, 2.22, z);
      moving.push([core, "spin"]);
      mesh(core, gem, c, 0, 0, 0, 0.67, 0.95, 0.67, true);
      for (let j = 0; j < 3; j++) {
        const halo = band(core, j === 0 ? gold : c, 0, 0, 0, 1.19);
        halo.rotation.set(0.55, (j * PI) / 3, 0.4);
      }
    } else {
      for (let j of [-1, 1]) {
        box(p, stone, j * 1.67, 1.47, 0, 0.5, 2.1, 0.8);
        box(p, c, j * 1.67, 2.62, 0, 0.61, 0.18, 0.91, true);
        mesh(p, pyramid, teal, j * 1.67, 2.99, 0, 0.55, 0.7, 0.64).rotation.y =
          PI / 4;
      }
      for (let n = 0; n < 4; n++)
        band(p, n % 2 ? gold : blue, 0, 1.85, -n * 0.22, 1.41 - 0.08 * n);
      const portal = group(scene, x, 1.85, z);
      moving.push([portal, "gate"]);
      for (let k = 0; k < 8; k++)
        mesh(
          portal,
          gem,
          gold,
          cos((k * PI) / 4) * 1.12,
          sin((k * PI) / 4) * 1.12,
          0.13,
          0.08,
          0.16,
          0.08,
          true,
        );
    }
  });
  // Batch the fixed scenery so hundreds of window lights cost just a few draws.
  still.updateMatrixWorld();
  still.traverse((o) => {
    if (!o.isMesh) return;
    const id = o.geometry.id + "-" + o.material.id;
    if (!batches.has(id)) batches.set(id, []);
    batches.get(id).push(o);
  });
  const scenery = group();
  for (const list of batches.values()) {
    const batch = new T.InstancedMesh(
      list[0].geometry,
      list[0].material,
      list.length,
    );
    list.forEach((o, i) => batch.setMatrixAt(i, o.matrixWorld));
    scenery.add(batch);
  }
  scene.remove(still);
  still.clear();
  batches.clear();
  const player = group(),
    body = group(player),
    legs = [],
    arms = [];
  const skin = 0xce854e,
    hair = 0x17151d;
  box(body, 0x102141, 0, 1, 0, 0.67, 0.7, 0.42);
  box(body, gold, 0, 1.3, 0, 0.7, 0.16, 0.46, true);
  box(body, skin, 0, 1.71, 0, 0.65, 0.64, 0.58);
  box(body, hair, 0, 2.02, -0.01, 0.71, 0.21, 0.64);
  box(body, hair, 0, 1.81, -0.22, 0.7, 0.45, 0.19);
  box(body, hair, 0, 1.72, 0.304, 0.69, 0.052, 0.03);
  for (const s of [-1, 1]) {
    box(body, hair, s * 0.18, 1.71, 0.305, 0.275, 0.205, 0.04);
    box(body, 0x7ad7e8, s * 0.18, 1.71, 0.33, 0.2, 0.118, 0.025);
    const arm = group(body, s * 0.428, 1.24, 0),
      leg = group(body, s * 0.181, 0.72, 0);
    box(arm, ink, 0, -0.26, 0, 0.19, 0.55, 0.28);
    box(arm, skin, 0, -0.56, 0, 0.18, 0.19, 0.21);
    box(leg, hair, 0, -0.29, 0, 0.267, 0.55, 0.33);
    box(leg, stone, 0, -0.56, 0.066, 0.295, 0.18, 0.45);
    arms.push(arm);
    legs.push(leg);
  }
  const marker = group();
  disc(marker, 0x0c1430, 0, 0.064, 0, 0.56, 0.032);
  band(marker, gold, 0, 0.089, 0, 0.57).rotation.x = PI / 2;
  const ray = new T.Raycaster(),
    ground = new T.Plane(new T.Vector3(0, 1, 0), 0);
  const pos = player.position;
  let destination = null,
    near = -1,
    elapsed = 0,
    walk = 0,
    frame,
    last = performance.now(),
    lastRender = 0;
  const keys = new Set();
  function resize() {
    const w = host.clientWidth,
      h = host.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(
      w / (portrait ? 17.6 : 30.5),
      h / (portrait ? 23.5 : 19.8),
    );
    renderer.setSize(w, h, false);
    Object.assign(camera, {
      left: -w / 2 / scale,
      right: w / 2 / scale,
      top: h / 2 / scale,
      bottom: -h / 2 / scale,
    });
    camera.position.set(portrait ? 1.6 : 4, 34, 25);
    camera.lookAt(0, 1, 0);
    camera.updateProjectionMatrix();
    camera.updateMatrixWorld();
    const actors = [player, marker, ...moving.map(([obj]) => obj)];
    actors.forEach((actor) => {
      actor.visible = false;
    });
    scenery.visible = true;
    renderer.render(scene, camera);
    backdrop.width = canvas.width;
    backdrop.height = canvas.height;
    paint.drawImage(canvas, 0, 0);
    scenery.visible = false;
    actors.forEach((actor) => {
      actor.visible = true;
    });
    renderer.render(scene, camera);
    locations.forEach(({ x, z }, i) => {
      const v = new T.Vector3(x, 0, z + (portrait ? 2.38 : 2.32)).project(
        camera,
      );
      labels[i].style.left = (v.x + 1) * 50 + "%";
      labels[i].style.top = host.offsetTop + ((1 - v.y) * h) / 2 + "px";
    });
  }
  const size = new ResizeObserver(resize);
  size.observe(host);
  resize();
  function travel(i) {
    const { dx, dz } = locations[i];
    destination = { x: dx, z: dz, i };
  }
  function click(e) {
    const b = canvas.getBoundingClientRect();
    ray.setFromCamera(
      {
        x: ((e.clientX - b.left) / b.width) * 2 - 1,
        y: 1 - ((e.clientY - b.top) / b.height) * 2,
      },
      camera,
    );
    const hit = ray.ray.intersectPlane(ground, new T.Vector3());
    if (!hit) return;
    const i = locations.findIndex(
      (p) =>
        Math.abs(p.x - hit.x) < 2.65 && hit.z > p.z - 4.6 && hit.z < p.z + 2.3,
    );
    if (i >= 0) travel(i);
    else
      destination = {
        x: clamp(hit.x, portrait ? 2.24 : 11.7),
        z: clamp(hit.z, portrait ? 10 : 2.63),
        i: -1,
      };
  }
  function keyboard(e) {
    if (controls.paused || e.altKey || e.metaKey || e.ctrlKey) return;
    if (
      ![
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "KeyA",
        "KeyD",
        "KeyW",
        "KeyS",
        "KeyZ",
        "KeyQ",
        "KeyE",
      ].includes(e.code)
    )
      return;
    e.preventDefault();
    if (e.code === "KeyE") {
      if (e.type === "keydown" && !e.repeat && near >= 0) controls.open(near);
      return;
    }
    if (e.type === "keydown") keys.add(e.code);
    else keys.delete(e.code);
  }
  const clear = () => {
    keys.clear();
    controls.axis = [0, 0];
  };
  function tick(now) {
    frame = requestAnimationFrame(tick);
    if (controls.paused) {
      clear();
      destination = null;
      last = now;
      return;
    }
    if (now - lastRender < 30) return;
    if (
      !destination &&
      !keys.size &&
      !controls.axis.some(Boolean) &&
      lastRender &&
      (reduce || now - lastRender < 65)
    ) {
      last = now;
      return;
    }
    const dt = Math.min(0.18, (now - last) / 1000);
    last = lastRender = now;
    elapsed += dt;
    const held = (...codes) => Number(codes.some((c) => keys.has(c)));
    let dx =
        held("KeyD", "ArrowRight") -
        held("KeyA", "KeyQ", "ArrowLeft") +
        controls.axis[0],
      dz =
        held("KeyS", "ArrowDown") -
        held("KeyW", "KeyZ", "ArrowUp") +
        controls.axis[1];
    if (dx || dz) destination = null;
    if (destination) {
      dx = destination.x - pos.x;
      dz = destination.z - pos.z;
      if (hypot(dx, dz) < 0.14 || reduce) {
        const { x, z, i } = destination;
        destination = null;
        pos.set(x, 0, z);
        dx = dz = 0;
        if (i >= 0) controls.open(i);
      }
    }
    const distance = hypot(dx, dz);
    if (distance) {
      const step = Math.min(dt * 7.6, distance);
      pos.x = clamp(pos.x + (step * dx) / distance, portrait ? 2.24 : 11.7);
      pos.z = clamp(pos.z + (step * dz) / distance, portrait ? 10 : 2.63);
      player.rotation.y = Math.atan2(dx, dz);
      walk += step * 2.95;
    }
    const stride = distance && !reduce ? sin(walk) * 0.67 : 0;
    legs[0].rotation.x = arms[1].rotation.x = stride;
    legs[1].rotation.x = arms[0].rotation.x = -stride;
    body.position.y = 0.08 + Math.abs(stride) * 0.16;
    marker.position.copy(pos);
    const nearest = locations.findIndex(
      (p) => hypot(pos.x - p.dx, pos.z - p.dz) < 1.46,
    );
    if (near !== nearest) {
      near = nearest;
      controls.near(near);
    }
    if (!reduce)
      for (const [obj, type] of moving) {
        if (type === "bounce")
          obj.position.y = 0.81 + 1.6 * (1 - (((elapsed * 1.8) % 2) - 1) ** 2);
        if (type === "spin") obj.rotation.y = elapsed;
        if (type === "gate") obj.rotation.z = elapsed * 0.67;
      }
    renderer.render(scene, camera);
  }
  controls.travel = travel;
  window.addEventListener("keydown", keyboard);
  window.addEventListener("keyup", keyboard);
  window.addEventListener("blur", clear);
  canvas.addEventListener("click", click);
  frame = requestAnimationFrame(tick);
  return () => {
    cancelAnimationFrame(frame);
    size.disconnect();
    clear();
    window.removeEventListener("keydown", keyboard);
    window.removeEventListener("keyup", keyboard);
    window.removeEventListener("blur", clear);
    canvas.removeEventListener("click", click);
    scene.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
    });
    for (const obj of [
      cube,
      column,
      gem,
      ring,
      sphere,
      pyramid,
      ...mats.values(),
    ])
      obj.dispose();
    renderer.dispose();
    canvas.remove();
    backdrop.remove();
  };
}
