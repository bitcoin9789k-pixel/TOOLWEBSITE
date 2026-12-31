import * as THREE from "three";
import {
  addGameLighting,
  createCloudCluster,
  createDetailedCar,
  createDetailedCrystal,
  createDetailedMech,
  createDetailedStarfighter,
  createStructure,
  makeArenaFloorTexture,
  makeBuildingWindowTexture,
  makeIslandTopTexture,
  makePlanetTexture,
  makeRoadTexture,
  metallicMaterial,
  neonMaterial,
} from "@/components/three-game-helpers";

export type GameControlState = {
  left: boolean;
  right: boolean;
  up: boolean;
  down: boolean;
  fire: boolean;
};

export type BuildType = "tower" | "house" | "park" | "crystal" | "spire";

export type EngineCallbacks = {
  addScore: (points: number) => void;
  setHealth: (health: number) => void;
  setTimeLeft: (seconds: number) => void;
  setBuildCount: (count: number) => void;
  onGameOver: () => void;
};

export type GameEngineHandle = {
  reset: () => void;
  update: (dt: number, elapsed: number, controls: GameControlState, playing: boolean) => void;
  onPointerDown?: (event: PointerEvent, canvas: HTMLCanvasElement) => void;
  onPointerMove?: (event: PointerEvent, canvas: HTMLCanvasElement) => void;
  onPointerUp?: (event: PointerEvent, canvas: HTMLCanvasElement) => void;
  onFire?: () => void;
  onJump?: () => void;
  setBuildType?: (type: BuildType) => void;
};

type EngineContext = {
  scene: THREE.Scene;
  camera: THREE.PerspectiveCamera;
  accent: string;
  callbacks: EngineCallbacks;
};

function createNeonDriftEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#0a0920", 0.014);
  addGameLighting(scene, "#ec4899", false);
  camera.position.set(0, 4.0, 8.6);
  camera.lookAt(0, 0.8, -15);

  const rainPositions = new Float32Array(240 * 3);
  for (let i = 0; i < 240; i++) {
    rainPositions[i * 3] = (Math.random() - 0.5) * 14;
    rainPositions[i * 3 + 1] = Math.random() * 9;
    rainPositions[i * 3 + 2] = -Math.random() * 55 + 5;
  }
  const rainGeo = new THREE.BufferGeometry();
  rainGeo.setAttribute("position", new THREE.BufferAttribute(rainPositions, 3));
  const rain = new THREE.Points(rainGeo, new THREE.PointsMaterial({ color: "#67e8f9", size: 0.12, transparent: true, opacity: 0.68 }));
  scene.add(rain);

  const roadTexture = makeRoadTexture();
  const road = new THREE.Mesh(
    new THREE.PlaneGeometry(12.4, 150),
    new THREE.MeshStandardMaterial({ map: roadTexture, roughness: 0.48, metalness: 0.2 })
  );
  road.rotation.x = -Math.PI / 2;
  road.position.set(0, 0, -60);
  road.receiveShadow = true;
  scene.add(road);

  [-6.35, 6.35].forEach((x, index) => {
    const curb = new THREE.Mesh(new THREE.BoxGeometry(0.35, 0.42, 150), neonMaterial(index === 0 ? "#22d3ee" : "#ec4899", 2.1));
    curb.position.set(x, 0.2, -60);
    scene.add(curb);
  });
  [-1, 1].forEach((side) => {
    const terrain = new THREE.Mesh(new THREE.PlaneGeometry(40, 150), new THREE.MeshStandardMaterial({ color: "#0d1226", roughness: 0.9 }));
    terrain.rotation.x = -Math.PI / 2;
    terrain.position.set(side * 26.3, -0.15, -60);
    scene.add(terrain);
  });

  const windowTextures = [makeBuildingWindowTexture("#ec4899"), makeBuildingWindowTexture("#22d3ee")];
  const movingScenery: THREE.Object3D[] = [];
  for (let i = 0; i < 28; i++) {
    const side = i % 2 === 0 ? -1 : 1;
    const bw = 2.4 + (i % 4) * 0.85;
    const bh = 4.5 + ((i * 7) % 12);
    const bd = 2.4 + (i % 3) * 1.2;
    const building = new THREE.Mesh(
      new THREE.BoxGeometry(bw, bh, bd),
      new THREE.MeshStandardMaterial({
        map: windowTextures[i % 2],
        emissiveMap: windowTextures[i % 2],
        emissive: "#ffffff",
        emissiveIntensity: 0.65,
        roughness: 0.45,
        metalness: 0.45,
      })
    );
    const bx = side * (9.5 + (i % 4) * 3.1);
    const bz = 8 - Math.floor(i / 2) * 9.2;
    building.position.set(bx, bh / 2 - 0.1, bz);
    scene.add(building);
    movingScenery.push(building);
    if (i % 3 === 0) {
      const beacon = new THREE.Mesh(new THREE.BoxGeometry(bw * 0.7, 0.15, bd * 0.7), neonMaterial(i % 2 === 0 ? "#ec4899" : "#22d3ee", 1.8));
      beacon.position.set(bx, bh, bz);
      scene.add(beacon);
      movingScenery.push(beacon);
    }
  }

  const arches: THREE.Group[] = [];
  for (let i = 0; i < 7; i++) {
    const arch = new THREE.Group();
    const postMat = metallicMaterial("#1e293b", 0.28);
    [-6.6, 6.6].forEach((x, pIndex) => {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.46, 5.5, 0.52), postMat);
      post.position.set(x, 2.75, 0);
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.14, 5.2, 0.58), neonMaterial(pIndex === 0 ? "#22d3ee" : "#ec4899", 2.1));
      strip.position.set(x + (x < 0 ? 0.24 : -0.24), 2.7, 0);
      arch.add(post, strip);
    });
    const top = new THREE.Mesh(new THREE.BoxGeometry(13.6, 0.42, 0.56), postMat);
    top.position.y = 5.55;
    const neonTop = new THREE.Mesh(new THREE.BoxGeometry(12.8, 0.12, 0.62), neonMaterial("#a855f7", 2.2));
    neonTop.position.y = 5.3;
    arch.add(top, neonTop);
    arch.position.z = 4 - i * 18;
    scene.add(arch);
    arches.push(arch);
  }

  const hoverCars: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const hover = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.18, 1.2), metallicMaterial("#38bdf8", 0.25));
    const light = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.08, 0.12), neonMaterial(i % 2 === 0 ? "#ec4899" : "#22d3ee", 2.5));
    light.position.z = 0.62;
    hover.add(hull, light);
    hover.position.set((i % 2 === 0 ? -1 : 1) * (9.5 + i * 1.4), 2.5 + (i % 3) * 1.4, -i * 22);
    scene.add(hover);
    hoverCars.push(hover);
  }

  const car = createDetailedCar("#ec4899");
  car.position.set(0, 0, 3.0);
  scene.add(car);

  const obstacles: Array<{ mesh: THREE.Object3D; x: number; z: number; collectible: boolean; active: boolean }> = [];
  let playerX = 0;
  let health = 3;
  let invulnerability = 0;
  let spawnTimer = 0;
  let passiveTimer = 0;
  let elapsedTime = 0;

  function spawnObstacle() {
    if (obstacles.filter((item) => item.active).length >= 10) return;
    const lane = [-3.8, 0, 3.8][Math.floor(Math.random() * 3)];
    const collectible = Math.random() < 0.3;
    let mesh: THREE.Object3D;
    if (collectible) {
      mesh = createDetailedCrystal("#22d3ee", 0.9);
      mesh.position.set(lane, 1.1, -74);
    } else {
      const barrier = new THREE.Group();
      const body = new THREE.Mesh(new THREE.BoxGeometry(2.1, 1.3, 0.75), metallicMaterial("#451a2e", 0.3));
      body.position.y = 0.75;
      body.castShadow = true;
      const glow = new THREE.Mesh(new THREE.BoxGeometry(2.14, 0.18, 0.82), neonMaterial("#fb7185", 2.3));
      glow.position.y = 1.32;
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.2, 0.82), neonMaterial("#f97316", 1.9));
      strip.position.y = 0.75;
      barrier.add(body, glow, strip);
      barrier.position.set(lane, 0, -74);
      mesh = barrier;
    }
    scene.add(mesh);
    obstacles.push({ mesh, x: lane, z: -74, collectible, active: true });
  }

  const handle: GameEngineHandle = {
    reset() {
      obstacles.forEach((item) => scene.remove(item.mesh));
      obstacles.length = 0;
      playerX = 0;
      car.position.set(0, 0, 3);
      car.rotation.set(0, 0, 0);
      health = 3;
      invulnerability = 0;
      spawnTimer = 0;
      passiveTimer = 0;
      elapsedTime = 0;
      callbacks.setHealth(3);
    },
    update(dt, elapsed, controls, playing) {
      if (!playing) {
        car.rotation.y = Math.sin(elapsed * 0.7) * 0.03;
        return;
      }
      elapsedTime += dt;
      const speed = Math.min(35, 16 + elapsedTime * 0.42);
      const steer = Number(controls.right) - Number(controls.left);
      playerX = THREE.MathUtils.clamp(playerX + steer * dt * 9.2, -4.75, 4.75);
      car.position.x = THREE.MathUtils.damp(car.position.x, playerX, 13, dt);
      car.rotation.z = THREE.MathUtils.damp(car.rotation.z, -steer * 0.16, 10, dt);
      car.rotation.y = THREE.MathUtils.damp(car.rotation.y, -steer * 0.11, 10, dt);
      car.position.y = Math.sin(elapsed * 9) * 0.025;

      camera.position.x = THREE.MathUtils.damp(camera.position.x, car.position.x * 0.48, 5, dt);
      camera.position.y = 3.9 + Math.sin(elapsedTime * 2) * 0.06;
      camera.position.z = 8.6;
      camera.lookAt(car.position.x * 0.35, 0.85, -16);
      camera.rotation.z -= steer * 0.018;

      roadTexture.offset.y -= (speed * dt) / 16.6;
      const rainPos = rainGeo.attributes.position as THREE.BufferAttribute;
      for (let i = 0; i < rainPos.count; i++) {
        let y = rainPos.getY(i) - dt * 11;
        if (y < 0.1) y = 8.8;
        rainPos.setY(i, y);
      }
      rainPos.needsUpdate = true;
      movingScenery.forEach((object) => {
        object.position.z += speed * dt * 0.92;
        if (object.position.z > 16) object.position.z -= 130;
      });
      arches.forEach((arch) => {
        arch.position.z += speed * dt * 0.82;
        if (arch.position.z > 13) arch.position.z -= 126;
      });
      hoverCars.forEach((hover, index) => {
        hover.position.z += (speed * 0.65 + 4) * dt;
        hover.position.y += Math.sin(elapsed * 3 + index) * dt * 0.25;
        if (hover.position.z > 16) hover.position.z -= 110;
      });

      spawnTimer += dt;
      if (spawnTimer > Math.max(0.48, 1.05 - elapsedTime * 0.014)) {
        spawnObstacle();
        spawnTimer = 0;
      }
      invulnerability = Math.max(0, invulnerability - dt);
      for (let i = obstacles.length - 1; i >= 0; i--) {
        const item = obstacles[i];
        if (!item.active) continue;
        item.z += speed * dt;
        item.mesh.position.z = item.z;
        item.mesh.rotation.y += dt * (item.collectible ? 2.4 : 0);
        if (Math.abs(item.z - car.position.z) < 1.7 && Math.abs(item.x - car.position.x) < 1.45) {
          item.active = false;
          scene.remove(item.mesh);
          if (item.collectible) callbacks.addScore(50);
          else if (invulnerability <= 0) {
            health = Math.max(0, health - 1);
            callbacks.setHealth(health);
            invulnerability = 1.2;
            car.visible = false;
            window.setTimeout(() => { car.visible = true; }, 110);
          }
        } else if (item.z > 10) {
          item.active = false;
          scene.remove(item.mesh);
        }
      }
      passiveTimer += dt;
      if (passiveTimer >= 0.35) {
        callbacks.addScore(Math.floor(passiveTimer * 12));
        passiveTimer = 0;
      }
      if (health <= 0) callbacks.onGameOver();
    },
  };

  handle.reset();
  return handle;
}

function createCrystalRealmEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#162a3b", 0.012);
  addGameLighting(scene, "#fbbf24", true);
  camera.position.set(0, 11, 14);
  camera.lookAt(0, 0.5, 0);

  const islandTopTexture = makeIslandTopTexture();
  const island = new THREE.Mesh(new THREE.CylinderGeometry(9.3, 8.5, 0.85, 14), new THREE.MeshStandardMaterial({ map: islandTopTexture, roughness: 0.78 }));
  island.position.y = -0.4;
  island.receiveShadow = true;
  scene.add(island);
  const cliff = new THREE.Mesh(new THREE.ConeGeometry(8.2, 7.2, 11), new THREE.MeshStandardMaterial({ color: "#1c2941", roughness: 0.92, flatShading: true }));
  cliff.rotation.x = Math.PI;
  cliff.position.y = -4.4;
  scene.add(cliff);
  for (let i = 0; i < 10; i++) {
    const angle = (i / 10) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 + (i % 3) * 0.4, 0), new THREE.MeshStandardMaterial({ color: "#243451", roughness: 0.9, flatShading: true }));
    rock.position.set(Math.cos(angle) * 7.9, -1.35, Math.sin(angle) * 7.9);
    rock.scale.set(1, 0.7, 1);
    scene.add(rock);
  }

  // Cascading waterfalls from island edge
  [0.7, 2.4, 4.1].forEach((angle) => {
    const x = Math.cos(angle) * 8.4;
    const z = Math.sin(angle) * 8.4;
    const fall = new THREE.Mesh(
      new THREE.PlaneGeometry(0.9, 6.5),
      new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.55, side: THREE.DoubleSide, depthWrite: false })
    );
    fall.position.set(x, -3.7, z);
    fall.lookAt(x * 1.8, -3.7, z * 1.8);
    scene.add(fall);
  });

  // Golden-framed emerald crystal citadel portal inspired by the key art.
  const portal = new THREE.Group();
  [-1.75, 1.75].forEach((x) => {
    const column = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.58, 3.5, 8), metallicMaterial("#8c6d3f", 0.4, 0.55));
    column.position.set(x, 1.75, -5.4);
    column.castShadow = true;
    const rune = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.4, 0.14), neonMaterial("#34d399", 2.2));
    rune.position.set(x, 2.1, -4.92);
    portal.add(column, rune);
  });
  const archRing = new THREE.Mesh(new THREE.TorusGeometry(1.78, 0.28, 12, 40, Math.PI), metallicMaterial("#d4a23a", 0.24, 0.82));
  archRing.position.set(0, 3.45, -5.4);
  const archGlow = new THREE.Mesh(new THREE.TorusGeometry(1.5, 0.08, 10, 40, Math.PI), neonMaterial("#fde047", 2.2));
  archGlow.position.set(0, 3.4, -5.36);
  const shrineSpire = new THREE.Mesh(new THREE.OctahedronGeometry(1.2, 0), neonMaterial("#34d399", 1.5, 0.86));
  shrineSpire.scale.set(0.68, 2.2, 0.68);
  shrineSpire.position.set(0, 2.75, -6.05);
  const shrineLight = new THREE.PointLight("#34d399", 18, 12);
  shrineLight.position.set(0, 2.3, -4.9);
  portal.add(archRing, archGlow, shrineSpire, shrineLight);
  scene.add(portal);
  const portalEnergy = new THREE.Mesh(new THREE.IcosahedronGeometry(0.46, 0), neonMaterial("#fbbf24", 2.1, 0.85));
  portalEnergy.position.set(0, 1.8, -5.25);
  scene.add(portalEnergy);

  // Trees, ruins, and fireflies
  for (let i = 0; i < 9; i++) {
    const angle = (i / 9) * Math.PI * 2 + 0.25;
    const radius = 7.4;
    const x = Math.cos(angle) * radius;
    const z = Math.sin(angle) * radius;
    if (z < -4.5 && Math.abs(x) < 2.5) continue;
    const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.22, 1.35, 7), new THREE.MeshStandardMaterial({ color: "#5c4033", roughness: 0.8 }));
    trunk.position.set(x, 0.65, z);
    const leaves = new THREE.Mesh(new THREE.ConeGeometry(0.85, 1.95, 7), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? "#0f766e" : "#4c1d95", emissive: i % 2 === 0 ? "#14b8a6" : "#8b5cf6", emissiveIntensity: 0.42, flatShading: true }));
    leaves.position.set(x, 1.85, z);
    leaves.castShadow = true;
    scene.add(trunk, leaves);
  }
  for (let i = 0; i < 6; i++) {
    const cloud = createCloudCluster("#a5f3fc", 0.22);
    const angle = (i / 6) * Math.PI * 2;
    cloud.position.set(Math.cos(angle) * 12.5, -4.8 - (i % 3) * 1.2, Math.sin(angle) * 12.5);
    cloud.scale.setScalar(1.2 + (i % 2) * 0.5);
    scene.add(cloud);
  }
  const fireflyPositions = new Float32Array(160 * 3);
  for (let i = 0; i < 160; i++) {
    fireflyPositions[i * 3] = (Math.random() - 0.5) * 18;
    fireflyPositions[i * 3 + 1] = 0.4 + Math.random() * 5.2;
    fireflyPositions[i * 3 + 2] = (Math.random() - 0.5) * 18;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPositions, 3));
  const fireflies = new THREE.Points(fireflyGeo, new THREE.PointsMaterial({ color: "#a7f3d0", size: 0.13, transparent: true, opacity: 0.85 }));
  scene.add(fireflies);

  const player = new THREE.Group();
  const orb = new THREE.Mesh(new THREE.SphereGeometry(0.5, 24, 18), new THREE.MeshPhysicalMaterial({ color: "#22d3ee", emissive: "#06b6d4", emissiveIntensity: 1.6, metalness: 0.5, roughness: 0.15, clearcoat: 1 }));
  orb.position.y = 0.85;
  orb.castShadow = true;
  const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.72, 0), new THREE.MeshBasicMaterial({ color: "#67e8f9", wireframe: true, transparent: true, opacity: 0.55 }));
  shell.position.y = 0.85;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.75, 0.055, 8, 32), neonMaterial("#c084fc", 1.6));
  halo.rotation.x = Math.PI / 2;
  halo.position.y = 0.28;
  const playerLight = new THREE.PointLight("#22d3ee", 12, 7);
  playerLight.position.y = 1.2;
  player.add(orb, shell, halo, playerLight);
  scene.add(player);

  const crystals: Array<{ mesh: THREE.Group; active: boolean }> = [];
  function spawnCrystal(index: number) {
    const angle = (index / 9) * Math.PI * 2 + Math.random() * 0.4;
    const radius = 2.2 + Math.random() * 4.6;
    const mesh = createDetailedCrystal(index % 2 === 0 ? "#34d399" : "#38bdf8", 0.78);
    mesh.position.set(Math.cos(angle) * radius, 1.05, Math.sin(angle) * radius);
    scene.add(mesh);
    crystals.push({ mesh, active: true });
  }
  for (let i = 0; i < 9; i++) spawnCrystal(i);

  const hazards: Array<{ mesh: THREE.Group; angle: number; radius: number; speed: number }> = [];
  for (let i = 0; i < 4; i++) {
    const drone = new THREE.Group();
    const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.52, 0), neonMaterial("#fb7185", 1.6));
    core.position.y = 0.85;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.76, 0.05, 8, 24), neonMaterial("#f97316", 1.6));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.8;
    drone.add(core, ring);
    scene.add(drone);
    hazards.push({ mesh: drone, angle: i * 1.57, radius: 4.6 + i * 0.75, speed: (i % 2 === 0 ? 1 : -1) * (0.65 + i * 0.16) });
  }

  let health = 3;
  let timer = 60;
  let invulnerability = 0;
  let orbitOffset = 0;
  let dragging = false;
  let lastX = 0;

  const handle: GameEngineHandle = {
    reset() {
      player.position.set(0, 0, 1.2);
      crystals.forEach((item) => scene.remove(item.mesh));
      crystals.length = 0;
      for (let i = 0; i < 9; i++) spawnCrystal(i);
      health = 3;
      timer = 60;
      invulnerability = 0;
      callbacks.setHealth(3);
      callbacks.setTimeLeft(60);
    },
    onPointerDown(event) {
      dragging = true;
      lastX = event.clientX;
    },
    onPointerMove(event) {
      if (!dragging) return;
      orbitOffset = THREE.MathUtils.clamp(orbitOffset - (event.clientX - lastX) * 0.005, -0.65, 0.65);
      lastX = event.clientX;
    },
    onPointerUp() { dragging = false; },
    update(dt, elapsed, controls, playing) {
      portalEnergy.rotation.y += dt * 1.4;
      portalEnergy.position.y = 1.8 + Math.sin(elapsed * 3) * 0.16;
      fireflies.rotation.y += dt * 0.04;
      shell.rotation.y += dt * 1.2;
      halo.rotation.z += dt * 2.6;
      if (!playing) {
        camera.position.set(Math.sin(orbitOffset) * 15.5, 11.2, Math.cos(orbitOffset) * 15.5);
        camera.lookAt(0, 0.8, 0);
        return;
      }
      const moveX = Number(controls.right) - Number(controls.left);
      const moveZ = Number(controls.down) - Number(controls.up);
      player.position.x += moveX * dt * 5.8;
      player.position.z += moveZ * dt * 5.8;
      const dist = Math.hypot(player.position.x, player.position.z);
      if (dist > 7.5) {
        player.position.x = (player.position.x / dist) * 7.5;
        player.position.z = (player.position.z / dist) * 7.5;
      }
      orb.position.y = 0.85 + Math.sin(elapsed * 5) * 0.12;
      shell.position.y = orb.position.y;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, player.position.x * 0.35 + Math.sin(orbitOffset) * 15.2, 4, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 13.5 + player.position.z * 0.32 + (1 - Math.cos(orbitOffset)) * 2, 4, dt);
      camera.position.y = 10.8;
      camera.lookAt(player.position.x * 0.3, 0.65, player.position.z * 0.25);

      crystals.forEach((item) => {
        if (!item.active) return;
        item.mesh.rotation.y += dt * 1.9;
        item.mesh.position.y = 1.05 + Math.sin(elapsed * 3 + item.mesh.position.x) * 0.2;
        if (Math.hypot(item.mesh.position.x - player.position.x, item.mesh.position.z - player.position.z) < 1.35) {
          item.active = false;
          scene.remove(item.mesh);
          callbacks.addScore(35);
          const angle = Math.random() * Math.PI * 2;
          const r = 2.3 + Math.random() * 4.3;
          item.mesh.position.set(Math.cos(angle) * r, 1.05, Math.sin(angle) * r);
          item.active = true;
          scene.add(item.mesh);
        }
      });
      invulnerability = Math.max(0, invulnerability - dt);
      hazards.forEach((hazard) => {
        hazard.angle += hazard.speed * dt;
        hazard.mesh.position.set(Math.cos(hazard.angle) * hazard.radius, 0, Math.sin(hazard.angle) * hazard.radius);
        hazard.mesh.children[1].rotation.z += dt * 2.8;
        if (invulnerability <= 0 && Math.hypot(hazard.mesh.position.x - player.position.x, hazard.mesh.position.z - player.position.z) < 1.1) {
          health = Math.max(0, health - 1);
          callbacks.setHealth(health);
          invulnerability = 1.25;
          player.visible = false;
          window.setTimeout(() => { player.visible = true; }, 130);
        }
      });
      timer -= dt;
      callbacks.setTimeLeft(Math.max(0, Math.ceil(timer)));
      if (health <= 0 || timer <= 0) callbacks.onGameOver();
    },
  };
  handle.reset();
  return handle;
}

function createCosmicBlasterEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#0c0b1e", 0.011);
  addGameLighting(scene, "#f97316", false);
  camera.position.set(0, 1.8, 7.2);
  camera.lookAt(0, 0, -14);

  const starPositions = new Float32Array(900 * 3);
  for (let i = 0; i < 900; i++) {
    starPositions[i * 3] = (Math.random() - 0.5) * 90;
    starPositions[i * 3 + 1] = (Math.random() - 0.5) * 55;
    starPositions[i * 3 + 2] = -Math.random() * 95 + 8;
  }
  const starGeo = new THREE.BufferGeometry();
  starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
  scene.add(new THREE.Points(starGeo, new THREE.PointsMaterial({ color: "#e0f2fe", size: 0.17 })));

  const planetTexture = makePlanetTexture();
  const planet = new THREE.Mesh(new THREE.SphereGeometry(7.5, 36, 24), new THREE.MeshStandardMaterial({ map: planetTexture, roughness: 0.72, metalness: 0.18 }));
  planet.position.set(14, 8.5, -52);
  scene.add(planet);
  const planetRing = new THREE.Mesh(new THREE.TorusGeometry(11.2, 0.75, 12, 64), new THREE.MeshStandardMaterial({ color: "#38bdf8", emissive: "#0284c7", emissiveIntensity: 0.5, transparent: true, opacity: 0.6, side: THREE.DoubleSide }));
  planetRing.position.copy(planet.position);
  planetRing.rotation.set(1.18, 0.34, 0.24);
  scene.add(planetRing);
  const moon = new THREE.Mesh(new THREE.SphereGeometry(2.8, 20, 16), metallicMaterial("#94a3b8", 0.7, 0.2));
  moon.position.set(-15, 7, -48);
  scene.add(moon);

  const asteroids: Array<{ mesh: THREE.Mesh; speed: number }> = [];
  for (let i = 0; i < 32; i++) {
    const radius = 0.45 + Math.random() * 1.25;
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(radius, 0), new THREE.MeshStandardMaterial({ color: i % 3 === 0 ? "#3b2a22" : "#1f1b2e", roughness: 0.86, metalness: 0.18, flatShading: true }));
    const angle = (i / 32) * Math.PI * 2;
    const dist = 7 + Math.random() * 10;
    rock.position.set(Math.cos(angle) * dist, Math.sin(angle) * dist * 0.65, -i * 2.5 - 4);
    rock.rotation.set(Math.random() * 3, Math.random() * 3, Math.random() * 3);
    scene.add(rock);
    asteroids.push({ mesh: rock, speed: 5 + Math.random() * 6 });
  }

  const jumpGates: THREE.Group[] = [];
  for (let i = 0; i < 5; i++) {
    const gate = new THREE.Group();
    const outer = new THREE.Mesh(new THREE.TorusGeometry(6.4, 0.18, 12, 48), neonMaterial(i % 2 === 0 ? "#38bdf8" : "#a855f7", 1.7, 0.75));
    const inner = new THREE.Mesh(new THREE.TorusGeometry(5.8, 0.06, 8, 48), neonMaterial("#22d3ee", 2.1, 0.65));
    gate.add(outer, inner);
    gate.position.set(0, 0, -14 - i * 16);
    scene.add(gate);
    jumpGates.push(gate);
  }

  const ship = createDetailedStarfighter();
  ship.scale.setScalar(0.85);
  ship.position.set(0, -1.1, 1.5);
  scene.add(ship);

  const enemies: Array<{ mesh: THREE.Group; x: number; y: number; z: number; speed: number; alive: boolean }> = [];
  function spawnEnemy(zPos = -32) {
    const drone = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.OctahedronGeometry(0.72, 0), metallicMaterial("#7f1d1d", 0.28));
    hull.scale.set(1.15, 0.65, 1.35);
    const core = new THREE.Mesh(new THREE.SphereGeometry(0.29, 12, 12), neonMaterial("#fb7185", 2.2));
    core.position.z = 0.58;
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.92, 0.07, 8, 24), neonMaterial("#f97316", 2));
    [-0.95, 0.95].forEach((x) => {
      const wing = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.1, 0.45), metallicMaterial("#450a0a"));
      wing.position.set(x, 0, -0.08);
      drone.add(wing);
    });
    drone.add(hull, core, ring);
    const x = (Math.random() - 0.5) * 10;
    const y = (Math.random() - 0.5) * 4.4;
    drone.position.set(x, y, zPos);
    scene.add(drone);
    enemies.push({ mesh: drone, x, y, z: zPos, speed: 6.5 + Math.random() * 3.5, alive: true });
  }
  for (let i = 0; i < 8; i++) spawnEnemy(-12 - i * 7);

  const projectiles: Array<{ mesh: THREE.Mesh; alive: boolean }> = [];
  let health = 3;
  let invulnerability = 0;
  let fireCooldown = 0;
  let passiveTimer = 0;
  let elapsedTime = 0;

  function fire() {
    if (fireCooldown > 0) return;
    fireCooldown = 0.2;
    const bolt = new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), neonMaterial("#22d3ee", 2.4));
    bolt.scale.set(0.75, 0.75, 2.5);
    bolt.position.set(ship.position.x, ship.position.y, ship.position.z - 1.25);
    scene.add(bolt);
    projectiles.push({ mesh: bolt, alive: true });
  }

  const handle: GameEngineHandle = {
    reset() {
      enemies.forEach((item) => scene.remove(item.mesh));
      enemies.length = 0;
      projectiles.forEach((item) => scene.remove(item.mesh));
      projectiles.length = 0;
      ship.position.set(0, -1.1, 1.5);
      for (let i = 0; i < 8; i++) spawnEnemy(-12 - i * 7);
      health = 3;
      invulnerability = 0;
      fireCooldown = 0;
      elapsedTime = 0;
      callbacks.setHealth(3);
    },
    onFire() { fire(); },
    update(dt, elapsed, controls, playing) {
      planet.rotation.y += dt * 0.04;
      planetRing.rotation.z += dt * 0.04;
      ship.children.forEach((child) => {
        if (child.name.startsWith("flame-")) {
          child.scale.y = 0.9 + Math.sin(elapsed * 24) * 0.25;
        }
      });
      if (!playing) {
        camera.position.set(Math.sin(elapsed * 0.4) * 1.2, 1.8, 7.2);
        camera.lookAt(0, -0.2, -14);
        return;
      }
      elapsedTime += dt;
      const moveX = Number(controls.right) - Number(controls.left);
      const moveY = Number(controls.up) - Number(controls.down);
      ship.position.x = THREE.MathUtils.clamp(ship.position.x + moveX * dt * 7.2, -5.2, 5.2);
      ship.position.y = THREE.MathUtils.clamp(ship.position.y + moveY * dt * 5.5, -2.5, 2.35);
      ship.rotation.z = THREE.MathUtils.damp(ship.rotation.z, -moveX * 0.42, 8, dt);
      ship.rotation.x = THREE.MathUtils.damp(ship.rotation.x, moveY * 0.22, 8, dt);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, ship.position.x * 0.36, 4, dt);
      camera.position.y = THREE.MathUtils.damp(camera.position.y, 1.7 + ship.position.y * 0.35, 4, dt);
      camera.position.z = 7.2;
      camera.lookAt(ship.position.x * 0.35, ship.position.y * 0.3, -16);

      asteroids.forEach((item) => {
        item.mesh.rotation.x += dt * 0.45;
        item.mesh.rotation.y += dt * 0.35;
        item.mesh.position.z += item.speed * dt;
        if (item.mesh.position.z > 8) item.mesh.position.z -= 86;
      });
      jumpGates.forEach((gate) => {
        gate.rotation.z += dt * 0.2;
        gate.position.z += dt * 7.5;
        if (gate.position.z > 8) gate.position.z -= 80;
      });

      fireCooldown = Math.max(0, fireCooldown - dt);
      if (controls.fire) fire();

      for (let i = projectiles.length - 1; i >= 0; i--) {
        const bolt = projectiles[i];
        bolt.mesh.position.z -= 30 * dt;
        if (bolt.mesh.position.z < -52) {
          bolt.alive = false;
          scene.remove(bolt.mesh);
          projectiles.splice(i, 1);
          continue;
        }
        for (const enemy of enemies) {
          if (!enemy.alive) continue;
          if (bolt.mesh.position.distanceTo(enemy.mesh.position) < 1.5) {
            enemy.alive = false;
            scene.remove(enemy.mesh);
            bolt.alive = false;
            scene.remove(bolt.mesh);
            projectiles.splice(i, 1);
            callbacks.addScore(40);
            spawnEnemy(-38 - Math.random() * 18);
            break;
          }
        }
      }
      invulnerability = Math.max(0, invulnerability - dt);
      for (let i = 0; i < enemies.length; i++) {
        const enemy = enemies[i];
        if (!enemy.alive) continue;
        enemy.z += (enemy.speed + elapsedTime * 0.06) * dt;
        enemy.mesh.position.z = enemy.z;
        enemy.mesh.position.x += Math.sin(elapsed * 2.2 + i) * dt * 0.6;
        enemy.mesh.rotation.y += dt * 1.6;
        enemy.mesh.children[2].rotation.z += dt * 2;
        if (enemy.z > 3.8) {
          if (invulnerability <= 0 && Math.hypot(enemy.mesh.position.x - ship.position.x, enemy.mesh.position.y - ship.position.y) < 2.25) {
            health = Math.max(0, health - 1);
            callbacks.setHealth(health);
            invulnerability = 1.2;
          } else {
            callbacks.addScore(5);
          }
          enemy.alive = false;
          scene.remove(enemy.mesh);
          spawnEnemy(-36 - Math.random() * 15);
        }
      }
      passiveTimer += dt;
      if (passiveTimer >= 0.6) {
        callbacks.addScore(3);
        passiveTimer = 0;
      }
      if (health <= 0) callbacks.onGameOver();
    },
  };
  handle.reset();
  return handle;
}

function createTerraBuilderEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, accent, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#2c2b45", 0.01);
  addGameLighting(scene, "#fbbf24", true);
  camera.position.set(11, 10, 11);
  camera.lookAt(0, 0.7, 0);

  const islandTop = new THREE.Mesh(new THREE.CylinderGeometry(9.3, 9.1, 0.8, 8), new THREE.MeshStandardMaterial({ map: makeIslandTopTexture(), roughness: 0.7 }));
  islandTop.position.y = -0.35;
  islandTop.receiveShadow = true;
  scene.add(islandTop);
  const underside = new THREE.Mesh(new THREE.ConeGeometry(8.1, 7.4, 8), new THREE.MeshStandardMaterial({ color: "#263250", roughness: 0.85, flatShading: true }));
  underside.rotation.x = Math.PI;
  underside.position.y = -4.4;
  scene.add(underside);
  [0.2, 1.8, 3.4, 5.0].forEach((angle) => {
    const x = Math.cos(angle) * 8.1;
    const z = Math.sin(angle) * 8.1;
    const waterfall = new THREE.Mesh(new THREE.PlaneGeometry(1.0, 6.4), new THREE.MeshBasicMaterial({ color: "#38bdf8", transparent: true, opacity: 0.52, side: THREE.DoubleSide, depthWrite: false }));
    waterfall.position.set(x, -3.7, z);
    waterfall.lookAt(x * 1.8, -3.7, z * 1.8);
    scene.add(waterfall);
  });
  for (let i = 0; i < 6; i++) {
    const cloud = createCloudCluster("#e0f2fe", 0.24);
    const angle = (i / 6) * Math.PI * 2;
    cloud.position.set(Math.cos(angle) * 12.5, -4.8 - (i % 2) * 0.9, Math.sin(angle) * 12.5);
    scene.add(cloud);
  }

  const drones: THREE.Group[] = [];
  for (let i = 0; i < 3; i++) {
    const drone = new THREE.Group();
    const body = new THREE.Mesh(new THREE.OctahedronGeometry(0.25, 0), neonMaterial(i % 2 === 0 ? "#38bdf8" : "#fde047", 1.8));
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.03, 8, 20), metallicMaterial("#e2e8f0"));
    ring.rotation.x = Math.PI / 2;
    drone.add(body, ring);
    scene.add(drone);
    drones.push(drone);
  }

  const spacing = 1.52;
  const gridGroup = new THREE.Group();
  for (let i = -2; i <= 2; i++) {
    const lineX = new THREE.Mesh(new THREE.BoxGeometry(0.045, 0.04, spacing * 5), new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.72 }));
    lineX.position.set(i * spacing, 0.09, 0);
    const lineZ = new THREE.Mesh(new THREE.BoxGeometry(spacing * 5, 0.04, 0.045), new THREE.MeshBasicMaterial({ color: "#7dd3fc", transparent: true, opacity: 0.72 }));
    lineZ.position.set(0, 0.09, i * spacing);
    gridGroup.add(lineX, lineZ);
  }
  scene.add(gridGroup);

  const hoverTile = new THREE.Mesh(new THREE.BoxGeometry(spacing * 0.88, 0.08, spacing * 0.88), new THREE.MeshBasicMaterial({ color: "#c4b5fd", transparent: true, opacity: 0.42 }));
  hoverTile.position.y = 0.13;
  hoverTile.visible = false;
  scene.add(hoverTile);

  const structuresGroup = new THREE.Group();
  scene.add(structuresGroup);
  const placedTiles = new Set<string>();
  let activeType: BuildType = "tower";
  let orbitAngle = 0.78;
  let dragging = false;
  let lastX = 0;
  let pointerStart = { x: 0, y: 0 };
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  const groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.08);

  function place(col: number, row: number, type: BuildType, award = true) {
    const key = `${col},${row}`;
    if (placedTiles.has(key)) return;
    placedTiles.add(key);
    const building = createStructure(type, accent);
    building.position.set(col * spacing, 0.1, row * spacing);
    building.scale.set(0.01, 0.01, 0.01);
    building.userData.popProgress = 0;
    structuresGroup.add(building);
    if (award) {
      callbacks.setBuildCount(placedTiles.size);
      callbacks.addScore(100);
    }
  }

  const starters: Array<[number, number, BuildType]> = [
    [-1, -1, "tower"], [1, 0, "tower"], [0, 1, "crystal"], [-2, 1, "house"], [2, -1, "spire"],
    [0, -2, "park"], [-2, -1, "house"], [1, 2, "park"], [2, 1, "house"],
  ];
  starters.forEach(([col, row, type]) => place(col, row, type, false));
  callbacks.setBuildCount(placedTiles.size);
  callbacks.addScore(placedTiles.size * 100);

  function getTile(clientX: number, clientY: number, canvas: HTMLCanvasElement, cam: THREE.PerspectiveCamera) {
    const rect = canvas.getBoundingClientRect();
    pointer.x = ((clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(pointer, cam);
    const hit = new THREE.Vector3();
    if (!raycaster.ray.intersectPlane(groundPlane, hit)) return null;
    const col = Math.round(hit.x / spacing);
    const row = Math.round(hit.z / spacing);
    if (Math.abs(col) > 2 || Math.abs(row) > 2) return null;
    return { col, row };
  }

  const handle: GameEngineHandle = {
    reset() {
      while (structuresGroup.children.length) structuresGroup.remove(structuresGroup.children[0]);
      placedTiles.clear();
      starters.forEach(([col, row, type]) => place(col, row, type, false));
      callbacks.setBuildCount(placedTiles.size);
      callbacks.addScore(placedTiles.size * 100);
    },
    setBuildType(type) { activeType = type; },
    onPointerDown(event) {
      dragging = true;
      lastX = event.clientX;
      pointerStart = { x: event.clientX, y: event.clientY };
    },
    onPointerMove(event, canvas) {
      if (dragging) {
        orbitAngle -= (event.clientX - lastX) * 0.008;
        lastX = event.clientX;
      }
      const tile = getTile(event.clientX, event.clientY, canvas, camera);
      if (tile && !placedTiles.has(`${tile.col},${tile.row}`)) {
        hoverTile.visible = true;
        hoverTile.position.x = tile.col * spacing;
        hoverTile.position.z = tile.row * spacing;
      } else {
        hoverTile.visible = false;
      }
    },
    onPointerUp(event, canvas) {
      const moved = Math.hypot(event.clientX - pointerStart.x, event.clientY - pointerStart.y);
      if (dragging && moved < 8) {
        const tile = getTile(event.clientX, event.clientY, canvas, camera);
        if (tile) place(tile.col, tile.row, activeType, true);
      }
      dragging = false;
    },
    update(dt, elapsed, _controls, playing) {
      drones.forEach((drone, i) => {
        const angle = elapsed * (0.35 + i * 0.12) + i * 2.1;
        drone.position.set(Math.cos(angle) * (6.7 + i * 1.2), 3.6 + Math.sin(elapsed * 2 + i) * 0.45, Math.sin(angle) * (6.7 + i * 1.2));
        drone.rotation.y += dt * 2;
      });
      structuresGroup.children.forEach((child) => {
        const progress = Number(child.userData.popProgress ?? 1);
        if (progress < 1) {
          const next = Math.min(1, progress + dt * 4.5);
          child.userData.popProgress = next;
          const eased = 1 - Math.pow(1 - next, 3);
          child.scale.set(eased, eased, eased);
        }
      });
      if (!playing) orbitAngle += dt * 0.18;
      camera.position.set(Math.sin(orbitAngle) * 15.5, 10.6, Math.cos(orbitAngle) * 15.5);
      camera.lookAt(0, 0.6, 0);
    },
  };
  return handle;
}

function createMechArenaEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#181729", 0.013);
  addGameLighting(scene, "#f97316", false);
  camera.position.set(0, 8.5, 12.2);
  camera.lookAt(0, 0.8, 0);

  const sparkPositions = new Float32Array(140 * 3);
  for (let i = 0; i < 140; i++) {
    const angle = Math.random() * Math.PI * 2;
    const r = 2.5 + Math.random() * 7.5;
    sparkPositions[i * 3] = Math.cos(angle) * r;
    sparkPositions[i * 3 + 1] = Math.random() * 4.5;
    sparkPositions[i * 3 + 2] = Math.sin(angle) * r;
  }
  const sparkGeo = new THREE.BufferGeometry();
  sparkGeo.setAttribute("position", new THREE.BufferAttribute(sparkPositions, 3));
  const sparks = new THREE.Points(sparkGeo, new THREE.PointsMaterial({ color: "#fb923c", size: 0.13, transparent: true, opacity: 0.85 }));
  scene.add(sparks);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(10.5, 11.1, 0.8, 40),
    new THREE.MeshStandardMaterial({ map: makeArenaFloorTexture("#38bdf8"), roughness: 0.42, metalness: 0.58 })
  );
  floor.position.y = -0.4;
  floor.receiveShadow = true;
  scene.add(floor);
  [4.2, 7.4, 10.2].forEach((r, i) => {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(r, 0.09, 10, 64), neonMaterial(i === 1 ? "#f97316" : "#38bdf8", 1.8));
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.08;
    scene.add(ring);
  });
  for (let i = 0; i < 8; i++) {
    const angle = (i / 8) * Math.PI * 2;
    const x = Math.cos(angle) * 10.1;
    const z = Math.sin(angle) * 10.1;
    const pylon = new THREE.Mesh(new THREE.BoxGeometry(0.72, 3.2, 0.72), metallicMaterial("#27314f", 0.35));
    pylon.position.set(x, 1.6, z);
    pylon.castShadow = true;
    const cap = new THREE.Mesh(new THREE.BoxGeometry(0.88, 0.24, 0.88), neonMaterial("#f97316", 2));
    cap.position.set(x, 3.28, z);
    scene.add(pylon, cap);
  }

  // Central reactor monument
  const reactorBase = new THREE.Mesh(new THREE.CylinderGeometry(1.15, 1.5, 0.5, 12), metallicMaterial("#1e293b"));
  reactorBase.position.set(0, 0.25, -3.5);
  const reactorCore = new THREE.Mesh(new THREE.OctahedronGeometry(0.55, 0), neonMaterial("#38bdf8", 2.2));
  reactorCore.position.set(0, 1.45, -3.5);
  scene.add(reactorBase, reactorCore);

  const mech = createDetailedMech();
  mech.position.set(0, 0, 2.4);
  scene.add(mech);

  const bots: Array<{ mesh: THREE.Group; alive: boolean; phase: number }> = [];
  function spawnBot() {
    const bot = new THREE.Group();
    const hull = new THREE.Mesh(new THREE.DodecahedronGeometry(0.66, 0), metallicMaterial("#7f1d1d", 0.28));
    hull.position.y = 1.15;
    hull.castShadow = true;
    const eye = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.16, 0.1), neonMaterial("#facc15", 2.4));
    eye.position.set(0, 1.22, -0.58);
    const rotor = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.05, 8, 24), neonMaterial("#fb7185", 1.8));
    rotor.rotation.x = Math.PI / 2;
    rotor.position.y = 1.3;
    bot.add(hull, eye, rotor);
    const angle = Math.random() * Math.PI * 2;
    const r = 6.2 + Math.random() * 2;
    bot.position.set(Math.cos(angle) * r, 0, Math.sin(angle) * r);
    scene.add(bot);
    bots.push({ mesh: bot, alive: true, phase: Math.random() * 6 });
  }
  for (let i = 0; i < 5; i++) spawnBot();

  const shots: Array<{ mesh: THREE.Mesh; target: THREE.Vector3; alive: boolean }> = [];
  const bursts: Array<{ mesh: THREE.Mesh; life: number }> = [];
  let health = 3;
  let invulnerability = 0;
  let fireCooldown = 0;
  let elapsedTime = 0;

  function fire() {
    if (fireCooldown > 0) return;
    fireCooldown = 0.27;
    const nearest = bots.filter((b) => b.alive).sort((a, b) => a.mesh.position.distanceTo(mech.position) - b.mesh.position.distanceTo(mech.position))[0];
    const target = nearest ? nearest.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)) : mech.position.clone().add(new THREE.Vector3(0, 1.5, -6));
    const pulse = new THREE.Mesh(new THREE.SphereGeometry(0.22, 12, 12), neonMaterial("#38bdf8", 2.6));
    pulse.position.copy(mech.position).add(new THREE.Vector3(0, 1.55, -0.8));
    scene.add(pulse);
    shots.push({ mesh: pulse, target, alive: true });
  }

  function spawnBurst(position: THREE.Vector3) {
    for (let i = 0; i < 8; i++) {
      const spark = new THREE.Mesh(new THREE.OctahedronGeometry(0.13, 0), neonMaterial(i % 2 === 0 ? "#f97316" : "#38bdf8", 2.2));
      spark.position.copy(position);
      scene.add(spark);
      bursts.push({ mesh: spark, life: 0.55 });
    }
  }

  const handle: GameEngineHandle = {
    reset() {
      bots.forEach((bot) => scene.remove(bot.mesh));
      bots.length = 0;
      shots.forEach((shot) => scene.remove(shot.mesh));
      shots.length = 0;
      bursts.forEach((burst) => scene.remove(burst.mesh));
      bursts.length = 0;
      mech.position.set(0, 0, 2.4);
      for (let i = 0; i < 5; i++) spawnBot();
      health = 3;
      invulnerability = 0;
      fireCooldown = 0;
      elapsedTime = 0;
      callbacks.setHealth(3);
    },
    onFire() { fire(); },
    update(dt, elapsed, controls, playing) {
      reactorCore.rotation.y += dt * 1.5;
      reactorCore.position.y = 1.45 + Math.sin(elapsed * 3) * 0.18;
      sparks.rotation.y += dt * 0.18;
      if (!playing) {
        mech.rotation.y = Math.sin(elapsed * 0.7) * 0.25;
        camera.position.set(0, 8.5, 12.2);
        camera.lookAt(0, 0.8, 0);
        return;
      }
      elapsedTime += dt;
      const moveX = Number(controls.right) - Number(controls.left);
      const moveZ = Number(controls.down) - Number(controls.up);
      mech.position.x += moveX * dt * 5.2;
      mech.position.z += moveZ * dt * 5.2;
      const dist = Math.hypot(mech.position.x, mech.position.z);
      if (dist > 8.35) {
        mech.position.x = (mech.position.x / dist) * 8.35;
        mech.position.z = (mech.position.z / dist) * 8.35;
      }
      mech.position.y = Math.sin(elapsed * 5) * 0.045;
      const target = bots.filter((b) => b.alive).sort((a, b) => a.mesh.position.distanceTo(mech.position) - b.mesh.position.distanceTo(mech.position))[0];
      if (target) {
        const desired = Math.atan2(-(target.mesh.position.x - mech.position.x), -(target.mesh.position.z - mech.position.z));
        mech.rotation.y = THREE.MathUtils.damp(mech.rotation.y, desired, 7, dt);
      }
      camera.position.x = THREE.MathUtils.damp(camera.position.x, mech.position.x * 0.45, 3.5, dt);
      camera.position.z = THREE.MathUtils.damp(camera.position.z, 12.0 + mech.position.z * 0.42, 3.5, dt);
      camera.position.y = 8.3;
      camera.lookAt(mech.position.x * 0.5, 0.85, mech.position.z * 0.5);

      fireCooldown = Math.max(0, fireCooldown - dt);
      if (controls.fire) fire();
      for (let i = shots.length - 1; i >= 0; i--) {
        const shot = shots[i];
        const dir = shot.mesh.position.clone().sub(shot.target);
        if (dir.length() < 0.55) {
          let hit = false;
          for (const bot of bots) {
            if (bot.alive && bot.mesh.position.distanceTo(shot.target) < 2.5) {
              bot.alive = false;
              spawnBurst(bot.mesh.position.clone().add(new THREE.Vector3(0, 1.1, 0)));
              scene.remove(bot.mesh);
              callbacks.addScore(45);
              spawnBot();
              hit = true;
              break;
            }
          }
          if (!hit) spawnBurst(shot.target);
          scene.remove(shot.mesh);
          shots.splice(i, 1);
        } else {
          dir.normalize().multiplyScalar(21 * dt);
          shot.mesh.position.sub(dir);
        }
      }
      for (let i = bursts.length - 1; i >= 0; i--) {
        const burst = bursts[i];
        burst.life -= dt;
        burst.mesh.scale.setScalar(Math.max(0.01, burst.life * 2));
        burst.mesh.position.y += dt * 1.4;
        if (burst.life <= 0) {
          scene.remove(burst.mesh);
          bursts.splice(i, 1);
        }
      }
      invulnerability = Math.max(0, invulnerability - dt);
      bots.forEach((bot) => {
        if (!bot.alive) return;
        bot.mesh.rotation.y += dt * 1.3;
        bot.mesh.children[2].rotation.z += dt * 3;
        bot.mesh.position.y = Math.sin(elapsed * 3.5 + bot.phase) * 0.14;
        const toPlayer = new THREE.Vector3(mech.position.x - bot.mesh.position.x, 0, mech.position.z - bot.mesh.position.z);
        if (toPlayer.length() > 1.25) {
          toPlayer.normalize().multiplyScalar(dt * (1.15 + elapsedTime * 0.022));
          bot.mesh.position.x += toPlayer.x;
          bot.mesh.position.z += toPlayer.z;
        } else if (invulnerability <= 0) {
          health = Math.max(0, health - 1);
          callbacks.setHealth(health);
          invulnerability = 1.2;
          const angle = Math.random() * Math.PI * 2;
          bot.mesh.position.set(Math.cos(angle) * 8.4, 0, Math.sin(angle) * 8.4);
        }
      });
      if (health <= 0) callbacks.onGameOver();
    },
  };
  handle.reset();
  return handle;
}

function createMushroom(color: string, scale = 1) {
  const group = new THREE.Group();
  const stem = new THREE.Mesh(
    new THREE.CylinderGeometry(0.16 * scale, 0.28 * scale, 1.8 * scale, 8),
    new THREE.MeshStandardMaterial({ color: "#a5f3fc", emissive: color, emissiveIntensity: 0.85, roughness: 0.38 })
  );
  stem.position.y = 0.9 * scale;
  const cap = new THREE.Mesh(
    new THREE.SphereGeometry(1.15 * scale, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56),
    new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 1.25, transparent: true, opacity: 0.8, roughness: 0.28, side: THREE.DoubleSide })
  );
  cap.position.y = 1.55 * scale;
  const rim = new THREE.Mesh(new THREE.TorusGeometry(1.1 * scale, 0.05 * scale, 8, 24), neonMaterial(color, 2.3));
  rim.rotation.x = Math.PI / 2;
  rim.position.y = 1.58 * scale;
  group.add(stem, cap, rim);
  return group;
}

function createForestRunnerEngine(ctx: EngineContext): GameEngineHandle {
  const { scene, camera, callbacks } = ctx;
  scene.background = null;
  scene.fog = new THREE.FogExp2("#09192b", 0.014);
  addGameLighting(scene, "#22d3ee", false);
  camera.position.set(0, 3.6, 8.8);
  camera.lookAt(0, 0.7, -14);

  const glowLightA = new THREE.PointLight("#22d3ee", 24, 18);
  glowLightA.position.set(-5, 4, -4);
  const glowLightB = new THREE.PointLight("#c084fc", 22, 18);
  glowLightB.position.set(5, 3.5, -12);
  scene.add(glowLightA, glowLightB);

  const fireflyPositions = new Float32Array(120 * 3);
  for (let i = 0; i < 120; i++) {
    fireflyPositions[i * 3] = (Math.random() - 0.5) * 22;
    fireflyPositions[i * 3 + 1] = 0.4 + Math.random() * 7;
    fireflyPositions[i * 3 + 2] = -Math.random() * 55 + 5;
  }
  const fireflyGeo = new THREE.BufferGeometry();
  fireflyGeo.setAttribute("position", new THREE.BufferAttribute(fireflyPositions, 3));
  const fireflies = new THREE.Points(fireflyGeo, new THREE.PointsMaterial({ color: "#fde047", size: 0.16, transparent: true, opacity: 0.85 }));
  scene.add(fireflies);

  const pathSegments: Array<{ group: THREE.Group; crystal?: THREE.Group; hazard?: THREE.Group; collected: boolean; hit: boolean }> = [];
  const stoneMat = metallicMaterial("#273047", 0.62, 0.28);
  for (let i = 0; i < 13; i++) {
    const segment = new THREE.Group();
    const slab = new THREE.Mesh(new THREE.BoxGeometry(5.3, 0.36, 4.1), stoneMat);
    slab.position.y = -0.18;
    slab.receiveShadow = true;
    segment.add(slab);
    [-2.55, 2.55].forEach((x, sideIndex) => {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.1, 4.1), neonMaterial(sideIndex === 0 ? "#22d3ee" : "#c084fc", 1.8));
      rail.position.set(x, 0.04, 0);
      segment.add(rail);
      const mushroom = createMushroom(sideIndex === 0 ? (i % 2 === 0 ? "#22d3ee" : "#c084fc") : (i % 2 === 0 ? "#e879f9" : "#2dd4bf"), 0.85 + (i % 3) * 0.28);
      mushroom.position.set(x + (x > 0 ? 2.3 : -2.3), -0.2, ((i + sideIndex) % 3 - 1) * 0.9);
      segment.add(mushroom);
    });
    const entry: { group: THREE.Group; crystal?: THREE.Group; hazard?: THREE.Group; collected: boolean; hit: boolean } = { group: segment, collected: false, hit: false };
    if (i > 0 && i % 2 === 0) {
      const crystal = createDetailedCrystal(i % 4 === 0 ? "#e879f9" : "#22d3ee", 0.72);
      crystal.position.set([-1.25, 0, 1.25][Math.floor(i / 2) % 3], 0.95, 0);
      segment.add(crystal);
      entry.crystal = crystal;
    }
    if (i > 4 && i % 4 === 2) {
      const hazard = new THREE.Group();
      const core = new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), neonMaterial("#f43f5e", 1.8));
      core.position.y = 0.68;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.045, 8, 18), neonMaterial("#fb923c", 1.6));
      ring.rotation.x = Math.PI / 2;
      ring.position.y = 0.68;
      hazard.add(core, ring);
      hazard.position.set(i % 8 === 2 ? -1.25 : 1.25, 0, 0);
      segment.add(hazard);
      entry.hazard = hazard;
    }
    segment.position.z = 3.5 - i * 4.2;
    scene.add(segment);
    pathSegments.push(entry);
  }

  const explorer = new THREE.Group();
  const cloak = new THREE.Mesh(new THREE.ConeGeometry(0.52, 1.35, 8), metallicMaterial("#1e1b4b", 0.45, 0.45));
  cloak.position.y = 0.72;
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 12), neonMaterial("#67e8f9", 1.6));
  head.position.y = 1.45;
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.68, 0.045, 8, 24), neonMaterial("#22d3ee", 2));
  ring.rotation.x = Math.PI / 2;
  ring.position.y = 0.14;
  const explorerLight = new THREE.PointLight("#22d3ee", 12, 7);
  explorerLight.position.y = 1.4;
  explorer.add(cloak, head, ring, explorerLight);
  explorer.position.set(0, 0, 2.2);
  scene.add(explorer);

  let playerX = 0;
  let jumpVelocity = 0;
  let health = 3;
  let timer = 60;
  let invulnerability = 0;
  let passiveTimer = 0;
  let elapsedTime = 0;

  const handle: GameEngineHandle = {
    reset() {
      playerX = 0;
      jumpVelocity = 0;
      explorer.position.set(0, 0, 2.2);
      health = 3;
      timer = 60;
      invulnerability = 0;
      elapsedTime = 0;
      pathSegments.forEach((entry, index) => {
        entry.group.position.z = 3.5 - index * 4.2;
        entry.collected = false;
        entry.hit = false;
        if (entry.crystal) entry.crystal.visible = true;
        if (entry.hazard) entry.hazard.visible = true;
      });
      callbacks.setHealth(3);
      callbacks.setTimeLeft(60);
    },
    onJump() {
      if (explorer.position.y < 0.12) jumpVelocity = 6.2;
    },
    update(dt, elapsed, controls, playing) {
      fireflies.rotation.y += dt * 0.03;
      ring.rotation.z += dt * 1.8;
      if (!playing) {
        camera.position.set(Math.sin(elapsed * 0.3) * 0.8, 3.6, 8.8);
        camera.lookAt(0, 0.7, -14);
        return;
      }
      elapsedTime += dt;
      const steer = Number(controls.right) - Number(controls.left);
      playerX = THREE.MathUtils.clamp(playerX + steer * dt * 6.5, -2.15, 2.15);
      explorer.position.x = THREE.MathUtils.damp(explorer.position.x, playerX, 12, dt);
      explorer.rotation.z = THREE.MathUtils.damp(explorer.rotation.z, -steer * 0.18, 9, dt);
      jumpVelocity -= 15.5 * dt;
      explorer.position.y = Math.max(0, explorer.position.y + jumpVelocity * dt);
      if (explorer.position.y === 0) jumpVelocity = 0;
      camera.position.x = THREE.MathUtils.damp(camera.position.x, explorer.position.x * 0.38, 4, dt);
      camera.position.y = 3.55;
      camera.position.z = 8.8;
      camera.lookAt(explorer.position.x * 0.3, 0.7, -14);

      const speed = Math.min(15, 8.5 + elapsedTime * 0.12);
      invulnerability = Math.max(0, invulnerability - dt);
      for (const entry of pathSegments) {
        entry.group.position.z += speed * dt;
        if (entry.crystal && !entry.collected) {
          entry.crystal.rotation.y += dt * 2.2;
          if (Math.hypot(entry.crystal.position.x - explorer.position.x, entry.group.position.z - explorer.position.z) < 1.25 && explorer.position.y < 1.9) {
            entry.collected = true;
            entry.crystal.visible = false;
            callbacks.addScore(35);
          }
        }
        if (entry.hazard && !entry.hit) {
          entry.hazard.rotation.y += dt * 2;
          if (Math.hypot(entry.hazard.position.x - explorer.position.x, entry.group.position.z - explorer.position.z) < 0.8 && explorer.position.y < 0.85 && invulnerability <= 0) {
            entry.hit = true;
            entry.hazard.visible = false;
            health = Math.max(0, health - 1);
            callbacks.setHealth(health);
            invulnerability = 1.2;
          }
        }
        if (entry.group.position.z > 10.2) {
          entry.group.position.z -= pathSegments.length * 4.2;
          entry.collected = false;
          entry.hit = false;
          if (entry.crystal) entry.crystal.visible = true;
          if (entry.hazard) entry.hazard.visible = true;
        }
      }
      passiveTimer += dt;
      if (passiveTimer > 0.5) {
        callbacks.addScore(3);
        passiveTimer = 0;
      }
      timer -= dt;
      callbacks.setTimeLeft(Math.max(0, Math.ceil(timer)));
      if (health <= 0 || timer <= 0) callbacks.onGameOver();
    },
  };
  handle.reset();
  return handle;
}

export function createGameEngine(id: string, ctx: EngineContext): GameEngineHandle {
  if (id === "crystal-realm") return createCrystalRealmEngine(ctx);
  if (id === "cosmic-blaster") return createCosmicBlasterEngine(ctx);
  if (id === "terra-builder") return createTerraBuilderEngine(ctx);
  if (id === "mech-arena") return createMechArenaEngine(ctx);
  if (id === "forest-runner") return createForestRunnerEngine(ctx);
  return createNeonDriftEngine(ctx);
}
