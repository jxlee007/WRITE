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
  Camera,
  Download,
  Copy,
  Check,
  X,
  Palette,
} from 'lucide-react';
import { toast } from 'sonner';
import {
  resolveCtPath,
  formatTimecode,
  type CtManifestEntry,
  type AnimaticShotBeat,
  type SemanticLegendItem,
} from '@/lib/ct-pipeline';

interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
  fov?: number;
  startSec?: number;
}

interface BuiltCtScene {
  group: THREE.Group;
  cameraPresets?: CameraPreset[];
  duration?: number;
  shots?: AnimaticShotBeat[];
  semanticLegend?: SemanticLegendItem[];
  seek?: (
    timeSec: number,
    outCamPos?: THREE.Vector3,
    outCamTarget?: THREE.Vector3,
    outFovRef?: { fov: number },
  ) => AnimaticShotBeat | void;
  update?: (elapsed: number, progress: number, delta: number) => void;
  cameraAtProgress?: (
    progress: number,
    outPos: THREE.Vector3,
    outTarget: THREE.Vector3,
  ) => void;
  dispose?: () => void;
}

export type LookMode = 'semantic' | 'cinematic' | 'clay' | 'wireframe';

export interface ContactSheetResult {
  dataUrl: string;
  width: number;
  height: number;
  frameCount: number;
}

export interface CaptureFrameOptions {
  showGrid?: boolean;
}

interface StorypediaStudioBridge {
  isReady: () => boolean;
  seek: (timeSec: number) => void;
  setLookMode: (mode: LookMode) => void;
  getShots: () => AnimaticShotBeat[];
  getDuration: () => number;
  captureContactSheet: () => Promise<ContactSheetResult>;
  beginCapture: (width?: number, height?: number, options?: CaptureFrameOptions) => void;
  captureFrame: (timeSec: number) => string;
  endCapture: () => void;
  renderFrameAt: (timeSec: number, width?: number, height?: number, options?: CaptureFrameOptions) => string;
}

declare global {
  interface Window {
    __STORYPEDIA_STUDIO__?: StorypediaStudioBridge;
  }
}

interface StudioThreeViewportProps {
  scenes: CtManifestEntry[];
  activeSceneId: string;
  onSelectScene: (id: string) => void;
  syncNonce: number;
  externalCameraRequest?: {
    position: [number, number, number];
    target: [number, number, number];
    fov?: number;
    timeSec?: number;
    shotId?: string;
    nonce: number;
  } | null;
}

const _tmpVecA = new THREE.Vector3();
const _tmpVecB = new THREE.Vector3();
const _tmpFovRef = { fov: 42 };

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

function findShotAtTime(shots: AnimaticShotBeat[], timeSec: number): AnimaticShotBeat | null {
  if (shots.length === 0) return null;
  for (let i = 0; i < shots.length; i++) {
    const s = shots[i];
    if (timeSec >= s.startSec && (timeSec < s.endSec || i === shots.length - 1)) {
      return s;
    }
  }
  return shots[shots.length - 1];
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
  const [lookMode, setLookMode] = useState<LookMode>('semantic');
  const [showGrid, setShowGrid] = useState(true);
  const [showLegend, setShowLegend] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [followCameraPath, setFollowCameraPath] = useState(true);
  const [progress, setProgress] = useState(0);
  const [duration, setDuration] = useState(6);
  const [shots, setShots] = useState<AnimaticShotBeat[]>([]);
  const [semanticLegend, setSemanticLegend] = useState<SemanticLegendItem[]>([]);
  const [presets, setPresets] = useState<CameraPreset[]>([]);
  const [activePresetId, setActivePresetId] = useState<string>('hero');
  const [dockCollapsed, setDockCollapsed] = useState(false);
  const [cameraReadout, setCameraReadout] = useState('[6.40, 3.60, 8.20]');
  const [sceneStatus, setSceneStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [sceneError, setSceneError] = useState<string | null>(null);
  const [contextLost, setContextLost] = useState(false);

  // Contact-sheet verification state
  const [capturingSheet, setCapturingSheet] = useState(false);
  const [contactSheet, setContactSheet] = useState<ContactSheetResult | null>(null);
  const [copiedCritique, setCopiedCritique] = useState(false);

  const activeEntry = scenes.find((s) => s.id === activeSceneId) || scenes[0];
  const currentTimeSec = progress * duration;
  const activeBeat = findShotAtTime(shots, currentTimeSec);

  // Mutable refs so React UI updates never tear down WebGLRenderer
  const stateRef = useRef({
    lookMode: 'semantic' as LookMode,
    showGrid: true,
    isPlaying: false,
    followCameraPath: true,
    progress: 0,
    duration: 6,
    shots: [] as AnimaticShotBeat[],
    semanticLegend: [] as SemanticLegendItem[],
    sceneStatus: 'loading' as 'loading' | 'ready' | 'error',
    activeTitle: '',
  });

  stateRef.current.lookMode = lookMode;
  stateRef.current.showGrid = showGrid;
  stateRef.current.isPlaying = isPlaying;
  stateRef.current.followCameraPath = followCameraPath;
  stateRef.current.progress = progress;
  stateRef.current.duration = duration;
  stateRef.current.shots = shots;
  stateRef.current.semanticLegend = semanticLegend;
  stateRef.current.sceneStatus = sceneStatus;
  stateRef.current.activeTitle = activeEntry?.title || 'Storypedia 3D Stage';

  const pendingRequestRef = useRef<StudioThreeViewportProps['externalCameraRequest']>(null);

  const captureStateRef = useRef<{
    size: THREE.Vector2;
    pixelRatio: number;
    aspect: number;
    position: THREE.Vector3;
    target: THREE.Vector3;
    fov: number;
    gridVisible: boolean;
    axesVisible: boolean;
    isPlaying: boolean;
    followCameraPath: boolean;
    progress: number;
  } | null>(null);

  const sceneRuntimeRef = useRef<{
    scene: THREE.Scene | null;
    renderer: THREE.WebGLRenderer | null;
    camera: THREE.PerspectiveCamera | null;
    controls: OrbitControls | null;
    keyLight: THREE.DirectionalLight | null;
    rimLight: THREE.DirectionalLight | null;
    hemiLight: THREE.HemisphereLight | null;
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
    renderer: null,
    camera: null,
    controls: null,
    keyLight: null,
    rimLight: null,
    hemiLight: null,
    gridHelper: null,
    axesHelper: null,
    activeBuilt: null,
    clayMaterial: null,
    originalMaterials: new Map(),
    transitionGoal: null,
    requestRender: () => {},
  });

  const applyLookMode = useCallback((mode: LookMode) => {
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

    // Apply tone mapping & lighting grade per look mode
    if (rt.renderer && rt.keyLight && rt.rimLight && rt.hemiLight && rt.scene) {
      if (mode === 'cinematic') {
        rt.renderer.toneMappingExposure = 1.28;
        rt.keyLight.intensity = 2.85;
        rt.rimLight.intensity = 1.65;
        rt.hemiLight.intensity = 0.58;
        if (rt.scene.fog instanceof THREE.FogExp2) {
          rt.scene.fog.density = 0.028;
        }
      } else if (mode === 'clay') {
        rt.renderer.toneMappingExposure = 1.06;
        rt.keyLight.intensity = 2.0;
        rt.rimLight.intensity = 0.9;
        rt.hemiLight.intensity = 0.82;
        if (rt.scene.fog instanceof THREE.FogExp2) {
          rt.scene.fog.density = 0.018;
        }
      } else {
        rt.renderer.toneMappingExposure = 1.12;
        rt.keyLight.intensity = 2.25;
        rt.rimLight.intensity = 1.2;
        rt.hemiLight.intensity = 0.78;
        if (rt.scene.fog instanceof THREE.FogExp2) {
          rt.scene.fog.density = 0.02;
        }
      }
    }

    rt.requestRender();
  }, []);

  const seekToTime = useCallback((timeSec: number, lockDirectorCam = true, renderNow = false) => {
    const rt = sceneRuntimeRef.current;
    const dur = Math.max(0.1, stateRef.current.duration);
    const clamped = Math.max(0, Math.min(dur, timeSec));
    const nextProgress = clamped / dur;

    stateRef.current.progress = nextProgress;
    setProgress(nextProgress);

    if (lockDirectorCam) {
      stateRef.current.followCameraPath = true;
      setFollowCameraPath(true);
      rt.transitionGoal = null;
    }

    if (rt.activeBuilt && rt.camera && rt.controls) {
      if (typeof rt.activeBuilt.seek === 'function') {
        _tmpFovRef.fov = rt.camera.fov;
        if (lockDirectorCam) {
          rt.activeBuilt.seek(clamped, _tmpVecA, _tmpVecB, _tmpFovRef);
          rt.camera.position.copy(_tmpVecA);
          rt.controls.target.copy(_tmpVecB);
          if (Math.abs(rt.camera.fov - _tmpFovRef.fov) > 0.05) {
            rt.camera.fov = _tmpFovRef.fov;
            rt.camera.updateProjectionMatrix();
          }
          rt.controls.update();
        } else {
          rt.activeBuilt.seek(clamped);
        }
      } else {
        rt.activeBuilt.update?.(clamped, nextProgress, 0);
        if (lockDirectorCam && rt.activeBuilt.cameraAtProgress) {
          rt.activeBuilt.cameraAtProgress(nextProgress, _tmpVecA, _tmpVecB);
          rt.camera.position.copy(_tmpVecA);
          rt.controls.target.copy(_tmpVecB);
          rt.controls.update();
        }
      }

      if (renderNow && rt.renderer && rt.scene) {
        rt.renderer.render(rt.scene, rt.camera);
      }
    }

    rt.requestRender();
  }, []);

  const triggerCameraTransition = useCallback(
    (pos: [number, number, number], target: [number, number, number], fov = 42, presetId?: string) => {
      setFollowCameraPath(false);
      stateRef.current.followCameraPath = false;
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

  // Deterministic Contact-Sheet Generator (used by both Studio UI button & Playwright CLI verifier)
  const generateContactSheet = useCallback(async (): Promise<ContactSheetResult> => {
    const rt = sceneRuntimeRef.current;
    if (!rt.renderer || !rt.scene || !rt.camera || !rt.controls || !rt.activeBuilt) {
      throw new Error('3D viewport is not initialized yet');
    }

    const built = rt.activeBuilt;
    const dur = Math.max(0.1, stateRef.current.duration);
    const activeShots = stateRef.current.shots;
    const legend = stateRef.current.semanticLegend;

    // Preserve user's viewport state so capture is completely non-destructive
    const savedProgress = stateRef.current.progress;
    const savedPlaying = stateRef.current.isPlaying;
    const savedFollow = stateRef.current.followCameraPath;
    const savedPos = rt.camera.position.clone();
    const savedTarget = rt.controls.target.clone();
    const savedFov = rt.camera.fov;
    const savedGridVisible = rt.gridHelper?.visible ?? true;

    stateRef.current.isPlaying = false;
    setIsPlaying(false);

    interface SampleFrame {
      shotId: string;
      shotTitle: string;
      phaseLabel: 'Start' | 'Mid' | 'End';
      timeSec: number;
      fov: number;
    }

    const samples: SampleFrame[] = [];
    if (activeShots.length > 0) {
      for (const s of activeShots) {
        const span = Math.max(0.2, s.endSec - s.startSec);
        const pad = Math.min(0.15, span * 0.12);
        samples.push(
          { shotId: s.id, shotTitle: s.title, phaseLabel: 'Start', timeSec: s.startSec + pad, fov: s.fov },
          { shotId: s.id, shotTitle: s.title, phaseLabel: 'Mid', timeSec: (s.startSec + s.endSec) / 2, fov: s.fov },
          { shotId: s.id, shotTitle: s.title, phaseLabel: 'End', timeSec: s.endSec - pad, fov: s.fov },
        );
      }
    } else {
      samples.push(
        { shotId: 'SHOT-01', shotTitle: stateRef.current.activeTitle, phaseLabel: 'Start', timeSec: dur * 0.1, fov: savedFov },
        { shotId: 'SHOT-01', shotTitle: stateRef.current.activeTitle, phaseLabel: 'Mid', timeSec: dur * 0.5, fov: savedFov },
        { shotId: 'SHOT-01', shotTitle: stateRef.current.activeTitle, phaseLabel: 'End', timeSec: dur * 0.9, fov: savedFov },
      );
    }

    const cols = 3;
    const rows = Math.ceil(samples.length / cols);
    const padX = 24;
    const gap = 24;
    const tileW = 608;
    const tileH = 342;
    const headerH = 72;
    const footerH = legend.length > 0 ? 58 : 28;
    const sheetW = padX * 2 + cols * tileW + (cols - 1) * gap;
    const sheetH = headerH + rows * tileH + Math.max(0, rows - 1) * gap + footerH + 24;

    const canvas = document.createElement('canvas');
    canvas.width = sheetW;
    canvas.height = sheetH;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      throw new Error('2D canvas context unavailable for contact sheet compositing');
    }

    // Dark matte sheet backdrop
    ctx.fillStyle = '#090b0f';
    ctx.fillRect(0, 0, sheetW, sheetH);

    // Header metadata bar
    ctx.fillStyle = '#11151d';
    ctx.fillRect(0, 0, sheetW, headerH);
    ctx.fillStyle = '#242c3a';
    ctx.fillRect(0, headerH - 1, sheetW, 1);

    ctx.font = '600 22px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#e6edf6';
    ctx.fillText(stateRef.current.activeTitle, padX, 34);

    ctx.font = '400 14px ui-monospace, SFMono-Regular, Menlo, monospace';
    ctx.fillStyle = '#8d9bb0';
    ctx.fillText(
      `VISUAL VERIFICATION CONTACT SHEET  ·  ${samples.length} KEYFRAMES  ·  LOOK: ${stateRef.current.lookMode.toUpperCase()}  ·  DURATION: ${dur.toFixed(1)}s`,
      padX,
      57,
    );

    // Hide calibration grid slightly if semantic/cinematic? Keep user's grid choice faithfully
    if (rt.gridHelper) rt.gridHelper.visible = savedGridVisible;
    if (rt.axesHelper) rt.axesHelper.visible = savedGridVisible;

    // Synchronously seek, render, and blit each keyframe onto the contact sheet
    for (let i = 0; i < samples.length; i++) {
      const sample = samples[i];
      const p = sample.timeSec / dur;
      let resolvedFov = sample.fov;

      if (typeof built.seek === 'function') {
        _tmpFovRef.fov = sample.fov;
        built.seek(sample.timeSec, _tmpVecA, _tmpVecB, _tmpFovRef);
        rt.camera.position.copy(_tmpVecA);
        rt.controls.target.copy(_tmpVecB);
        resolvedFov = _tmpFovRef.fov;
      } else {
        built.update?.(sample.timeSec, p, 0);
        if (built.cameraAtProgress) {
          built.cameraAtProgress(p, _tmpVecA, _tmpVecB);
          rt.camera.position.copy(_tmpVecA);
          rt.controls.target.copy(_tmpVecB);
        }
      }

      rt.camera.fov = resolvedFov;
      rt.camera.updateProjectionMatrix();
      rt.controls.update();

      // Synchronous render immediately prior to blitting WebGL drawing buffer
      rt.renderer.render(rt.scene, rt.camera);

      const col = i % cols;
      const row = Math.floor(i / cols);
      const dx = padX + col * (tileW + gap);
      const dy = headerH + 16 + row * (tileH + gap);

      // Center-crop / cover WebGL canvas cleanly into 16:9 tile
      const srcW = rt.renderer.domElement.width;
      const srcH = rt.renderer.domElement.height;
      const srcAspect = srcW / Math.max(1, srcH);
      const dstAspect = tileW / tileH;
      let sx = 0;
      let sy = 0;
      let sw = srcW;
      let sh = srcH;
      if (srcAspect > dstAspect) {
        sw = srcH * dstAspect;
        sx = (srcW - sw) / 2;
      } else {
        sh = srcW / dstAspect;
        sy = (srcH - sh) / 2;
      }

      ctx.drawImage(rt.renderer.domElement, sx, sy, sw, sh, dx, dy, tileW, tileH);

      // Crisp 1px border around tile
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
      ctx.lineWidth = 1;
      ctx.strokeRect(dx + 0.5, dy + 0.5, tileW - 1, tileH - 1);

      // Bottom tile caption strip
      const capH = 34;
      ctx.fillStyle = 'rgba(9, 11, 15, 0.88)';
      ctx.fillRect(dx, dy + tileH - capH, tileW, capH);

      ctx.font = '600 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#00ff99';
      ctx.fillText(`${sample.shotId} · ${sample.phaseLabel.toUpperCase()}`, dx + 12, dy + tileH - 12);

      ctx.font = '400 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      ctx.fillStyle = '#d7e0ec';
      const titleSlice = sample.shotTitle.length > 26 ? `${sample.shotTitle.slice(0, 25)}…` : sample.shotTitle;
      ctx.fillText(titleSlice, dx + 150, dy + tileH - 12);

      ctx.fillStyle = '#8d9bb0';
      const rightStamp = `${formatTimecode(sample.timeSec)} · ${resolvedFov}°`;
      const stampW = ctx.measureText(rightStamp).width;
      ctx.fillText(rightStamp, dx + tileW - stampW - 12, dy + tileH - 12);
    }

    // Footer Semantic Color Legend Bar
    if (legend.length > 0) {
      const fy = sheetH - footerH;
      ctx.fillStyle = '#11151d';
      ctx.fillRect(0, fy, sheetW, footerH);
      ctx.fillStyle = '#242c3a';
      ctx.fillRect(0, fy, sheetW, 1);

      let cursorX = padX;
      ctx.font = '500 13px ui-monospace, SFMono-Regular, Menlo, monospace';
      for (const item of legend) {
        ctx.fillStyle = item.colorHex;
        ctx.fillRect(cursorX, fy + 21, 14, 14);
        ctx.strokeStyle = 'rgba(255,255,255,0.25)';
        ctx.strokeRect(cursorX + 0.5, fy + 21.5, 13, 13);

        ctx.fillStyle = '#d7e0ec';
        const txt = `${item.label}: ${item.entity}`;
        ctx.fillText(txt, cursorX + 22, fy + 33);
        cursorX += ctx.measureText(txt).width + 44;
      }
    }

    // Restore original interactive camera & timestamp
    stateRef.current.progress = savedProgress;
    stateRef.current.followCameraPath = savedFollow;
    const restoreTime = savedProgress * dur;
    if (typeof built.seek === 'function') {
      built.seek(restoreTime);
    } else {
      built.update?.(restoreTime, savedProgress, 0);
    }
    rt.camera.position.copy(savedPos);
    rt.controls.target.copy(savedTarget);
    rt.camera.fov = savedFov;
    rt.camera.updateProjectionMatrix();
    rt.controls.update();
    rt.renderer.render(rt.scene, rt.camera);
    setProgress(savedProgress);
    setFollowCameraPath(savedFollow);
    if (savedPlaying) {
      stateRef.current.isPlaying = true;
      setIsPlaying(true);
    }

    return {
      dataUrl: canvas.toDataURL('image/png'),
      width: sheetW,
      height: sheetH,
      frameCount: samples.length,
    };
  }, []);

  const beginCapture = useCallback((width = 1920, height = 1080, options?: CaptureFrameOptions) => {
    const rt = sceneRuntimeRef.current;
    if (!rt.renderer || !rt.scene || !rt.camera || !rt.controls || !rt.activeBuilt) {
      throw new Error('3D viewport is not initialized yet');
    }

    if (!captureStateRef.current) {
      captureStateRef.current = {
        size: rt.renderer.getSize(new THREE.Vector2()),
        pixelRatio: rt.renderer.getPixelRatio(),
        aspect: rt.camera.aspect,
        position: rt.camera.position.clone(),
        target: rt.controls.target.clone(),
        fov: rt.camera.fov,
        gridVisible: rt.gridHelper?.visible ?? stateRef.current.showGrid,
        axesVisible: rt.axesHelper?.visible ?? stateRef.current.showGrid,
        isPlaying: stateRef.current.isPlaying,
        followCameraPath: stateRef.current.followCameraPath,
        progress: stateRef.current.progress,
      };
    }

    const w = Math.max(1, Math.round(width));
    const h = Math.max(1, Math.round(height));

    rt.transitionGoal = null;
    stateRef.current.isPlaying = false;
    setIsPlaying(false);

    rt.renderer.setPixelRatio(1);
    rt.renderer.setSize(w, h, false);
    rt.camera.aspect = w / h;
    rt.camera.updateProjectionMatrix();

    const showHelpers = Boolean(options?.showGrid);
    if (rt.gridHelper) rt.gridHelper.visible = showHelpers;
    if (rt.axesHelper) rt.axesHelper.visible = showHelpers;
  }, []);

  const captureFrame = useCallback((timeSec: number): string => {
    const rt = sceneRuntimeRef.current;
    if (!rt.renderer || !rt.scene || !rt.camera || !rt.controls || !rt.activeBuilt) {
      throw new Error('3D viewport is not initialized yet');
    }

    const built = rt.activeBuilt;
    const dur = Math.max(0.1, stateRef.current.duration);
    const clamped = Math.max(0, Math.min(dur, timeSec));
    const p = clamped / dur;

    if (typeof built.seek === 'function') {
      _tmpFovRef.fov = rt.camera.fov;
      built.seek(clamped, _tmpVecA, _tmpVecB, _tmpFovRef);
      rt.camera.position.copy(_tmpVecA);
      rt.controls.target.copy(_tmpVecB);
      rt.camera.fov = _tmpFovRef.fov;
    } else {
      built.update?.(clamped, p, 0);
      if (built.cameraAtProgress) {
        built.cameraAtProgress(p, _tmpVecA, _tmpVecB);
        rt.camera.position.copy(_tmpVecA);
        rt.controls.target.copy(_tmpVecB);
      }
    }

    rt.camera.updateProjectionMatrix();
    rt.controls.update();
    rt.renderer.render(rt.scene, rt.camera);
    return rt.renderer.domElement.toDataURL('image/png');
  }, []);

  const endCapture = useCallback(() => {
    const saved = captureStateRef.current;
    if (!saved) return;
    captureStateRef.current = null;

    const rt = sceneRuntimeRef.current;
    if (!rt.renderer || !rt.scene || !rt.camera || !rt.controls) return;

    rt.renderer.setPixelRatio(saved.pixelRatio);
    rt.renderer.setSize(saved.size.x, saved.size.y, false);

    stateRef.current.progress = saved.progress;
    stateRef.current.followCameraPath = saved.followCameraPath;

    const dur = Math.max(0.1, stateRef.current.duration);
    const restoreTime = saved.progress * dur;
    if (rt.activeBuilt) {
      if (typeof rt.activeBuilt.seek === 'function') {
        rt.activeBuilt.seek(restoreTime);
      } else {
        rt.activeBuilt.update?.(restoreTime, saved.progress, 0);
      }
    }

    rt.camera.aspect = saved.aspect;
    rt.camera.position.copy(saved.position);
    rt.controls.target.copy(saved.target);
    rt.camera.fov = saved.fov;
    rt.camera.updateProjectionMatrix();
    rt.controls.update();

    if (rt.gridHelper) rt.gridHelper.visible = saved.gridVisible;
    if (rt.axesHelper) rt.axesHelper.visible = saved.axesVisible;

    setProgress(saved.progress);
    setFollowCameraPath(saved.followCameraPath);
    stateRef.current.isPlaying = saved.isPlaying;
    setIsPlaying(saved.isPlaying);

    rt.renderer.render(rt.scene, rt.camera);
    rt.requestRender();
  }, []);

  const renderFrameAt = useCallback(
    (timeSec: number, width = 1920, height = 1080, options?: CaptureFrameOptions): string => {
      beginCapture(width, height, options);
      try {
        return captureFrame(timeSec);
      } finally {
        endCapture();
      }
    },
    [beginCapture, captureFrame, endCapture],
  );

  const handleOpenContactSheet = useCallback(async () => {
    if (capturingSheet) return;
    setCapturingSheet(true);
    try {
      const sheet = await generateContactSheet();
      setContactSheet(sheet);
      toast.success(`Captured ${sheet.frameCount}-frame verification contact sheet`);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Unable to capture contact sheet');
    } finally {
      setCapturingSheet(false);
    }
  }, [capturingSheet, generateContactSheet]);

  const handleDownloadContactSheet = () => {
    if (!contactSheet) return;
    const link = document.createElement('a');
    link.href = contactSheet.dataUrl;
    link.download = `${activeEntry?.id || 'animatic'}_contact_sheet.png`;
    link.click();
  };

  const handleCopyCritiqueTemplate = async () => {
    const activeShots = shots.length > 0 ? shots : [];
    const lines = [
      `## DIRECTOR VISUAL CRITIQUE — ${activeEntry?.title || 'Animatic'}`,
      `- **Look Mode:** ${lookMode} | **Duration:** ${duration.toFixed(1)}s`,
      ...(activeShots.length > 0
        ? activeShots.map(
            (s) =>
              `- **${s.id} (${s.startSec.toFixed(1)}s–${s.endSec.toFixed(1)}s · ${s.title}):** [PASS / REVISE] Silhouette readability, camera framing, and prop placement notes...`,
          )
        : ['- **SHOT-01:** [PASS / REVISE] Framing, silhouette, and camera trajectory notes...']),
    ];

    try {
      await navigator.clipboard.writeText(lines.join('\n'));
      setCopiedCritique(true);
      toast.success('Copied Director critique template for TASK.md');
      window.setTimeout(() => setCopiedCritique(false), 1800);
    } catch {
      toast.error('Clipboard access unavailable');
    }
  };

  // Keyboard shortcuts: 'H' toggles dock, 'Space' toggles playback, 'Escape' closes modal
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && contactSheet) {
        setContactSheet(null);
        return;
      }
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement ||
        e.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (e.key.toLowerCase() === 'h') {
        setDockCollapsed((prev) => !prev);
      } else if (e.code === 'Space') {
        e.preventDefault();
        setIsPlaying((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contactSheet]);

  // Register HyperFrames `hf-seek` event listener & `window.__STORYPEDIA_STUDIO__` Playwright bridge
  useEffect(() => {
    const onHfSeek = (event: Event) => {
      const detail = (event as CustomEvent<{ time?: number }>).detail;
      if (typeof detail?.time === 'number' && Number.isFinite(detail.time)) {
        setIsPlaying(false);
        stateRef.current.isPlaying = false;
        seekToTime(detail.time, true, true);
      }
    };

    window.addEventListener('hf-seek', onHfSeek);
    window.__STORYPEDIA_STUDIO__ = {
      isReady: () => stateRef.current.sceneStatus === 'ready' && Boolean(sceneRuntimeRef.current.activeBuilt),
      seek: (timeSec: number) => {
        setIsPlaying(false);
        stateRef.current.isPlaying = false;
        seekToTime(timeSec, true, true);
      },
      setLookMode: (mode: LookMode) => {
        setLookMode(mode);
        stateRef.current.lookMode = mode;
        applyLookMode(mode);
      },
      getShots: () => stateRef.current.shots,
      getDuration: () => stateRef.current.duration,
      captureContactSheet: () => generateContactSheet(),
      beginCapture,
      captureFrame,
      endCapture,
      renderFrameAt,
    };

    return () => {
      window.removeEventListener('hf-seek', onHfSeek);
      delete window.__STORYPEDIA_STUDIO__;
    };
  }, [seekToTime, applyLookMode, generateContactSheet, beginCapture, captureFrame, endCapture, renderFrameAt]);

  // Respond to external shot preview requests from Shot Inspector
  useEffect(() => {
    if (!externalCameraRequest) return;
    const rt = sceneRuntimeRef.current;

    // If scene is currently loading/swapping, queue request until mount finishes
    if (stateRef.current.sceneStatus !== 'ready' || !rt.activeBuilt) {
      pendingRequestRef.current = externalCameraRequest;
      return;
    }

    if (typeof externalCameraRequest.timeSec === 'number' && typeof rt.activeBuilt.seek === 'function') {
      setIsPlaying(false);
      stateRef.current.isPlaying = false;
      seekToTime(externalCameraRequest.timeSec + 0.05, true, true);
      if (externalCameraRequest.shotId) {
        setActivePresetId(externalCameraRequest.shotId);
      }
    } else {
      triggerCameraTransition(
        externalCameraRequest.position,
        externalCameraRequest.target,
        externalCameraRequest.fov ?? 42,
        externalCameraRequest.shotId || 'custom-shot',
      );
    }
  }, [externalCameraRequest, seekToTime, triggerCameraTransition]);

  // Update grid visibility on demand
  useEffect(() => {
    const rt = sceneRuntimeRef.current;
    if (rt.gridHelper) rt.gridHelper.visible = showGrid;
    if (rt.axesHelper) rt.axesHelper.visible = showGrid;
    rt.requestRender();
  }, [showGrid]);

  // Update look mode on demand
  useEffect(() => {
    applyLookMode(lookMode);
  }, [lookMode, applyLookMode]);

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
    scene.fog = new THREE.FogExp2(0x090b0f, 0.02);

    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 180);
    camera.position.set(6.4, 3.6, 8.2);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isSoftwareGl,
      powerPreference: 'high-performance',
    });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.setSize(width, height);
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    container.appendChild(renderer.domElement);

    // Studio Environment Reflections via RoomEnvironment
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envTarget = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmremGenerator.dispose();

    // Balanced 3-Point Warm/Cool Lighting Rig
    const hemiLight = new THREE.HemisphereLight(0x8bb6da, 0x161920, 0.78);
    scene.add(hemiLight);

    const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.25);
    keyLight.position.set(10, 14, 9);
    keyLight.castShadow = !isSoftwareGl;
    keyLight.shadow.mapSize.set(1024, 1024);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 48;
    keyLight.shadow.camera.left = -18;
    keyLight.shadow.camera.right = 18;
    keyLight.shadow.camera.top = 14;
    keyLight.shadow.camera.bottom = -14;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x6de8ff, 1.2);
    rimLight.position.set(-9, 8, -10);
    scene.add(rimLight);

    // Calibration Grid & Origin Axes (offset slightly above Y=0 to prevent Z-fighting)
    const gridHelper = new THREE.GridHelper(32, 32, 0x2a453b, 0x181e28);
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
    controls.maxPolarAngle = Math.PI / 2 - 0.01;
    controls.minDistance = 1.6;
    controls.maxDistance = 42;
    controls.update();

    const rt = sceneRuntimeRef.current;
    rt.scene = scene;
    rt.renderer = renderer;
    rt.camera = camera;
    rt.controls = controls;
    rt.keyLight = keyLight;
    rt.rimLight = rimLight;
    rt.hemiLight = hemiLight;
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
      if (captureStateRef.current) {
        renderBusy = false;
        return;
      }
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTickMs) / 1000);
      lastTickMs = now;
      elapsedSec += dt;

      let needsContinue = false;
      const dur = Math.max(0.1, stateRef.current.duration);

      if (stateRef.current.isPlaying) {
        const nextProgress = (stateRef.current.progress + dt / dur) % 1;
        stateRef.current.progress = nextProgress;
        setProgress(nextProgress);
        needsContinue = true;
      }

      const timeSec = stateRef.current.progress * dur;

      if (rt.activeBuilt) {
        if (typeof rt.activeBuilt.seek === 'function') {
          if (stateRef.current.followCameraPath) {
            _tmpFovRef.fov = camera.fov;
            rt.activeBuilt.seek(timeSec, _tmpVecA, _tmpVecB, _tmpFovRef);
            // Snap cleanly on deterministic director cuts (no swoop between editorial cuts)
            camera.position.copy(_tmpVecA);
            controls.target.copy(_tmpVecB);
            if (Math.abs(camera.fov - _tmpFovRef.fov) > 0.05) {
              camera.fov = _tmpFovRef.fov;
              camera.updateProjectionMatrix();
            }
            controls.update();
          } else {
            rt.activeBuilt.seek(timeSec);
          }
        } else {
          rt.activeBuilt.update?.(elapsedSec, stateRef.current.progress, dt);
          if (stateRef.current.followCameraPath && rt.activeBuilt.cameraAtProgress) {
            rt.activeBuilt.cameraAtProgress(stateRef.current.progress, _tmpVecA, _tmpVecB);
            camera.position.lerp(_tmpVecA, isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt));
            controls.target.lerp(_tmpVecB, isSoftwareGl ? 1 : 1 - Math.exp(-8 * dt));
            controls.update();
          }
        }
      }

      if (!stateRef.current.followCameraPath && rt.transitionGoal) {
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
      } else if (!stateRef.current.followCameraPath) {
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
      if (disposed || captureStateRef.current) return;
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
      stateRef.current.followCameraPath = false;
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
      if (captureStateRef.current) return;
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
      captureStateRef.current = null;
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
    stateRef.current.sceneStatus = 'loading';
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
        const sceneShots = Array.isArray(built.shots) ? built.shots : [];
        const sceneLegend = Array.isArray(built.semanticLegend) ? built.semanticLegend : [];

        setDuration(sceneDuration);
        stateRef.current.duration = sceneDuration;
        setShots(sceneShots);
        stateRef.current.shots = sceneShots;
        setSemanticLegend(sceneLegend);
        stateRef.current.semanticLegend = sceneLegend;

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

        const isMultiShot = sceneShots.length > 0 && typeof built.seek === 'function';
        const pending = pendingRequestRef.current;
        pendingRequestRef.current = null;

        if (isMultiShot && rt.camera && rt.controls) {
          const initialTime =
            pending && typeof pending.timeSec === 'number' ? pending.timeSec + 0.05 : 0.15;
          const initialProg = Math.max(0, Math.min(1, initialTime / sceneDuration));
          stateRef.current.progress = initialProg;
          stateRef.current.followCameraPath = true;
          setProgress(initialProg);
          setFollowCameraPath(true);

          _tmpFovRef.fov = initialPreset.fov ?? 42;
          built.seek!(initialTime, _tmpVecA, _tmpVecB, _tmpFovRef);
          rt.camera.position.copy(_tmpVecA);
          rt.controls.target.copy(_tmpVecB);
          rt.camera.fov = _tmpFovRef.fov;
          rt.camera.updateProjectionMatrix();
          rt.controls.update();
          rt.transitionGoal = null;
        } else if (rt.camera && rt.controls) {
          stateRef.current.followCameraPath = false;
          setFollowCameraPath(false);
          stateRef.current.progress = 0.25;
          setProgress(0.25);

          const pos = pending?.position ?? initialPreset.position;
          const tgt = pending?.target ?? initialPreset.target;
          const fov = pending?.fov ?? initialPreset.fov ?? 42;

          rt.camera.position.set(...pos);
          rt.controls.target.set(...tgt);
          rt.camera.fov = fov;
          rt.camera.updateProjectionMatrix();
          rt.controls.update();
          rt.transitionGoal = null;
        }

        applyLookMode(stateRef.current.lookMode);
        setSceneStatus('ready');
        stateRef.current.sceneStatus = 'ready';
        rt.requestRender();
      } catch (err) {
        if (cancelled) return;
        const msg = err instanceof Error ? err.message : 'Unable to mount Three.js scene';
        setSceneError(msg);
        setSceneStatus('error');
        stateRef.current.sceneStatus = 'error';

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
  }, [activeEntry, syncNonce, applyLookMode]);

  const handleResetView = () => {
    if (shots.length > 0) {
      setIsPlaying(false);
      stateRef.current.isPlaying = false;
      seekToTime(0.15, true, true);
      return;
    }
    const first = presets[0];
    if (first) {
      triggerCameraTransition(first.position, first.target, first.fov ?? 42, first.id);
    }
  };

  const handleScrubChange = (nextProgress: number) => {
    setIsPlaying(false);
    stateRef.current.isPlaying = false;
    seekToTime(nextProgress * duration, followCameraPath, true);
  };

  const handleJumpToShot = (shot: AnimaticShotBeat) => {
    setIsPlaying(false);
    stateRef.current.isPlaying = false;
    setActivePresetId(shot.id);
    seekToTime(shot.startSec + 0.05, true, true);
  };

  return (
    <div className="relative w-full h-[66vh] min-h-[520px] max-h-[780px] rounded-lg border border-border bg-[#090b0f] overflow-hidden select-none">
      {/* Isolated WebGL mount container */}
      <div ref={canvasMountRef} className="w-full h-full" />

      {/* Minimal Top-Left Scene & Active Beat Identity Bar (solid translucent dark, no backdrop-blur) */}
      <div className="pointer-events-none absolute top-4 left-4 right-4 flex items-start justify-between gap-4 z-10">
        <div className="pointer-events-auto max-w-xl rounded-md border border-white/10 bg-[#0a0c10]/92 px-3.5 py-2.5">
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-muted-foreground">
            <Box className="h-3.5 w-3.5 text-primary shrink-0" />
            <span className="text-foreground/95">{activeEntry ? activeEntry.title : 'No Scene Loaded'}</span>
            {activeBeat && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-primary font-semibold">{activeBeat.id}</span>
                <span className="text-foreground/85">{activeBeat.title}</span>
              </>
            )}
          </div>

          <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] font-mono tabular-nums text-muted-foreground">
            <span>
              {formatTimecode(currentTimeSec)} / {formatTimecode(duration)}
            </span>
            <span aria-hidden="true">·</span>
            <span>Cam {cameraReadout}</span>
            {activeBeat && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-accent">{activeBeat.fov}°</span>
              </>
            )}
          </div>

          {activeBeat && (
            <p className="mt-1 font-serif text-xs text-muted-foreground leading-snug line-clamp-1">
              {activeBeat.beatSummary}
            </p>
          )}
        </div>

        {sceneStatus === 'loading' && (
          <div className="rounded-md border border-white/10 bg-[#0a0c10]/92 px-3 py-1.5 text-xs font-mono text-foreground">
            Loading 3D scene...
          </div>
        )}
      </div>

      {/* Error or WebGL Context Lost Banner */}
      {(contextLost || sceneError) && (
        <div className="absolute top-24 left-4 z-20 max-w-md rounded-md border border-destructive/40 bg-[#140b0c]/95 px-4 py-3 text-xs font-mono text-foreground">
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
      <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 w-[min(980px,calc(100%-24px))] flex flex-col items-center">
        <button
          type="button"
          onClick={() => setDockCollapsed((prev) => !prev)}
          className="mb-1.5 inline-flex items-center gap-1.5 rounded-md border border-white/15 bg-[#0a0c10]/94 px-3 py-1 text-[11px] font-mono text-muted-foreground hover:text-foreground transition-colors whitespace-nowrap"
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
          <div className="w-full rounded-lg border border-white/12 bg-[#0a0c10]/96 p-3 shadow-2xl space-y-2.5">
            {/* Multi-Shot Editorial Cut Bar (when scene exports shots[]) */}
            {shots.length > 0 && (
              <div className="flex items-stretch gap-1 w-full" role="group" aria-label="Animatic shot cuts">
                {shots.map((shot) => {
                  const widthPct = ((shot.endSec - shot.startSec) / Math.max(0.1, duration)) * 100;
                  const isActiveShot = activeBeat?.id === shot.id;
                  return (
                    <button
                      key={shot.id}
                      type="button"
                      style={{ width: `${widthPct}%` }}
                      onClick={() => handleJumpToShot(shot)}
                      title={`${shot.id}: ${shot.title} (${shot.startSec.toFixed(1)}s–${shot.endSec.toFixed(1)}s)`}
                      className={`group relative h-6 rounded-sm border px-1.5 text-left font-mono text-[10px] tabular-nums transition-colors overflow-hidden ${
                        isActiveShot
                          ? 'border-primary/70 bg-primary/20 text-primary font-semibold'
                          : 'border-white/10 bg-white/[0.03] text-muted-foreground hover:bg-white/[0.08] hover:text-foreground'
                      }`}
                    >
                      <span className="block truncate">{shot.id}</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Row 1: Playback + Director Cut Cam + Precision Timeline + Scene Selector */}
            <div className="flex flex-wrap items-center gap-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap shrink-0"
                >
                  {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                  <span>{isPlaying ? 'Pause' : shots.length > 0 ? 'Play Cut' : 'Play Shot'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    const next = !followCameraPath;
                    setFollowCameraPath(next);
                    stateRef.current.followCameraPath = next;
                    if (next) {
                      seekToTime(currentTimeSec, true, true);
                    }
                  }}
                  className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1.5 text-xs font-mono transition-colors whitespace-nowrap shrink-0 ${
                    followCameraPath
                      ? 'border-accent/60 bg-accent/15 text-accent'
                      : 'border-border bg-secondary/70 text-muted-foreground hover:text-foreground'
                  }`}
                  title="Lock viewport camera to deterministic shot cuts and dolly paths (drag canvas to free orbit)"
                >
                  <Video className="h-3.5 w-3.5" />
                  <span>{shots.length > 0 ? 'Director Cut' : 'Camera Path'}</span>
                </button>
              </div>

              <div className="flex-1 min-w-[160px] flex items-center gap-2.5">
                <input
                  type="range"
                  min={0}
                  max={1}
                  step={0.002}
                  value={progress}
                  onChange={(e) => handleScrubChange(Number(e.target.value))}
                  aria-label="Animatic timeline scrub"
                  className="w-full accent-[#00ff99] cursor-pointer h-1.5"
                />
                <span className="text-[11px] font-mono tabular-nums text-muted-foreground w-14 text-right shrink-0">
                  {formatTimecode(currentTimeSec)}
                </span>
              </div>

              {scenes.length > 1 && (
                <select
                  aria-label="Select 3D scene"
                  value={activeEntry?.id || ''}
                  onChange={(e) => onSelectScene(e.target.value)}
                  className="rounded border border-border bg-secondary px-2.5 py-1.5 text-xs font-mono text-foreground focus:outline-none focus:border-primary max-w-[210px] truncate"
                >
                  {scenes.map((sceneItem) => (
                    <option key={sceneItem.id} value={sceneItem.id}>
                      {sceneItem.title}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Optional Toggleable Semantic Color Legend Row */}
            {showLegend && semanticLegend.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 pt-2 border-t border-white/10 text-[11px] font-mono">
                {semanticLegend.map((item) => (
                  <div key={item.role} className="inline-flex items-center gap-1.5">
                    <span
                      className="inline-block h-2.5 w-2.5 rounded-[2px] border border-white/25 shrink-0"
                      style={{ backgroundColor: item.colorHex }}
                    />
                    <span className="text-foreground/90">{item.label}</span>
                    <span className="text-muted-foreground">({item.entity})</span>
                  </div>
                ))}
              </div>
            )}

            {/* Row 2: Camera Presets + Look Modes + Semantic Legend + Contact Sheet + Grid/Reset */}
            <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-white/10">
              <div className="flex flex-wrap items-center gap-1">
                {shots.length === 0 &&
                  presets.map((preset) => (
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

                {semanticLegend.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowLegend((prev) => !prev)}
                    className={`inline-flex items-center gap-1.5 rounded border px-2.5 py-1 text-[11px] font-mono transition-colors whitespace-nowrap shrink-0 ${
                      showLegend
                        ? 'border-primary/45 bg-primary/12 text-primary'
                        : 'border-border text-muted-foreground hover:text-foreground'
                    }`}
                  >
                    <Palette className="h-3.5 w-3.5" />
                    <span>Semantic Key</span>
                  </button>
                )}

                <button
                  type="button"
                  onClick={handleOpenContactSheet}
                  disabled={capturingSheet || sceneStatus !== 'ready'}
                  className="inline-flex items-center gap-1.5 rounded border border-accent/45 bg-accent/10 px-2.5 py-1 text-[11px] font-mono text-accent hover:bg-accent/20 transition-colors disabled:opacity-50 whitespace-nowrap shrink-0"
                  title="Capture Start / Mid / End frames across all shots for visual critique"
                >
                  <Camera className="h-3.5 w-3.5" />
                  <span>{capturingSheet ? 'Capturing...' : 'Capture Contact Sheet'}</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <div className="flex items-center rounded border border-border bg-secondary/50 p-0.5">
                  {(['semantic', 'cinematic', 'clay', 'wireframe'] as LookMode[]).map((mode) => (
                    <button
                      key={mode}
                      type="button"
                      onClick={() => setLookMode(mode)}
                      className={`rounded px-2 py-1 text-[11px] font-mono capitalize transition-colors whitespace-nowrap shrink-0 ${
                        lookMode === mode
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

      {/* Contact-Sheet Verification & Director Critique Modal */}
      {contactSheet && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-label="Keyframe contact sheet verification"
        >
          <div className="w-full max-w-6xl max-h-[90vh] flex flex-col rounded-lg border border-border bg-[#0c0f15] shadow-2xl overflow-hidden">
            <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-3.5 border-b border-border bg-[#11151d]">
              <div>
                <h3 className="font-mono text-sm font-semibold text-foreground">
                  Visual Verification Contact Sheet
                </h3>
                <div className="font-mono text-[11px] text-muted-foreground tabular-nums mt-0.5">
                  {contactSheet.frameCount} keyframes · {contactSheet.width}×{contactSheet.height}px · Look:{' '}
                  {lookMode}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyCritiqueTemplate}
                  className="inline-flex items-center gap-1.5 rounded border border-border bg-secondary px-3 py-1.5 text-xs font-mono text-foreground hover:border-primary/50 hover:text-primary transition-colors whitespace-nowrap"
                >
                  {copiedCritique ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>Copy Critique Notes</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadContactSheet}
                  className="inline-flex items-center gap-1.5 rounded bg-primary px-3 py-1.5 text-xs font-mono font-semibold text-primary-foreground hover:bg-primary/90 transition-colors whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PNG</span>
                </button>

                <button
                  type="button"
                  onClick={() => setContactSheet(null)}
                  className="rounded border border-border p-1.5 text-muted-foreground hover:text-foreground transition-colors"
                  aria-label="Close contact sheet"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4 bg-[#07090d]">
              <img
                src={contactSheet.dataUrl}
                alt="Animatic keyframe verification contact sheet"
                className="w-full h-auto rounded border border-white/10"
              />
            </div>
          </div>
        </div>
      )}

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
