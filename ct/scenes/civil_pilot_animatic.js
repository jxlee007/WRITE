/**
 * Civil Ser-vant Pilot Animatic — "Transit Hub Encounter"
 * 18.5-second, 7-cut deterministic seekable Three.js blocking animatic.
 *
 * HyperFrames / Storypedia Studio Contract:
 *   - 100% deterministic `seek(timeSec, outCamPos, outCamTarget, outFov)` (no wall-clock drift)
 *   - High-contrast semantic color coding for downstream HappyWan conditioning
 *   - Composite articulated multi-part silhouettes grounded at Y = 0
 */

export const sceneMeta = {
  id: 'civil-pilot-animatic',
  title: 'Civil Ser-vant Pilot — Transit Hub Encounter (7 Cuts)',
  storySlug: 'civil-ser-vant',
  duration: 18.5,
  fps: 24,
};

export const SEMANTIC_LEGEND = [
  { role: 'protagonist', colorHex: '#00E5FF', label: 'Protagonist', entity: 'The Awakened' },
  { role: 'threat', colorHex: '#FF2E4C', label: 'Threat / Patrol', entity: 'AAA Triplet Drones & Scanners' },
  { role: 'ally', colorHex: '#FACC15', label: 'Enigmatic Ally', entity: 'Craze (Badge 007)' },
  { role: 'prop', colorHex: '#F59E0B', label: 'Hero Props', entity: 'Service Door, Kiosk, Bench' },
  { role: 'crowd', colorHex: '#64748B', label: 'Crowd', entity: 'Synchronized Platform Citizens' },
  { role: 'architecture', colorHex: '#1E2532', label: 'Architecture', entity: 'Upstack Mag-Line Transit Hub' },
];

export const SHOTS = [
  {
    id: 'SH-01',
    title: 'Service Door Arrival',
    startSec: 0.0,
    endSec: 3.0,
    fov: 38,
    movement: 'Low-angle pan right + upward tilt',
    beatSummary: 'The Awakened exits the rusted service door onto the mag-line platform, shielding eyes from Upstack scale.',
    camStart: [-10.8, 1.15, 5.2],
    camEnd: [-7.4, 1.48, 5.4],
    targetStart: [-11.3, 1.35, 1.2],
    targetEnd: [-8.2, 1.75, 0.5],
  },
  {
    id: 'SH-02',
    title: 'Overhead Patrol Sweep',
    startSec: 3.0,
    endSec: 5.5,
    fov: 46,
    movement: 'High-angle bird-eye tilt toward drones',
    beatSummary: 'AAA Triplet patrol drones sweep crimson scanner cones above synchronized citizens while Awakened hunches below.',
    camStart: [-5.5, 12.6, 9.8],
    camEnd: [-4.2, 11.4, 8.2],
    targetStart: [-5.2, 1.0, -0.5],
    targetEnd: [-3.5, 2.2, -1.0],
  },
  {
    id: 'SH-03',
    title: 'Transit Kiosk & Gap Study',
    startSec: 5.5,
    endSec: 8.0,
    fov: 36,
    movement: 'Over-shoulder slow pull-out',
    beatSummary: 'Awakened traces the illuminated transit kiosk map, then turns to track a closing crimson drone.',
    camStart: [-5.6, 1.95, -0.3],
    camEnd: [-6.4, 2.25, 1.1],
    targetStart: [-3.6, 1.55, -2.0],
    targetEnd: [-2.4, 1.65, -1.8],
  },
  {
    id: 'SH-04',
    title: 'The Gap Sprint & Leap',
    startSec: 8.0,
    endSec: 11.0,
    fov: 42,
    movement: 'Fast side-angle horizontal tracking pan',
    beatSummary: 'Awakened sprints and leaps dynamically through the narrow moving gap between two patrol drones.',
    camStart: [-2.4, 1.55, 6.2],
    camEnd: [3.2, 1.65, 5.8],
    targetStart: [-1.8, 1.35, -0.4],
    targetEnd: [3.1, 1.45, -1.2],
  },
  {
    id: 'SH-05',
    title: 'Platform Bench & Craze Revealed',
    startSec: 11.0,
    endSec: 13.5,
    fov: 38,
    movement: 'Eye-level slow push-in (off-center)',
    beatSummary: 'Awakened approaches the corroded platform bench where Craze sits motionless with Badge 007 glinting.',
    camStart: [1.85, 1.62, 2.75],
    camEnd: [2.85, 1.58, 1.55],
    targetStart: [5.15, 1.28, -1.85],
    targetEnd: [5.15, 1.30, -1.85],
  },
  {
    id: 'SH-06',
    title: 'Eye Contact & The Nod',
    startSec: 13.5,
    endSec: 16.0,
    fov: 36,
    movement: 'Tight medium two-shot hold on nod',
    beatSummary: 'Both characters lock eyes; Craze delivers a subtle 5-degree nod before returning gaze to the crowd.',
    camStart: [2.45, 1.56, -2.25],
    camEnd: [2.75, 1.54, -2.15],
    targetStart: [4.95, 1.34, -1.62],
    targetEnd: [5.05, 1.34, -1.66],
  },
  {
    id: 'SH-07',
    title: 'Corridor Split & Departure',
    startSec: 16.0,
    endSec: 18.5,
    fov: 44,
    movement: 'Deep-focus wide static split composition',
    beatSummary: 'Awakened reaches the foreground exit archway while Craze rises in deep background and slips into shadows.',
    camStart: [12.4, 2.15, 4.4],
    camEnd: [13.2, 2.25, 5.2],
    targetStart: [7.6, 1.4, -1.2],
    targetEnd: [7.6, 1.45, -2.4],
  },
];

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'CivilPilotAnimatic';

  const disposables = [];
  const track = (obj) => {
    disposables.push(obj);
    return obj;
  };

  // --- Calibrated Semantic PBR Materials (distinct roughness & metalness contrast) ---
  const matDeck = track(
    new THREE.MeshStandardMaterial({ color: 0x141820, roughness: 0.82, metalness: 0.14 }),
  );
  const matArch = track(
    new THREE.MeshStandardMaterial({ color: 0x1e2532, roughness: 0.84, metalness: 0.12 }),
  );
  const matSteel = track(
    new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.3, metalness: 0.82 }),
  );
  const matRailGlow = track(
    new THREE.MeshStandardMaterial({
      color: 0x0ea5e9,
      emissive: 0x0369a1,
      emissiveIntensity: 0.85,
      roughness: 0.25,
      metalness: 0.4,
    }),
  );

  // Protagonist: Electric Cyan (#00E5FF) + dark slate coat
  const matAwakenedMain = track(
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x005c6e,
      emissiveIntensity: 0.35,
      roughness: 0.42,
      metalness: 0.22,
    }),
  );
  const matAwakenedCoat = track(
    new THREE.MeshStandardMaterial({ color: 0x0c3442, roughness: 0.72, metalness: 0.1 }),
  );
  const matAwakenedVisor = track(
    new THREE.MeshStandardMaterial({
      color: 0xbef8ff,
      emissive: 0x00e5ff,
      emissiveIntensity: 1.2,
      roughness: 0.15,
      metalness: 0.5,
    }),
  );

  // Ally (Craze): Royal Gold (#FACC15) + deep bronze trench + Badge 007
  const matCrazeMain = track(
    new THREE.MeshStandardMaterial({
      color: 0xfacc15,
      emissive: 0x713f12,
      emissiveIntensity: 0.3,
      roughness: 0.45,
      metalness: 0.28,
    }),
  );
  const matCrazeCoat = track(
    new THREE.MeshStandardMaterial({ color: 0x3b2f10, roughness: 0.76, metalness: 0.12 }),
  );
  const matBadge = track(
    new THREE.MeshStandardMaterial({
      color: 0xffffff,
      emissive: 0xfef08a,
      emissiveIntensity: 1.4,
      roughness: 0.15,
      metalness: 0.9,
    }),
  );

  // Threat (AAA Triplet Patrol Drones): Crimson Red (#FF2E4C) + dark frame + translucent cone
  const matDroneRed = track(
    new THREE.MeshStandardMaterial({
      color: 0xff2e4c,
      emissive: 0x991128,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.55,
    }),
  );
  const matDroneDark = track(
    new THREE.MeshStandardMaterial({ color: 0x171920, roughness: 0.36, metalness: 0.78 }),
  );
  const matScannerCone = track(
    new THREE.MeshBasicMaterial({
      color: 0xff2e4c,
      transparent: true,
      opacity: 0.17,
      depthWrite: false,
      side: THREE.DoubleSide,
    }),
  );

  // Hero Props: Warm Amber (#F59E0B)
  const matPropAmber = track(
    new THREE.MeshStandardMaterial({
      color: 0xf59e0b,
      emissive: 0x78350f,
      emissiveIntensity: 0.35,
      roughness: 0.48,
      metalness: 0.32,
    }),
  );
  const matPropScreen = track(
    new THREE.MeshStandardMaterial({
      color: 0xfde68a,
      emissive: 0xf59e0b,
      emissiveIntensity: 0.9,
      roughness: 0.2,
      metalness: 0.2,
    }),
  );

  // Crowd: Cool Slate (#64748B)
  const matCrowd = track(
    new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.7, metalness: 0.1 }),
  );

  // --- 1. UPSTACK MAG-LINE TRANSIT HUB ARCHITECTURE ---
  const archGroup = new THREE.Group();
  archGroup.name = 'UpstackTransitHub';

  // Extended platform floor grounded at Y = 0
  const deckMesh = new THREE.Mesh(track(new THREE.BoxGeometry(36, 0.4, 20)), matDeck);
  deckMesh.position.set(0, -0.2, 0);
  deckMesh.receiveShadow = true;
  archGroup.add(deckMesh);

  // Mag-line recessed safety strips along Z = -7.2 and Z = +7.2
  [-7.2, 7.2].forEach((zPos) => {
    const strip = new THREE.Mesh(track(new THREE.BoxGeometry(34, 0.03, 0.22)), matRailGlow);
    strip.position.set(0, 0.015, zPos);
    archGroup.add(strip);
  });

  // Towering Upstack concrete viaduct pylons (6 pairs along X)
  for (let i = -2; i <= 3; i++) {
    const xPos = i * 5.6 - 1.5;
    [-8.6, 8.6].forEach((zPos) => {
      const pylon = new THREE.Group();
      pylon.position.set(xPos, 0, zPos);

      const base = new THREE.Mesh(track(new THREE.BoxGeometry(1.5, 0.5, 1.5)), matSteel);
      base.position.y = 0.25;
      base.receiveShadow = true;
      pylon.add(base);

      const column = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 11.5, 1.1)), matArch);
      column.position.y = 6.25;
      column.castShadow = true;
      column.receiveShadow = true;
      pylon.add(column);

      archGroup.add(pylon);
    });

    // Overhead steel cross-gantry beam connecting left/right pylons
    const gantry = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 0.65, 17.6)), matSteel);
    gantry.position.set(xPos, 9.4, 0);
    archGroup.add(gantry);
  }

  // Overhead Decree holographic sign frame
  const signFrame = new THREE.Mesh(track(new THREE.BoxGeometry(5.6, 0.95, 0.24)), matSteel);
  signFrame.position.set(-1.5, 7.6, -4.5);
  archGroup.add(signFrame);
  const signFace = new THREE.Mesh(track(new THREE.BoxGeometry(5.3, 0.72, 0.28)), matPropScreen);
  signFace.position.set(-1.5, 7.6, -4.5);
  archGroup.add(signFace);

  // Side exit corridor walls on right (X = +12.5) + shadowed side alcove for Craze (Z = -6.5)
  const exitArchLeft = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 4.4, 0.9)), matArch);
  exitArchLeft.position.set(12.2, 2.2, -1.9);
  exitArchLeft.castShadow = true;
  archGroup.add(exitArchLeft);

  const exitArchRight = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 4.4, 0.9)), matArch);
  exitArchRight.position.set(12.2, 2.2, 1.9);
  exitArchRight.castShadow = true;
  archGroup.add(exitArchRight);

  const exitLintel = new THREE.Mesh(track(new THREE.BoxGeometry(1.1, 0.7, 4.8)), matSteel);
  exitLintel.position.set(12.2, 4.55, 0);
  archGroup.add(exitLintel);

  const sideCorridorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(3.2, 3.8, 0.8)), matArch);
  sideCorridorFrame.position.set(6.2, 1.9, -7.8);
  archGroup.add(sideCorridorFrame);

  root.add(archGroup);

  // --- 2. HERO INTERACTIVE PROPS (Warm Amber #F59E0B) ---
  // 2a. Service Bay Door (X = -11.8, Z = 1.2)
  const serviceDoorGroup = new THREE.Group();
  serviceDoorGroup.position.set(-11.8, 0, 1.2);
  const doorFrame = new THREE.Mesh(track(new THREE.BoxGeometry(0.65, 3.2, 2.5)), matArch);
  doorFrame.position.set(-0.2, 1.6, 0);
  serviceDoorGroup.add(doorFrame);

  const doorLeaf = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 2.65, 1.65)), matPropAmber);
  doorLeaf.position.set(0.15, 1.325, 0);
  doorLeaf.castShadow = true;
  serviceDoorGroup.add(doorLeaf);
  root.add(serviceDoorGroup);

  // 2b. Weathered Transit Map Kiosk (X = -3.4, Z = -2.2)
  const kioskGroup = new THREE.Group();
  kioskGroup.name = 'TransitKiosk';
  kioskGroup.position.set(-3.4, 0, -2.2);

  const kioskPedestal = new THREE.Mesh(track(new THREE.BoxGeometry(0.9, 0.9, 0.65)), matSteel);
  kioskPedestal.position.y = 0.45;
  kioskPedestal.castShadow = true;
  kioskGroup.add(kioskPedestal);

  const kioskBody = new THREE.Mesh(track(new THREE.BoxGeometry(1.25, 1.45, 0.34)), matPropAmber);
  kioskBody.position.y = 1.6;
  kioskBody.castShadow = true;
  kioskGroup.add(kioskBody);

  const kioskScreen = new THREE.Mesh(track(new THREE.BoxGeometry(1.06, 0.92, 0.38)), matPropScreen);
  kioskScreen.position.set(0, 1.68, 0.02);
  kioskGroup.add(kioskScreen);
  root.add(kioskGroup);

  // 2c. Corroded Platform Bench (X = 5.5, Z = -2.2)
  const benchGroup = new THREE.Group();
  benchGroup.name = 'PlatformBench';
  benchGroup.position.set(5.5, 0, -2.2);

  [-0.95, 0.95].forEach((bx) => {
    const leg = new THREE.Mesh(track(new THREE.BoxGeometry(0.16, 0.48, 0.56)), matSteel);
    leg.position.set(bx, 0.24, 0);
    leg.castShadow = true;
    benchGroup.add(leg);
  });
  const benchSeat = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.12, 0.64)), matPropAmber);
  benchSeat.position.y = 0.52;
  benchSeat.castShadow = true;
  benchSeat.receiveShadow = true;
  benchGroup.add(benchSeat);

  const benchBack = new THREE.Mesh(track(new THREE.BoxGeometry(2.35, 0.52, 0.1)), matPropAmber);
  benchBack.position.set(0, 0.86, -0.28);
  benchBack.castShadow = true;
  benchGroup.add(benchBack);
  root.add(benchGroup);

  // --- 3. ARTICULATED COMPOSITE CHARACTERS ---
  function createArticulatedCharacter(mainMat, coatMat, accentMat, withBadge = false) {
    const rig = new THREE.Group();

    const hips = new THREE.Group();
    hips.position.y = 0.92;
    rig.add(hips);

    // Legs pivoted at hip
    const leftLeg = new THREE.Group();
    leftLeg.position.set(-0.14, 0, 0);
    const lLegMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.07, 0.92, 12)), coatMat);
    lLegMesh.position.y = -0.46;
    lLegMesh.castShadow = true;
    leftLeg.add(lLegMesh);
    hips.add(leftLeg);

    const rightLeg = new THREE.Group();
    rightLeg.position.set(0.14, 0, 0);
    const rLegMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.08, 0.07, 0.92, 12)), coatMat);
    rLegMesh.position.y = -0.46;
    rLegMesh.castShadow = true;
    rightLeg.add(rLegMesh);
    hips.add(rightLeg);

    // Torso + stylized coat silhouette
    const torso = new THREE.Group();
    hips.add(torso);

    const chest = new THREE.Mesh(track(new THREE.CylinderGeometry(0.24, 0.19, 0.58, 12)), mainMat);
    chest.scale.set(1.15, 1, 0.72);
    chest.position.y = 0.32;
    chest.castShadow = true;
    torso.add(chest);

    const coatSkirt = new THREE.Mesh(track(new THREE.CylinderGeometry(0.22, 0.34, 0.54, 12, 1, true)), coatMat);
    coatSkirt.position.y = -0.18;
    torso.add(coatSkirt);

    // Arms pivoted at shoulders
    const leftArm = new THREE.Group();
    leftArm.position.set(-0.32, 0.54, 0);
    const lArmMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.055, 0.62, 10)), mainMat);
    lArmMesh.position.y = -0.28;
    lArmMesh.castShadow = true;
    leftArm.add(lArmMesh);
    torso.add(leftArm);

    const rightArm = new THREE.Group();
    rightArm.position.set(0.32, 0.54, 0);
    const rArmMesh = new THREE.Mesh(track(new THREE.CylinderGeometry(0.065, 0.055, 0.62, 10)), mainMat);
    rArmMesh.position.y = -0.28;
    rArmMesh.castShadow = true;
    rightArm.add(rArmMesh);

    if (withBadge) {
      const badge007 = new THREE.Mesh(track(new THREE.BoxGeometry(0.09, 0.07, 0.09)), accentMat);
      badge007.position.set(0.03, -0.34, 0.05);
      rightArm.add(badge007);
    }
    torso.add(rightArm);

    // Head + Visor/Eye strip
    const head = new THREE.Group();
    head.position.set(0, 0.72, 0);
    const skull = new THREE.Mesh(track(new THREE.BoxGeometry(0.24, 0.28, 0.25)), mainMat);
    skull.castShadow = true;
    head.add(skull);

    const visor = new THREE.Mesh(track(new THREE.BoxGeometry(0.22, 0.05, 0.04)), accentMat);
    visor.position.set(0, 0.02, 0.13);
    head.add(visor);
    torso.add(head);

    return { rig, hips, torso, head, leftLeg, rightLeg, leftArm, rightArm, coatSkirt };
  }

  // 3a. Protagonist: The Awakened (#00E5FF)
  const awakened = createArticulatedCharacter(matAwakenedMain, matAwakenedCoat, matAwakenedVisor, false);
  awakened.rig.name = 'TheAwakened';
  root.add(awakened.rig);

  // 3b. Ally: Craze (#FACC15 + Badge 007)
  const craze = createArticulatedCharacter(matCrazeMain, matCrazeCoat, matBadge, true);
  craze.rig.name = 'Craze';
  root.add(craze.rig);

  // --- 4. THREE AAA TRIPLET PATROL DRONES (#FF2E4C + Volumetric Scanner Cones) ---
  function createPatrolDrone(idx) {
    const drone = new THREE.Group();
    drone.name = `AAA_Triplet_Drone_${idx + 1}`;

    const core = new THREE.Mesh(track(new THREE.OctahedronGeometry(0.46, 1)), matDroneRed);
    core.scale.set(1.25, 0.72, 1.25);
    core.castShadow = true;
    drone.add(core);

    const ring = new THREE.Mesh(track(new THREE.TorusGeometry(0.68, 0.045, 10, 28)), matDroneDark);
    ring.rotation.x = Math.PI / 2;
    drone.add(ring);

    // Three outer tri-rotor nacelles
    const rotors = [];
    for (let r = 0; r < 3; r++) {
      const angle = (r * Math.PI * 2) / 3;
      const nacelle = new THREE.Mesh(track(new THREE.CylinderGeometry(0.14, 0.14, 0.12, 12)), matDroneDark);
      nacelle.position.set(Math.cos(angle) * 0.72, 0.08, Math.sin(angle) * 0.72);
      drone.add(nacelle);
      rotors.push(nacelle);
    }

    // Glowing optic sensor lens
    const eye = new THREE.Mesh(track(new THREE.SphereGeometry(0.14, 12, 12)), matBadge);
    eye.position.set(0, -0.26, 0.25);
    drone.add(eye);

    // Translucent Crimson Scanner Cone pointing down toward deck
    const cone = new THREE.Mesh(track(new THREE.ConeGeometry(1.75, 4.2, 24, 1, true)), matScannerCone);
    cone.position.set(0, -2.2, 0);
    drone.add(cone);

    return { drone, rotors, cone };
  }

  const drones = [0, 1, 2].map((i) => {
    const d = createPatrolDrone(i);
    root.add(d.drone);
    return d;
  });

  // --- 5. SYNCHRONIZED PLATFORM CROWD (12 Slate Commuters via InstancedMesh) ---
  const crowdCount = 12;
  const crowdGeo = track(new THREE.CapsuleGeometry(0.22, 1.15, 6, 12));
  const crowdInstanced = new THREE.InstancedMesh(crowdGeo, matCrowd, crowdCount);
  crowdInstanced.castShadow = true;
  crowdInstanced.receiveShadow = true;
  crowdInstanced.frustumCulled = false;
  root.add(crowdInstanced);

  const _dummy = new THREE.Object3D();

  // --- DETERMINISTIC SEEK ENGINE (100% function of timeSec) ---
  function getActiveShot(timeSec) {
    const clamped = Math.max(0, Math.min(sceneMeta.duration, timeSec));
    for (let i = 0; i < SHOTS.length; i++) {
      const s = SHOTS[i];
      if (clamped < s.endSec || i === SHOTS.length - 1) {
        const localT = Math.max(0, Math.min(1, (clamped - s.startSec) / Math.max(0.001, s.endSec - s.startSec)));
        return { shot: s, index: i, localT };
      }
    }
    return { shot: SHOTS[0], index: 0, localT: 0 };
  }

  function resetPose(charRig) {
    charRig.hips.position.set(0, 0.92, 0);
    charRig.torso.rotation.set(0, 0, 0);
    charRig.head.rotation.set(0, 0, 0);
    charRig.leftLeg.rotation.set(0, 0, 0);
    charRig.rightLeg.rotation.set(0, 0, 0);
    charRig.leftArm.rotation.set(0, 0, 0);
    charRig.rightArm.rotation.set(0, 0, 0);
    charRig.coatSkirt.rotation.set(0, 0, 0);
  }

  function applyWalkCycle(charRig, phase, strideAmp = 0.55) {
    charRig.leftLeg.rotation.x = Math.sin(phase) * strideAmp;
    charRig.rightLeg.rotation.x = -Math.sin(phase) * strideAmp;
    charRig.leftArm.rotation.x = -Math.sin(phase) * strideAmp * 0.7;
    charRig.rightArm.rotation.x = Math.sin(phase) * strideAmp * 0.7;
    charRig.hips.position.y = 0.92 + Math.abs(Math.cos(phase)) * 0.05;
  }

  function seek(timeSec, outCamPos, outCamTarget, outFovRef) {
    const t = Math.max(0, Math.min(sceneMeta.duration, timeSec));

    // 1. Service door slides open during Shot 1 (0..1.4s)
    const doorOpen = smoothstep(0.0, 1.3, t);
    doorLeaf.position.z = lerp(0, -1.45, doorOpen);

    // 2. Synchronized platform commuters march deterministically in opposite lanes
    for (let i = 0; i < crowdCount; i++) {
      const lane = i < 6 ? -5.0 : 4.8;
      const dir = i < 6 ? 1 : -1;
      const spacing = 4.6;
      const baseX = ((i % 6) * spacing - 13.5 + t * 1.45 * dir + 30) % 28 - 14;
      const bob = Math.abs(Math.sin(t * 5.2 + i * 0.8)) * 0.06;
      _dummy.position.set(baseX, 0.82 + bob, lane);
      _dummy.rotation.set(0, dir > 0 ? Math.PI / 2 : -Math.PI / 2, 0);
      _dummy.scale.set(1, 1, 1);
      _dummy.updateMatrix();
      crowdInstanced.setMatrixAt(i, _dummy.matrix);
    }
    crowdInstanced.instanceMatrix.needsUpdate = true;

    // 3. AAA Triplet Patrol Drones — deterministic sweeping paths creating the Shot 4 gap!
    // Drone 0 sweeps overhead across X = -7 -> +1 (passes near kiosk at t=6.8, separates left at t=9.5)
    const d0x = lerp(-6.5, 2.5, (Math.sin(t * 0.55 - 0.8) + 1) / 2);
    const d0z = -2.4 + Math.cos(t * 0.7) * 1.6;
    drones[0].drone.position.set(d0x, 4.15 + Math.sin(t * 2.2) * 0.12, d0z);
    drones[0].drone.rotation.y = t * 0.8;

    // Drone 1 & Drone 2 form the moving gap at X ~ 0.6 during t = 8.0..11.0
    const gapProgress = smoothstep(7.8, 11.2, t);
    const d1x = lerp(-1.2, -2.1, gapProgress);
    const d1z = lerp(-3.6, 2.4, gapProgress);
    drones[1].drone.position.set(d1x, 3.7 + Math.cos(t * 2.5) * 0.1, d1z);
    drones[1].drone.rotation.y = -t * 0.9;

    const d2x = lerp(2.2, 2.9, gapProgress);
    const d2z = lerp(3.1, -2.9, gapProgress);
    drones[2].drone.position.set(d2x, 3.85 + Math.sin(t * 2.0) * 0.1, d2z);
    drones[2].drone.rotation.y = t * 1.1;

    // 4. Protagonist (The Awakened) deterministic choreography across all 7 cuts
    resetPose(awakened);
    if (t < 3.0) {
      // SH-01: Steps out of service door, hand shielding eyes from Upstack glare
      const p = smoothstep(0.2, 2.8, t);
      awakened.rig.position.set(lerp(-11.4, -8.4, p), 0, lerp(1.2, 0.6, p));
      awakened.rig.rotation.y = Math.PI / 2 - 0.15;
      applyWalkCycle(awakened, p * Math.PI * 3.0, 0.42);
      awakened.rightArm.rotation.x = -2.15; // Hand raised shielding eyes
      awakened.rightArm.rotation.z = -0.35;
      awakened.head.rotation.x = -0.25; // Looking upward at Upstack skyline
    } else if (t < 5.5) {
      // SH-02: Hunches shoulders, walks along platform toward kiosk
      const p = (t - 3.0) / 2.5;
      awakened.rig.position.set(lerp(-8.4, -4.4, p), 0, lerp(0.6, -1.35, p));
      awakened.rig.rotation.y = Math.PI / 2 + 0.35;
      applyWalkCycle(awakened, p * Math.PI * 4.0, 0.45);
      awakened.torso.rotation.x = 0.22; // Hunched posture blending in
    } else if (t < 8.0) {
      // SH-03: Standing at Transit Kiosk tracing map, turning head to track drone
      const p = (t - 5.5) / 2.5;
      awakened.rig.position.set(-3.45, 0, -1.25);
      awakened.rig.rotation.y = Math.PI; // Facing kiosk (-Z)
      awakened.rightArm.rotation.x = -1.25 + Math.sin(p * 6.0) * 0.08;
      awakened.head.rotation.y = lerp(0.0, -0.78, smoothstep(0.35, 0.85, p));
      awakened.head.rotation.x = lerp(0.05, -0.22, smoothstep(0.4, 0.9, p));
    } else if (t < 11.0) {
      // SH-04: Dynamic crouch, sprint & leap through the moving drone gap!
      const p = (t - 8.0) / 3.0;
      const xPos = lerp(-3.1, 3.6, smoothstep(0.05, 0.95, p));
      const zPos = lerp(-1.2, -1.35, p);
      // Parabolic jump arc peaking at p = 0.55
      const jumpArc = p > 0.28 && p < 0.82 ? Math.sin(((p - 0.28) / 0.54) * Math.PI) * 1.15 : 0;
      awakened.rig.position.set(xPos, jumpArc, zPos);
      awakened.rig.rotation.y = Math.PI / 2;
      if (jumpArc > 0.08) {
        // Airborne dynamic leap pose
        awakened.torso.rotation.x = 0.38;
        awakened.leftLeg.rotation.x = -0.85;
        awakened.rightLeg.rotation.x = 0.72;
        awakened.leftArm.rotation.x = -1.2;
        awakened.rightArm.rotation.x = 0.9;
        awakened.coatSkirt.rotation.x = -0.45;
      } else {
        applyWalkCycle(awakened, p * Math.PI * 7.0, 0.72);
        awakened.torso.rotation.x = 0.28;
      }
    } else if (t < 13.5) {
      // SH-05: Slowing down, approaching Craze's bench cautiously
      const p = (t - 11.0) / 2.5;
      awakened.rig.position.set(lerp(3.6, 4.35, smoothstep(0, 0.85, p)), 0, lerp(-1.35, -1.1, p));
      awakened.rig.rotation.y = Math.PI / 2 + 0.45;
      applyWalkCycle(awakened, p * Math.PI * 2.2, 0.32 * (1 - smoothstep(0.7, 1, p)));
    } else if (t < 16.0) {
      // SH-06: Frozen in eye contact with Craze
      awakened.rig.position.set(4.35, 0, -1.1);
      awakened.rig.rotation.y = Math.PI * 0.72;
      awakened.head.rotation.y = -0.15;
    } else {
      // SH-07: Walks toward foreground right exit archway, glancing back once
      const p = (t - 16.0) / 2.5;
      awakened.rig.position.set(lerp(4.4, 9.8, p), 0, lerp(-1.1, 0.35, p));
      awakened.rig.rotation.y = Math.PI / 2 - 0.12;
      applyWalkCycle(awakened, p * Math.PI * 4.5, 0.5);
      awakened.head.rotation.y = Math.sin(smoothstep(0.15, 0.65, p) * Math.PI) * 1.15;
    }

    // 5. Ally (Craze) deterministic pose across Shots 1–7
    resetPose(craze);
    if (t < 16.2) {
      // Seated on bench (X = 5.5, Z = -2.1)
      craze.rig.position.set(5.55, 0, -2.08);
      craze.rig.rotation.y = 0; // Facing platform (+Z)
      craze.hips.position.y = 0.58;
      craze.leftLeg.rotation.x = -1.35;
      craze.rightLeg.rotation.x = -1.35;
      craze.leftArm.rotation.x = -0.45;
      craze.rightArm.rotation.x = -0.55;
      craze.rightArm.rotation.z = -0.12;

      if (t >= 11.0 && t < 16.0) {
        // Tracks Awakened subtly, then performs signature 5-degree nod in SH-06!
        const trackTurn = smoothstep(11.5, 13.5, t) * -0.55;
        const nodPulse = Math.sin(smoothstep(14.1, 15.3, t) * Math.PI) * 0.22;
        craze.head.rotation.y = trackTurn * (1 - smoothstep(15.3, 16.0, t));
        craze.head.rotation.x = nodPulse;
      }
    } else {
      // SH-07: Stands up from bench and vanishes into shadowed side corridor (-Z)
      const p = smoothstep(16.2, 18.4, t);
      craze.rig.position.set(lerp(5.55, 6.2, p), 0, lerp(-2.1, -7.2, p));
      craze.rig.rotation.y = Math.PI;
      applyWalkCycle(craze, p * Math.PI * 4.5, 0.48);
    }

    // 6. Camera cut evaluation (hard editorial cuts between SH-01..SH-07)
    const { shot, localT } = getActiveShot(t);
    const easedT = smoothstep(0, 1, localT);

    if (outCamPos) {
      outCamPos.set(
        lerp(shot.camStart[0], shot.camEnd[0], easedT),
        lerp(shot.camStart[1], shot.camEnd[1], easedT),
        lerp(shot.camStart[2], shot.camEnd[2], easedT),
      );
    }
    if (outCamTarget) {
      outCamTarget.set(
        lerp(shot.targetStart[0], shot.targetEnd[0], easedT),
        lerp(shot.targetStart[1], shot.targetEnd[1], easedT),
        lerp(shot.targetStart[2], shot.targetEnd[2], easedT),
      );
    }
    if (outFovRef) {
      outFovRef.fov = shot.fov;
    }

    return shot;
  }

  // Initialize deterministic frame at t = 0
  seek(0);

  const cameraPresets = SHOTS.map((s) => ({
    id: s.id,
    label: `${s.id} · ${s.title.split(' ')[0]}`,
    position: s.camStart,
    target: s.targetStart,
    fov: s.fov,
    startSec: s.startSec,
  }));

  return {
    group: root,
    duration: sceneMeta.duration,
    shots: SHOTS,
    semanticLegend: SEMANTIC_LEGEND,
    cameraPresets,
    seek,
    update(_elapsed, progress) {
      seek(progress * sceneMeta.duration);
    },
    cameraAtProgress(progress, outPos, outTarget) {
      seek(progress * sceneMeta.duration, outPos, outTarget);
    },
    dispose() {
      disposables.forEach((item) => {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      });
    },
  };
}
