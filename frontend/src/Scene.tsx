import { Canvas, useFrame } from "@react-three/fiber";
import { useRef, useMemo, useState } from "react";
import { CatmullRomCurve3, Vector3, type Group } from "three";
import type { Row } from "./ui";

function Orb({ active }: { active: boolean }) {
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
      {Array.from({ length: 9 }, (_, i) => (
        <mesh key={i} rotation={[i * 0.31, i * 0.7, 0.6]}>
          <torusGeometry
            args={[1.24 + 0.055 * i, i % 3 ? 0.008 : 0.021, 8, 110]}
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
  useFrame(({ pointer }) => {
    if (group.current) {
      group.current.rotation.y = pointer.x * 0.42;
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
}: {
  steps?: Row[];
  active?: boolean;
}) {
  const [selected, select] = useState<Row>();
  return (
    <div className={steps ? "roadScene" : "orb"}>
      <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, steps ? 6 : 5], fov: 46 }}
        fallback={<span>2D view</span>}
      >
        <ambientLight intensity={1.2} />
        <pointLight position={[1, 2, 2]} color="#64faff" intensity={35} />
        <pointLight position={[-3, -1, 3]} color="#c987ff" intensity={60} />
        {steps ? (
          <MapView steps={steps} select={select} />
        ) : (
          <Orb active={active} />
        )}
      </Canvas>
      {steps && (
        <span className="chip">
          {selected?.title ?? "Point at a milestone to inspect it"}
        </span>
      )}
    </div>
  );
}
