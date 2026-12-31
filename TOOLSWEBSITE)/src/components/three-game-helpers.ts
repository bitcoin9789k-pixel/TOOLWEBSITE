import * as THREE from "three";

export function metallicMaterial(color: string | number, roughness = 0.24, metalness = 0.82) {
  return new THREE.MeshPhysicalMaterial({
    color,
    metalness,
    roughness,
    clearcoat: 0.75,
    clearcoatRoughness: 0.18,
    envMapIntensity: 1.2,
  });
}

export function neonMaterial(color: string | number, intensity = 2.4, opacity = 1) {
  return new THREE.MeshStandardMaterial({
    color,
    emissive: color,
    emissiveIntensity: intensity,
    roughness: 0.22,
    metalness: 0.35,
    transparent: opacity < 1,
    opacity,
  });
}

export function makeRoadTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 1024;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#090d1d";
  ctx.fillRect(0, 0, 512, 1024);

  for (let i = 0; i < 1600; i++) {
    const x = (i * 73) % 512;
    const y = (i * 197) % 1024;
    const brightness = 20 + (i % 18);
    ctx.fillStyle = `rgba(${brightness + 12},${brightness + 18},${brightness + 38},0.25)`;
    ctx.fillRect(x, y, 2 + (i % 4), 2 + (i % 7));
  }

  ctx.fillStyle = "rgba(34,211,238,0.55)";
  ctx.fillRect(8, 0, 6, 1024);
  ctx.fillStyle = "rgba(236,72,153,0.55)";
  ctx.fillRect(498, 0, 6, 1024);

  for (const laneX of [171, 341]) {
    ctx.fillStyle = "rgba(125,211,252,0.55)";
    for (let y = 20; y < 1024; y += 128) ctx.fillRect(laneX, y, 4, 62);
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(1, 9);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 8;
  return texture;
}

export function makeBuildingWindowTexture(accent: string): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 256;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#0e152c";
  ctx.fillRect(0, 0, 256, 512);
  ctx.fillStyle = "#1c2648";
  for (let x = 0; x < 256; x += 64) ctx.fillRect(x, 0, 5, 512);
  for (let y = 0; y < 512; y += 64) ctx.fillRect(0, y, 256, 5);

  for (let row = 0; row < 15; row++) {
    for (let col = 0; col < 6; col++) {
      const on = (row * 13 + col * 7) % 5 !== 0;
      if (!on) continue;
      ctx.fillStyle = (row + col) % 4 === 0 ? accent : (row + col) % 3 === 0 ? "#38bdf8" : "#fde68a";
      ctx.globalAlpha = 0.45 + ((row * 3 + col) % 5) * 0.11;
      ctx.fillRect(14 + col * 40, 16 + row * 33, 22, 16);
    }
  }
  ctx.globalAlpha = 1;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makePlanetTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 256;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, "#312e81");
  gradient.addColorStop(0.3, "#6d28d9");
  gradient.addColorStop(0.52, "#0ea5e9");
  gradient.addColorStop(0.75, "#4c1d95");
  gradient.addColorStop(1, "#1e1b4b");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 512, 256);
  for (let i = 0; i < 32; i++) {
    ctx.strokeStyle = i % 2 === 0 ? "rgba(255,255,255,0.16)" : "rgba(34,211,238,0.22)";
    ctx.lineWidth = 2 + (i % 6);
    ctx.beginPath();
    const y = 12 + i * 7.5;
    ctx.moveTo(0, y);
    ctx.bezierCurveTo(170, y + Math.sin(i) * 16, 340, y - Math.cos(i) * 14, 512, y + Math.sin(i * 2) * 9);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makeIslandTopTexture(): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#164a45";
  ctx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 1100; i++) {
    const x = (i * 131) % 512;
    const y = (i * 257) % 512;
    ctx.fillStyle = i % 4 === 0 ? "rgba(52,211,153,0.18)" : i % 4 === 1 ? "rgba(6,78,59,0.28)" : "rgba(15,23,42,0.16)";
    ctx.beginPath();
    ctx.arc(x, y, 3 + (i % 7), 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(110,231,183,0.12)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(0, 256);
  ctx.bezierCurveTo(140, 210, 310, 310, 512, 250);
  ctx.stroke();
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function makeArenaFloorTexture(accent = "#38bdf8"): THREE.CanvasTexture {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 512;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#12182e";
  ctx.fillRect(0, 0, 512, 512);
  ctx.translate(256, 256);
  for (let r = 48; r <= 236; r += 48) {
    ctx.strokeStyle = r % 96 === 0 ? accent : "rgba(148,163,184,0.35)";
    ctx.lineWidth = r % 96 === 0 ? 4 : 2;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  }
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    ctx.strokeStyle = "rgba(148,163,184,0.28)";
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(Math.cos(angle) * 42, Math.sin(angle) * 42); ctx.lineTo(Math.cos(angle) * 244, Math.sin(angle) * 244); ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

export function addGameLighting(scene: THREE.Scene, accent: string, bright = false) {
  const hemi = new THREE.HemisphereLight("#a5b4fc", "#111330", bright ? 0.95 : 0.7);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight("#eef2ff", bright ? 1.85 : 1.45);
  sun.position.set(8, 14, 9);
  sun.castShadow = true;
  sun.shadow.mapSize.width = 1024;
  sun.shadow.mapSize.height = 1024;
  sun.shadow.camera.near = 0.5;
  sun.shadow.camera.far = 60;
  sun.shadow.camera.left = -18;
  sun.shadow.camera.right = 18;
  sun.shadow.camera.top = 18;
  sun.shadow.camera.bottom = -18;
  sun.shadow.bias = -0.0004;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(accent, 1.75);
  rim.position.set(-10, 7, -9);
  scene.add(rim);
  return { sun, rim };
}

export function createCloudCluster(color = "#b4c6ff", opacity = 0.24) {
  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial({ color, transparent: true, opacity, roughness: 1, depthWrite: false });
  for (let i = 0; i < 5; i++) {
    const puff = new THREE.Mesh(new THREE.IcosahedronGeometry(1.2 + (i % 3) * 0.55, 1), mat);
    puff.position.set((i - 2) * 1.4, (i % 2) * 0.45, (i % 3 - 1) * 0.65);
    puff.scale.set(1.3, 0.55, 0.8);
    group.add(puff);
  }
  return group;
}

export function createDetailedCar(accent = "#ec4899") {
  const car = new THREE.Group();
  const bodyMat = new THREE.MeshPhysicalMaterial({ color: "#090916", metalness: 0.72, roughness: 0.24, clearcoat: 0.85, clearcoatRoughness: 0.14, envMapIntensity: 0.55 });
  const panelMat = new THREE.MeshPhysicalMaterial({ color: "#1e1b3a", metalness: 0.82, roughness: 0.19, clearcoat: 0.9 });
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#06243b", emissive: "#0891b2", emissiveIntensity: 0.42, metalness: 0.45, roughness: 0.06, clearcoat: 1 });

  // Sculpted supercar side profile extruded across the chassis width.
  const silhouette = new THREE.Shape();
  silhouette.moveTo(-1.92, 0.24);
  silhouette.lineTo(-1.8, 0.58);
  silhouette.lineTo(-0.95, 0.78);
  silhouette.lineTo(-0.35, 1.08);
  silhouette.lineTo(0.75, 1.06);
  silhouette.lineTo(1.45, 0.76);
  silhouette.lineTo(1.9, 0.52);
  silhouette.lineTo(1.85, 0.22);
  silhouette.closePath();
  const bodyGeo = new THREE.ExtrudeGeometry(silhouette, {
    depth: 1.64,
    bevelEnabled: true,
    bevelThickness: 0.12,
    bevelSize: 0.08,
    bevelSegments: 2,
  });
  bodyGeo.translate(0, 0, -0.82);
  bodyGeo.rotateY(Math.PI / 2);
  const chassis = new THREE.Mesh(bodyGeo, bodyMat);
  chassis.castShadow = true;
  car.add(chassis);

  const canopy = new THREE.Mesh(new THREE.BoxGeometry(1.24, 0.34, 1.35), glassMat);
  canopy.position.set(0, 0.94, -0.05);
  canopy.rotation.x = -0.08;
  car.add(canopy);
  const roofFin = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.14, 1.15), panelMat);
  roofFin.position.set(0, 1.15, 0.08);
  car.add(roofFin);

  // Glowing side neon blades and rear spoiler.
  [-0.98, 0.98].forEach((x) => {
    const sideBlade = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.07, 2.65), neonMaterial(accent, 2.4));
    sideBlade.position.set(x, 0.46, 0);
    car.add(sideBlade);
    const sideAccent = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.05, 1.2), neonMaterial("#22d3ee", 2.0));
    sideAccent.position.set(x, 0.68, -0.15);
    sideAccent.rotation.x = 0.18;
    car.add(sideAccent);
  });
  const spoilerWing = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.08, 0.36), panelMat);
  spoilerWing.position.set(0, 1.16, 1.5);
  spoilerWing.rotation.x = 0.18;
  const spoilerEdge = new THREE.Mesh(new THREE.BoxGeometry(2.12, 0.04, 0.06), neonMaterial(accent, 2.6));
  spoilerEdge.position.set(0, 1.18, 1.68);
  car.add(spoilerWing, spoilerEdge);
  [-0.72, 0.72].forEach((x) => {
    const strut = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.38, 0.14), bodyMat);
    strut.position.set(x, 0.96, 1.46);
    car.add(strut);
  });

  [-1.02, 1.02].forEach((x) => {
    [-1.16, 1.1].forEach((z) => {
      const wheel = new THREE.Group();
      const tire = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.3, 20), new THREE.MeshStandardMaterial({ color: "#070812", roughness: 0.85 }));
      tire.rotation.z = Math.PI / 2;
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.05, 8, 20), neonMaterial("#22d3ee", 2.5));
      rim.rotation.y = Math.PI / 2;
      rim.position.x = x > 0 ? 0.16 : -0.16;
      const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.34, 12), neonMaterial("#38bdf8", 1.6));
      hub.rotation.z = Math.PI / 2;
      wheel.add(tire, rim, hub);
      wheel.position.set(x, 0.35, z);
      car.add(wheel);
    });
  });

  const tailLight = new THREE.Mesh(new THREE.BoxGeometry(1.76, 0.1, 0.07), neonMaterial("#ff2a85", 3.0));
  tailLight.position.set(0, 0.57, 1.88);
  car.add(tailLight);
  [-0.58, 0.58].forEach((x) => {
    const headlight = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.08, 0.08), neonMaterial("#e0f2fe", 2.5));
    headlight.position.set(x, 0.52, -1.92);
    car.add(headlight);
    const exhaust = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.12, 0.24, 12), neonMaterial(accent, 2.2));
    exhaust.rotation.x = Math.PI / 2;
    exhaust.position.set(x * 0.85, 0.38, 1.89);
    car.add(exhaust);
  });

  const underglow = new THREE.PointLight(accent, 14, 8);
  underglow.position.set(0, 0.14, 0);
  car.add(underglow);
  return car;
}

export function createDetailedCrystal(color: string, scale = 1) {
  const group = new THREE.Group();
  const main = new THREE.Mesh(new THREE.OctahedronGeometry(0.56 * scale, 0), neonMaterial(color, 1.7, 0.92));
  main.scale.set(0.72, 1.75, 0.72);
  main.castShadow = true;
  const sideA = new THREE.Mesh(new THREE.OctahedronGeometry(0.28 * scale, 0), neonMaterial("#ffffff", 1.2, 0.75));
  sideA.position.set(0.34 * scale, -0.2 * scale, 0.15 * scale);
  sideA.scale.set(0.6, 1.35, 0.6);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.64 * scale, 0.035 * scale, 8, 28), neonMaterial(color, 1.3));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = -0.38 * scale;
  group.add(main, sideA, ring);
  return group;
}

export function createDetailedStarfighter() {
  const ship = new THREE.Group();
  const hullMat = metallicMaterial("#1e293b", 0.22, 0.88);
  const armorMat = metallicMaterial("#cbd5e1", 0.2, 0.75);
  const wingMat = metallicMaterial("#334155", 0.24, 0.82);
  const glassMat = new THREE.MeshPhysicalMaterial({ color: "#1d4ed8", emissive: "#38bdf8", emissiveIntensity: 0.8, metalness: 0.35, roughness: 0.06, clearcoat: 1 });

  const fuselage = new THREE.Mesh(new THREE.ConeGeometry(0.44, 2.5, 8), armorMat);
  fuselage.rotation.x = -Math.PI / 2;
  fuselage.castShadow = true;
  ship.add(fuselage);
  const rearBody = new THREE.Mesh(new THREE.BoxGeometry(1.05, 0.46, 1.22), hullMat);
  rearBody.position.set(0, -0.05, 0.46);
  ship.add(rearBody);
  const dorsalFin = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.78, 0.95), armorMat);
  dorsalFin.position.set(0, 0.52, 0.56);
  dorsalFin.rotation.x = -0.28;
  const dorsalStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.08, 0.78), neonMaterial("#f97316", 2.0));
  dorsalStripe.position.set(0, 0.86, 0.58);
  ship.add(dorsalFin, dorsalStripe);
  const cockpit = new THREE.Mesh(new THREE.SphereGeometry(0.34, 16, 12), glassMat);
  cockpit.scale.set(0.85, 0.55, 1.75);
  cockpit.position.set(0, 0.26, -0.16);
  ship.add(cockpit);

  [-1, 1].forEach((side) => {
    const wing = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.11, 1.05), wingMat);
    wing.position.set(side * 0.95, -0.1, 0.3);
    wing.rotation.y = side * -0.32;
    wing.castShadow = true;
    const wingArmor = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.06, 0.42), armorMat);
    wingArmor.position.set(side * 0.9, -0.02, 0.15);
    wingArmor.rotation.y = side * -0.32;
    const wingTip = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.18, 0.82), neonMaterial(side > 0 ? "#f97316" : "#38bdf8", 2.2));
    wingTip.position.set(side * 1.58, -0.08, 0.42);
    ship.add(wing, wingArmor, wingTip);
    const thruster = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.28, 0.56, 14), hullMat);
    thruster.rotation.x = Math.PI / 2;
    thruster.position.set(side * 0.36, -0.04, 1.12);
    const thrusterRing = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 8, 20), neonMaterial("#38bdf8", 2.6));
    thrusterRing.position.set(side * 0.36, -0.04, 1.42);
    const flame = new THREE.Mesh(new THREE.ConeGeometry(0.19, 0.85, 12), neonMaterial("#38bdf8", 2.8));
    flame.rotation.x = Math.PI / 2;
    flame.position.set(side * 0.36, -0.04, 1.82);
    flame.name = `flame-${side}`;
    ship.add(thruster, thrusterRing, flame);
  });
  const engineLight = new THREE.PointLight("#38bdf8", 15, 10);
  engineLight.position.set(0, 0, 1.4);
  ship.add(engineLight);
  return ship;
}

export function createDetailedMech() {
  const mech = new THREE.Group();
  const armor = metallicMaterial("#1d4ed8", 0.22, 0.86);
  const orangeArmor = metallicMaterial("#ea580c", 0.24, 0.84);
  const darkArmor = metallicMaterial("#111827", 0.35, 0.82);
  const torso = new THREE.Mesh(new THREE.BoxGeometry(1.38, 1.15, 0.82), armor);
  torso.position.y = 1.72;
  torso.castShadow = true;
  const chestPlate = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.18), darkArmor);
  chestPlate.position.set(0, 1.82, -0.45);
  const chestTrim = new THREE.Mesh(new THREE.BoxGeometry(0.74, 0.09, 0.2), neonMaterial("#fb923c", 2.4));
  chestTrim.position.set(0, 2.1, -0.48);
  const core = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 16), neonMaterial("#22d3ee", 2.8));
  core.position.set(0, 1.8, -0.58);
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.52, 0.62), armor);
  head.position.y = 2.6;
  const crest = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.32, 0.74), orangeArmor);
  crest.position.set(0, 2.96, -0.06);
  const visor = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.16, 0.08), neonMaterial("#fb923c", 2.8));
  visor.position.set(0, 2.62, -0.34);
  mech.add(torso, chestPlate, chestTrim, core, head, crest, visor);

  [-1, 1].forEach((side) => {
    const shoulder = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.56, 0.84), orangeArmor);
    shoulder.position.set(side * 0.96, 2.12, 0);
    shoulder.castShadow = true;
    const wingPlate = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.15, 0.65), orangeArmor);
    wingPlate.position.set(side * 1.38, 2.25, 0.34);
    wingPlate.rotation.z = side * -0.25;
    const wingGlow = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.75, 0.1), neonMaterial("#38bdf8", 2.5));
    wingGlow.position.set(side * 1.38, 2.3, 0.68);
    const arm = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.44), darkArmor);
    arm.position.set(side * 1.06, 1.35, -0.1);
    const armPlate = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.62, 0.1), armor);
    armPlate.position.set(side * 1.06, 1.3, -0.36);
    const cannon = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.2, 1.25, 12), darkArmor);
    cannon.rotation.x = Math.PI / 2;
    cannon.position.set(side * 1.06, 1.12, -0.78);
    const cannonStripe = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.1, 0.95), neonMaterial("#fb923c", 2.4));
    cannonStripe.position.set(side * 1.06, 1.12, -0.82);
    const cannonTip = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.14, 12), neonMaterial("#fb923c", 2.6));
    cannonTip.rotation.x = Math.PI / 2;
    cannonTip.position.set(side * 1.06, 1.12, -1.42);
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.44, 1.15, 0.54), darkArmor);
    leg.position.set(side * 0.44, 0.58, 0);
    const kneePlate = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.36, 0.16), orangeArmor);
    kneePlate.position.set(side * 0.44, 0.65, -0.32);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.2, 0.76), armor);
    foot.position.set(side * 0.44, 0.1, -0.14);
    const thruster = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), neonMaterial("#38bdf8", 2.4));
    thruster.position.set(side * 0.28, 1.65, 0.54);
    mech.add(shoulder, wingPlate, wingGlow, arm, armPlate, cannon, cannonStripe, cannonTip, leg, kneePlate, foot, thruster);
  });
  mech.scale.setScalar(1.16);
  const mechLight = new THREE.PointLight("#38bdf8", 14, 11);
  mechLight.position.set(0, 1.9, -0.6);
  mech.add(mechLight);
  return mech;
}

export function createStructure(type: "tower" | "house" | "park" | "crystal" | "spire", accent: string) {
  const group = new THREE.Group();
  if (type === "park") {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.16, 1.45), new THREE.MeshStandardMaterial({ color: "#1c6e53", roughness: 0.85 }));
    base.position.y = 0.08;
    base.receiveShadow = true;
    group.add(base);
    [[-0.3, -0.25, 0.9], [0.35, 0.25, 1.05]].forEach(([x, z, h], index) => {
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.13, h * 0.65, 8), new THREE.MeshStandardMaterial({ color: "#8b5a2b" }));
      trunk.position.set(x, h * 0.32, z);
      const foliage = new THREE.Mesh(new THREE.ConeGeometry(0.42, h * 0.85, 7), new THREE.MeshStandardMaterial({ color: index === 0 ? "#10b981" : "#34d399", emissive: "#065f46", emissiveIntensity: 0.35, flatShading: true }));
      foliage.position.set(x, h * 0.82, z);
      foliage.castShadow = true;
      group.add(trunk, foliage);
    });
  } else if (type === "crystal" || type === "spire") {
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.58, 0.72, 0.34, 8), metallicMaterial("#334155"));
    base.position.y = 0.17;
    const tall = new THREE.Mesh(new THREE.OctahedronGeometry(type === "spire" ? 0.72 : 0.55, 0), neonMaterial(type === "spire" ? "#ec4899" : "#22d3ee", 1.7));
    tall.scale.set(0.68, type === "spire" ? 2.4 : 1.85, 0.68);
    tall.position.y = type === "spire" ? 1.55 : 1.23;
    tall.castShadow = true;
    const small = new THREE.Mesh(new THREE.OctahedronGeometry(0.26, 0), neonMaterial("#c084fc", 1.4));
    small.position.set(0.34, 0.62, 0.2);
    group.add(base, tall, small);
  } else if (type === "tower") {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.12, 0.25, 1.12), metallicMaterial("#334155"));
    base.position.y = 0.12;
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.86, 1.85, 0.86), metallicMaterial("#475569", 0.28));
    body.position.y = 1.15;
    body.castShadow = true;
    const glass = new THREE.Mesh(new THREE.BoxGeometry(0.64, 1.45, 0.89), neonMaterial("#38bdf8", 0.6, 0.65));
    glass.position.y = 1.2;
    const crown = new THREE.Mesh(new THREE.BoxGeometry(1.04, 0.18, 1.04), neonMaterial(accent, 1.5));
    crown.position.y = 2.15;
    const antenna = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.05, 0.75, 8), metallicMaterial("#e2e8f0"));
    antenna.position.y = 2.6;
    group.add(base, body, glass, crown, antenna);
  } else {
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.22, 0.16, 1.12), metallicMaterial("#64748b"));
    base.position.y = 0.08;
    const walls = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.68, 0.82), metallicMaterial("#cbd5e1", 0.35, 0.3));
    walls.position.y = 0.5;
    walls.castShadow = true;
    const roof = new THREE.Mesh(new THREE.ConeGeometry(0.78, 0.58, 4), metallicMaterial("#6366f1", 0.25));
    roof.rotation.y = Math.PI / 4;
    roof.position.y = 1.15;
    const windowGlow = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.85), neonMaterial("#fde68a", 1.3));
    windowGlow.position.set(0, 0.52, 0);
    group.add(base, walls, roof, windowGlow);
  }
  return group;
}
