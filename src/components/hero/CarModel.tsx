"use client";
/* eslint-disable react-hooks/immutability -- three.js uniforms are mutable objects updated every frame by design */

import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer, useGLTF, useProgress } from "@react-three/drei";
import type { MotionValue } from "motion/react";
import { CarPoster, MODEL_URL, TIMING } from "./CarPoster";
import { applyMoldFill, createMoldLineMaterial, createMoldUniforms, type MoldUniforms } from "./moldFillMaterial";

const LENGTH = 4; // car length in scene units
// Atlas-style line art: warm white lines on near-black.
const BLUEPRINT = "#eee8e8";

const ramp = (p: number, [a, b]: readonly [number, number]) => Math.min(1, Math.max(0, (p - a) / (b - a)));
const smooth = (t: number) => t * t * (3 - 2 * t);

/** Map the model's own material names to nicer finishes. */
function tuneFinish(m: THREE.MeshStandardMaterial) {
  const name = m.name;
  if (name === "chrome" || name === "lights") {
    m.color.set("#e3e7ec");
    m.metalness = 1;
    m.roughness = 0.12;
  } else if (name === "silver") {
    m.metalness = 1;
    m.roughness = 0.22;
  } else if (name === "body") {
    m.metalness = 0.45;
    m.roughness = 0.2;
  }
  m.emissive?.set("#000000");
  m.envMapIntensity = 1.2;
}

type Labels = React.RefObject<(HTMLDivElement | null)[]>;

/** Gate tip in the nozzle's local space, and a scratch vector for projecting labels. */
const GATE_ANCHOR = new THREE.Vector3(0.14, 0.2, 0);
const scratch = new THREE.Vector3();

function Car({ progress, u, labels }: { progress: MotionValue<number>; u: MoldUniforms; labels: Labels }) {
  const { scene } = useGLTF(MODEL_URL, false, true);
  const stream = useRef<THREE.Mesh>(null);
  const nozzle = useRef<THREE.Group>(null);

  const { root, lines, height } = useMemo(() => {
    const root = scene.clone(true);
    const box = new THREE.Box3().setFromObject(root);
    const size = box.getSize(new THREE.Vector3());
    const s = LENGTH / size.z;
    const center = box.getCenter(new THREE.Vector3());
    root.scale.setScalar(s);
    root.position.set(-center.x * s, -box.min.y * s, -center.z * s);
    root.updateMatrixWorld(true);

    const lineMat = createMoldLineMaterial(u, BLUEPRINT);
    const lines = new THREE.Group();
    const patched = new Set<THREE.Material>();
    root.traverse((o) => {
      const mesh = o as THREE.Mesh;
      if (!mesh.isMesh) return;
      const mat = mesh.material as THREE.MeshStandardMaterial;
      if (!patched.has(mat)) {
        patched.add(mat);
        tuneFinish(mat);
        applyMoldFill(mat, u);
      }
      const edges = new THREE.LineSegments(new THREE.EdgesGeometry(mesh.geometry, 32), lineMat);
      edges.matrixAutoUpdate = false;
      edges.matrix.copy(mesh.matrixWorld);
      lines.add(edges);
    });
    return { root, lines, height: size.y * s };
  }, [scene, u]);

  useEffect(() => {
    u.uHeight.value = height;
    u.uHalfLen.value = LENGTH / 2;
  }, [height, u]);

  const start = useRef<number | null>(null);
  useFrame((state) => {
    const p = progress.get();
    const t = state.clock.elapsedTime;
    start.current ??= t;

    const fill = ramp(p, TIMING.fill);
    const cool = smooth(ramp(p, TIMING.cool));
    const finish = smooth(ramp(p, TIMING.finish));
    u.uTime.value = t;
    u.uReveal.value = Math.min(1.1, (t - start.current) / 1.8);
    // Beyond 1 so ripples never leave the roof unfilled.
    u.uFill.value = fill <= 0 ? -0.2 : fill >= 1 ? 1.4 : fill * 1.1 - 0.02;
    u.uCool.value = cool;
    u.uFinish.value = finish;
    u.uLineAlpha.value = 1 - finish;

    // The pour from the injection nozzle down to the liquid surface.
    const pouring = fill > 0 && fill < 1 ? 1 : 0;
    const top = height * 1.6;
    const surface = Math.min(top, Math.max(0, (u.uFill.value / 0.86) * height));
    if (stream.current) {
      stream.current.visible = pouring === 1;
      stream.current.scale.y = Math.max(0.001, top - surface);
      stream.current.position.y = (top + surface) / 2;
      stream.current.scale.x = stream.current.scale.z = 1 + Math.sin(t * 18) * 0.12;
    }
    if (nozzle.current) {
      const show = 1 - smooth(ramp(p, [0.58, 0.64]));
      nozzle.current.visible = show > 0.01;
      nozzle.current.position.y = top + (1 - show) * 0.6;
    }
    // Plain DOM labels over the canvas, pinned to points on the scene each frame.
    const labelAlpha = 1 - smooth(ramp(p, [0.5, 0.62]));
    const { camera, size } = state;
    const anchors = [
      nozzle.current ? nozzle.current.localToWorld(scratch.copy(GATE_ANCHOR)) : null,
      scratch.clone().set(0, height * 1.08, -LENGTH * 0.44),
    ];
    labels.current.forEach((el, i) => {
      const at = anchors[i];
      if (!el) return;
      if (!at) return void (el.style.opacity = "0");
      at.project(camera);
      const x = ((at.x + 1) / 2) * size.width;
      const y = ((1 - at.y) / 2) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.opacity = String(at.z < 1 ? labelAlpha : 0);
    });
  });

  return (
    <group>
      <primitive object={root} />
      <primitive object={lines} />
      <group ref={nozzle}>
        <mesh position={[0, 0.18, 0]}>
          <cylinderGeometry args={[0.06, 0.03, 0.36, 24]} />
          <meshStandardMaterial color="#9aa1ab" metalness={1} roughness={0.25} />
        </mesh>
      </group>
      <mesh ref={stream}>
        <cylinderGeometry args={[0.014, 0.018, 1, 12]} />
        <meshBasicMaterial color="#ffb36b" toneMapped={false} />
      </mesh>
    </group>
  );
}

/**
 * Three-quarter view that orbits a little with scroll. The canvas covers the
 * whole hero, so the car is framed into a region of it: right of the copy on
 * wide screens, under the copy on narrow ones.
 */
function Rig({ progress }: { progress: MotionValue<number> }) {
  const { camera, size } = useThree();
  const target = useMemo(() => new THREE.Vector3(0, 0.45, 0), []);
  useFrame(() => {
    const p = progress.get();
    const cam = camera as THREE.PerspectiveCamera;
    const { width: w, height: h } = size;
    const wide = w / h > 1.15;
    // Where the car sits (fractions of the canvas) and how much of it it may take.
    const [cx, cy, fracW, fracH] = wide ? [0.46, 0.74, 0.56, 0.36] : [0.5, 0.8, 0.96, 0.28];
    const tanV = Math.tan(THREE.MathUtils.degToRad(cam.fov / 2));
    const tanH = tanV * (w / h);
    const dist = Math.max(2.3 / (tanH * fracW), 1.05 / (tanV * fracH));

    const angle = THREE.MathUtils.degToRad(-58 + p * 34);
    camera.position.set(Math.sin(angle) * dist, 0.3 * dist, Math.cos(angle) * dist);
    camera.lookAt(target);
    cam.setViewOffset(w, h, (0.5 - cx) * w, (0.5 - cy) * h, w, h);
  });
  return null;
}

function Lights({ progress }: { progress: MotionValue<number> }) {
  const sweep = useRef<THREE.PointLight>(null);
  useFrame(() => {
    const p = progress.get();
    if (sweep.current) {
      const k = ramp(p, [0.78, 1]);
      sweep.current.position.set(0, 1.6, 3.2 - k * 6.4);
      sweep.current.intensity = Math.sin(k * Math.PI) * 14;
    }
  });
  return (
    <>
      <ambientLight intensity={0.25} />
      <directionalLight position={[3, 5, 2]} intensity={1.4} />
      <pointLight ref={sweep} distance={8} color="#ffffff" />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={3} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[-5, 1.5, 0]} rotation-y={Math.PI / 2} scale={[8, 1.5, 1]} />
        <Lightformer form="rect" intensity={1.6} position={[5, 1.5, 0]} rotation-y={-Math.PI / 2} scale={[8, 1.5, 1]} />
        <Lightformer form="rect" intensity={0.8} color="#ffd9c2" position={[0, 1, -6]} scale={[10, 2, 1]} />
      </Environment>
    </>
  );
}

function Shadow({ progress }: { progress: MotionValue<number> }) {
  const [opacity, setOpacity] = useState(0);
  useFrame(() => {
    const next = Math.round(ramp(progress.get(), TIMING.fill) * 10) / 10;
    if (next !== opacity) setOpacity(next);
  });
  return (
    <ContactShadows position={[0, 0, 0]} opacity={0.55 * opacity} scale={6} blur={2.4} far={1.2} resolution={512} />
  );
}

function LoadingLabel() {
  const { active, progress } = useProgress();
  if (!active) return null;
  return (
    <p className="label absolute inset-0 grid place-items-center tabular-nums">
      Loading model {String(Math.round(progress)).padStart(3, "0")}%
    </p>
  );
}

export default function CarModel({ progress }: { progress: MotionValue<number> }) {
  const u = useMemo(() => createMoldUniforms(), []);
  const labels = useRef<(HTMLDivElement | null)[]>([]);
  const wrap = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={wrap} className="relative h-full w-full">
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 26, near: 0.1, far: 100 }}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
        fallback={<CarPoster />}
      >
        <Rig progress={progress} />
        <Lights progress={progress} />
        <Suspense fallback={null}>
          <Car progress={progress} u={u} labels={labels} />
          <Shadow progress={progress} />
        </Suspense>
      </Canvas>
      {["Gate · 240 °C", "Cavity 01"].map((text, i) => (
        <div
          key={text}
          ref={(el) => {
            labels.current[i] = el;
          }}
          aria-hidden
          className="label pointer-events-none absolute left-0 top-0 whitespace-nowrap !text-[10px] !text-paper opacity-0"
        >
          {text}
        </div>
      ))}
      <LoadingLabel />
    </div>
  );
}

useGLTF.preload(MODEL_URL, false, true);
