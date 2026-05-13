import { Suspense, lazy, useRef, useMemo, useEffect } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

// ─── Try loading Spline ───
const SplineScene = lazy(() =>
  import("@splinetool/react-spline").then((mod) => ({ default: mod.default }))
);

/* ═══════════════════════════════════════════════════
   Mouse parallax camera — follows cursor for 3D depth
   ═══════════════════════════════════════════════════ */

function MouseParallaxCamera() {
  const { camera } = useThree();
  const mouse = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("mousemove", handler, { passive: true });
    return () => window.removeEventListener("mousemove", handler);
  }, []);

  useFrame(() => {
    camera.position.x += (mouse.current.x * 0.5 - camera.position.x) * 0.03;
    camera.position.y += (-mouse.current.y * 0.3 - camera.position.y) * 0.03;
    camera.lookAt(0, 0, 0);
  });

  return null;
}

/* ─── Teal/cyan nebula particles ─── */
function NebulaParticles({ count = 1500 }: { count?: number }) {
  const ref = useRef<THREE.Points>(null!);

  const [positions, colors] = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);

    for (let i = 0; i < count; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 2 + Math.random() * 10;

      pos[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i * 3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i * 3 + 2] = r * Math.cos(phi);

      const t = Math.random();
      if (t < 0.5) { // teal
        col[i * 3] = 0.08; col[i * 3 + 1] = 0.72; col[i * 3 + 2] = 0.65;
      } else if (t < 0.8) { // amber
        col[i * 3] = 0.96; col[i * 3 + 1] = 0.62; col[i * 3 + 2] = 0.04;
      } else { // cyan
        col[i * 3] = 0.08; col[i * 3 + 1] = 0.71; col[i * 3 + 2] = 0.83;
      }
    }
    return [pos, col];
  }, [count]);

  useFrame((state) => {
    if (!ref.current) return;
    ref.current.rotation.y = state.clock.elapsedTime * 0.015;
    ref.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.008) * 0.05;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} count={count} itemSize={3} />
        <bufferAttribute attach="attributes-color" args={[colors, 3]} count={count} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.025} vertexColors transparent opacity={0.45} sizeAttenuation blending={THREE.AdditiveBlending} depthWrite={false} />
    </points>
  );
}

/* ─── Floating wireframe education shapes ─── */
function FloatingShapes() {
  const bookRef = useRef<THREE.Mesh>(null!);
  const atomRef = useRef<THREE.Mesh>(null!);
  const pyramidRef = useRef<THREE.Mesh>(null!);
  const ringRef = useRef<THREE.Mesh>(null!);
  const cubeRef = useRef<THREE.Mesh>(null!);
  const dodecRef = useRef<THREE.Mesh>(null!);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (bookRef.current) {
      bookRef.current.position.set(Math.sin(t * 0.2) * 3.5, Math.cos(t * 0.3) * 1.5 + 1, -4);
      bookRef.current.rotation.y = t * 0.15;
      bookRef.current.rotation.z = Math.sin(t * 0.2) * 0.2;
    }
    if (atomRef.current) {
      atomRef.current.position.set(Math.cos(t * 0.18) * 4, Math.sin(t * 0.25) * 2 - 1, -5);
      atomRef.current.rotation.x = t * 0.3;
      atomRef.current.rotation.y = t * 0.2;
    }
    if (pyramidRef.current) {
      pyramidRef.current.position.set(Math.sin(t * 0.15 + 2) * 3, Math.cos(t * 0.2 + 1) * 2, -6);
      pyramidRef.current.rotation.y = t * 0.1;
    }
    if (ringRef.current) {
      ringRef.current.position.set(Math.cos(t * 0.22 + 3) * 3.5, Math.sin(t * 0.18 + 2) * 1.5, -4.5);
      ringRef.current.rotation.x = t * 0.25;
      ringRef.current.rotation.z = t * 0.15;
    }
    if (cubeRef.current) {
      cubeRef.current.position.set(Math.sin(t * 0.12 + 4) * 4, Math.cos(t * 0.16 + 3) * 2.5, -5.5);
      cubeRef.current.rotation.x = t * 0.08;
      cubeRef.current.rotation.y = t * 0.12;
    }
    if (dodecRef.current) {
      dodecRef.current.position.set(Math.cos(t * 0.14 + 5) * 3, Math.sin(t * 0.2 + 4) * 1.5 - 1.5, -5);
      dodecRef.current.rotation.x = t * 0.06;
      dodecRef.current.rotation.z = t * 0.1;
    }
  });

  return (
    <>
      <mesh ref={bookRef}><boxGeometry args={[1.4, 0.15, 1]} /><meshBasicMaterial color="#14b8a6" transparent opacity={0.05} wireframe /></mesh>
      <mesh ref={atomRef}><icosahedronGeometry args={[0.55, 1]} /><meshBasicMaterial color="#06b6d4" transparent opacity={0.04} wireframe /></mesh>
      <mesh ref={pyramidRef}><tetrahedronGeometry args={[0.7, 0]} /><meshBasicMaterial color="#f59e0b" transparent opacity={0.04} wireframe /></mesh>
      <mesh ref={ringRef}><torusGeometry args={[0.6, 0.06, 8, 32]} /><meshBasicMaterial color="#22d3ee" transparent opacity={0.05} /></mesh>
      <mesh ref={cubeRef}><boxGeometry args={[0.6, 0.6, 0.6]} /><meshBasicMaterial color="#0ea5e9" transparent opacity={0.035} wireframe /></mesh>
      <mesh ref={dodecRef}><dodecahedronGeometry args={[0.45, 0]} /><meshBasicMaterial color="#14b8a6" transparent opacity={0.04} wireframe /></mesh>
    </>
  );
}

/* ─── Connection lines ─── */
function ConnectionLines() {
  const ref = useRef<THREE.LineSegments>(null!);

  const lineGeo = useMemo(() => {
    const points: number[] = [];
    for (let i = 0; i < 12; i++) {
      points.push(
        (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6, -3 - Math.random() * 5,
        (Math.random() - 0.5) * 10, (Math.random() - 0.5) * 6, -3 - Math.random() * 5
      );
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.Float32BufferAttribute(points, 3));
    return geo;
  }, []);

  useFrame((state) => {
    if (ref.current) ref.current.rotation.y = state.clock.elapsedTime * 0.005;
  });

  return (
    <lineSegments ref={ref} geometry={lineGeo}>
      <lineBasicMaterial color="#14b8a6" transparent opacity={0.03} />
    </lineSegments>
  );
}

/* ═══════════════════════════════════════════════════ */

interface SceneBackgroundProps {
  className?: string;
  intensity?: "low" | "medium" | "high";
  splineUrl?: string;
}

export function SceneBackground({
  className = "",
  intensity = "medium",
  splineUrl,
}: SceneBackgroundProps) {
  if (splineUrl) {
    return (
      <div className={`fixed inset-0 -z-10 ${className}`}>
        <Suspense fallback={<ThreeJSScene intensity={intensity} />}>
          <SplineScene scene={splineUrl} style={{ width: "100%", height: "100%" }} />
        </Suspense>
      </div>
    );
  }

  return <ThreeJSScene intensity={intensity} className={className} />;
}

function ThreeJSScene({
  intensity = "medium",
  className = "",
}: {
  intensity?: "low" | "medium" | "high";
  className?: string;
}) {
  const particleCount = intensity === "low" ? 800 : intensity === "medium" ? 1500 : 2000;

  return (
    <div className={`fixed inset-0 -z-10 ${className}`} style={{ background: "hsl(220 30% 5%)" }}>
      <Canvas
        camera={{ position: [0, 0, 6], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{ antialias: false, alpha: false, powerPreference: "default" }}
        style={{ background: "hsl(220, 30%, 5%)" }}
        frameloop="always"
      >
        <color attach="background" args={["hsl(220, 30%, 5%)"]} />
        <ambientLight intensity={0.08} />
        <MouseParallaxCamera />
        <NebulaParticles count={particleCount} />
        {intensity !== "low" && <FloatingShapes />}
        {intensity === "high" && <ConnectionLines />}
      </Canvas>
    </div>
  );
}
