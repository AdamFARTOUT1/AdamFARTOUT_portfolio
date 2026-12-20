"use client";

import { useRef, useMemo, useEffect, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";

// Abstract "Thinking Man" built from particles forming a head/body silhouette
function createRandom() {
  // Seeded so the figure stays stable across mounts.
  let seed = 814;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  }
  return random;
}
function ThinkingManParticles() {
  const groupRef = useRef();
  const pointsRef = useRef();
  const mouseRef = useRef({ x: 0, y: 0 });

  const { positions, basePositions, colors } = useMemo(() => {
    const random = createRandom();
    const count = 2300;
    const pos = new Float32Array(count * 3);
    const base = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      let x, y, z;
      const section = random();

      if (section < 0.3) {
        // Head — sphere at top
        const r = 0.6 + random() * 0.15;
        const theta = random() * Math.PI * 2;
        const phi = Math.acos(2 * random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta) + 2.2;
        z = r * Math.cos(phi);
      } else if (section < 0.45) {
        // "Thinking" arm — bent forward toward chin
        const t = random();
        x = -0.5 + t * 0.8 + (random() - 0.5) * 0.15;
        y = 0.5 + t * 1.2 + (random() - 0.5) * 0.15;
        z = 0.3 - t * 0.4 + (random() - 0.5) * 0.1;
      } else if (section < 0.7) {
        // Torso — cylinder shape
        const angle = random() * Math.PI * 2;
        const r = 0.5 + random() * 0.2;
        x = Math.cos(angle) * r * 0.7;
        y = random() * 1.5 + 0.2;
        z = Math.sin(angle) * r * 0.5;
      } else if (section < 0.85) {
        // Seated legs
        const t = random();
        const leg = random() > 0.5 ? 1 : -1;
        x = leg * (0.2 + t * 0.4) + (random() - 0.5) * 0.1;
        y = -0.2 - t * 0.6 + (random() - 0.5) * 0.1;
        z = 0.3 + t * 0.5 + (random() - 0.5) * 0.1;
      } else {
        // Ambient floating particles around the figure
        const r = 2 + random() * 2;
        const theta = random() * Math.PI * 2;
        const phi = Math.acos(2 * random() - 1);
        x = r * Math.sin(phi) * Math.cos(theta);
        y = r * Math.sin(phi) * Math.sin(theta) + 1;
        z = r * Math.cos(phi);
      }

      const i3 = i * 3;
      pos[i3] = x;
      pos[i3 + 1] = y;
      pos[i3 + 2] = z;
      base[i3] = x;
      base[i3 + 1] = y;
      base[i3 + 2] = z;

      // Gold tones
      const intensity = 0.5 + random() * 0.5;
      col[i3] = 0.8 * intensity;
      col[i3 + 1] = 0.62 * intensity;
      col[i3 + 2] = 0.04 * intensity;
    }

    return { positions: pos, basePositions: base, colors: col };
  }, []);

  useEffect(() => {
    const handleMouseMove = (e) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  useFrame((state) => {
    if (!pointsRef.current || !groupRef.current) return;
    const time = state.clock.elapsedTime;
    const expansion = 1 + Math.sin(time * 0.5) * 0.04;
    groupRef.current.scale.setScalar(expansion);
    const posArray = pointsRef.current.geometry.attributes.position.array;

    for (let i = 0; i < posArray.length / 3; i++) {
      const i3 = i * 3;
      // Gentle breathing/floating effect
      posArray[i3] = basePositions[i3] + Math.sin(time * 0.5 + i * 0.1) * 0.03;
      posArray[i3 + 1] =
        basePositions[i3 + 1] + Math.cos(time * 0.4 + i * 0.15) * 0.04;
      posArray[i3 + 2] =
        basePositions[i3 + 2] + Math.sin(time * 0.3 + i * 0.05) * 0.02;
    }
    pointsRef.current.geometry.attributes.position.needsUpdate = true;

    // Gentle rotation following mouse
    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      mouseRef.current.x * 0.85,
      0.02,
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      -mouseRef.current.y * 0.15,
      0.02,
    );

    // Slow idle rotation
    groupRef.current.rotation.y += 0.001;
  });

  return (
    <group ref={groupRef} position={[0, -0.5, 0]}>
      <points ref={pointsRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            count={positions.length / 3}
            array={positions}
            itemSize={3}
          />
          <bufferAttribute
            attach="attributes-color"
            count={colors.length / 3}
            array={colors}
            itemSize={3}
          />
        </bufferGeometry>
        <pointsMaterial
          vertexColors
          size={0.036}
          sizeAttenuation
          transparent
          opacity={0.7}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
    </group>
  );
}

export default function Hero3D() {
  const [enabled, enable] = useState(false);
  useEffect(() => {
    const test = document.createElement("canvas").getContext("webgl2");
    if (!test) return;
    test.getExtension("WEBGL_lose_context")?.loseContext();
    const frame = requestAnimationFrame(() => enable(true));
    return () => cancelAnimationFrame(frame);
  }, []);
  return (
    <div className="particles" aria-hidden="true">
      {enabled ? (
        <Canvas
          camera={{ position: [0, 1.5, 6], fov: 50 }}
          dpr={[1, 1.35]}
          gl={{ antialias: false, alpha: true }}
        >
          <ThinkingManParticles />
        </Canvas>
      ) : null}
    </div>
  );
}
