"use client";

import { useEffect, useRef, type RefObject } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { MotionValue } from "motion/react";
import { HERO_CAMERA, WORKSTATION_POSE } from "./pose";
import { createWorkstation, type Workstation } from "./workstation";

export interface HeroSceneProps {
  /** 0 while the hero fills the viewport, 1 once it has scrolled away. */
  scrollProgress: MotionValue<number>;
  /** On screen in a visible tab. The render loop stops otherwise. */
  active: boolean;
  /** The page intro is over; the workstation may make its entrance. */
  started: boolean;
  reducedMotion: boolean;
  /** Fine pointer available: enables parallax. */
  interactive: boolean;
  /** The pointer is over the scene. */
  hoverRef: RefObject<boolean>;
  quality: "low" | "high";
  onReady: () => void;
  onContextLost: () => void;
}

const FLOOR_Y = -1.05;
const ENTRANCE_S = 1.9;

const easeOutExpo = (t: number) => (t >= 1 ? 1 : 1 - Math.pow(2, -10 * t));
const clamp01 = (n: number) => Math.min(1, Math.max(0, n));

type RigProps = Omit<HeroSceneProps, "active" | "onContextLost">;

function Rig({ scrollProgress, started, reducedMotion, interactive, hoverRef, quality, onReady }: RigProps) {
  const pose = useRef<THREE.Group>(null);
  const station = useRef<Workstation | null>(null);
  const pointer = useRef({ x: 0, y: 0 });
  const motion = useRef({ time: 0, frames: 0, entrance: 0, assembling: false, x: 0, y: 0, hover: 0 });
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    const parent = pose.current;
    if (!parent) return;
    const created = createWorkstation({ detail: quality === "high" ? 5 : 3 });
    station.current = created;
    parent.add(created.root);
    invalidate();
    return () => {
      parent.remove(created.root);
      created.dispose();
      station.current = null;
    };
  }, [quality, invalidate]);

  useEffect(() => {
    if (!interactive || reducedMotion) return;
    const onMove = (e: PointerEvent) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [interactive, reducedMotion]);

  useFrame((_, rawDelta) => {
    const group = pose.current;
    const ws = station.current;
    if (!group || !ws) return;
    const m = motion.current;
    const delta = Math.min(rawDelta, 1 / 20);

    m.frames += 1;
    // Assemble only when the scene was ready before the intro ended. If it
    // arrives late, it takes over from the poster in the resting pose instead.
    if (m.frames === 1) m.assembling = !started && !reducedMotion;
    if (m.frames === 2) onReady();
    else if (m.frames < 2) invalidate();

    if (reducedMotion) {
      ws.setTime(0, true);
      group.rotation.set(WORKSTATION_POSE.pitch, WORKSTATION_POSE.yaw, 0);
      return;
    }

    if (started) {
      m.time += delta;
      m.entrance = Math.min(m.entrance + delta, ENTRANCE_S);
    }

    // Critically damped followers for pointer and hover
    const follow = 1 - Math.exp(-delta * 3.2);
    m.x += (pointer.current.x - m.x) * follow;
    m.y += (pointer.current.y - m.y) * follow;
    m.hover += ((hoverRef.current ? 1 : 0) - m.hover) * follow;

    const scrolled = scrollProgress.get();
    const step = (from: number, span: number) =>
      m.assembling ? 1 - easeOutExpo(clamp01((m.entrance / ENTRANCE_S - from) / span)) : 0;
    const enter = step(0, 0.8);

    group.rotation.y = WORKSTATION_POSE.yaw + Math.sin(m.time * 0.32) * 0.2 + m.x * 0.2 + scrolled * 0.7 - enter * 1.1;
    group.rotation.x = WORKSTATION_POSE.pitch + m.y * 0.05 + scrolled * 0.12;
    group.position.y = Math.sin(m.time * 0.85) * 0.075 + scrolled * 0.6 - enter * 0.7;

    // Hovering lets the pieces breathe apart by a few millimetres.
    ws.parts.body.position.y = m.hover * 0.1 + step(0.06, 0.8) * 1.5;
    ws.parts.keyboard.position.y = 0.02 + m.hover * 0.06 + step(0.14, 0.8) * 1.1;
    ws.parts.mouse.position.y = m.hover * 0.06 + step(0.2, 0.8) * 1.3;

    ws.setTime(m.time);
  });

  return <group ref={pose} rotation={[WORKSTATION_POSE.pitch, WORKSTATION_POSE.yaw, 0]} />;
}

function aimCamera(camera: THREE.Camera) {
  camera.lookAt(...HERO_CAMERA.target);
}

export default function HeroScene({ active, onContextLost, ...rig }: HeroSceneProps) {
  const shadowSize = rig.quality === "high" ? 2048 : 1024;
  return (
    <Canvas
      shadows={{ type: THREE.PCFShadowMap }}
      frameloop={active && !rig.reducedMotion ? "always" : "demand"}
      dpr={rig.quality === "high" ? [1, 1.75] : [1, 1.5]}
      camera={{ fov: HERO_CAMERA.fov, position: HERO_CAMERA.position, near: 5, far: 40 }}
      gl={{ antialias: true, alpha: true, powerPreference: "high-performance", toneMapping: THREE.NoToneMapping }}
      style={{ pointerEvents: "none" }}
      onCreated={({ gl, camera }) => {
        aimCamera(camera);
        gl.domElement.addEventListener("webglcontextlost", onContextLost, { once: true });
      }}
    >
      {/* Same direction and colour as the offline studio light */}
      <directionalLight
        castShadow
        color="#FFF3EA"
        intensity={2.5}
        position={[-6.6, 11.2, 9.2]}
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-left={-5}
        shadow-camera-right={5}
        shadow-camera-top={5}
        shadow-camera-bottom={-5}
        shadow-camera-near={2}
        shadow-camera-far={30}
        shadow-bias={-0.0006}
        shadow-normalBias={0.025}
        shadow-radius={6}
        shadow-intensity={0.72}
      />
      <directionalLight color="#FFDCCB" intensity={0.55} position={[8, 3, 5]} />
      <hemisphereLight color="#FFF6F0" groundColor="#C08F88" intensity={1.75} />
      <Rig {...rig} />
      <mesh receiveShadow rotation-x={-Math.PI / 2} position-y={FLOOR_Y}>
        <planeGeometry args={[30, 30]} />
        <shadowMaterial color="#4A3038" opacity={0.34} />
      </mesh>
    </Canvas>
  );
}
