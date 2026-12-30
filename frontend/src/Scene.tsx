import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { useRef, useMemo, useState, useEffect } from "react";
import { CatmullRomCurve3, Vector3, type Group } from "three";
import type { Row } from "./ui";

function Orb({ active, fps }: { active: boolean; fps: number }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const timer = setInterval(() => invalidate(), Math.ceil(1000 / fps));
    return () => clearInterval(timer);
  }, [invalidate, fps]);
  const group = useRef<Group>(null);
  useFrame(({ clock, pointer }, dt) => {
    if (group.current) {
      const t = clock.elapsedTime;
      group.current.rotation.y += Math.min(dt, 0.08) * (active ? 1.9 : 0.32);
      group.current.rotation.x = pointer.y * 0.5 + Math.sin(t * 0.7) * 0.26;
      group.current.rotation.z = pointer.x * 0.5;
      group.current.scale.setScalar(
        0.94 + 0.045 * Math.sin(t * (active ? 5 : 1.6)),
      );
    }
  });
  return (
    <group ref={group}>
      <mesh>
        <icosahedronGeometry args={[1, 3]} />
        <meshStandardMaterial
          color="#272ca5"
          emissive="#15134a"
          roughness={0.23}
          metalness={0.38}
        />
      </mesh>
      <mesh>
        <icosahedronGeometry args={[1.08, 3]} />
        <meshBasicMaterial
          color="#78eaff"
          transparent
          opacity={0.29}
          wireframe
        />
      </mesh>
      {Array.from({ length: fps === 12 ? 5 : 8 }, (_, i) => (
        <mesh key={i} rotation={[i * 0.31, i * 0.7, 0.6]}>
          <torusGeometry
            args={[
              1.22 + 0.055 * i,
              i % 3 ? 0.008 : 0.021,
              6,
              fps === 12 ? 64 : 96,
            ]}
          />
          <meshBasicMaterial
            color={i % 3 ? "#7599ff" : "#6bfbea"}
            transparent
            opacity={i % 3 ? 0.6 : 0.96}
          />
        </mesh>
      ))}
    </group>
  );
}
function MapView({
  steps,
  select,
}: {
  steps: Row[];
  select: (r: Row) => void;
}) {
  const group = useRef<Group>(null);
  const nodes = useMemo(
    () =>
      steps.map((r, i) => ({
        r,
        p: new Vector3(
          (i / Math.max(1, steps.length - 1) - 0.5) * 8,
          Math.sin(i * 1.35) * 0.9,
          Math.cos(i * 1.35) * 0.65,
        ),
      })),
    [steps],
  );
  const { gl, invalidate, viewport } = useThree();
  useEffect(() => {
    const repaint = () => invalidate();
    gl.domElement.addEventListener("pointermove", repaint);
    return () => gl.domElement.removeEventListener("pointermove", repaint);
  }, [gl, invalidate]);
  useFrame(({ pointer }) => {
    if (group.current) {
      group.current.scale.setScalar(Math.min(1, viewport.width / 10));
      group.current.rotation.y = pointer.x * 0.32;
      group.current.rotation.x = -pointer.y * 0.34;
    }
  });
  return (
    <group ref={group}>
      {nodes.map(({ p, r }, i) => {
        const parent =
          nodes.find((n) => n.r.id === r.parent_id) ?? nodes[i - 1];
        const curve =
          parent &&
          new CatmullRomCurve3([
            p,
            p
              .clone()
              .lerp(parent.p, 0.5)
              .add(new Vector3(0, 0.36, 0)),
            parent.p,
          ]);
        return (
          <group key={r.id}>
            {curve && (
              <mesh>
                <tubeGeometry args={[curve, 28, 0.018, 6, false]} />
                <meshBasicMaterial color="#657bbb" />
              </mesh>
            )}
            <mesh
              position={p}
              onClick={() => select(r)}
              onPointerOver={() => select(r)}
            >
              <icosahedronGeometry args={[0.24, 1]} />
              <meshStandardMaterial
                color={
                  r.completion ? "#47ffcd" : r.blocked ? "#77798a" : "#9fa4ff"
                }
                flatShading
              />
            </mesh>
          </group>
        );
      })}
    </group>
  );
}
export default function Scene({
  steps,
  active = false,
  quality,
}: {
  steps?: Row[];
  active?: boolean;
  quality: string;
}) {
  const [chosen, choose] = useState("");
  const selected = steps?.find((s) => s.id === chosen);
  const select = (r: Row) => choose(r.id);
  const fps = quality === "Eco" ? 12 : quality === "High" ? 36 : 24;
  return (
    <div className={steps ? "roadScene" : "orb"}>
      <Canvas
        frameloop="demand"
        dpr={fps === 12 ? 0.8 : fps === 36 ? [1, 1.5] : 1}
        camera={{ position: [0, 0, steps ? 6 : 5], fov: 46 }}
        fallback={<span>2D view</span>}
      >
        <hemisphereLight
          color="#e1f4ff"
          groundColor="#3e2677"
          intensity={1.4}
        />
        <pointLight position={[1, 2, 2]} color="#64faff" intensity={35} />
        <pointLight position={[-3, -1, 3]} color="#c987ff" intensity={60} />
        {steps ? (
          <MapView steps={steps} select={select} />
        ) : (
          <Orb active={active} fps={fps} />
        )}
      </Canvas>
      {steps && (
        <div className="sceneControls">
          <select
            aria-label="Inspect milestone"
            value={chosen}
            onChange={(e) => choose(e.target.value)}
          >
            <option value="">Inspect a milestone</option>
            {steps.map((r) => (
              <option key={r.id} value={r.id}>
                {r.title}
              </option>
            ))}
          </select>
          {selected && (
            <button
              onClick={() => {
                const row = document.getElementById("record-" + selected.id);
                row?.scrollIntoView({ block: "center" });
                row?.querySelector("button")?.focus({ preventScroll: true });
              }}
            >
              Show{" "}
              {selected.completion
                ? "completed"
                : selected.blocked
                  ? "blocked"
                  : "open"}{" "}
              step
            </button>
          )}
        </div>
      )}
    </div>
  );
}
