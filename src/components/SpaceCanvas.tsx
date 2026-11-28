import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { COSMIC_SECTORS } from '../data/techfestData';
import { createMiniAstronaut } from '../three/astronautCursor';
import { buildUniverseScene } from '../three/cosmicObjects';
import { cosmicAudio } from '../audio/cosmicAudio';

interface SpaceCanvasProps {
  scrollProgressRef: React.MutableRefObject<number>;
  astronautEnabled: boolean;
  warpBoost: boolean;
  registered: boolean;
  resetSignal: number;
  onSelectObject: (type: 'arena' | 'workshop' | 'gate', id: string) => void;
  onHoverChange: (hovered: { type: string; id: string; x: number; y: number } | null) => void;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _ndc = new THREE.Vector2(0, 0);
const _raycaster = new THREE.Raycaster();
const _astroTarget = new THREE.Vector3();
const _camPos = new THREE.Vector3();
const _camLook = new THREE.Vector3();
const _camTargetPos = new THREE.Vector3();
const _camTargetLook = new THREE.Vector3();
const _bgColor = new THREE.Color('#0b1026');
const _sectorColorA = new THREE.Color();
const _sectorColorB = new THREE.Color();

export function SpaceCanvas({
  scrollProgressRef,
  astronautEnabled,
  warpBoost,
  registered,
  resetSignal,
  onSelectObject,
  onHoverChange,
}: SpaceCanvasProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);
  const propsRef = useRef({
    astronautEnabled,
    warpBoost,
    registered,
    onSelectObject,
    onHoverChange,
  });
  propsRef.current = {
    astronautEnabled,
    warpBoost,
    registered,
    onSelectObject,
    onHoverChange,
  };

  const resetRef = useRef({ x: 0, y: 0 });
  useEffect(() => {
    resetRef.current = { x: 0, y: 0 };
  }, [resetSignal]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Detect Software WebGL (SwiftShader, llvmpipe, WARP)
    const isSoftwareGl = (() => {
      try {
        const probe = document.createElement('canvas').getContext('webgl2');
        if (!probe) return true;
        const ext = probe.getExtension('WEBGL_debug_renderer_info');
        const param = ext ? ext.UNMASKED_RENDERER_WEBGL : probe.RENDERER;
        const gpu = String(probe.getParameter(param));
        probe.getExtension('WEBGL_lose_context')?.loseContext();
        return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
      } catch {
        return true;
      }
    })();

    const width = container.clientWidth || window.innerWidth;
    const height = container.clientHeight || window.innerHeight;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const scene = new THREE.Scene();
    scene.background = _bgColor.clone();
    scene.fog = new THREE.FogExp2(0x0b1026, 0.009);

    const camera = new THREE.PerspectiveCamera(56, width / height, 0.1, 260);
    camera.position.set(0, 1.4, 14);

    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = false;
    container.appendChild(renderer.domElement);

    // Studio Environment Reflections for PBR metallic rings & astronaut visor
    let envTex: THREE.Texture | null = null;
    try {
      const pmremGenerator = new THREE.PMREMGenerator(renderer);
      const roomEnv = new RoomEnvironment();
      envTex = pmremGenerator.fromScene(roomEnv, 0.04).texture;
      scene.environment = envTex;
      roomEnv.dispose();
      pmremGenerator.dispose();
    } catch {
      envTex = null;
    }

    // Studio Lighting Rig: crisp white top key + royal-blue/indigo horizon underlight
    const hemiLight = new THREE.HemisphereLight(0xc7d2fe, 0x2e45d4, 1.35);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xffffff, 2.0);
    keyLight.position.set(8, 16, 16);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x4f6bff, 2.2);
    rimLight.position.set(-10, -10, 8);
    scene.add(rimLight);

    // Build Universe Objects & Mini-Astronaut
    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const universe = buildUniverseScene(maxAniso);
    scene.add(universe.rootGroup);

    const astronaut = createMiniAstronaut();
    astronaut.group.scale.setScalar(0.72);
    scene.add(astronaut.group);

    // Subtle Starlight Post-processing on real GPUs (no neon glare)
    let composer: EffectComposer | null = null;
    let bloomPass: UnrealBloomPass | null = null;
    if (!isSoftwareGl) {
      try {
        composer = new EffectComposer(renderer);
        composer.addPass(new RenderPass(scene, camera));
        bloomPass = new UnrealBloomPass(new THREE.Vector2(width, height), 0.18, 0.4, 0.88);
        composer.addPass(bloomPass);
        renderer.compile(scene, camera);
      } catch {
        composer?.dispose();
        composer = null;
        bloomPass = null;
      }
    }

    // Camera Flight Path Curves across the 5 sectors
    const posPoints = COSMIC_SECTORS.map((s) => new THREE.Vector3(...s.cameraPos));
    const lookPoints = COSMIC_SECTORS.map((s) => new THREE.Vector3(...s.cameraLookAt));
    const camPosCurve = new THREE.CatmullRomCurve3(posPoints);
    const camLookCurve = new THREE.CatmullRomCurve3(lookPoints);

    // Pointer & Interaction State
    let pointerX = 0;
    let pointerY = 0;
    let smoothPtrX = 0;
    let smoothPtrY = 0;
    let hoveredId: string | null = null;
    let lastRaycastMs = 0;
    let celebrateTrigger = false;
    let isContextLost = false;
    let isDragging = false;
    let dragStartX = 0;
    let dragStartY = 0;
    let dragMoved = false;

    const handlePointerMove = (e: PointerEvent) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      pointerX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      pointerY = -((e.clientY - rect.top) / rect.height) * 2 + 1;

      if (isDragging) {
        const dx = e.clientX - dragStartX;
        const dy = e.clientY - dragStartY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) dragMoved = true;
        resetRef.current.x = THREE.MathUtils.clamp(resetRef.current.x + dx * 0.012, -4.5, 4.5);
        resetRef.current.y = THREE.MathUtils.clamp(resetRef.current.y - dy * 0.01, -3.0, 3.0);
        dragStartX = e.clientX;
        dragStartY = e.clientY;
        return;
      }

      // Throttled layer-1 raycast for hover detection
      const now = performance.now();
      if (now - lastRaycastMs < 45) return;
      lastRaycastMs = now;

      _ndc.set(pointerX, pointerY);
      _raycaster.layers.set(1);
      _raycaster.setFromCamera(_ndc, camera);
      const hitList = universe.interactiveTargets.map((t) => t.hitMesh);
      const hits = _raycaster.intersectObjects(hitList, false);

      if (hits.length > 0) {
        const data = hits[0].object.userData as { type: string; id: string };
        if (hoveredId !== data.id) {
          hoveredId = data.id;
          cosmicAudio.playHoverChime();
        }
        propsRef.current.onHoverChange({ type: data.type, id: data.id, x: e.clientX, y: e.clientY });
      } else {
        if (hoveredId !== null) {
          hoveredId = null;
          propsRef.current.onHoverChange(null);
        }
      }
    };

    const handlePointerDown = (e: PointerEvent) => {
      celebrateTrigger = true;
      // Only start orbital drag if clicking directly on the canvas background
      if (e.target === renderer.domElement) {
        isDragging = true;
        dragMoved = false;
        dragStartX = e.clientX;
        dragStartY = e.clientY;
      }
    };

    const handlePointerUp = (e: PointerEvent) => {
      const wasDrag = dragMoved;
      isDragging = false;
      if (wasDrag || e.target !== renderer.domElement) return;

      const rect = renderer.domElement.getBoundingClientRect();
      if (rect.width <= 0 || rect.height <= 0) return;
      _ndc.set(
        ((e.clientX - rect.left) / rect.width) * 2 - 1,
        -((e.clientY - rect.top) / rect.height) * 2 + 1,
      );
      _raycaster.layers.set(1);
      _raycaster.setFromCamera(_ndc, camera);
      const hitList = universe.interactiveTargets.map((t) => t.hitMesh);
      const hits = _raycaster.intersectObjects(hitList, false);
      if (hits.length > 0) {
        const data = hits[0].object.userData as { type: 'arena' | 'workshop' | 'gate'; id: string };
        cosmicAudio.playSelectPulse();
        propsRef.current.onSelectObject(data.type, data.id);
      }
    };

    const handleResize = () => {
      const w = container.clientWidth || window.innerWidth;
      const h = container.clientHeight || window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      if (composer) composer.setSize(w, h);
      if (bloomPass) bloomPass.resolution.set(w, h);
    };

    const handleContextLost = (e: Event) => {
      e.preventDefault();
      isContextLost = true;
    };
    const handleContextRestored = () => {
      isContextLost = false;
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerDown, { passive: true });
    window.addEventListener('pointerup', handlePointerUp, { passive: true });
    window.addEventListener('resize', handleResize);
    renderer.domElement.addEventListener('webglcontextlost', handleContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', handleContextRestored);

    // Animation Loop with Software-WebGL afterDraw Pacing
    const clock = new THREE.Clock();
    let frameId = 0;
    let disposed = false;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (!gl || typeof gl.fenceSync !== 'function') {
        frameId = window.setTimeout(cb, 80);
        return;
      }
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (disposed) return;
        const state = sync ? gl.getSyncParameter(sync, gl.SYNC_STATUS) : gl.SIGNALED;
        if (state === gl.UNSIGNALED) {
          frameId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          frameId = window.setTimeout(cb, 80);
        }
      };
      frameId = window.setTimeout(poll, 5);
    }

    function tick() {
      if (disposed) return;
      if (isContextLost) {
        frameId = requestAnimationFrame(tick);
        return;
      }

      const dt = clock.getDelta();
      const elapsed = clock.getElapsedTime();
      const clampedDt = Math.min(dt, 0.05);

      // Smooth pointer parallax
      smoothPtrX = THREE.MathUtils.damp(smoothPtrX, pointerX, 7, clampedDt);
      smoothPtrY = THREE.MathUtils.damp(smoothPtrY, pointerY, 7, clampedDt);

      // Scroll-choreographed camera flight along CatmullRomCurve3
      const t = THREE.MathUtils.clamp(scrollProgressRef.current, 0, 1);
      camPosCurve.getPointAt(t, _camTargetPos);
      camLookCurve.getPointAt(t, _camTargetLook);

      // Add smooth mouse parallax & drag offset
      const parallaxMult = prefersReducedMotion ? 0.25 : 1.0;
      _camTargetPos.x += smoothPtrX * 1.45 * parallaxMult + resetRef.current.x;
      _camTargetPos.y += smoothPtrY * 0.95 * parallaxMult + resetRef.current.y;

      _camPos.lerp(_camTargetPos, 1 - Math.exp(-5.5 * clampedDt));
      _camLook.lerp(_camTargetLook, 1 - Math.exp(-6.0 * clampedDt));

      camera.position.copy(_camPos);
      camera.lookAt(_camLook);
      camera.updateMatrixWorld();

      // Interpolate unique universe atmosphere color across sectors
      const sectorFloat = t * (COSMIC_SECTORS.length - 1);
      const idxA = Math.floor(sectorFloat);
      const idxB = Math.min(idxA + 1, COSMIC_SECTORS.length - 1);
      const frac = sectorFloat - idxA;
      _sectorColorA.set(COSMIC_SECTORS[idxA].bgHex);
      _sectorColorB.set(COSMIC_SECTORS[idxB].bgHex);
      _bgColor.copy(_sectorColorA).lerp(_sectorColorB, frac);

      if (scene.background instanceof THREE.Color) {
        scene.background.copy(_bgColor);
      }
      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.copy(_bgColor);
      }

      // Dynamic FOV widening during warp boost
      const targetFov = propsRef.current.warpBoost ? 68 : 56;
      if (Math.abs(camera.fov - targetFov) > 0.05) {
        camera.fov = THREE.MathUtils.damp(camera.fov, targetFov, 5, clampedDt);
        camera.updateProjectionMatrix();
      }

      // Update Mini-Astronaut Cursor along ray 5.2 units ahead of camera
      const showAstro = propsRef.current.astronautEnabled;
      astronaut.group.visible = showAstro;

      if (showAstro) {
        _ndc.set(pointerX, pointerY);
        _raycaster.setFromCamera(_ndc, camera);
        _astroTarget.copy(_raycaster.ray.origin).addScaledVector(_raycaster.ray.direction, 5.2);
        astronaut.update(clampedDt, elapsed, _astroTarget, hoveredId !== null, celebrateTrigger);
      }
      celebrateTrigger = false;

      // Update cosmic universe
      universe.update(
        clampedDt,
        elapsed,
        t,
        hoveredId,
        propsRef.current.warpBoost,
        propsRef.current.registered,
      );

      if (composer && !isSoftwareGl) {
        composer.render();
      } else {
        renderer.render(scene, camera);
      }

      if (isSoftwareGl) {
        afterDraw(tick);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    }

    // Initialize camera immediately at Sector 01
    _camPos.copy(posPoints[0]);
    _camLook.copy(lookPoints[0]);
    camera.position.copy(_camPos);
    camera.lookAt(_camLook);

    tick();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerdown', handlePointerDown);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('resize', handleResize);
      renderer.domElement.removeEventListener('webglcontextlost', handleContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', handleContextRestored);

      universe.dispose();
      astronaut.dispose();
      envTex?.dispose();
      composer?.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, [scrollProgressRef]);

  return (
    <div
      ref={mountRef}
      aria-label="Interactive 3D Techfest Space Universe"
      className="fixed inset-0 z-0 h-full w-full overflow-hidden"
      style={
        webglFailed
          ? {
              background:
                'radial-gradient(ellipse 85% 65% at 50% 100%, rgba(67, 83, 255, 0.52) 0%, rgba(11, 16, 38, 1) 70%)',
            }
          : undefined
      }
    />
  );
}
