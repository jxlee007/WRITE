/**
 * Starter Three.js Grey-Box Stage Scene (ct/scenes/scene_01_greybox.js)
 *
 * Scene Contract:
 *   export const sceneMeta = { ... };
 *   export function buildScene(THREE, context) -> { group, cameraPresets, duration, update, cameraAtProgress, dispose }
 */

export const sceneMeta = {
  id: 'scene-01-greybox',
  title: 'Starter Grey-Box Stage Rig',
  duration: 6,
  defaultCamera: {
    position: [6.4, 3.6, 8.2],
    target: [0, 1.35, 0],
    fov: 42,
  },
};

export function buildScene(THREE) {
  const root = new THREE.Group();
  root.name = 'StarterGreyBoxStage';

  const disposables = [];
  const trackDisposable = (item) => {
    disposables.push(item);
    return item;
  };

  // --- Materials (calibrated PBR contrast, roughness spread >= 0.25) ---
  const deckMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x1a1e24,
      roughness: 0.78,
      metalness: 0.14,
    }),
  );
  const plinthUpperMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x2a303a,
      roughness: 0.44,
      metalness: 0.35,
    }),
  );
  const brushedTrimMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x8a95a5,
      roughness: 0.24,
      metalness: 0.86,
    }),
  );
  const monolithMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x232831,
      roughness: 0.82,
      metalness: 0.1,
    }),
  );
  const maquetteMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0xb9c2ce,
      roughness: 0.56,
      metalness: 0.12,
    }),
  );
  const maquetteJointMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x3b4452,
      roughness: 0.28,
      metalness: 0.78,
    }),
  );
  const emeraldAccentMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x00ff99,
      emissive: 0x00a86b,
      emissiveIntensity: 0.65,
      roughness: 0.25,
      metalness: 0.4,
    }),
  );
  const cyanAccentMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x00e5ff,
      emissive: 0x0088aa,
      emissiveIntensity: 0.5,
      roughness: 0.2,
      metalness: 0.5,
    }),
  );
  const trackRailMat = trackDisposable(
    new THREE.MeshStandardMaterial({
      color: 0x677282,
      roughness: 0.22,
      metalness: 0.9,
    }),
  );

  // --- 1. Ground Stage Deck + Two-Tier Circular Plinth (grounded at Y = 0) ---
  const floorGeo = trackDisposable(new THREE.CircleGeometry(14, 64));
  const floorMesh = new THREE.Mesh(floorGeo, deckMat);
  floorMesh.rotation.x = -Math.PI / 2;
  floorMesh.position.y = 0;
  floorMesh.receiveShadow = true;
  root.add(floorMesh);

  // Contact shadow disc directly beneath plinth to anchor hero silhouette
  const contactCanvas = document.createElement('canvas');
  contactCanvas.width = 256;
  contactCanvas.height = 256;
  const ctx = contactCanvas.getContext('2d');
  if (ctx) {
    const grad = ctx.createRadialGradient(128, 128, 18, 128, 128, 122);
    grad.addColorStop(0, 'rgba(0, 0, 0, 0.62)');
    grad.addColorStop(0.65, 'rgba(0, 0, 0, 0.22)');
    grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 256, 256);
  }
  const contactTex = trackDisposable(new THREE.CanvasTexture(contactCanvas));
  const contactMat = trackDisposable(
    new THREE.MeshBasicMaterial({
      map: contactTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.72,
    }),
  );
  const contactPlane = new THREE.Mesh(
    trackDisposable(new THREE.PlaneGeometry(5.6, 5.6)),
    contactMat,
  );
  contactPlane.rotation.x = -Math.PI / 2;
  contactPlane.position.y = 0.015;
  root.add(contactPlane);

  // Tiered plinth group (4 parts)
  const plinthGroup = new THREE.Group();
  plinthGroup.name = 'CenterPlinth';

  const lowerPlinth = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(2.15, 2.35, 0.14, 48)),
    monolithMat,
  );
  lowerPlinth.position.y = 0.07;
  lowerPlinth.castShadow = true;
  lowerPlinth.receiveShadow = true;
  plinthGroup.add(lowerPlinth);

  const upperPlinth = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(1.75, 1.85, 0.1, 48)),
    plinthUpperMat,
  );
  upperPlinth.position.y = 0.19;
  upperPlinth.castShadow = true;
  upperPlinth.receiveShadow = true;
  plinthGroup.add(upperPlinth);

  const bevelRing = new THREE.Mesh(
    trackDisposable(new THREE.TorusGeometry(1.81, 0.025, 12, 64)),
    brushedTrimMat,
  );
  bevelRing.rotation.x = Math.PI / 2;
  bevelRing.position.y = 0.24;
  plinthGroup.add(bevelRing);

  const calibrationArc = new THREE.Mesh(
    trackDisposable(new THREE.TorusGeometry(2.26, 0.014, 8, 64, Math.PI * 1.35)),
    emeraldAccentMat,
  );
  calibrationArc.rotation.x = Math.PI / 2;
  calibrationArc.rotation.z = -Math.PI * 0.2;
  calibrationArc.position.y = 0.145;
  plinthGroup.add(calibrationArc);

  root.add(plinthGroup);

  // --- 2. Composite Hero Blocking Maquette (9-part articulated silhouette, grounded on plinth Y=0.24) ---
  const heroGroup = new THREE.Group();
  heroGroup.name = 'HeroBlockingMaquette';
  heroGroup.position.set(0, 0.24, 0);

  // Grounding footplate
  const footPlate = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.42, 0.48, 0.06, 24)),
    maquetteJointMat,
  );
  footPlate.position.y = 0.03;
  footPlate.castShadow = true;
  footPlate.receiveShadow = true;
  heroGroup.add(footPlate);

  // Dual stance legs
  [-0.17, 0.17].forEach((xOffset) => {
    const leg = new THREE.Mesh(
      trackDisposable(new THREE.CylinderGeometry(0.085, 0.1, 0.86, 16)),
      maquetteMat,
    );
    leg.position.set(xOffset, 0.49, 0);
    leg.castShadow = true;
    leg.receiveShadow = true;
    heroGroup.add(leg);
  });

  // Pelvis / waist ring
  const waist = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.24, 0.21, 0.18, 16)),
    maquetteJointMat,
  );
  waist.position.y = 0.98;
  waist.castShadow = true;
  heroGroup.add(waist);

  // Sculpted beveled torso block
  const torso = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.32, 0.22, 0.62, 8)),
    maquetteMat,
  );
  torso.scale.set(1.15, 1, 0.68);
  torso.position.y = 1.38;
  torso.castShadow = true;
  torso.receiveShadow = true;
  heroGroup.add(torso);

  // Shoulder pauldrons (2 parts)
  [-0.41, 0.41].forEach((xOffset) => {
    const shoulder = new THREE.Mesh(
      trackDisposable(new THREE.BoxGeometry(0.18, 0.22, 0.28)),
      maquetteJointMat,
    );
    shoulder.position.set(xOffset, 1.58, 0);
    shoulder.rotation.z = xOffset < 0 ? 0.16 : -0.16;
    shoulder.castShadow = true;
    heroGroup.add(shoulder);
  });

  // Neck collar + sculpted head block + cyan visor slit
  const collar = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.11, 0.15, 0.12, 16)),
    maquetteJointMat,
  );
  collar.position.y = 1.74;
  heroGroup.add(collar);

  const head = new THREE.Mesh(
    trackDisposable(new THREE.BoxGeometry(0.26, 0.31, 0.28)),
    maquetteMat,
  );
  head.position.set(0, 1.96, 0.01);
  head.castShadow = true;
  heroGroup.add(head);

  const visor = new THREE.Mesh(
    trackDisposable(new THREE.BoxGeometry(0.24, 0.048, 0.03)),
    cyanAccentMat,
  );
  visor.position.set(0, 1.98, 0.15);
  heroGroup.add(visor);

  // Subtle scale-reference halo behind head
  const orientationRing = new THREE.Mesh(
    trackDisposable(new THREE.TorusGeometry(0.56, 0.012, 10, 48)),
    brushedTrimMat,
  );
  orientationRing.position.set(0, 1.56, -0.26);
  heroGroup.add(orientationRing);

  root.add(heroGroup);

  // --- 3. Four Framing Architectural Monoliths (composite 4-part columns, bottom-center grounded) ---
  const monolithPositions = [
    [-3.6, -2.8, 0.35],
    [3.6, -2.8, -0.35],
    [-4.4, 2.2, 0.52],
    [4.4, 2.2, -0.52],
  ];

  monolithPositions.forEach(([x, z, rotY], idx) => {
    const pillar = new THREE.Group();
    pillar.name = `FramingMonolith_${idx + 1}`;
    pillar.position.set(x, 0, z);
    pillar.rotation.y = rotY;

    const height = idx < 2 ? 4.2 : 3.2;

    const base = new THREE.Mesh(
      trackDisposable(new THREE.BoxGeometry(1.12, 0.24, 0.72)),
      plinthUpperMat,
    );
    base.position.y = 0.12;
    base.castShadow = true;
    base.receiveShadow = true;
    pillar.add(base);

    const shaft = new THREE.Mesh(
      trackDisposable(new THREE.BoxGeometry(0.84, height, 0.48)),
      monolithMat,
    );
    shaft.position.y = 0.24 + height / 2;
    shaft.castShadow = true;
    shaft.receiveShadow = true;
    pillar.add(shaft);

    const cap = new THREE.Mesh(
      trackDisposable(new THREE.BoxGeometry(0.92, 0.1, 0.56)),
      brushedTrimMat,
    );
    cap.position.y = 0.24 + height + 0.05;
    cap.castShadow = true;
    pillar.add(cap);

    const verticalStrip = new THREE.Mesh(
      trackDisposable(new THREE.BoxGeometry(0.035, height * 0.72, 0.03)),
      idx % 2 === 0 ? emeraldAccentMat : cyanAccentMat,
    );
    verticalStrip.position.set(0, 0.24 + height * 0.52, 0.25);
    pillar.add(verticalStrip);

    root.add(pillar);
  });

  // --- 4. Curved Cinema Dolly Track & Animated Camera Rig (6 parts) ---
  const trackCurve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(5.2, 0.06, 4.4),
    new THREE.Vector3(2.8, 0.06, 5.9),
    new THREE.Vector3(0.0, 0.06, 6.4),
    new THREE.Vector3(-2.8, 0.06, 5.9),
    new THREE.Vector3(-5.0, 0.06, 4.5),
  ]);

  const outerRailGeo = trackDisposable(new THREE.TubeGeometry(trackCurve, 48, 0.032, 8, false));
  const outerRail = new THREE.Mesh(outerRailGeo, trackRailMat);
  outerRail.castShadow = true;
  root.add(outerRail);

  const innerPoints = trackCurve.getPoints(24).map((p) => p.clone().multiplyScalar(0.89));
  innerPoints.forEach((p) => {
    p.y = 0.06;
  });
  const innerCurve = new THREE.CatmullRomCurve3(innerPoints);
  const innerRail = new THREE.Mesh(
    trackDisposable(new THREE.TubeGeometry(innerCurve, 48, 0.032, 8, false)),
    trackRailMat,
  );
  innerRail.castShadow = true;
  root.add(innerRail);

  // Cross-ties along track
  const tieGeo = trackDisposable(new THREE.BoxGeometry(0.09, 0.04, 0.78));
  for (let i = 0; i <= 14; i++) {
    const t = i / 14;
    const pt = trackCurve.getPointAt(t);
    const tangent = trackCurve.getTangentAt(t);
    const tie = new THREE.Mesh(tieGeo, plinthUpperMat);
    tie.position.set(pt.x * 0.945, 0.025, pt.z * 0.945);
    tie.rotation.y = Math.atan2(tangent.x, tangent.z) + Math.PI / 2;
    root.add(tie);
  }

  // Animated Dolly Cart + Cinema Camera Proxy
  const dollyGroup = new THREE.Group();
  dollyGroup.name = 'CinemaDollyRig';

  const chassis = new THREE.Mesh(
    trackDisposable(new THREE.BoxGeometry(0.86, 0.12, 0.64)),
    plinthUpperMat,
  );
  chassis.position.y = 0.16;
  chassis.castShadow = true;
  dollyGroup.add(chassis);

  const riser = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.065, 0.085, 1.12, 16)),
    brushedTrimMat,
  );
  riser.position.y = 0.78;
  riser.castShadow = true;
  dollyGroup.add(riser);

  const camBody = new THREE.Mesh(
    trackDisposable(new THREE.BoxGeometry(0.32, 0.24, 0.44)),
    monolithMat,
  );
  camBody.position.set(0, 1.42, 0);
  camBody.castShadow = true;
  dollyGroup.add(camBody);

  const lensBarrel = new THREE.Mesh(
    trackDisposable(new THREE.CylinderGeometry(0.075, 0.09, 0.22, 16)),
    brushedTrimMat,
  );
  lensBarrel.rotation.x = Math.PI / 2;
  lensBarrel.position.set(0, 1.42, 0.3);
  dollyGroup.add(lensBarrel);

  // Wireframe camera frustum preview cone pointing forward (+Z in dolly local space)
  const frustumGeo = trackDisposable(new THREE.ConeGeometry(0.9, 2.2, 4, 1, true));
  const frustumEdges = trackDisposable(new THREE.EdgesGeometry(frustumGeo));
  const frustumMat = trackDisposable(
    new THREE.LineBasicMaterial({
      color: 0x00ff99,
      transparent: true,
      opacity: 0.42,
    }),
  );
  const frustumLines = new THREE.LineSegments(frustumEdges, frustumMat);
  frustumLines.rotation.x = -Math.PI / 2;
  frustumLines.rotation.z = Math.PI / 4;
  frustumLines.position.set(0, 1.42, 1.52);
  dollyGroup.add(frustumLines);

  root.add(dollyGroup);

  // Reusable vectors for zero-GC updates
  const _dollyPos = new THREE.Vector3();
  const _lookTarget = new THREE.Vector3(0, 1.35, 0);
  const _camCurveStart = new THREE.Vector3(6.4, 3.6, 8.2);
  const _camCurveMid = new THREE.Vector3(0.4, 3.35, 9.0);
  const _camCurveEnd = new THREE.Vector3(-5.2, 3.1, 7.6);
  const _shotCurve = new THREE.QuadraticBezierCurve3(
    _camCurveStart,
    _camCurveMid,
    _camCurveEnd,
  );

  function update(elapsed, progress) {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    trackCurve.getPointAt(t, _dollyPos);
    dollyGroup.position.set(_dollyPos.x * 0.945, 0, _dollyPos.z * 0.945);
    dollyGroup.lookAt(_lookTarget.x, 0, _lookTarget.z);

    // Subtle breathing motion on scale orientation ring
    orientationRing.rotation.z = elapsed * 0.35;
  }

  function cameraAtProgress(progress, outPos, outTarget) {
    const t = THREE.MathUtils.clamp(progress, 0, 1);
    _shotCurve.getPoint(t, outPos);
    outTarget.copy(_lookTarget);
  }

  // Initialize starting pose at progress = 0.25
  update(0, 0.25);

  const cameraPresets = [
    {
      id: 'hero',
      label: 'Hero Framing',
      position: [6.4, 3.6, 8.2],
      target: [0, 1.35, 0],
      fov: 42,
    },
    {
      id: 'low',
      label: 'Low Angle',
      position: [2.2, 1.15, 4.4],
      target: [0, 1.65, 0],
      fov: 35,
    },
    {
      id: 'overhead',
      label: 'Overhead Plan',
      position: [0, 11.5, 2.4],
      target: [0, 0, 0],
      fov: 48,
    },
    {
      id: 'side',
      label: 'Side Elevation',
      position: [9.2, 2.1, 0.4],
      target: [0, 1.35, 0],
      fov: 38,
    },
  ];

  return {
    group: root,
    cameraPresets,
    duration: sceneMeta.duration,
    update,
    cameraAtProgress,
    dispose() {
      disposables.forEach((item) => {
        if (item && typeof item.dispose === 'function') {
          item.dispose();
        }
      });
    },
  };
}
