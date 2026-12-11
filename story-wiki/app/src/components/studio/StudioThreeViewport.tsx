import { useEffect, useRef, useState, useCallback } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  Play,
  Pause,
  RotateCcw,
  Grid3x3,
  ChevronDown,
  ChevronUp,
  Video,
  Box,
  Layers,
  AlertTriangle,
} from 'lucide-react';
import { resolveCtPath, type CtManifestEntry } from '@/lib/ct-pipeline';

interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
}

interface BuiltCtScene {
  group: THREE.Group;
  cameraPresets?: CameraPreset[];
  duration?: number;
  update?: (elapsed: number, progress: number, delta: number) => void;
  cameraAtProgress?: (
    progress: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ) => void;
  dispose?: () => void;
}

type DisplayMode = 'shaded' | 'clay' | 'wireframe';

interface StudioThreeViewportProps {
  scenes: CtManifestEntry[];
  activeSceneId: string;
  onSelectScene: (id: string) => void;
  syncNonce: number;
  externalCameraRequest?: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
    nonce: number;
  } | null;
}

const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return true;
  }
}

function buildFallbackBlockingScene(entry: CtManifestEntry): BuiltCtScene {
  const group = new THREE.Group();
  const baseMat = new THREE.MeshStandardMaterial({
    color: 0x262c36,
    roughness: 0.72,
    metalness: 0.2,
  });
  const bodyMat = new THREE.MeshStandardMaterial({
    color: 0xaab4c2,
    roughness: 0.45,
    metalness: 0.25,
  });
  const trimMat = new THREE.MeshStandardMaterial({
    color: 0x00ff99,
    emissive: 0x007a4d,
    emissiveIntensity: 0.5,
    roughness: 0.3,
    metalness: 0.5,
  });

  const plinth = new THREE.Mesh(new THREE.CylinderGeometry(2.2, 2.4, 0.2, 40), baseMat);
  plinth.position.y = 0.1;
  plinth.receiveShadow = true;
  group.add(plinth);

  const stand = new THREE.Mesh(new THREE.BoxGeometry(0.85, 1.65, 0.55), bodyMat);
  stand.position.y = 1.02;
  stand.castShadow = true;
  group.add(stand);

  const ring = new THREE.Mesh(new THREE.TorusGeometry(1.35, 0.03, 12, 48), trimMat);
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.22;
  group.add(ring);

  const defaultPos: [number, number, number] = entry.camera?.position ?? [6, 3.5, 8];
  const defaultTarget: [number, number, number] = entry.camera?.target ?? [0, 1.2, 0];

  return {
    group,
    duration: entry.durationSec ?? 5,
    cameraPresets: [
      { id: 'default', label: 'Default', position: defaultPos, target: defaultTarget, fov: entry.camera?.fov ?? 45 },
      { id: 'overhead', label: 'Overhead', position: [0, 10, 2], target: [0, 0, 0], fov: 48 },
    ],
    dispose() {
      baseMat.dispose();
      bodyMat.dispose();
      trimMat.dispose();
      group.traverse((obj) => {
        if ((obj as THREE.Mesh).isMesh) {
          (obj as THREE.Mesh).geometry.dispose();
        }
      });
    },
  };
}

export function StudioThreeViewport({
  scenes,
  activeSceneId,
  onSelectScene,
  syncNonce,
  externalCameraRequest,
}: StudioThreeViewportProps) {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const [displayMode, setDisplayMode] = useState<DisplayMode>('shaded');
  const [showGrid, setShowGrid] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followCameraPath, setFollowCameraPath] = useState(false);
  const [progress, setProgress] = useState(0.25);
  const [duration, setDuration] = useState(6);
  const [presets, setPresets] = useState<CameraPreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraReadout, setCameraReadout] = useState('[6.40, 3.60, 8.20]');
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  const activeEntry = scenes.find((s) => s.id === activeSceneId) || scenes[0];

  // Mutable refs so React UI updates never tear down WebGLRenderer
  const stateRef = useRef({
    displayMode: 'shaded' as DisplayMode,
    showGrid: true,
    isPlaying: false,
    followCameraPath: false,
    progress: 0.25,
    duration: 6,
  });

  stateRef.current.displayMode = displayMode;
  stateRef.current.showGrid = showGrid;
  stateRef.current.isPlaying = isPlaying;
  stateRef.current.followCameraPath = followCameraPath;
  stateRef.current.progress = progress;
  stateRef.current.duration = duration;

  const sceneRuntimeRef = useRef<{
    scene: THREE.Scene | null;
    camera: THREE.PerspectiveCamera | null;
    controls: OrbitControls | null;
    gridHelper: THREE.GridHelper | null;
    axesHelper: THREE.AxesHelper | null;
    activeBuilt: BuiltCtScene | null;
    clayMaterial: THREE.MeshStandardMaterial | null;
    originalMaterials: Map<THREE.Mesh, THREE.Material | THREE.Material[]>;
    transitionGoal: {
      pos: THREE.Vector3;
      target: THREE.Vector3;
      fov: number;
    } | null;
    requestRender: () => void;
  }>({
    scene: null,
    camera: null,
    controls: null,
    gridHelper: null,
    axesHelper: null,
    activeBuilt: null,
    clayMaterial: null,
    originalMaterials: new Map(),
    transitionGoal: null,
    requestRender: () => {},
  });

  const applyDisplayMode = useCallback((mode: DisplayMode) => {
    const rt = sceneRuntimeRef.current;
    if (!rt.activeBuilt || !rt.clayMaterial) return;

    rt.activeBuilt.group.traverse((obj) => {
      const mesh = obj as THREE.Mesh;
      if (!mesh.isMesh) return;

      if (!rt.originalMaterials.has(mesh)) {
        rt.originalMaterials.set(mesh, mesh.material);
      }
      const orig = rt.originalMaterials.get(mesh)!;

      if (mode === 'clay') {
        rt.clayMaterial!.wireframe = false;
        mesh.material = rt.clayMaterial!;
      } else {
        mesh.material = orig;
        const mats = Array.isArray(orig) ? orig : [orig];
        mats.forEach((m) => {
          if ('wireframe' in m) {
            (m as THREE.MeshStandardMaterial).wireframe = mode === 'wireframe';
          }
        });
      }
    });
    rt.requestRender();
  }, []);

  const triggerCameraTransition = useCallback(
    (pos: [number, number, number], target: [number, number, number], fov = 42, presetId?: string) => {
      setFollowCameraPath(false);
      if (presetId) setActivePresetId(presetId);
      sceneRuntimeRef.current.transitionGoal = {
        pos: new THREE.Vector3(pos[0], pos[1], pos[2]),
        target: new THREE.Vector3(target[0], target[1], target[2]),
        fov,
      };
      sceneRuntimeRef.current.requestRender();
    },
    [],
  );

  // Keyboard shortcut 'H' to toggle Zen/Cinema mode dock
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  // Respond to external shot camera requests from Shot Inspector
  useEffect(() => {
    if (!externalCameraRequest) return;
    triggerCameraTransition(
      externalCameraRequest.position,
      externalCameraRequest.target,
      externalCameraRequest.fov ?? 42,
      'custom-shot',
    );
  }, [externalCameraRequest, triggerCameraTransition]);

  // Update grid visibility on demand
  useEffect(() => {
    const rt = sceneRuntimeRef.current;
    if (rt.gridHelper) rt.gridHelper.visible = showGrid;
    if (rt.axesHelper) rt.axesHelper.visible = showGrid;
    rt.requestRender();
  }, [showGrid]);

  // Update shading mode on demand
  useEffect(() => {
    applyDisplayMode(displayMode);
  }, [displayMode, applyDisplayMode]);

  // Trigger render when timeline progress or playback toggles
  useEffect(() => {
    sceneRuntimeRef.current.requestRender();
  }, [progress, isPlaying, followCameraPath]);

  // Initialize WebGLRenderer, Lighting, Studio Environment, and Controls ONCE
  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareWebGL();
    const width = Math.max(container.clientWidth, 320);
    const height = Math.max(container.clientHeight, 320);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x090b0f);
    scene.fog = new THREE.FogExp2(0x090b0f, 0.022);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 160);
    camera.position.set(6.4, 3.6, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Mandatory Studio Environment Reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x8bb6da, 0x161920, 0.75);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.2);
    keyLight.position.set(7, 10, 6);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 35;
    keyLight.shadow.camera.left = -10;
    keyLight.shadow.camera.right = 10;
    keyLight.shadow.camera.top = 10;
    keyLight.shadow.camera.bottom = -10;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6de8ff, 1.15);
    rimLight.position.set(-6, 6, -7);
    scene.add(rimLight);

    // Calibration Grid & Origin Axes (offset slightly above Y=0 to prevent Z-fighting)
    const gridHelper = new THREE.GridHelper(16, 16, 0x2a453b, 0x1a2029);
    gridHelper.position.y = 0.008;
    const gridMats = Array.isArray(gridHelper.material) ? gridHelper.material : [gridHelper.material];
    gridMats.forEach((m) => {
      m.polygonOffset = true;
      m.polygonOffsetFactor = -1;
      m.polygonOffsetUnits = -1;
    });
    scene.add(gridHelper);

    const axesHelper = new THREE.AxesHelper(1.8);
    axesHelper.position.y = 0.012;
    scene.add(axesHelper);

    const clayMaterial = new THREE.MeshStandardMaterial({
      color: 0x9fa8b6,
      roughness: 0.78,
      metalness: 0.06,
    });

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 1.35, 0);
    controls.enableDamping = !isSoftwareGl;
    controls.dampingFactor = 0.06;
    controls.maxPolarAngle = Math.PI / 2 - 0.02;
    controls.minDistance = 2.0;
    controls.maxDistance = 32;
    controls.update();

    const rt = sceneRuntimeRef.current;
    rt.scene = scene;
    rt.camera = camera;
    rt.controls = controls;
    rt.gridHelper = gridHelper;
    rt.axesHelper = axesHelper;
    rt.clayMaterial = clayMaterial;

    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let disposed = false;
    let lastTickMs = performance.now();
    let elapsedSec = 0;
    let lastReadoutMs = 0;

    function afterDraw(cb: () => void) {
      const gl = renderer.getContext() as WebGL2RenderingContext;
      if (typeof gl.fenceSync !== 'function') {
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

    function updateReadout(nowMs: number) {
      if (nowMs - lastReadoutMs < 140) return;
      lastReadoutMs = nowMs;
      setCameraReadout(
        `[${camera.position.x.toFixed(2)}, ${camera.position.y.toFixed(2)}, ${camera.position.z.toFixed(2)}]`,
      );
    }

    function stepAndRender() {
      if (disposed) return;
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTickMs) / 1000);
      lastTickMs = now;
      elapsedSec += dt;

      let needsContinue = false;

      if (stateRef.current.isPlaying) {
        const dur = Math.max(1, stateRef.current.duration);
        const nextProgress = (stateRef.current.progress + dt / dur) % 1;
        stateRef.current.progress = nextProgress;
        setProgress(nextProgress);
        needsContinue = true;
      }

      if (rt.activeBuilt?.update) {
        rt.activeBuilt.update(elapsedSec, stateRef.current.progress, dt);
      }

      if (stateRef.current.followCameraPath && rt.activeBuilt?.cameraAtProgress) {
        rt.activeBuilt.cameraAtProgress(stateRef.current.progress, _tmpVecA, _tmpVecB);
        camera.position.lerp(_tmpVecA, isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt));
        controls.target.lerp(_tmpVecB, isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt));
        controls.update();
      } else if (rt.transitionGoal) {
        const goal = rt.transitionGoal;
        const dampLambda = 7.5;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, goal.pos.x, dampLambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, goal.pos.y, dampLambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, goal.pos.z, dampLambda, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, goal.target.x, dampLambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, goal.target.y, dampLambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, goal.target.z, dampLambda, dt);
        camera.fov = THREE.MathUtils.damp(camera.fov, goal.fov, dampLambda, dt);
        camera.updateProjectionMatrix();
        controls.update();

        const posDist = camera.position.distanceTo(goal.pos);
        const targetDist = controls.target.distanceTo(goal.target);
        if (posDist < 0.02 && targetDist < 0.02 && Math.abs(camera.fov - goal.fov) < 0.1) {
          camera.position.copy(goal.pos);
          controls.target.copy(goal.target);
          camera.fov = goal.fov;
          camera.updateProjectionMatrix();
          rt.transitionGoal = null;
        } else {
          needsContinue = true;
        }
      } else {
        controls.update();
      }

      renderer.render(scene, camera);
      updateReadout(now);

      const finish = () => {
        renderBusy = false;
        if (!disposed && (renderDirty || needsContinue)) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw(finish);
      } else {
        finish();
      }
    }

    function requestRender() {
      if (disposed) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      renderDirty = false;
      frameId = requestAnimationFrame(stepAndRender);
    }

    rt.requestRender = requestRender;

    const onControlStart = () => {
      rt.transitionGoal = null;
      setFollowCameraPath(false);
    };
    const onControlChange = () => {
      requestRender();
    };
    controls.addEventListener('start', onControlStart);
    controls.addEventListener('change', onControlChange);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setContextLost(true);
    };
    const onContextRestored = () => {
      setContextLost(false);
      requestRender();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const resizeObserver = new ResizeObserver((entries) => {
      const rect = entries[0]?.contentRect;
      if (!rect || rect.width < 10 || rect.height < 10) return;
      camera.aspect = rect.width / rect.height;
      camera.updateProjectionMatrix();
      renderer.setSize(rect.width, rect.height);
      requestRender();
    });
    resizeObserver.observe(container);

    requestRender();

    return () => {
      disposed = true;
      cancelAnimationFrame(frameId);
      clearTimeout(frameId);
      resizeObserver.disconnect();
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();

      if (rt.activeBuilt) {
        scene.remove(rt.activeBuilt.group);
        rt.activeBuilt.dispose?.();
        rt.activeBuilt = null;
      }
      rt.originalMaterials.clear();
      clayMaterial.dispose();
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  // Load & swap the selected Three.js scene module from ct/scenes/
  useEffect(() => {
    const rt = sceneRuntimeRef.current;
    if (!activeEntry || !rt.scene || !rt.camera || !rt.controls) return;

    let cancelled = false;
    setSceneStatus('loading');
    setSceneError(null);

    async function mountScene() {
      try {
        let built: BuiltCtScene;
        if (activeEntry.path.endsWith('.js') || activeEntry.path.endsWith('.mjs')) {
          const moduleUrl = resolveCtPath(activeEntry.path, syncNonce);
          const mod = await import(/* @vite-ignore */ moduleUrl);
          if (typeof mod.buildScene !== 'function') {
            throw new Error(`Scene module ${activeEntry.path} does not export buildScene(THREE)`);
          }
          built = mod.buildScene(THREE, { entry: activeEntry });
        } else {
          built = buildFallbackBlockingScene(activeEntry);
        }

        if (cancelled) {
          built.dispose?.();
          return;
        }

        // Cleanly unmount previous scene
        if (rt.activeBuilt && rt.scene) {
          rt.scene.remove(rt.activeBuilt.group);
          rt.activeBuilt.dispose?.();
        }
        rt.originalMaterials.clear();
        rt.activeBuilt = built;
        rt.scene!.add(built.group);

        const sceneDuration = built.duration ?? activeEntry.durationSec ?? 6;
        setDuration(sceneDuration);
        stateRef.current.duration = sceneDuration;

        const nextPresets: CameraPreset[] =
          built.cameraPresets && built.cameraPresets.length > 0
            ? built.cameraPresets
            : [
                {
                  id: 'default',
                  label: 'Default View',
                  position: activeEntry.camera?.position ?? [6.4, 3.6, 8.2],
                  target: activeEntry.camera?.target ?? [0, 1.35, 0],
                  fov: activeEntry.camera?.fov ?? 42,
                },
              ];

        setPresets(nextPresets);
        const initialPreset = nextPresets[0];
        setActivePresetId(initialPreset.id);

        if (rt.camera && rt.controls) {
          rt.camera.position.set(...initialPreset.position);
          rt.controls.target.set(...initialPreset.target);
          rt.camera.fov = initialPreset.fov ?? 42;
          rt.camera.updateProjectionMatrix();
          rt.controls.update();
          rt.transitionGoal = null;
        }

        applyDisplayMode(stateRef.current.displayMode);
        setSceneStatus('ready');
        rt.requestRender();
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to mount Three.js scene';
        setSceneError(msg);
        setSceneStatus('error');

        // Mount safe procedural fallback so viewport remains interactive
        const fallback = buildFallbackBlockingScene(activeEntry);
        if (rt.activeBuilt && rt.scene) {
          rt.scene.remove(rt.activeBuilt.group);
          rt.activeBuilt.dispose?.();
        }
        rt.originalMaterials.clear();
        rt.activeBuilt = fallback;
        rt.scene?.add(fallback.group);
        rt.requestRender();
      }
    }

    mountScene();
    return () => {
      cancelled = true;
    };
  }, [activeEntry, syncNonce, applyDisplayMode]);

  const handleResetView = () => {
    const first = presets[0];
    if (first) {
      triggerCameraTransition(first.position, first.target, first.fov ?? 42, first.id);
    }
  };

  return (
    <div className="relative w-full h-[64vh] min-h-[500px] max-h-[760px] rounded-lg border border-border bg-[#090b0f] overflow-hidden select-none">
      {/* Isolated WebGL mount container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Minimal Top-Left Scene Identity Bar (unobstructive, solid translucent dark, no backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4 z-10">
        <div className="pointer-events-auto rounded-md border border-white/10 bg-[#0a0c10]/90 px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs font-mono text-muted-foreground">
            <Box className="h-3.5 w-3.5 text-primary" />
            <span>{activeEntry ? activeEntry.title : 'No Scene Loaded'}</span>
            {activeEntry?.shotId && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-accent">{activeEntry.shotId}</span>
              </>
            )}
          </div>
          <div className="mt-1 flex items-center gap-2 text-[11px] font-mono tabular-nums text-muted-foreground">
            <span>Cam {cameraReadout}</span>
            <span aria-hidden="true">·</span>
            <span>
              {(progress * duration).toFixed(2)}s / {duration.toFixed(1)}s
            </span>
          </div>
        </div>

        {sceneStatus === 'loading' && (
          <div className="rounded-md border border-white/10 bg-[#0a0c10]/90 px-3 py-1.5 text-xs font-mono text-foreground">
            Loading 3D scene...
          </div>
        )}
      </div>

      {/* Error or WebGL Context Lost Banner */}
      {(contextLost || sceneError) && (
        <div className="absolute top-20 left-4 z-20 max-w-md rounded-md border border-destructive/40 bg-[#140b0c]/95 px-4 py-3 text-xs font-mono text-foreground">
          <div className="flex items-center gap-2 text-destructive font-semibold mb-1">
            <AlertTriangle className="h-4 w-4 shrink-0" />
            <span>{contextLost ? 'WebGL Context Paused' : 'Scene Module Fallback Active'}</span>
          </div>
          <p className="text-muted-foreground leading-relaxed">
            {contextLost
              ? 'Hardware graphics context was interrupted. Waiting for browser restoration.'
              : sceneError}
          </p>
        </div>
      )}

      {/* Unified Collapsible Bottom Control Dock (Zero Mid-Screen Occlusion) */}
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(940px,calc(100%-24px))] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0a0c10]/92 px-3 py-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
          aria-expanded={!dockCollapsed}
        >
          {dockCollapsed ? (
            <>
              <ChevronUp className="h-3.5 w-3.5" />
              <span>Show Controls (H)</span>
            </>
          ) : (
            <>
              <ChevronDown className="h-3.5 w-3.5" />
              <span>Hide Controls (H)</span>
            </>
          )}
        </button>

        {!dockCollapsed && (
          <div className="w-full rounded-lg border border-white/12 bg-[#0a0c10]/94 p-3 shadow-2xl space-y-2.5">
            {/* Row 1: Timeline Playback + Scene Selector */}
            <div className="flex flex-wrap items-center gap-3">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : 'Play Shot'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setFollowCameraPath((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                    followCameraPath
                      ? 'border-accent/60 bg-accent/15 text-accent'
                      : 'border-border bg-secondary/70 text-muted-foreground hover:text-foreground'
                  }`}
                  title="Lock viewport camera onto the shot's Bezier dolly path"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>Camera Path</span>
                </button>
              </div>

              <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.005}
                  value={progress}
                  onChange={(e) => setProgress(Number(e.target.value))}
                  aria-label="Shot timeline scrub"
                  className="w-full accent-[#00ff99] cursor-pointer h-1.5"
                />
                <span className="text-[11px] font-mono tabular-nums text-muted-foreground w-12 text-right shrink-0">
                  {Math.round(progress * 100)}%
                </span>
              </div>

              {scenes.length > 1 && (
                <select
                  aria-label="Select 3D scene"
                  value={activeEntry?.id || ''}
                  onChange={(e) => onSelectScene(e.target.value)}
                  className="rounded border border-border bg-secondary px-2.5 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-primary"
                >
                  {scenes.map((sceneItem) => (
                    <option key={sceneItem.id} value={sceneItem.id}>
                      {sceneItem.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Row 2: Camera Presets + Shading Modes + Grid/Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-1">
                {presets.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      triggerCameraTransition(
                        preset.position,
                        preset.target,
                        preset.fov ?? 42,
                        preset.id,
                      )
                    }
                    className={`rounded px-2.5 py-1 text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                      activePresetId === preset.id && !followCameraPath
                        ? 'bg-primary/15 text-primary border border-primary/40'
                        : 'text-muted-foreground hover:text-foreground hover:bg-white/5 border border-transparent'
                    }`}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <div className="flex items-center rounded border border-border bg-secondary/50 p-0.5">
                  {(['shaded', 'clay', 'wireframe'] as DisplayMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setDisplayMode(mode)}
                      className={`rounded px-2 py-1 text-[11px] font-mono capitalize transition-colors whitespace-nowrap shrink-0 ${
                        displayMode === mode
                          ? 'bg-background text-foreground'
                          : 'text-muted-foreground hover:text-foreground'
                      }`}
                    >
                      {mode}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => setShowGrid((prev) => !prev)}
                  className={`inline-flex items-center gap-1 rounded border px-2 py-1 text-[11px] font-mono transition-colors whitespace-nowrap shrink-0 ${
                    showGrid
                      ? 'border-primary/40 text-primary bg-primary/10'
                      : 'border-border text-muted-foreground hover:text-foreground'
                  }`}
                  title="Toggle stage grid and origin axes"
                >
                  <Grid3x3 className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Grid</span>
                </button>

                <button
                  type="button"
                  onClick={handleResetView}
                  className="inline-flex items-center gap-1 rounded border border-border px-2 py-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap shrink-0"
                  title="Reset camera framing"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Reset</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Subtle Empty State if no scenes are registered */}
      {scenes.length === 0 && (
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-[#090b0f]/95 text-center p-6">
          <Layers className="h-8 w-8 text-muted-foreground mb-3" />
          <p className="font-mono text-sm text-foreground">No Three.js scenes registered in ct/manifest.json</p>
          <p className="font-serif text-sm text-muted-foreground mt-1 max-w-md">
            Add a scene entry to the manifest to render it live inside the 3D Stage.
          </p>
        </div>
      )}
    </div>
  );
}
