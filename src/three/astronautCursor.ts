import * as THREE from 'three';

export interface AstronautRig {
  group: THREE.Group;
  headGroup: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftEye: THREE.Mesh;
  rightEye: THREE.Mesh;
  update: (
    dt: number,
    elapsed: number,
    targetWorldPos: THREE.Vector3,
    isHoveringInteractive: boolean,
    triggerCelebrate: boolean,
  ) => void;
  dispose: () => void;
}

const _vel = new THREE.Vector3();
const _prevPos = new THREE.Vector3();

export function createMiniAstronaut(): AstronautRig {
  const group = new THREE.Group();
  group.name = 'MiniAstronautCursor';

  // Pure clean matte-ceramic white & subtle cool silver palette (zero neon/emissive)
  const suitMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.32,
    metalness: 0.04,
  });

  const trimSilverMat = new THREE.MeshStandardMaterial({
    color: 0xd8e0ec,
    roughness: 0.35,
    metalness: 0.45,
  });

  const jointMat = new THREE.MeshStandardMaterial({
    color: 0x94a3b8,
    roughness: 0.55,
    metalness: 0.2,
  });

  const visorMat = new THREE.MeshPhysicalMaterial({
    color: 0x101c3d,
    roughness: 0.12,
    metalness: 0.25,
    clearcoat: 0.85,
    clearcoatRoughness: 0.08,
  });

  const eyeMat = new THREE.MeshBasicMaterial({
    color: 0xf8fafc,
    toneMapped: false,
  });

  // 1. Head Group (clean white ceramic helmet)
  const headGroup = new THREE.Group();
  headGroup.position.set(0, 0.34, 0);
  group.add(headGroup);

  const helmetMesh = new THREE.Mesh(new THREE.SphereGeometry(0.27, 28, 24), suitMat);
  headGroup.add(helmetMesh);

  // Dark sapphire visor dome
  const visorDome = new THREE.Mesh(new THREE.SphereGeometry(0.21, 24, 20), visorMat);
  visorDome.scale.set(1.06, 0.86, 0.62);
  visorDome.position.set(0, 0.01, 0.145);
  headGroup.add(visorDome);

  // Matte silver-white visor rim
  const visorRim = new THREE.Mesh(new THREE.TorusGeometry(0.205, 0.015, 10, 28), trimSilverMat);
  visorRim.scale.set(1.04, 0.84, 1);
  visorRim.position.set(0, 0.01, 0.21);
  headGroup.add(visorRim);

  // Crisp white eyes
  const eyeGeo = new THREE.CapsuleGeometry(0.02, 0.03, 6, 12);
  const leftEye = new THREE.Mesh(eyeGeo, eyeMat);
  leftEye.position.set(-0.07, 0.02, 0.272);
  headGroup.add(leftEye);

  const rightEye = new THREE.Mesh(eyeGeo, eyeMat);
  rightEye.position.set(0.07, 0.02, 0.272);
  headGroup.add(rightEye);

  // Ear comms pods
  const earGeo = new THREE.CylinderGeometry(0.064, 0.064, 0.044, 16);
  const leftEar = new THREE.Mesh(earGeo, trimSilverMat);
  leftEar.rotation.z = Math.PI / 2;
  leftEar.position.set(-0.275, 0.0, 0);
  headGroup.add(leftEar);

  const rightEar = new THREE.Mesh(earGeo, trimSilverMat);
  rightEar.rotation.z = Math.PI / 2;
  rightEar.position.set(0.275, 0.0, 0);
  headGroup.add(rightEar);

  // Clean white-silver antenna (no neon emissive tip)
  const antennaStem = new THREE.Mesh(new THREE.CylinderGeometry(0.011, 0.016, 0.13, 10), trimSilverMat);
  antennaStem.position.set(0.08, 0.295, -0.02);
  antennaStem.rotation.z = -0.2;
  headGroup.add(antennaStem);

  const antennaTip = new THREE.Mesh(new THREE.SphereGeometry(0.026, 12, 12), suitMat);
  antennaTip.position.set(0.095, 0.365, -0.02);
  headGroup.add(antennaTip);

  // 2. Collar & White Spacesuit Torso
  const collar = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.022, 10, 24), trimSilverMat);
  collar.rotation.x = Math.PI / 2;
  collar.position.set(0, 0.12, 0);
  group.add(collar);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.18, 0.18, 12, 20), suitMat);
  torso.position.set(0, -0.03, 0);
  group.add(torso);

  const chestBox = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.13, 0.055), trimSilverMat);
  chestBox.position.set(0, -0.01, 0.165);
  group.add(chestBox);

  const chestStripe = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.016, 0.012), jointMat);
  chestStripe.position.set(0, 0.0, 0.196);
  group.add(chestStripe);

  // 3. White Dual-Tank Jetpack (clean metallic nozzles, zero neon flame/trail)
  const jetpackGroup = new THREE.Group();
  jetpackGroup.position.set(0, -0.02, -0.19);
  group.add(jetpackGroup);

  const packBody = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.24, 0.12), trimSilverMat);
  jetpackGroup.add(packBody);

  const tankGeo = new THREE.CapsuleGeometry(0.052, 0.15, 8, 14);
  const leftTank = new THREE.Mesh(tankGeo, suitMat);
  leftTank.position.set(-0.075, 0.01, -0.04);
  jetpackGroup.add(leftTank);

  const rightTank = new THREE.Mesh(tankGeo, suitMat);
  rightTank.position.set(0.075, 0.01, -0.04);
  jetpackGroup.add(rightTank);

  const nozzleGeo = new THREE.CylinderGeometry(0.025, 0.04, 0.06, 12);
  const leftNozzle = new THREE.Mesh(nozzleGeo, jointMat);
  leftNozzle.position.set(-0.075, -0.13, -0.03);
  jetpackGroup.add(leftNozzle);

  const rightNozzle = new THREE.Mesh(nozzleGeo, jointMat);
  rightNozzle.position.set(0.075, -0.13, -0.03);
  jetpackGroup.add(rightNozzle);

  // 4. Articulated White Arms & Legs
  const buildLimb = (radius: number, len: number, tipColor: number) => {
    const limb = new THREE.Group();
    const upper = new THREE.Mesh(new THREE.CapsuleGeometry(radius, len, 8, 12), suitMat);
    upper.position.set(0, -len * 0.5 - radius * 0.4, 0);
    limb.add(upper);

    const tip = new THREE.Mesh(
      new THREE.SphereGeometry(radius * 1.15, 12, 12),
      new THREE.MeshStandardMaterial({ color: tipColor, roughness: 0.38, metalness: 0.25 }),
    );
    tip.position.set(0, -len - radius * 0.7, 0);
    limb.add(tip);
    return limb;
  };

  const leftArm = buildLimb(0.052, 0.14, 0xd8e0ec);
  leftArm.position.set(-0.21, 0.06, 0.02);
  leftArm.rotation.z = 0.45;
  group.add(leftArm);

  const rightArm = buildLimb(0.052, 0.14, 0xd8e0ec);
  rightArm.position.set(0.21, 0.06, 0.02);
  rightArm.rotation.z = -0.45;
  group.add(rightArm);

  const leftLeg = buildLimb(0.062, 0.15, 0xcbd5e1);
  leftLeg.position.set(-0.095, -0.2, 0);
  group.add(leftLeg);

  const rightLeg = buildLimb(0.062, 0.15, 0xcbd5e1);
  rightLeg.position.set(0.095, -0.2, 0);
  group.add(rightLeg);

  let initialized = false;
  let celebrateSpin = 0;

  const update = (
    dt: number,
    elapsed: number,
    targetWorldPos: THREE.Vector3,
    isHoveringInteractive: boolean,
    triggerCelebrate: boolean,
  ) => {
    const clampedDt = Math.min(dt, 0.05);

    if (!initialized) {
      group.position.copy(targetWorldPos);
      _prevPos.copy(targetWorldPos);
      initialized = true;
    }

    if (triggerCelebrate) {
      celebrateSpin = Math.PI * 2;
    }

    const followLambda = 13;
    group.position.x = THREE.MathUtils.damp(group.position.x, targetWorldPos.x, followLambda, clampedDt);
    group.position.y = THREE.MathUtils.damp(group.position.y, targetWorldPos.y, followLambda, clampedDt);
    group.position.z = THREE.MathUtils.damp(group.position.z, targetWorldPos.z, followLambda, clampedDt);
    group.position.y += Math.sin(elapsed * 3.1) * 0.0025;

    _vel.subVectors(group.position, _prevPos).divideScalar(Math.max(clampedDt, 0.001));
    _prevPos.copy(group.position);

    const speed = _vel.length();
    const targetRoll = THREE.MathUtils.clamp(-_vel.x * 0.06, -0.55, 0.55);
    const targetPitch = THREE.MathUtils.clamp(_vel.y * 0.05 + 0.12, -0.4, 0.45);
    const targetYaw = THREE.MathUtils.clamp(_vel.x * 0.04, -0.45, 0.45);

    if (celebrateSpin > 0.01) {
      const step = Math.min(celebrateSpin, clampedDt * 12);
      celebrateSpin -= step;
      group.rotation.y += step;
    } else {
      group.rotation.y = THREE.MathUtils.damp(group.rotation.y, targetYaw, 8, clampedDt);
    }

    group.rotation.z = THREE.MathUtils.damp(group.rotation.z, targetRoll, 9, clampedDt);
    group.rotation.x = THREE.MathUtils.damp(group.rotation.x, targetPitch, 9, clampedDt);

    headGroup.rotation.z = Math.sin(elapsed * 1.8) * 0.06;
    headGroup.rotation.y = THREE.MathUtils.damp(
      headGroup.rotation.y,
      isHoveringInteractive ? Math.sin(elapsed * 5) * 0.16 : 0,
      8,
      clampedDt,
    );

    const blinkCycle = elapsed % 3.6;
    const eyeScaleY = blinkCycle > 3.45 ? 0.15 : 1.0;
    leftEye.scale.y = THREE.MathUtils.damp(leftEye.scale.y, eyeScaleY, 22, clampedDt);
    rightEye.scale.y = leftEye.scale.y;

    const kick = Math.sin(elapsed * 4.2 + speed * 0.1) * 0.22;
    leftLeg.rotation.x = 0.2 + kick;
    rightLeg.rotation.x = 0.2 - kick;
    leftArm.rotation.x = -kick * 0.6;

    if (isHoveringInteractive) {
      rightArm.rotation.z = THREE.MathUtils.damp(
        rightArm.rotation.z,
        -2.35 + Math.sin(elapsed * 14) * 0.35,
        12,
        clampedDt,
      );
    } else {
      rightArm.rotation.z = THREE.MathUtils.damp(rightArm.rotation.z, -0.45 - Math.sin(elapsed * 2.5) * 0.1, 8, clampedDt);
    }
  };

  const dispose = () => {
    group.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        obj.geometry.dispose();
        if (Array.isArray(obj.material)) obj.material.forEach((m) => m.dispose());
        else obj.material.dispose();
      }
    });
  };

  return {
    group,
    headGroup,
    leftArm,
    rightArm,
    leftLeg,
    rightLeg,
    leftEye,
    rightEye,
    update,
    dispose,
  };
}
