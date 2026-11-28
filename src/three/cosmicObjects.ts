import * as THREE from 'three';
import {
  createAstrolabeRingTexture,
  createExoplanetTexture,
  createRadialGlowTexture,
  createSolarPanelTexture,
} from './proceduralTextures';

export interface InteractiveTarget {
  hitMesh: THREE.Mesh;
  visualGroup: THREE.Group;
  ringMesh: THREE.Mesh;
  type: 'arena' | 'workshop' | 'gate';
  id: string;
  baseScale: number;
}

export interface UniverseSceneHandles {
  rootGroup: THREE.Group;
  starLayers: THREE.Points[];
  milkyWayBand: THREE.Points;
  asteroidField: THREE.InstancedMesh;
  heroCraftGroup: THREE.Group;
  accretionMat: THREE.ShaderMaterial;
  blackHoleGroup: THREE.Group;
  orreryGroup: THREE.Group;
  exoplanet: THREE.Mesh;
  launchGateGroup: THREE.Group;
  gateRingMat: THREE.MeshStandardMaterial;
  interactiveTargets: InteractiveTarget[];
  update: (
    dt: number,
    elapsed: number,
    scrollProgress: number,
    hoveredId: string | null,
    warpBoost: boolean,
    registered: boolean,
  ) => void;
  dispose: () => void;
}

export function buildUniverseScene(maxAnisotropy: number): UniverseSceneHandles {
  const rootGroup = new THREE.Group();
  const interactiveTargets: InteractiveTarget[] = [];
  const disposables: Array<{ dispose: () => void }> = [];

  const starSprite = createRadialGlowTexture('#ffffff', 'rgba(180, 215, 255, 0.55)', 64);
  const ringTex = createAstrolabeRingTexture(maxAnisotropy);
  const planetTex = createExoplanetTexture(maxAnisotropy);
  const solarTex = createSolarPanelTexture(maxAnisotropy);
  disposables.push(starSprite, ringTex, planetTex, solarTex);

  // =========================================================
  // 1. MULTI-LAYER PARALLAX STARFIELDS + MILKY WAY DUST BAND
  // =========================================================
  const starLayers: THREE.Points[] = [];
  const palette = [
    new THREE.Color('#ffffff'),
    new THREE.Color('#dbeafe'),
    new THREE.Color('#93c5fd'),
    new THREE.Color('#a5b4fc'),
  ];

  const layerConfigs = [
    { count: 1650, spreadX: 120, spreadY: 75, zMin: -175, zMax: 30, size: 0.32, opacity: 0.82 },
    { count: 950, spreadX: 85, spreadY: 54, zMin: -168, zMax: 28, size: 0.48, opacity: 0.9 },
    { count: 440, spreadX: 58, spreadY: 40, zMin: -158, zMax: 25, size: 0.68, opacity: 0.94 },
  ];

  layerConfigs.forEach((cfg) => {
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(cfg.count * 3);
    const col = new Float32Array(cfg.count * 3);
    for (let i = 0; i < cfg.count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * cfg.spreadX;
      pos[i * 3 + 1] = (Math.random() - 0.5) * cfg.spreadY;
      pos[i * 3 + 2] = cfg.zMin + Math.random() * (cfg.zMax - cfg.zMin);

      const c = palette[Math.floor(Math.random() * palette.length)];
      col[i * 3] = c.r;
      col[i * 3 + 1] = c.g;
      col[i * 3 + 2] = c.b;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));

    const mat = new THREE.PointsMaterial({
      size: cfg.size,
      map: starSprite,
      transparent: true,
      opacity: cfg.opacity,
      vertexColors: true,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const pts = new THREE.Points(geo, mat);
    pts.frustumCulled = false;
    rootGroup.add(pts);
    starLayers.push(pts);
    disposables.push(geo, mat);
  });

  // Diagonal Milky Way Galactic Dust Ribbon
  const mwCount = 1500;
  const mwGeo = new THREE.BufferGeometry();
  const mwPos = new Float32Array(mwCount * 3);
  const mwCol = new Float32Array(mwCount * 3);
  for (let i = 0; i < mwCount; i++) {
    const u = (Math.random() - 0.5) * 140;
    const bandWidth = (Math.random() - 0.5) * 14;
    mwPos[i * 3] = u;
    mwPos[i * 3 + 1] = u * 0.32 + bandWidth;
    mwPos[i * 3 + 2] = -165 + Math.random() * 185;

    const shade = 0.45 + Math.random() * 0.55;
    mwCol[i * 3] = 0.48 * shade;
    mwCol[i * 3 + 1] = 0.68 * shade;
    mwCol[i * 3 + 2] = 1.0 * shade;
  }
  mwGeo.setAttribute('position', new THREE.BufferAttribute(mwPos, 3));
  mwGeo.setAttribute('color', new THREE.BufferAttribute(mwCol, 3));
  const mwMat = new THREE.PointsMaterial({
    size: 0.44,
    map: starSprite,
    transparent: true,
    opacity: 0.4,
    vertexColors: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const milkyWayBand = new THREE.Points(mwGeo, mwMat);
  milkyWayBand.frustumCulled = false;
  rootGroup.add(milkyWayBand);
  disposables.push(mwGeo, mwMat);

  // Soft Royal-Blue & Indigo Nebula Clouds
  const nebulaConfigs = [
    { pos: [0, -7, -6], color: '#3b4fe4', scale: 36 },
    { pos: [-16, 5, -22], color: '#1d4ed8', scale: 32 },
    { pos: [16, -4, -46], color: '#2563eb', scale: 34 },
    { pos: [-14, 6, -80], color: '#1e3a8a', scale: 38 },
    { pos: [14, -3, -118], color: '#0284c7', scale: 32 },
  ];
  nebulaConfigs.forEach((n) => {
    const tex = createRadialGlowTexture(n.color, 'rgba(20, 35, 110, 0.22)', 128);
    const mat = new THREE.SpriteMaterial({
      map: tex,
      transparent: true,
      opacity: 0.42,
      blending: THREE.AdditiveBlending,
      depthWrite: false,
    });
    const sprite = new THREE.Sprite(mat);
    sprite.position.set(n.pos[0], n.pos[1], n.pos[2]);
    sprite.scale.set(n.scale, n.scale, 1);
    rootGroup.add(sprite);
    disposables.push(tex, mat);
  });

  // =========================================================
  // 2. SECTOR 01 HERO: 3 FLOATING AUTONOMOUS ROBOTICS CRAFT
  //    (Matched to reference layout: Left Rover, Center Pod, Right Bot)
  // =========================================================
  const heroCraftGroup = new THREE.Group();
  rootGroup.add(heroCraftGroup);

  // Sleek metallic / royal-indigo / brushed-silver materials
  const hullMetalMat = new THREE.MeshPhysicalMaterial({
    color: 0x8ea2df,
    roughness: 0.22,
    metalness: 0.85,
    clearcoat: 1.0,
    clearcoatRoughness: 0.1,
  });

  const hullDarkMat = new THREE.MeshStandardMaterial({
    color: 0x16224a,
    roughness: 0.42,
    metalness: 0.72,
  });

  const chromeMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.16,
    metalness: 0.94,
  });

  const acrylicGuardMat = new THREE.MeshPhysicalMaterial({
    color: 0xc7d2fe,
    roughness: 0.12,
    metalness: 0.15,
    transparent: true,
    opacity: 0.42,
    clearcoat: 1.0,
  });

  const titaniumMat = new THREE.MeshStandardMaterial({
    color: 0xe2e8f0,
    roughness: 0.22,
    metalness: 0.88,
  });
  const royalAlloyMat = new THREE.MeshStandardMaterial({
    color: 0x162a5c,
    roughness: 0.42,
    metalness: 0.65,
  });
  const champagneGoldMat = new THREE.MeshStandardMaterial({
    color: 0xfbbf24,
    roughness: 0.2,
    metalness: 0.9,
  });
  const engravedRingMat = new THREE.MeshStandardMaterial({
    map: ringTex,
    roughness: 0.28,
    metalness: 0.82,
  });

  disposables.push(
    hullMetalMat,
    hullDarkMat,
    chromeMat,
    acrylicGuardMat,
    titaniumMat,
    royalAlloyMat,
    champagneGoldMat,
    engravedRingMat,
  );

  // Helper to build a detailed wheel with rim & spokes
  const buildWheel = (radius: number, width: number) => {
    const w = new THREE.Group();
    const tire = new THREE.Mesh(new THREE.CylinderGeometry(radius, radius, width, 24), chromeMat);
    tire.rotation.z = Math.PI / 2;
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(radius * 0.55, radius * 0.55, width * 1.08, 12), hullDarkMat);
    hub.rotation.z = Math.PI / 2;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(radius * 0.78, radius * 0.12, 8, 24), acrylicGuardMat);
    rim.rotation.y = Math.PI / 2;
    w.add(tire, hub, rim);
    disposables.push(tire.geometry, hub.geometry, rim.geometry);
    return w;
  };

  // --- CRAFT A (Left): 6-Wheeled Autonomous Planetary Rover ---
  const leftRover = new THREE.Group();
  leftRover.position.set(-5.3, -1.35, 3.2);
  leftRover.rotation.set(0.18, 0.52, -0.14);
  leftRover.scale.setScalar(0.9);
  heroCraftGroup.add(leftRover);

  const roverBody = new THREE.Mesh(new THREE.BoxGeometry(1.75, 0.82, 2.35), hullMetalMat);
  const roverTop = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.22, 1.95), hullDarkMat);
  roverTop.position.y = 0.48;
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 0.85, 12), chromeMat);
  mast.position.set(-0.35, 0.9, 0.65);
  const camHead = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.24, 0.26), chromeMat);
  camHead.position.set(-0.35, 1.32, 0.72);
  const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.02, 0.9, 8), chromeMat);
  antenna.position.set(0.45, 0.95, -0.5);
  leftRover.add(roverBody, roverTop, mast, camHead, antenna);
  disposables.push(roverBody.geometry, roverTop.geometry, mast.geometry, camHead.geometry, antenna.geometry);

  [-0.98, 0.98].forEach((xSide) => {
    [-0.95, 0, 0.95].forEach((zOff) => {
      const wheel = buildWheel(0.34, 0.22);
      wheel.position.set(xSide, -0.62, zOff);
      leftRover.add(wheel);
    });
  });

  // --- CRAFT B (Center Bottom): Ducted-Fan Hovering Autonomous Pod + HUD Rings ---
  const centerPod = new THREE.Group();
  centerPod.position.set(0, -1.9, 3.8);
  centerPod.rotation.set(0.24, -0.18, 0.06);
  centerPod.scale.setScalar(1.05);
  heroCraftGroup.add(centerPod);

  const podHull = new THREE.Mesh(new THREE.CapsuleGeometry(1.15, 1.45, 16, 28), hullMetalMat);
  podHull.rotation.z = Math.PI / 2;
  podHull.scale.set(0.86, 1.0, 1.15);
  centerPod.add(podHull);
  disposables.push(podHull.geometry);

  // Side ventilation recesses
  for (let i = -1; i <= 1; i++) {
    const vent = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.2, 6, 12), hullDarkMat);
    vent.rotation.z = Math.PI / 2;
    vent.position.set(i * 0.52, -0.08, 1.24);
    centerPod.add(vent);
    disposables.push(vent.geometry);
  }

  // Transparent acrylic protective side frame
  const guardLeft = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.07, 10, 28), acrylicGuardMat);
  guardLeft.rotation.y = Math.PI / 2;
  guardLeft.position.set(-1.32, 0, 0);
  const guardRight = new THREE.Mesh(new THREE.TorusGeometry(1.22, 0.07, 10, 28), acrylicGuardMat);
  guardRight.rotation.y = Math.PI / 2;
  guardRight.position.set(1.32, 0, 0);
  centerPod.add(guardLeft, guardRight);
  disposables.push(guardLeft.geometry, guardRight.geometry);

  // Twin upper ducted turbine fans
  const rotorBlades: THREE.Mesh[] = [];
  [-0.65, 0.65].forEach((xOff) => {
    const duct = new THREE.Mesh(new THREE.TorusGeometry(0.46, 0.09, 14, 32), chromeMat);
    duct.position.set(xOff, 1.12, 0.15);
    duct.rotation.x = -0.35;
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.04, 0.14), hullDarkMat);
    blade.position.copy(duct.position);
    blade.rotation.x = -0.35;
    centerPod.add(duct, blade);
    rotorBlades.push(blade);
    disposables.push(duct.geometry, blade.geometry);
  });

  // Subtle geometric HUD targeting circle behind the center pod
  const hudRingMat = new THREE.LineBasicMaterial({
    color: 0xc7d2fe,
    transparent: true,
    opacity: 0.28,
  });
  disposables.push(hudRingMat);
  const hudPts: THREE.Vector3[] = [];
  for (let i = 0; i <= 64; i++) {
    const a = (i / 64) * Math.PI * 2;
    hudPts.push(new THREE.Vector3(Math.cos(a) * 2.5, Math.sin(a) * 2.5, -1.6));
  }
  const hudGeo = new THREE.BufferGeometry().setFromPoints(hudPts);
  const hudCircle = new THREE.LineLoop(hudGeo, hudRingMat);
  hudCircle.position.set(-1.6, 0.4, 0);
  centerPod.add(hudCircle);
  disposables.push(hudGeo);

  // --- CRAFT C (Right): 4-Wheeled Swarm Cargo Bot ---
  const rightBot = new THREE.Group();
  rightBot.position.set(5.4, -0.95, 3.0);
  rightBot.rotation.set(0.15, -0.55, 0.12);
  rightBot.scale.setScalar(0.88);
  heroCraftGroup.add(rightBot);

  const botBody = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.05, 1.65), hullMetalMat);
  const botLid = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.1, 1.55), hullMetalMat);
  botLid.position.set(0, 0.78, -0.15);
  botLid.rotation.x = -0.32;
  const botInner = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.2, 1.45), hullDarkMat);
  botInner.position.set(0, 0.52, 0);
  rightBot.add(botBody, botLid, botInner);
  disposables.push(botBody.geometry, botLid.geometry, botInner.geometry);

  [
    [-0.95, -0.7, 0.85],
    [0.95, -0.7, 0.85],
    [-0.95, -0.7, -0.85],
    [0.95, -0.7, -0.85],
  ].forEach(([wx, wy, wz]) => {
    const wheel = buildWheel(0.32, 0.2);
    wheel.position.set(wx, wy, wz);
    rightBot.add(wheel);
  });

  // =========================================================
  // 3. CELESTIAL SPACE DETAILS: ORBITAL GRID RINGS & DISTANT PLANETS
  // =========================================================
  const gridRingMat = new THREE.LineBasicMaterial({
    color: 0x93c5fd,
    transparent: true,
    opacity: 0.12,
  });
  disposables.push(gridRingMat);

  [-18, -44, -76, -112].forEach((zPos, idx) => {
    const pts: THREE.Vector3[] = [];
    const radius = 13 + idx * 1.6;
    for (let s = 0; s <= 72; s++) {
      const a = (s / 72) * Math.PI * 2;
      pts.push(new THREE.Vector3(Math.cos(a) * radius, Math.sin(a) * radius * 0.55, 0));
    }
    const g = new THREE.BufferGeometry().setFromPoints(pts);
    const ringLine = new THREE.LineLoop(g, gridRingMat);
    ringLine.position.set(0, 0, zPos);
    ringLine.rotation.z = idx * 0.28;
    rootGroup.add(ringLine);
    disposables.push(g);
  });

  const distantMoonGeo = new THREE.SphereGeometry(3.8, 32, 32);
  const distantMoonMat = new THREE.MeshStandardMaterial({
    color: 0x3b67c9,
    roughness: 0.78,
    metalness: 0.1,
  });
  const distantMoon = new THREE.Mesh(distantMoonGeo, distantMoonMat);
  distantMoon.position.set(-20, 10, -34);
  rootGroup.add(distantMoon);
  disposables.push(distantMoonGeo, distantMoonMat);

  const distantPlanetGeo = new THREE.SphereGeometry(5.5, 36, 36);
  const distantPlanetMat = new THREE.MeshStandardMaterial({
    map: planetTex,
    roughness: 0.65,
    metalness: 0.1,
  });
  const distantPlanet = new THREE.Mesh(distantPlanetGeo, distantPlanetMat);
  distantPlanet.position.set(24, 12, -84);
  const distantRingGeo = new THREE.RingGeometry(7.0, 10.2, 64);
  const distantRingMat = new THREE.MeshBasicMaterial({
    color: 0x93c5fd,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.28,
  });
  const distantRing = new THREE.Mesh(distantRingGeo, distantRingMat);
  distantRing.rotation.x = Math.PI * 0.42;
  distantRing.rotation.y = 0.3;
  distantPlanet.add(distantRing);
  rootGroup.add(distantPlanet);
  disposables.push(distantPlanetGeo, distantPlanetMat, distantRingGeo, distantRingMat);

  // =========================================================
  // 4. INSTANCED ASTEROID BELT
  // =========================================================
  const asteroidCount = 110;
  const asteroidGeo = new THREE.IcosahedronGeometry(0.42, 1);
  const asteroidMat = new THREE.MeshStandardMaterial({
    color: 0x9fb3d9,
    roughness: 0.68,
    metalness: 0.38,
    flatShading: true,
  });
  const asteroidField = new THREE.InstancedMesh(asteroidGeo, asteroidMat, asteroidCount);
  asteroidField.frustumCulled = false;

  const dummy = new THREE.Object3D();
  for (let i = 0; i < asteroidCount; i++) {
    const angle = Math.random() * Math.PI * 2;
    const radius = 10 + Math.random() * 19;
    const z = -12 - Math.random() * 135;
    const x = Math.cos(angle) * radius;
    const y = Math.sin(angle) * (radius * 0.55);
    const s = 0.32 + Math.random() * 1.05;

    dummy.position.set(x, y, z);
    dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, 0);
    dummy.scale.setScalar(s);
    dummy.updateMatrix();
    asteroidField.setMatrixAt(i, dummy.matrix);

    const tint = new THREE.Color().setHSL(0.6 + Math.random() * 0.08, 0.32, 0.52 + Math.random() * 0.24);
    asteroidField.setColorAt(i, tint);
  }
  asteroidField.instanceMatrix.needsUpdate = true;
  if (asteroidField.instanceColor) asteroidField.instanceColor.needsUpdate = true;
  asteroidField.computeBoundingSphere();
  rootGroup.add(asteroidField);
  disposables.push(asteroidGeo, asteroidMat);

  const registerInteractive = (
    visualGroup: THREE.Group,
    type: InteractiveTarget['type'],
    id: string,
    hitRadius: number,
    ringHex: string,
  ) => {
    const hitGeo = new THREE.SphereGeometry(hitRadius, 16, 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitMesh = new THREE.Mesh(hitGeo, hitMat);
    hitMesh.layers.set(1);
    hitMesh.userData = { type, id };
    visualGroup.add(hitMesh);

    const haloGeo = new THREE.TorusGeometry(hitRadius * 0.86, 0.028, 8, 48);
    const haloMat = new THREE.MeshBasicMaterial({
      color: ringHex,
      transparent: true,
      opacity: 0.32,
    });
    const ringMesh = new THREE.Mesh(haloGeo, haloMat);
    ringMesh.rotation.x = Math.PI / 2.2;
    visualGroup.add(ringMesh);

    disposables.push(hitGeo, hitMat, haloGeo, haloMat);
    interactiveTargets.push({
      hitMesh,
      visualGroup,
      ringMesh,
      type,
      id,
      baseScale: 1,
    });
  };

  // Make the 3 Hero Craft clickable too!
  registerInteractive(leftRover, 'arena', 'robowars', 2.0, '#60A5FA');
  registerInteractive(centerPod, 'arena', 'quantum-drone', 2.2, '#818CF8');
  registerInteractive(rightBot, 'arena', 'bio-habitat', 1.9, '#38BDF8');

  // =========================================================
  // 5. SECTOR 02 (z = -30): 4 COMPETITION ARENA MONUMENTS
  // =========================================================
  const buildArenaMonument = (
    id: string,
    pos: [number, number, number],
    accentHex: string,
    builder: (g: THREE.Group, accentMat: THREE.MeshStandardMaterial) => void,
  ) => {
    const g = new THREE.Group();
    g.position.set(pos[0], pos[1], pos[2]);
    const accentMat = new THREE.MeshStandardMaterial({
      color: accentHex,
      emissive: accentHex,
      emissiveIntensity: 0.45,
      roughness: 0.25,
      metalness: 0.7,
    });
    disposables.push(accentMat);
    builder(g, accentMat);
    rootGroup.add(g);
    registerInteractive(g, 'arena', id, 2.3, accentHex);
  };

  buildArenaMonument('robowars', [-5.8, 1.8, -28], '#60A5FA', (g, accentMat) => {
    const hull = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.3, 0.7, 6), royalAlloyMat);
    const bladeRing = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.12, 8, 18), titaniumMat);
    bladeRing.rotation.x = Math.PI / 2;
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.55, 20, 16), accentMat);
    core.position.y = 0.25;
    g.add(hull, bladeRing, core);
    for (let i = 0; i < 6; i++) {
      const spike = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.55, 6), titaniumMat);
      const a = (i / 6) * Math.PI * 2;
      spike.position.set(Math.cos(a) * 1.55, 0, Math.sin(a) * 1.55);
      spike.rotation.z = -Math.PI / 2;
      spike.rotation.y = -a;
      g.add(spike);
      disposables.push(spike.geometry);
    }
    disposables.push(hull.geometry, bladeRing.geometry, core.geometry);
  });

  buildArenaMonument('quantum-drone', [5.2, 2.1, -31], '#38BDF8', (g, accentMat) => {
    const chassis = new THREE.Mesh(new THREE.OctahedronGeometry(0.75, 1), royalAlloyMat);
    const lens = new THREE.Mesh(new THREE.SphereGeometry(0.32, 20, 16), accentMat);
    lens.position.z = 0.58;
    g.add(chassis, lens);
    for (let i = 0; i < 4; i++) {
      const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
      const arm = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.09, 0.14), titaniumMat);
      arm.rotation.y = a;
      const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.44, 0.045, 8, 24), accentMat);
      rotor.rotation.x = Math.PI / 2;
      rotor.position.set(Math.cos(a) * 1.1, 0.14, Math.sin(a) * 1.1);
      g.add(arm, rotor);
      disposables.push(arm.geometry, rotor.geometry);
    }
    disposables.push(chassis.geometry, lens.geometry);
  });

  buildArenaMonument('cryo-rocketry', [-5.0, -2.0, -33], '#FBBF24', (g, accentMat) => {
    const points = [
      new THREE.Vector2(0.01, -1.6),
      new THREE.Vector2(0.45, -1.2),
      new THREE.Vector2(0.52, 0.5),
      new THREE.Vector2(0.28, 1.35),
      new THREE.Vector2(0.0, 1.85),
    ];
    const bodyGeo = new THREE.LatheGeometry(points, 24);
    const body = new THREE.Mesh(bodyGeo, titaniumMat);
    const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 24), champagneGoldMat);
    const nozzle = new THREE.Mesh(new THREE.ConeGeometry(0.38, 0.65, 18, 1, true), accentMat);
    nozzle.position.y = -1.65;
    g.add(body, belt, nozzle);
    for (let i = 0; i < 3; i++) {
      const a = (i / 3) * Math.PI * 2;
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.55), royalAlloyMat);
      fin.position.set(Math.cos(a) * 0.65, -0.95, Math.sin(a) * 0.65);
      fin.rotation.y = -a;
      g.add(fin);
      disposables.push(fin.geometry);
    }
    disposables.push(bodyGeo, belt.geometry, nozzle.geometry);
  });

  buildArenaMonument('bio-habitat', [5.6, -1.6, -35], '#A5B4FC', (g, accentMat) => {
    const habRing = new THREE.Mesh(new THREE.TorusGeometry(1.25, 0.24, 16, 48), titaniumMat);
    const hub = new THREE.Mesh(new THREE.SphereGeometry(0.48, 24, 18), accentMat);
    const wingMat = new THREE.MeshStandardMaterial({ map: solarTex, roughness: 0.28, metalness: 0.65 });
    const leftPanel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.55), wingMat);
    leftPanel.position.x = -1.95;
    const rightPanel = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.04, 0.55), wingMat);
    rightPanel.position.x = 1.95;
    g.add(habRing, hub, leftPanel, rightPanel);
    disposables.push(habRing.geometry, hub.geometry, leftPanel.geometry, rightPanel.geometry, wingMat);
  });

  // =========================================================
  // 6. SECTOR 03 (z = -64): SINGULARITY BLACK HOLE & WORKSHOPS
  // =========================================================
  const blackHoleGroup = new THREE.Group();
  blackHoleGroup.position.set(0, 0.3, -64);
  rootGroup.add(blackHoleGroup);

  const horizonGeo = new THREE.SphereGeometry(2.1, 40, 40);
  const horizonMat = new THREE.MeshBasicMaterial({ color: 0x03081a });
  const horizonMesh = new THREE.Mesh(horizonGeo, horizonMat);
  blackHoleGroup.add(horizonMesh);

  const accretionMat = new THREE.ShaderMaterial({
    uniforms: {
      time: { value: 0 },
      innerColor: { value: new THREE.Color('#e0f2fe') },
      outerColor: { value: new THREE.Color('#3b82f6') },
    },
    vertexShader: `
      varying vec2 vUv;
      void main() {
        vUv = uv;
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      uniform float time;
      uniform vec3 innerColor;
      uniform vec3 outerColor;
      varying vec2 vUv;
      void main() {
        vec2 centered = (vUv - 0.5) * 2.0;
        float r = length(centered);
        if (r < 0.36 || r > 1.0) discard;
        float angle = atan(centered.y, centered.x);
        float swirl = sin(angle * 5.0 - time * 2.4 + 10.0 / (r + 0.1)) * 0.5 + 0.5;
        float bands = sin(r * 26.0 - time * 2.8) * 0.5 + 0.5;
        float radialFade = smoothstep(0.36, 0.45, r) * (1.0 - smoothstep(0.7, 1.0, r));
        vec3 col = mix(innerColor, outerColor, smoothstep(0.38, 0.88, r));
        float alpha = radialFade * (0.45 + 0.55 * swirl * bands);
        gl_FragColor = vec4(col * 1.25, alpha);
      }
    `,
    transparent: true,
    side: THREE.DoubleSide,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const diskGeo = new THREE.PlaneGeometry(11.5, 11.5);
  const diskMesh = new THREE.Mesh(diskGeo, accretionMat);
  diskMesh.rotation.x = Math.PI * 0.41;
  diskMesh.rotation.y = 0.22;
  blackHoleGroup.add(diskMesh);

  const lensRingGeo = new THREE.TorusGeometry(2.35, 0.075, 16, 64);
  const lensRingMat = new THREE.MeshBasicMaterial({ color: 0xbae6fd, transparent: true, opacity: 0.72 });
  const lensRing = new THREE.Mesh(lensRingGeo, lensRingMat);
  blackHoleGroup.add(lensRing);
  disposables.push(horizonGeo, horizonMat, diskGeo, accretionMat, lensRingGeo, lensRingMat);

  const workshopIds = [
    { id: 'shader-cosmos', pos: [-5.4, 2.0, -61], color: '#38BDF8' },
    { id: 'flight-control', pos: [5.5, 2.2, -63], color: '#60A5FA' },
    { id: 'quantum-routing', pos: [-5.2, -2.1, -66], color: '#A5B4FC' },
    { id: 'cubesat-comms', pos: [5.4, -1.9, -67], color: '#FBBF24' },
  ];

  workshopIds.forEach((w) => {
    const mg = new THREE.Group();
    mg.position.set(w.pos[0], w.pos[1], w.pos[2]);
    const crystalMat = new THREE.MeshPhysicalMaterial({
      color: w.color,
      emissive: w.color,
      emissiveIntensity: 0.3,
      roughness: 0.16,
      metalness: 0.22,
      clearcoat: 1.0,
    });
    const monolith = new THREE.Mesh(new THREE.OctahedronGeometry(0.95, 0), crystalMat);
    monolith.scale.set(0.72, 1.45, 0.72);
    const frame = new THREE.Mesh(new THREE.TorusGeometry(1.15, 0.04, 8, 32), titaniumMat);
    frame.rotation.x = Math.PI / 3;
    mg.add(monolith, frame);
    rootGroup.add(mg);
    disposables.push(monolith.geometry, frame.geometry, crystalMat);
    registerInteractive(mg, 'workshop', w.id, 1.65, w.color);
  });

  // =========================================================
  // 7. SECTOR 04 (z = -98): CELESTIAL PLANETARY ORRERY
  // =========================================================
  const orreryGroup = new THREE.Group();
  orreryGroup.position.set(2.5, 0.2, -98);
  rootGroup.add(orreryGroup);

  const exoplanetGeo = new THREE.SphereGeometry(2.7, 48, 48);
  const exoplanetMat = new THREE.MeshStandardMaterial({
    map: planetTex,
    roughness: 0.54,
    metalness: 0.12,
  });
  const exoplanet = new THREE.Mesh(exoplanetGeo, exoplanetMat);
  orreryGroup.add(exoplanet);

  const planetRingGeo = new THREE.RingGeometry(3.4, 5.4, 72);
  const planetRingMat = new THREE.MeshStandardMaterial({
    map: ringTex,
    color: 0xbfdbfe,
    roughness: 0.42,
    metalness: 0.35,
    side: THREE.DoubleSide,
    transparent: true,
    opacity: 0.8,
  });
  const planetRing = new THREE.Mesh(planetRingGeo, planetRingMat);
  planetRing.rotation.x = Math.PI * 0.42;
  planetRing.rotation.y = 0.25;
  orreryGroup.add(planetRing);

  const moonColors = [0xe2e8f0, 0x93c5fd, 0x38bdf8];
  for (let i = 0; i < 3; i++) {
    const moon = new THREE.Mesh(
      new THREE.IcosahedronGeometry(0.32 + i * 0.08, 2),
      new THREE.MeshStandardMaterial({ color: moonColors[i], roughness: 0.38, metalness: 0.3 }),
    );
    const a = (i / 3) * Math.PI * 2;
    moon.position.set(Math.cos(a) * (4.6 + i * 0.8), (i - 1) * 0.9, Math.sin(a) * (4.6 + i * 0.8));
    orreryGroup.add(moon);
    disposables.push(moon.geometry, moon.material);
  }
  disposables.push(exoplanetGeo, exoplanetMat, planetRingGeo, planetRingMat);

  // =========================================================
  // 8. SECTOR 05 (z = -134): IIT BOMBAY LAUNCH PORTAL
  // =========================================================
  const launchGateGroup = new THREE.Group();
  launchGateGroup.position.set(0, 0.5, -134);
  rootGroup.add(launchGateGroup);

  const outerArch = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.28, 16, 8), titaniumMat);
  const gateRingMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    emissive: 0x3b82f6,
    emissiveIntensity: 0.9,
    roughness: 0.2,
    metalness: 0.72,
  });
  const innerEnergy = new THREE.Mesh(new THREE.TorusGeometry(3.7, 0.09, 12, 64), gateRingMat);
  launchGateGroup.add(outerArch, innerEnergy);

  for (let i = 0; i < 4; i++) {
    const a = (i / 4) * Math.PI * 2 + Math.PI / 4;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.6, 0.7), royalAlloyMat);
    pylon.position.set(Math.cos(a) * 4.7, Math.sin(a) * 4.7, 0);
    pylon.rotation.z = a + Math.PI / 2;
    launchGateGroup.add(pylon);
    disposables.push(pylon.geometry);
  }
  disposables.push(outerArch.geometry, innerEnergy.geometry, gateRingMat);
  registerInteractive(launchGateGroup, 'gate', 'launch-gate', 4.6, '#60A5FA');

  const update = (
    dt: number,
    elapsed: number,
    _scrollProgress: number,
    hoveredId: string | null,
    warpBoost: boolean,
    registered: boolean,
  ) => {
    const clampedDt = Math.min(dt, 0.05);

    // Gentle zero-G hover bob & spin on the 3 Hero Robotics Craft
    leftRover.position.y = -1.35 + Math.sin(elapsed * 1.4) * 0.14;
    leftRover.rotation.y = 0.52 + Math.sin(elapsed * 0.6) * 0.08;

    centerPod.position.y = -1.9 + Math.sin(elapsed * 1.7 + 1.0) * 0.16;
    centerPod.rotation.y = -0.18 + Math.sin(elapsed * 0.5) * 0.07;
    rotorBlades.forEach((b) => {
      b.rotation.z += clampedDt * 18;
    });

    rightBot.position.y = -0.95 + Math.sin(elapsed * 1.5 + 2.1) * 0.14;
    rightBot.rotation.y = -0.55 + Math.sin(elapsed * 0.65) * 0.08;

    accretionMat.uniforms.time.value = elapsed;
    blackHoleGroup.rotation.z = Math.sin(elapsed * 0.2) * 0.06;

    exoplanet.rotation.y += clampedDt * 0.14;
    orreryGroup.rotation.y = Math.sin(elapsed * 0.15) * 0.15;
    distantPlanet.rotation.y += clampedDt * 0.06;

    const targetEmissive = registered ? 2.4 : 0.9;
    gateRingMat.emissiveIntensity = THREE.MathUtils.damp(gateRingMat.emissiveIntensity, targetEmissive, 4, clampedDt);
    if (registered) {
      gateRingMat.emissive.setHex(0xfbbf24);
      gateRingMat.color.setHex(0xfde68a);
    }
    launchGateGroup.rotation.z += clampedDt * (registered ? 0.55 : 0.12);

    for (let i = 0; i < interactiveTargets.length; i++) {
      const target = interactiveTargets[i];
      const isHovered = hoveredId === target.id;
      const desiredScale = isHovered ? 1.12 : 1.0;
      target.baseScale = THREE.MathUtils.damp(target.baseScale, desiredScale, 10, clampedDt);

      // Keep hero craft transforms clean, spin arena/workshop monuments
      if (target.visualGroup.parent !== heroCraftGroup && (target.type === 'arena' || target.type === 'workshop')) {
        target.visualGroup.scale.setScalar(target.baseScale);
        target.visualGroup.rotation.y += clampedDt * (isHovered ? 1.25 : 0.38);
        target.visualGroup.position.y += Math.sin(elapsed * 1.6 + i * 1.3) * 0.002;
      }

      const ringMat = target.ringMesh.material as THREE.MeshBasicMaterial;
      ringMat.opacity = THREE.MathUtils.damp(ringMat.opacity, isHovered ? 0.85 : 0.22, 10, clampedDt);
      target.ringMesh.rotation.z += clampedDt * (isHovered ? 1.8 : 0.35);
    }

    const driftSpeed = warpBoost ? 14.0 : 1.1;
    starLayers.forEach((pts, layerIdx) => {
      const posAttr = pts.geometry.attributes.position as THREE.BufferAttribute;
      const arr = posAttr.array as Float32Array;
      const speed = driftSpeed * (layerIdx + 1) * 0.45 * clampedDt;
      for (let i = 0; i < arr.length; i += 3) {
        arr[i + 2] += speed;
        if (arr[i + 2] > 32) {
          arr[i + 2] = -175;
        }
      }
      posAttr.needsUpdate = true;
    });
  };

  const dispose = () => {
    disposables.forEach((d) => d.dispose());
  };

  return {
    rootGroup,
    starLayers,
    milkyWayBand,
    asteroidField,
    heroCraftGroup,
    accretionMat,
    blackHoleGroup,
    orreryGroup,
    exoplanet,
    launchGateGroup,
    gateRingMat,
    interactiveTargets,
    update,
    dispose,
  };
}
