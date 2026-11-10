import * as THREE from 'three';
import type { LandmarkType } from '../../utils/onlinePlaceService';

export interface LandmarkBuildResult {
  group: THREE.Group;
  animatedElements?: {
    openHand?: THREE.Mesh;
    spotlightBeam?: THREE.Group;
    water?: THREE.Mesh;
    clouds?: THREE.Group;
  };
}

export function buildLandmarkModel(
  type: LandmarkType,
  goldGlow: number,
  _cyanGlow: number,
  isDark: boolean
): LandmarkBuildResult {
  const group = new THREE.Group();
  const animated: LandmarkBuildResult['animatedElements'] = {};

  // =========================================================================
  // 1. CHANDIGARH: The Open Hand Monument (La Main Ouverte) & Sukhna Lake
  // =========================================================================
  if (type === 'chandigarh_open_hand') {
    // A) Architectural Concrete Plaza (Le Corbusier's Capitol Complex)
    const plazaGeo = new THREE.BoxGeometry(2.4, 0.1, 2.0);
    const plazaMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x334155 : 0x94a3b8,
      roughness: 0.85,
      metalness: 0.1,
    });
    const plaza = new THREE.Mesh(plazaGeo, plazaMat);
    plaza.position.set(-0.2, 0.05, 0.2);
    group.add(plaza);

    // Contemplation Trench (Sunken Architectural Trench)
    const trenchGeo = new THREE.BoxGeometry(1.2, 0.08, 0.8);
    const trenchMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e293b : 0x64748b,
      roughness: 0.9,
    });
    const trench = new THREE.Mesh(trenchGeo, trenchMat);
    trench.position.set(-0.2, 0.12, 0.2);
    group.add(trench);

    // B) Open Hand Monument Steel Pylon Shaft
    const pylonGeo = new THREE.CylinderGeometry(0.045, 0.055, 0.85, 24);
    const pylonMat = new THREE.MeshStandardMaterial({
      color: 0xcbd5e1,
      metalness: 0.9,
      roughness: 0.2,
    });
    const pylon = new THREE.Mesh(pylonGeo, pylonMat);
    pylon.position.set(-0.2, 0.55, 0.2);
    group.add(pylon);

    // C) The Iconic Open Hand Silhouette (Le Corbusier's Masterpiece)
    const handShape = new THREE.Shape();
    // Base of palm
    handShape.moveTo(-0.12, 0);
    handShape.lineTo(-0.16, 0.22);
    // Thumb curving out and up
    handShape.quadraticCurveTo(-0.48, 0.32, -0.52, 0.58);
    handShape.quadraticCurveTo(-0.5, 0.72, -0.38, 0.72);
    handShape.quadraticCurveTo(-0.3, 0.58, -0.18, 0.52);
    // Index finger
    handShape.lineTo(-0.2, 1.15);
    handShape.quadraticCurveTo(-0.16, 1.25, -0.09, 1.25);
    handShape.quadraticCurveTo(-0.04, 1.25, -0.03, 1.05);
    // Middle finger (highest peak)
    handShape.lineTo(-0.02, 1.35);
    handShape.quadraticCurveTo(0.04, 1.45, 0.1, 1.35);
    handShape.lineTo(0.1, 1.02);
    // Ring finger
    handShape.lineTo(0.12, 1.22);
    handShape.quadraticCurveTo(0.18, 1.3, 0.24, 1.2);
    handShape.lineTo(0.24, 0.92);
    // Little finger
    handShape.lineTo(0.27, 0.98);
    handShape.quadraticCurveTo(0.36, 1.02, 0.4, 0.88);
    handShape.quadraticCurveTo(0.42, 0.76, 0.32, 0.68);
    // Outer palm edge sloping down to base
    handShape.quadraticCurveTo(0.2, 0.35, 0.14, 0);
    handShape.closePath();

    const extrudeSettings = {
      depth: 0.08,
      bevelEnabled: true,
      bevelSegments: 3,
      steps: 1,
      bevelSize: 0.02,
      bevelThickness: 0.02,
    };
    const handGeo = new THREE.ExtrudeGeometry(handShape, extrudeSettings);
    handGeo.center(); // Center rotation origin
    const handMat = new THREE.MeshStandardMaterial({
      color: 0xf1f5f9,
      metalness: 0.85,
      roughness: 0.25,
    });
    const openHandMesh = new THREE.Mesh(handGeo, handMat);
    openHandMesh.scale.set(0.65, 0.65, 0.65);
    openHandMesh.position.set(-0.2, 1.35, 0.2);
    group.add(openHandMesh);
    animated.openHand = openHandMesh;

    // D) Sukhna Lake Basin (Curved Crescent Blue Water Basin)
    const lakeGeo = new THREE.PlaneGeometry(1.6, 1.2, 24, 24);
    lakeGeo.rotateX(-Math.PI / 2);
    const lakeMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      metalness: 0.8,
      roughness: 0.1,
      transparent: true,
      opacity: 0.85,
    });
    const lakeMesh = new THREE.Mesh(lakeGeo, lakeMat);
    lakeMesh.position.set(1.0, 0.08, -0.3);
    group.add(lakeMesh);
    animated.water = lakeMesh;

    // E) Shivalik Foothills Mountain Backdrop (Rising in the North)
    const hillGeo = new THREE.ConeGeometry(1.2, 0.7, 16);
    hillGeo.scale(1.8, 1, 0.7);
    const hillMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x1e3a2f : 0x2d5a44,
      roughness: 0.8,
      flatShading: true,
    });
    const hill1 = new THREE.Mesh(hillGeo, hillMat);
    hill1.position.set(0.5, 0.35, -1.2);
    const hill2 = new THREE.Mesh(hillGeo, hillMat);
    hill2.scale.set(1.4, 0.8, 0.6);
    hill2.position.set(-1.1, 0.28, -1.3);
    group.add(hill1, hill2);

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 2. HIMALAYAS / MANALI / LADAKH: Mount Everest Alpine Horn Massif
  // =========================================================================
  if (type === 'himalayas_everest') {
    // Everest Pyramidal Horn (Sharp faceted peak)
    const peakGeo = new THREE.ConeGeometry(0.85, 1.75, 4); // 4-sided pyramid for Everest horn!
    peakGeo.rotateY(Math.PI / 4);
    const peakMat = new THREE.MeshStandardMaterial({
      color: 0xf8fafc,
      roughness: 0.4,
      metalness: 0.1,
      flatShading: true,
    });
    const mainPeak = new THREE.Mesh(peakGeo, peakMat);
    mainPeak.position.set(0, 0.88, 0);
    group.add(mainPeak);

    // Lhotse / Nuptse Ridge Shoulder
    const shoulderGeo = new THREE.ConeGeometry(0.7, 1.25, 4);
    shoulderGeo.rotateY(Math.PI / 6);
    const shoulderMat = new THREE.MeshStandardMaterial({
      color: 0x94a3b8,
      roughness: 0.6,
      metalness: 0.2,
      flatShading: true,
    });
    const shoulder1 = new THREE.Mesh(shoulderGeo, shoulderMat);
    shoulder1.position.set(0.85, 0.62, 0.2);
    const shoulder2 = new THREE.Mesh(shoulderGeo, shoulderMat);
    shoulder2.scale.set(0.8, 0.8, 0.8);
    shoulder2.position.set(-0.8, 0.5, -0.3);
    group.add(shoulder1, shoulder2);

    // Cirque Glaciers and Lower Scree
    const glacierGeo = new THREE.CylinderGeometry(1.6, 1.9, 0.3, 16);
    const glacierMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x334155 : 0x64748b,
      roughness: 0.7,
      flatShading: true,
    });
    const glacier = new THREE.Mesh(glacierGeo, glacierMat);
    glacier.position.y = 0.15;
    group.add(glacier);

    // Floating Low-Poly Alpine Clouds
    const cloudCluster = new THREE.Group();
    const cloudGeo = new THREE.DodecahedronGeometry(0.2, 1);
    const cloudMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      roughness: 0.8,
      transparent: true,
      opacity: 0.8,
    });
    for (let i = 0; i < 5; i++) {
      const puff = new THREE.Mesh(cloudGeo, cloudMat);
      const angle = (i / 5) * Math.PI * 2;
      puff.position.set(Math.cos(angle) * 1.3, 0.9 + (i % 2) * 0.2, Math.sin(angle) * 1.3);
      cloudCluster.add(puff);
    }
    group.add(cloudCluster);
    animated.clouds = cloudCluster;

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 3. GOA: Fort Aguada Lighthouse & Coastal Bay
  // =========================================================================
  if (type === 'goa_lighthouse') {
    // Rocky Headland
    const headlandGeo = new THREE.CylinderGeometry(1.1, 1.4, 0.4, 16);
    const headlandMat = new THREE.MeshStandardMaterial({
      color: isDark ? 0x475569 : 0x78716c,
      roughness: 0.8,
      flatShading: true,
    });
    const headland = new THREE.Mesh(headlandGeo, headlandMat);
    headland.position.set(-0.4, 0.2, -0.2);
    group.add(headland);

    // Lighthouse Tower (White & Red Banded)
    const towerGeo = new THREE.CylinderGeometry(0.14, 0.2, 1.1, 16);
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.3 });
    const tower = new THREE.Mesh(towerGeo, towerMat);
    tower.position.set(-0.4, 0.95, -0.2);
    group.add(tower);

    // Red Stripe Ring
    const stripeGeo = new THREE.CylinderGeometry(0.165, 0.175, 0.25, 16);
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.3 });
    const stripe = new THREE.Mesh(stripeGeo, stripeMat);
    stripe.position.set(-0.4, 0.95, -0.2);
    group.add(stripe);

    // Balcony & Lantern Room
    const lanternGeo = new THREE.CylinderGeometry(0.12, 0.14, 0.2, 12);
    const lanternMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.2 });
    const lantern = new THREE.Mesh(lanternGeo, lanternMat);
    lantern.position.set(-0.4, 1.55, -0.2);
    group.add(lantern);

    // Rotating Spotlight Beam
    const beamGroup = new THREE.Group();
    beamGroup.position.set(-0.4, 1.55, -0.2);
    const coneBeamGeo = new THREE.ConeGeometry(0.5, 2.2, 16, 1, true);
    coneBeamGeo.rotateX(-Math.PI / 2);
    coneBeamGeo.translate(0, 0, 1.1);
    const beamMat = new THREE.MeshBasicMaterial({
      color: 0xfef08a,
      transparent: true,
      opacity: 0.45,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
    });
    const beam1 = new THREE.Mesh(coneBeamGeo, beamMat);
    beamGroup.add(beam1);
    group.add(beamGroup);
    animated.spotlightBeam = beamGroup;

    // Ocean Water Plane with Wave Rings
    const oceanGeo = new THREE.CircleGeometry(1.8, 32);
    oceanGeo.rotateX(-Math.PI / 2);
    const oceanMat = new THREE.MeshStandardMaterial({
      color: 0x0284c7,
      roughness: 0.1,
      metalness: 0.8,
      transparent: true,
      opacity: 0.75,
    });
    const ocean = new THREE.Mesh(oceanGeo, oceanMat);
    ocean.position.y = 0.05;
    group.add(ocean);
    animated.water = ocean;

    // Golden Beach Sand Arc
    const sandGeo = new THREE.RingGeometry(0.8, 1.25, 16, 1, 0, Math.PI);
    sandGeo.rotateX(-Math.PI / 2);
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xfde047, roughness: 0.9 });
    const sand = new THREE.Mesh(sandGeo, sandMat);
    sand.position.set(0.3, 0.06, 0.2);
    group.add(sand);

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 4. JAIPUR: Amber Citadel & Hawa Mahal Palace Facade
  // =========================================================================
  if (type === 'jaipur_palace') {
    // Sandstone Plinth
    const plinthGeo = new THREE.BoxGeometry(2.0, 0.2, 1.6);
    const sandstoneMat = new THREE.MeshStandardMaterial({
      color: 0xf97316,
      roughness: 0.7,
      metalness: 0.1,
    });
    const plinth = new THREE.Mesh(plinthGeo, sandstoneMat);
    plinth.position.y = 0.1;
    group.add(plinth);

    // Multi-tiered Palace Facade (Hawa Mahal Style)
    for (let tier = 0; tier < 4; tier++) {
      const width = 1.4 - tier * 0.28;
      const height = 0.32;
      const depth = 0.45 - tier * 0.08;
      const tierGeo = new THREE.BoxGeometry(width, height, depth);
      const tierMesh = new THREE.Mesh(tierGeo, sandstoneMat);
      tierMesh.position.set(0, 0.25 + tier * 0.32, -0.15 + tier * 0.05);
      group.add(tierMesh);

      // Symmetrical Arched Domes (Chhatris)
      const domeGeo = new THREE.SphereGeometry(0.08, 12, 12, 0, Math.PI * 2, 0, Math.PI / 2);
      const domeMat = new THREE.MeshStandardMaterial({ color: goldGlow, metalness: 0.8, roughness: 0.2 });
      const domeLeft = new THREE.Mesh(domeGeo, domeMat);
      domeLeft.position.set(-width / 2 + 0.06, 0.42 + tier * 0.32, -0.15 + tier * 0.05);
      const domeRight = new THREE.Mesh(domeGeo, domeMat);
      domeRight.position.set(width / 2 - 0.06, 0.42 + tier * 0.32, -0.15 + tier * 0.05);
      group.add(domeLeft, domeRight);
    }

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 5. AGRA: Taj Mahal Marble Monument
  // =========================================================================
  if (type === 'agra_taj') {
    const marbleMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.2, metalness: 0.1 });

    // Raised Marble Plinth
    const plinth = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.15, 1.6), marbleMat);
    plinth.position.y = 0.08;
    group.add(plinth);

    // Central Mausoleum Cube
    const cube = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.65, 0.8), marbleMat);
    cube.position.y = 0.48;
    group.add(cube);

    // Grand Central Marble Onion Dome
    const domeGeo = new THREE.SphereGeometry(0.3, 24, 24);
    domeGeo.scale(1, 1.35, 1);
    const dome = new THREE.Mesh(domeGeo, marbleMat);
    dome.position.y = 1.05;
    group.add(dome);

    // 4 Corner Minarets
    const minaretGeo = new THREE.CylinderGeometry(0.035, 0.045, 1.1, 16);
    const corners = [
      [-0.65, -0.65],
      [0.65, -0.65],
      [-0.65, 0.65],
      [0.65, 0.65],
    ];
    corners.forEach(([cx, cz]) => {
      const minaret = new THREE.Mesh(minaretGeo, marbleMat);
      minaret.position.set(cx, 0.65, cz);
      group.add(minaret);
    });

    // Reflecting Pool
    const poolGeo = new THREE.PlaneGeometry(0.5, 1.4);
    poolGeo.rotateX(-Math.PI / 2);
    const poolMat = new THREE.MeshStandardMaterial({ color: 0x0284c7, metalness: 0.9, roughness: 0.1 });
    const pool = new THREE.Mesh(poolGeo, poolMat);
    pool.position.set(0, 0.16, 0.9);
    group.add(pool);

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 6. PARIS: Eiffel Tower
  // =========================================================================
  if (type === 'paris_eiffel') {
    const ironMat = new THREE.MeshStandardMaterial({
      color: 0x78716c,
      metalness: 0.85,
      roughness: 0.3,
    });

    // Base Arches
    const baseGeo = new THREE.CylinderGeometry(0.4, 0.75, 0.6, 4, 1, true);
    baseGeo.rotateY(Math.PI / 4);
    const base = new THREE.Mesh(baseGeo, ironMat);
    base.position.y = 0.3;
    group.add(base);

    // Middle Tier & Top Spire
    const spireGeo = new THREE.ConeGeometry(0.12, 1.4, 4);
    spireGeo.rotateY(Math.PI / 4);
    const spire = new THREE.Mesh(spireGeo, ironMat);
    spire.position.y = 1.25;
    group.add(spire);

    // High Spire Needle
    const needleGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.4, 8);
    const needleMat = new THREE.MeshStandardMaterial({ color: goldGlow, metalness: 0.9 });
    const needle = new THREE.Mesh(needleGeo, needleMat);
    needle.position.y = 2.05;
    group.add(needle);

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 7. DUBAI: Burj Tower
  // =========================================================================
  if (type === 'dubai_burj') {
    const glassMat = new THREE.MeshStandardMaterial({
      color: 0x38bdf8,
      metalness: 0.9,
      roughness: 0.15,
      transparent: true,
      opacity: 0.85,
    });

    for (let step = 0; step < 5; step++) {
      const radius = 0.35 - step * 0.06;
      const height = 0.42;
      const tierGeo = new THREE.CylinderGeometry(radius * 0.75, radius, height, 6);
      const tier = new THREE.Mesh(tierGeo, glassMat);
      tier.position.y = 0.21 + step * 0.4;
      group.add(tier);
    }

    const spireGeo = new THREE.CylinderGeometry(0.01, 0.05, 0.5, 8);
    const spireMat = new THREE.MeshStandardMaterial({ color: 0xffffff, metalness: 0.9 });
    const spire = new THREE.Mesh(spireGeo, spireMat);
    spire.position.y = 2.4;
    group.add(spire);

    return { group, animatedElements: animated };
  }

  // =========================================================================
  // 8. DEFAULT / GENERIC: Beautiful Multifaceted Terrain Relief
  // =========================================================================
  const reliefGeo = new THREE.CylinderGeometry(1.4, 1.7, 0.5, 32);
  const reliefMat = new THREE.MeshStandardMaterial({
    color: isDark ? 0x334155 : 0x64748b,
    roughness: 0.7,
    flatShading: true,
  });
  const relief = new THREE.Mesh(reliefGeo, reliefMat);
  relief.position.y = 0.25;
  group.add(relief);

  return { group, animatedElements: animated };
}
