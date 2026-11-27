import { Canvas, useFrame, useThree } from '@react-three/fiber';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

interface CurvedTrajectoryArrowProps {
  orbitRadiusX: number;
  orbitRadiusZ: number;
  waveAmp: number;
  orbitSpeed: number;
  phase: number;
  tiltX: number;
  tiltY: number;
  tiltZ: number;
  color: string;
  scale?: number;
  isMobile: boolean;
}

/**
 * Multi-part beveled 3D directional arrow gliding smoothly along a visible curved 3D CatmullRomCurve3 trajectory.
 * Uses pre-allocated math objects for zero per-frame garbage collection.
 */
const CurvedTrajectoryArrow3D: React.FC<CurvedTrajectoryArrowProps> = ({
  orbitRadiusX,
  orbitRadiusZ,
  waveAmp,
  orbitSpeed,
  phase,
  tiltX,
  tiltY,
  tiltZ,
  color,
  scale = 1,
  isMobile,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const arrowMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  const { curve, trackGeometry } = useMemo(() => {
    const pts: THREE.Vector3[] = [];
    const tilt = new THREE.Euler(tiltX, tiltY, tiltZ);
    const segments = 36;
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const p = new THREE.Vector3(
        Math.cos(a) * orbitRadiusX,
        Math.sin(a * 2) * waveAmp,
        Math.sin(a) * orbitRadiusZ,
      ).applyEuler(tilt);
      pts.push(p);
    }
    const catmull = new THREE.CatmullRomCurve3(pts, true, 'catmullrom', 0.5);
    const tube = new THREE.TubeGeometry(catmull, isMobile ? 48 : 84, 0.0075, 6, true);
    return { curve: catmull, trackGeometry: tube };
  }, [orbitRadiusX, orbitRadiusZ, waveAmp, tiltX, tiltY, tiltZ, isMobile]);

  const { headGeometry, finGeometry } = useMemo(() => {
    const headShape = new THREE.Shape();
    headShape.moveTo(0, 0.25);
    headShape.lineTo(0.145, -0.02);
    headShape.lineTo(0.052, 0.02);
    headShape.lineTo(0.044, -0.2);
    headShape.lineTo(-0.044, -0.2);
    headShape.lineTo(-0.052, 0.02);
    headShape.lineTo(-0.145, -0.02);
    headShape.closePath();

    const head = new THREE.ExtrudeGeometry(headShape, {
      depth: 0.042,
      bevelEnabled: true,
      bevelThickness: 0.014,
      bevelSize: 0.012,
      bevelSegments: 2,
    });
    head.center();

    const finShape = new THREE.Shape();
    finShape.moveTo(0, 0.07);
    finShape.lineTo(0.075, -0.07);
    finShape.lineTo(0, -0.03);
    finShape.lineTo(-0.075, -0.07);
    finShape.closePath();

    const fin = new THREE.ExtrudeGeometry(finShape, {
      depth: 0.02,
      bevelEnabled: true,
      bevelThickness: 0.006,
      bevelSize: 0.006,
      bevelSegments: 1,
    });
    fin.center();

    return { headGeometry: head, finGeometry: fin };
  }, []);

  useEffect(() => {
    return () => {
      trackGeometry.dispose();
      headGeometry.dispose();
      finGeometry.dispose();
    };
  }, [trackGeometry, headGeometry, finGeometry]);

  const posVec = useMemo(() => new THREE.Vector3(), []);
  const tangentVec = useMemo(() => new THREE.Vector3(), []);
  const upVec = useMemo(() => new THREE.Vector3(0, 1, 0), []);
  const quat = useMemo(() => new THREE.Quaternion(), []);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const g = groupRef.current;
    if (!g) return;

    const rawU = (clock.getElapsedTime() * orbitSpeed + phase) % 1;
    const u = rawU < 0 ? rawU + 1 : rawU;

    curve.getPointAt(u, posVec);
    curve.getTangentAt(u, tangentVec);
    if (orbitSpeed < 0) tangentVec.negate();

    quat.setFromUnitVectors(upVec, tangentVec.normalize());
    g.position.copy(posVec);
    g.quaternion.copy(quat);
    g.rotateY(clock.getElapsedTime() * 0.85 + phase * Math.PI);

    const targetScale = hovered ? scale * 1.28 : scale;
    const nextScale = THREE.MathUtils.damp(g.scale.x, targetScale, 8, dt);
    g.scale.setScalar(nextScale);

    if (arrowMatRef.current) {
      arrowMatRef.current.emissiveIntensity = THREE.MathUtils.damp(
        arrowMatRef.current.emissiveIntensity,
        hovered ? 1.05 : 0.36,
        8,
        dt,
      );
    }
  });

  return (
    <group>
      {/* Subtle curved trajectory ribbon */}
      <mesh geometry={trackGeometry}>
        <meshBasicMaterial color={color} transparent opacity={0.18} />
      </mesh>

      {/* Multi-part beveled 3D arrow traveling along the curve */}
      <group
        ref={groupRef}
        onPointerOver={(e) => {
          e.stopPropagation();
          setHovered(true);
          document.body.style.cursor = 'pointer';
        }}
        onPointerOut={() => {
          setHovered(false);
          document.body.style.cursor = 'auto';
        }}
      >
        <mesh geometry={headGeometry}>
          <meshStandardMaterial
            ref={arrowMatRef}
            color={color}
            emissive={color}
            emissiveIntensity={0.36}
            roughness={0.2}
            metalness={0.72}
          />
        </mesh>
        <mesh geometry={finGeometry} position={[0, -0.18, 0]} rotation={[0, Math.PI / 2, 0]}>
          <meshStandardMaterial
            color="#FAF8F5"
            emissive={color}
            emissiveIntensity={0.25}
            roughness={0.25}
            metalness={0.65}
          />
        </mesh>
        <mesh position={[0, -0.11, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.068, 0.011, 8, 22]} />
          <meshStandardMaterial color="#FFCA70" roughness={0.22} metalness={0.85} />
        </mesh>
      </group>
    </group>
  );
};

interface SkillNodeProps {
  position: [number, number, number];
  color: string;
  phase: number;
}

const AnimatedSkillNode: React.FC<SkillNodeProps> = ({ position, color, phase }) => {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const [hovered, setHovered] = useState(false);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    const g = groupRef.current;
    if (g) {
      const pulse = 1 + Math.sin(t * 2.1 + phase) * 0.08;
      const target = hovered ? 1.42 : pulse;
      g.scale.setScalar(THREE.MathUtils.damp(g.scale.x, target, 9, dt));
    }
    if (ringRef.current) {
      ringRef.current.rotation.z = t * 0.7 + phase;
      ringRef.current.rotation.x = Math.PI / 2 + Math.sin(t * 0.9 + phase) * 0.35;
    }
    if (matRef.current) {
      matRef.current.emissiveIntensity = THREE.MathUtils.damp(
        matRef.current.emissiveIntensity,
        hovered ? 1.1 : 0.42,
        8,
        dt,
      );
    }
  });

  return (
    <group
      ref={groupRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={() => {
        setHovered(false);
        document.body.style.cursor = 'auto';
      }}
    >
      <mesh>
        <sphereGeometry args={[0.088, 20, 20]} />
        <meshStandardMaterial
          ref={matRef}
          color={color}
          emissive={color}
          emissiveIntensity={0.42}
          roughness={0.18}
          metalness={0.68}
        />
      </mesh>
      <mesh ref={ringRef} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.165, 0.013, 10, 28]} />
        <meshStandardMaterial color="#FAF8F5" roughness={0.25} metalness={0.65} />
      </mesh>
    </group>
  );
};

const FloatingSkillSymbol: React.FC<{
  position: [number, number, number];
  color: string;
  kind: 'octa' | 'knot' | 'tetra';
  phase: number;
}> = ({ position, color, kind, phase }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const [hovered, setHovered] = useState(false);
  const baseY = position[1];

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const m = meshRef.current;
    if (!m) return;
    const t = clock.getElapsedTime();
    m.position.y = baseY + Math.sin(t * 1.1 + phase) * 0.16;
    m.rotation.x = t * 0.38 + phase;
    m.rotation.y = t * 0.52;
    const targetScale = hovered ? 1.32 : 1;
    m.scale.setScalar(THREE.MathUtils.damp(m.scale.x, targetScale, 8, dt));
  });

  return (
    <mesh
      ref={meshRef}
      position={position}
      onPointerOver={(e) => {
        e.stopPropagation();
        setHovered(true);
      }}
      onPointerOut={() => setHovered(false)}
    >
      {kind === 'octa' && <octahedronGeometry args={[0.135, 0]} />}
      {kind === 'knot' && <torusKnotGeometry args={[0.095, 0.03, 44, 8]} />}
      {kind === 'tetra' && <tetrahedronGeometry args={[0.145, 0]} />}
      <meshStandardMaterial
        color={color}
        emissive={color}
        emissiveIntensity={hovered ? 0.65 : 0.28}
        roughness={0.22}
        metalness={0.75}
      />
    </mesh>
  );
};

/**
 * Instanced luminous signal pulses traveling along curved network bridges (single draw call).
 */
const NetworkSignalPulses: React.FC<{ curves: THREE.QuadraticBezierCurve3[]; isMobile: boolean }> = ({
  curves,
  isMobile,
}) => {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const count = isMobile ? Math.min(curves.length, 8) : curves.length;
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ clock }) => {
    const inst = meshRef.current;
    if (!inst) return;
    const t = clock.getElapsedTime();
    for (let i = 0; i < count; i++) {
      const curve = curves[i % curves.length];
      const u = (t * (0.22 + (i % 3) * 0.07) + i * 0.17) % 1;
      curve.getPointAt(u, pos);
      dummy.position.copy(pos);
      const s = 0.8 + Math.sin(t * 4 + i) * 0.25;
      dummy.scale.setScalar(s);
      dummy.updateMatrix();
      inst.setMatrixAt(i, dummy.matrix);
    }
    inst.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, count]}>
      <sphereGeometry args={[0.026, 10, 10]} />
      <meshBasicMaterial color="#FFCA70" />
    </instancedMesh>
  );
};

const ProceduralEnvironmentLight: React.FC = () => {
  const { gl, scene } = useThree();

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const roomEnv = new RoomEnvironment();
    const renderTarget = pmrem.fromScene(roomEnv, 0.04);
    const prevEnv = scene.environment;
    scene.environment = renderTarget.texture;

    return () => {
      scene.environment = prevEnv;
      renderTarget.dispose();
      roomEnv.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
};

const NetworkCoreAssembly: React.FC<{
  isMobile: boolean;
  pointerRef: React.MutableRefObject<{ x: number; y: number }>;
}> = ({ isMobile, pointerRef }) => {
  const rootRef = useRef<THREE.Group>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ring1Ref = useRef<THREE.Mesh>(null);
  const ring2Ref = useRef<THREE.Mesh>(null);
  const ring3Ref = useRef<THREE.Mesh>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const nodeCoords = useMemo<[number, number, number, string][]>(
    () => [
      [1.36, 0.62, 0.48, '#FF705E'],
      [-1.32, 0.56, 0.65, '#FFCA70'],
      [0.36, -1.35, 0.72, '#A9DCC9'],
      [-0.78, -0.96, -0.92, '#DCD2F3'],
      [0.98, 0.26, -1.18, '#FFCA70'],
      [-0.22, 1.46, -0.35, '#FF705E'],
      [-1.12, -0.34, 1.02, '#DCD2F3'],
      [0.74, -0.76, -1.08, '#A9DCC9'],
      [0.12, 0.92, 1.24, '#FFCA70'],
      [-0.54, 1.06, -0.96, '#A9DCC9'],
    ],
    [],
  );

  const { connectionCurves, connectionGeometries } = useMemo(() => {
    const curves: THREE.QuadraticBezierCurve3[] = [];
    const geos: THREE.TubeGeometry[] = [];
    const tubularSegs = isMobile ? 14 : 24;

    for (let i = 0; i < nodeCoords.length; i++) {
      const a = new THREE.Vector3(nodeCoords[i][0], nodeCoords[i][1], nodeCoords[i][2]);
      const nextIdx = (i + 1) % nodeCoords.length;
      const b = new THREE.Vector3(nodeCoords[nextIdx][0], nodeCoords[nextIdx][1], nodeCoords[nextIdx][2]);
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5).normalize().multiplyScalar(1.94);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      curves.push(curve);
      geos.push(new THREE.TubeGeometry(curve, tubularSegs, 0.011, 7, false));

      if (i % 2 === 0) {
        const crossIdx = (i + 4) % nodeCoords.length;
        const c = new THREE.Vector3(nodeCoords[crossIdx][0], nodeCoords[crossIdx][1], nodeCoords[crossIdx][2]);
        const mid2 = new THREE.Vector3().addVectors(a, c).multiplyScalar(0.5).normalize().multiplyScalar(1.84);
        const curve2 = new THREE.QuadraticBezierCurve3(a, mid2, c);
        curves.push(curve2);
        geos.push(new THREE.TubeGeometry(curve2, isMobile ? 12 : 20, 0.0075, 6, false));
      }
    }
    return { connectionCurves: curves, connectionGeometries: geos };
  }, [nodeCoords, isMobile]);

  const { particleGeo, particleTexture } = useMemo(() => {
    const count = isMobile ? 70 : 180;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const r = 2.35 + ((i * 37) % 100) * 0.022;
      const theta = i * 2.39996;
      const y = (((i * 19) % 100) / 100 - 0.5) * 4.0;
      positions[i * 3] = Math.cos(theta) * r;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = Math.sin(theta) * r;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));

    // Soft radial sprite texture for glowing atmospheric motes
    const canvas = document.createElement('canvas');
    canvas.width = 64;
    canvas.height = 64;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
      grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
      grad.addColorStop(0.4, 'rgba(220, 210, 243, 0.65)');
      grad.addColorStop(1, 'rgba(220, 210, 243, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, 64, 64);
    }
    const texture = new THREE.CanvasTexture(canvas);
    return { particleGeo: geo, particleTexture: texture };
  }, [isMobile]);

  useEffect(() => {
    return () => {
      connectionGeometries.forEach((g) => g.dispose());
      particleGeo.dispose();
      particleTexture.dispose();
    };
  }, [connectionGeometries, particleGeo, particleTexture]);

  useFrame(({ clock }, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = clock.getElapsedTime();
    if (rootRef.current) {
      const targetX = pointerRef.current.y * 0.25 + Math.sin(t * 0.45) * 0.05;
      const targetY = t * 0.13 + pointerRef.current.x * 0.38;
      rootRef.current.rotation.x = THREE.MathUtils.damp(rootRef.current.rotation.x, targetX, 3.6, dt);
      rootRef.current.rotation.y = THREE.MathUtils.damp(rootRef.current.rotation.y, targetY, 3.6, dt);
      rootRef.current.position.x = THREE.MathUtils.damp(
        rootRef.current.position.x,
        pointerRef.current.x * 0.16,
        3.2,
        dt,
      );
      rootRef.current.position.y = THREE.MathUtils.damp(
        rootRef.current.position.y,
        Math.sin(t * 0.82) * 0.08 - pointerRef.current.y * 0.12,
        3.2,
        dt,
      );
    }
    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y = -t * 0.25;
      innerCoreRef.current.rotation.z = Math.sin(t * 0.4) * 0.2;
    }
    if (ring1Ref.current) ring1Ref.current.rotation.z += dt * 0.18;
    if (ring2Ref.current) ring2Ref.current.rotation.z -= dt * 0.13;
    if (ring3Ref.current) ring3Ref.current.rotation.z += dt * 0.1;
    if (particlesRef.current) particlesRef.current.rotation.y = -t * 0.035;
  });

  return (
    <>
      <group ref={rootRef}>
        {/* Primary Aubergine Sculpted Core */}
        <mesh>
          <icosahedronGeometry args={[1.22, 2]} />
          <meshPhysicalMaterial
            color="#352044"
            roughness={0.34}
            metalness={0.42}
            clearcoat={0.45}
            clearcoatRoughness={0.25}
          />
        </mesh>

        {/* Inner Luminous Facet Lattice */}
        <mesh ref={innerCoreRef}>
          <octahedronGeometry args={[1.31, 1]} />
          <meshBasicMaterial color="#FFCA70" wireframe transparent opacity={0.18} />
        </mesh>

        {/* Outer Lavender & Coral Geodesic Wireframes */}
        <mesh>
          <icosahedronGeometry args={[1.39, 2]} />
          <meshBasicMaterial color="#DCD2F3" wireframe transparent opacity={0.25} />
        </mesh>
        <mesh>
          <icosahedronGeometry args={[1.56, 1]} />
          <meshBasicMaterial color="#FF705E" wireframe transparent opacity={0.13} />
        </mesh>

        {/* Precision Orbital Rings */}
        <mesh ref={ring1Ref} rotation={[Math.PI / 2.5, 0.35, 0]}>
          <torusGeometry args={[1.98, 0.014, 12, 96]} />
          <meshStandardMaterial color="#FFCA70" roughness={0.22} metalness={0.85} />
        </mesh>
        <mesh ref={ring2Ref} rotation={[-Math.PI / 3.1, -0.25, 0.4]}>
          <torusGeometry args={[2.24, 0.011, 10, 96]} />
          <meshStandardMaterial color="#DCD2F3" roughness={0.28} metalness={0.78} />
        </mesh>
        {!isMobile && (
          <mesh ref={ring3Ref} rotation={[Math.PI / 1.8, 0.72, -0.3]}>
            <torusGeometry args={[2.46, 0.008, 8, 96]} />
            <meshStandardMaterial color="#A9DCC9" roughness={0.3} metalness={0.72} />
          </mesh>
        )}

        {/* Animated Skill Nodes */}
        {nodeCoords.map(([x, y, z, color], idx) => (
          <AnimatedSkillNode key={idx} position={[x, y, z]} color={color} phase={idx * 0.7} />
        ))}

        {/* Curved Tube Bridges & Traveling Signal Beads */}
        {connectionGeometries.map((geo, idx) => (
          <mesh key={idx} geometry={geo}>
            <meshStandardMaterial
              color={idx % 2 === 0 ? '#FFCA70' : '#DCD2F3'}
              roughness={0.26}
              metalness={0.72}
              transparent
              opacity={0.72}
            />
          </mesh>
        ))}
        <NetworkSignalPulses curves={connectionCurves} isMobile={isMobile} />

        {/* Real 3D Beveled Directional Arrows Gliding Along Curved Catmull-Rom Trajectories */}
        <CurvedTrajectoryArrow3D
          orbitRadiusX={2.1}
          orbitRadiusZ={1.92}
          waveAmp={0.44}
          orbitSpeed={0.075}
          phase={0.05}
          tiltX={0.42}
          tiltY={0.2}
          tiltZ={0.28}
          color="#FF705E"
          scale={1.05}
          isMobile={isMobile}
        />
        <CurvedTrajectoryArrow3D
          orbitRadiusX={2.36}
          orbitRadiusZ={2.15}
          waveAmp={0.38}
          orbitSpeed={-0.062}
          phase={0.38}
          tiltX={-0.52}
          tiltY={-0.28}
          tiltZ={0.42}
          color="#FFCA70"
          scale={0.94}
          isMobile={isMobile}
        />
        <CurvedTrajectoryArrow3D
          orbitRadiusX={1.95}
          orbitRadiusZ={2.26}
          waveAmp={0.48}
          orbitSpeed={0.068}
          phase={0.72}
          tiltX={0.22}
          tiltY={0.48}
          tiltZ={-0.62}
          color="#DCD2F3"
          scale={0.88}
          isMobile={isMobile}
        />
        {!isMobile && (
          <CurvedTrajectoryArrow3D
            orbitRadiusX={2.52}
            orbitRadiusZ={2.22}
            waveAmp={0.34}
            orbitSpeed={-0.054}
            phase={0.55}
            tiltX={0.82}
            tiltY={-0.36}
            tiltZ={0.18}
            color="#A9DCC9"
            scale={0.85}
            isMobile={isMobile}
          />
        )}

        {/* Suspended Skill Polyhedra */}
        <FloatingSkillSymbol position={[-2.18, 1.12, 0.42]} color="#FF705E" kind="octa" phase={0.3} />
        <FloatingSkillSymbol position={[2.28, -0.92, 0.34]} color="#FFCA70" kind="knot" phase={1.7} />
        <FloatingSkillSymbol position={[1.82, 1.32, -0.78]} color="#A9DCC9" kind="tetra" phase={3.1} />
      </group>

      {/* Luminous Atmospheric Particles */}
      <points ref={particlesRef} geometry={particleGeo}>
        <pointsMaterial
          map={particleTexture}
          color="#DCD2F3"
          size={isMobile ? 0.085 : 0.095}
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
          sizeAttenuation
        />
      </points>
    </>
  );
};

export const InteractiveHeroScene: React.FC = () => {
  const pointerRef = useRef({ x: 0, y: 0 });
  const [fallback, setFallback] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isSoftwareGl, setIsSoftwareGl] = useState(false);

  useEffect(() => {
    const reduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) {
      setFallback(true);
      return;
    }

    const updateViewport = () => setIsMobile(window.innerWidth < 768);
    updateViewport();
    window.addEventListener('resize', updateViewport, { passive: true });

    const onGlobalPointer = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      pointerRef.current.x = (e.clientX / window.innerWidth - 0.5) * 1.4;
      pointerRef.current.y = (e.clientY / window.innerHeight - 0.5) * 1.4;
    };
    window.addEventListener('pointermove', onGlobalPointer, { passive: true });

    try {
      const testCanvas = document.createElement('canvas');
      const gl = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!gl) {
        setFallback(true);
      } else {
        const ext = gl.getExtension('WEBGL_debug_renderer_info');
        const rendererName = String(gl.getParameter(ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER) || '');
        if (/SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(rendererName)) {
          setIsSoftwareGl(true);
        }
        gl.getExtension('WEBGL_lose_context')?.loseContext();
      }
    } catch {
      setFallback(true);
    }

    return () => {
      window.removeEventListener('resize', updateViewport);
      window.removeEventListener('pointermove', onGlobalPointer);
    };
  }, []);

  if (fallback) {
    return (
      <div className="relative w-full h-full min-h-[320px] flex items-center justify-center">
        <svg
          viewBox="0 0 380 340"
          className="w-full max-w-[360px] h-auto"
          aria-label="HunarConnect interactive community network illustration"
        >
          <defs>
            <radialGradient id="hcCoreGrad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#FF705E" stopOpacity="0.38" />
              <stop offset="60%" stopColor="#352044" stopOpacity="0.22" />
              <stop offset="100%" stopColor="#24152F" stopOpacity="0" />
            </radialGradient>
          </defs>
          <circle cx="190" cy="170" r="142" fill="url(#hcCoreGrad)" />
          <ellipse
            cx="190"
            cy="170"
            rx="132"
            ry="66"
            transform="rotate(-24 190 170)"
            stroke="#FFCA70"
            strokeOpacity="0.48"
            strokeWidth="1.4"
            fill="none"
          />
          <ellipse
            cx="190"
            cy="170"
            rx="128"
            ry="62"
            transform="rotate(28 190 170)"
            stroke="#DCD2F3"
            strokeOpacity="0.4"
            strokeWidth="1.2"
            strokeDasharray="5 5"
            fill="none"
          />
          <circle cx="190" cy="170" r="70" fill="#352044" fillOpacity="0.72" stroke="#DCD2F3" strokeOpacity="0.35" strokeWidth="1.5" />
          <path
            d="M94 128 Q190 48 286 128 M94 212 Q190 292 286 212 M122 82 Q190 170 258 258"
            stroke="#DCD2F3"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            fill="none"
          />
          <circle cx="190" cy="170" r="13" fill="#FF705E" />
          <circle cx="94" cy="128" r="8" fill="#FFCA70" />
          <circle cx="286" cy="128" r="8" fill="#A9DCC9" />
          <circle cx="94" cy="212" r="8" fill="#DCD2F3" />
          <circle cx="286" cy="212" r="8" fill="#FF705E" />
          <path d="M294 102L312 84M312 84H298M312 84V98" stroke="#FFCA70" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M84 238L66 256M66 256H80M66 256V242" stroke="#FF705E" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
    );
  }

  return (
    <div
      className="w-full h-full min-h-[340px] md:min-h-[500px] cursor-grab active:cursor-grabbing"
      onPointerMove={(e) => {
        const rect = e.currentTarget.getBoundingClientRect();
        pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2.2;
        pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2.2;
      }}
      aria-label="Interactive 3D network sphere representing connected skills and opportunities"
    >
      <Canvas
        dpr={isSoftwareGl ? 1 : isMobile ? [1, 1.35] : [1, 2]}
        camera={{ position: [0, 0.2, isMobile ? 6.35 : 5.25], fov: 42 }}
        gl={{ antialias: !isSoftwareGl, alpha: true, powerPreference: 'high-performance' }}
        onCreated={({ gl }) => {
          gl.toneMapping = THREE.ACESFilmicToneMapping;
          gl.toneMappingExposure = 1.08;
          gl.outputColorSpace = THREE.SRGBColorSpace;
          const handleContextLost = (ev: Event) => {
            ev.preventDefault();
            setFallback(true);
          };
          gl.domElement.addEventListener('webglcontextlost', handleContextLost, { once: true });
        }}
      >
        <ambientLight intensity={0.42} />
        <directionalLight position={[4, 5, 4]} intensity={2.15} color="#FFCA70" />
        <directionalLight position={[-4.5, -3, 3]} intensity={1.15} color="#FF705E" />
        <pointLight position={[0, -3.5, 2.5]} intensity={0.9} color="#A9DCC9" distance={9} />
        <hemisphereLight args={['#DCD2F3', '#24152F', 1.1]} />
        <ProceduralEnvironmentLight />
        <NetworkCoreAssembly isMobile={isMobile} pointerRef={pointerRef} />
      </Canvas>
    </div>
  );
};
