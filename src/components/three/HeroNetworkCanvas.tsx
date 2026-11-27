import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

const SKILL_NODES = [
  { label: 'Chakwal · Embroidery', lat: 32.9, lng: 72.8, color: 0xc76b45 },
  { label: 'Talagang · Carpentry', lat: 32.9, lng: 72.4, color: 0xd7a84b },
  { label: 'Multan · Blue Pottery', lat: 30.1, lng: 71.5, color: 0x26745d },
  { label: 'Swat · Solar & Electrical', lat: 35.2, lng: 72.4, color: 0xd7a84b },
  { label: 'Thatta · Handicrafts', lat: 24.7, lng: 67.9, color: 0xc76b45 },
  { label: 'Gilgit · Digital Skills', lat: 35.9, lng: 74.3, color: 0x26745d },
];

function latLngToVec3(lat: number, lng: number, radius: number, out: THREE.Vector3) {
  const phi = THREE.MathUtils.degToRad(90 - (lat - 30) * 3.5);
  const theta = THREE.MathUtils.degToRad((lng - 71) * 4.5);
  out.set(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta),
  );
  return out;
}

export const HeroNetworkCanvas: React.FC = () => {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const pointerRef = useRef({ x: 0, y: 0 });
  const [fallbackActive, setFallbackActive] = useState(false);

  useEffect(() => {
    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (reducedMotion) {
      setFallbackActive(true);
      return;
    }

    const container = mountRef.current;
    if (!container) return;

    let glProbe: WebGL2RenderingContext | WebGLRenderingContext | null = null;
    try {
      const testCanvas = document.createElement('canvas');
      glProbe = testCanvas.getContext('webgl2') || testCanvas.getContext('webgl');
      if (!glProbe) {
        setFallbackActive(true);
        return;
      }
    } catch {
      setFallbackActive(true);
      return;
    }

    const ext = glProbe.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : glProbe.RENDERER;
    const gpuStr = String(glProbe.getParameter(param) || '');
    glProbe.getExtension('WEBGL_lose_context')?.loseContext();
    const isSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpuStr);

    const width = container.clientWidth || 420;
    const height = container.clientHeight || 360;

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      alpha: true,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    container.innerHTML = '';
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 50);
    camera.position.set(0, 0.4, 5.2);

    const keyLight = new THREE.DirectionalLight(0xfff1d6, 2.2);
    keyLight.position.set(4, 5, 4);
    scene.add(keyLight);

    const hemiLight = new THREE.HemisphereLight(0xdce9df, 0x173f35, 1.1);
    scene.add(hemiLight);

    // Composite Community Network Group
    const rootGroup = new THREE.Group();
    scene.add(rootGroup);

    const coreGeo = new THREE.IcosahedronGeometry(1.38, 2);
    const coreMat = new THREE.MeshStandardMaterial({
      color: 0x173f35,
      roughness: 0.45,
      metalness: 0.25,
    });
    const coreGlobe = new THREE.Mesh(coreGeo, coreMat);
    rootGroup.add(coreGlobe);

    const wireGeo = new THREE.IcosahedronGeometry(1.42, 2);
    const wireMat = new THREE.MeshBasicMaterial({
      color: 0xd7a84b,
      wireframe: true,
      transparent: true,
      opacity: 0.28,
    });
    const wireMesh = new THREE.Mesh(wireGeo, wireMat);
    rootGroup.add(wireMesh);

    const orbitRingGeo = new THREE.TorusGeometry(1.92, 0.015, 12, 84);
    const orbitRingMat = new THREE.MeshStandardMaterial({
      color: 0xd7a84b,
      roughness: 0.25,
      metalness: 0.85,
    });
    const orbitRing = new THREE.Mesh(orbitRingGeo, orbitRingMat);
    orbitRing.rotation.x = Math.PI / 2.6;
    orbitRing.rotation.y = 0.3;
    rootGroup.add(orbitRing);

    const orbitRing2 = new THREE.Mesh(
      new THREE.TorusGeometry(2.15, 0.01, 10, 84),
      new THREE.MeshStandardMaterial({ color: 0xc76b45, roughness: 0.35, metalness: 0.65 }),
    );
    orbitRing2.rotation.x = -Math.PI / 3.2;
    orbitRing2.rotation.z = 0.4;
    rootGroup.add(orbitRing2);

    const nodePositions: THREE.Vector3[] = [];
    const nodeGeo = new THREE.SphereGeometry(0.085, 16, 16);
    const haloGeo = new THREE.TorusGeometry(0.14, 0.014, 8, 24);
    const tempVec = new THREE.Vector3();

    SKILL_NODES.forEach((n) => {
      const pos = latLngToVec3(n.lat, n.lng, 1.48, new THREE.Vector3());
      nodePositions.push(pos);

      const beaconGroup = new THREE.Group();
      beaconGroup.position.copy(pos);
      beaconGroup.lookAt(tempVec.copy(pos).multiplyScalar(2));

      const sphere = new THREE.Mesh(
        nodeGeo,
        new THREE.MeshStandardMaterial({ color: n.color, roughness: 0.22, metalness: 0.6 }),
      );
      const halo = new THREE.Mesh(
        haloGeo,
        new THREE.MeshStandardMaterial({ color: 0xfaf7f0, roughness: 0.35, metalness: 0.4 }),
      );
      beaconGroup.add(sphere, halo);
      rootGroup.add(beaconGroup);
    });

    // Connection arcs linking regional craft hubs
    const arcMaterial = new THREE.MeshStandardMaterial({
      color: 0xd7a84b,
      roughness: 0.3,
      metalness: 0.7,
    });
    const arcGeometries: THREE.TubeGeometry[] = [];

    for (let i = 0; i < nodePositions.length; i++) {
      const a = nodePositions[i];
      const b = nodePositions[(i + 1) % nodePositions.length];
      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5).normalize().multiplyScalar(1.92);
      const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
      const tubeGeo = new THREE.TubeGeometry(curve, 24, 0.012, 8, false);
      arcGeometries.push(tubeGeo);
      rootGroup.add(new THREE.Mesh(tubeGeo, arcMaterial));
    }

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 420;
      const h = container.clientHeight || 360;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      pointerRef.current.x = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      pointerRef.current.y = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    };

    window.addEventListener('resize', handleResize);
    container.addEventListener('pointermove', handlePointerMove);

    let frameId = 0;
    let disposed = false;
    const clock = new THREE.Clock();

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync === 'function') {
        const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
        gl.flush();
        const poll = () => {
          if (disposed) return;
          const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
          if (state === gl.UNSIGNALED) {
            frameId = window.setTimeout(poll, 5);
          } else {
            if (sync) gl.deleteSync(sync);
            frameId = window.setTimeout(cb, 80);
          }
        };
        frameId = window.setTimeout(poll, 5);
      } else {
        frameId = window.setTimeout(cb, 80);
      }
    }

    const tick = () => {
      if (disposed) return;
      const dt = Math.min(clock.getDelta(), 0.05);
      const targetRotX = pointerRef.current.y * 0.25;
      const targetRotY = clock.elapsedTime * 0.16 + pointerRef.current.x * 0.35;

      rootGroup.rotation.x = THREE.MathUtils.damp(rootGroup.rotation.x, targetRotX, 4, dt);
      rootGroup.rotation.y = THREE.MathUtils.damp(rootGroup.rotation.y, targetRotY, 4, dt);
      orbitRing.rotation.z += dt * 0.18;
      orbitRing2.rotation.z -= dt * 0.12;

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      container.removeEventListener('pointermove', handlePointerMove);
      coreGeo.dispose();
      coreMat.dispose();
      wireGeo.dispose();
      wireMat.dispose();
      orbitRingGeo.dispose();
      orbitRingMat.dispose();
      nodeGeo.dispose();
      haloGeo.dispose();
      arcMaterial.dispose();
      arcGeometries.forEach((g) => g.dispose());
      envTex.dispose();
      renderer.dispose();
    };
  }, []);

  if (fallbackActive) {
    return (
      <div className="relative w-full h-full min-h-[260px] flex items-center justify-center rounded-xl bg-[#173F35]/5 border border-[#E2D9C8] p-6">
        <svg viewBox="0 0 320 240" className="w-full max-w-[280px] h-auto" aria-label="HunarConnect community network diagram">
          <circle cx="160" cy="120" r="76" fill="#173F35" fillOpacity="0.08" stroke="#173F35" strokeWidth="1.5" strokeDasharray="4 4" />
          <circle cx="160" cy="120" r="46" fill="#173F35" fillOpacity="0.14" stroke="#D7A84B" strokeWidth="1.5" />
          <path d="M96 90 Q160 40 224 90 M96 150 Q160 200 224 150 M160 44 L160 196" stroke="#26745D" strokeWidth="1.5" fill="none" />
          <circle cx="160" cy="120" r="10" fill="#C76B45" />
          <circle cx="96" cy="90" r="7" fill="#173F35" />
          <circle cx="224" cy="90" r="7" fill="#D7A84B" />
          <circle cx="96" cy="150" r="7" fill="#26745D" />
          <circle cx="224" cy="150" r="7" fill="#C76B45" />
        </svg>
      </div>
    );
  }

  return (
    <div
      ref={mountRef}
      className="w-full h-full min-h-[280px] cursor-grab active:cursor-grabbing"
      aria-label="Interactive 3D community network connecting skilled workers across Pakistan"
    />
  );
};
