"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import {
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowUp,
  Box,
  Crosshair,
  Gamepad2,
  Gem,
  Gauge,
  Pause,
  Play,
  RotateCcw,
  Rocket,
  Shield,
  Sparkles,
  Swords,
  Trees,
  Trophy,
  Zap,
} from "lucide-react";
import {
  createGameEngine,
  type BuildType,
  type GameControlState,
  type GameEngineHandle,
} from "@/components/three-game-engines";

export const GAME_ENGINES = [
  { id: "neon-drift", label: "Neon Drift 3D", category: "3D Racing", icon: Gauge, accent: "#ec4899" },
  { id: "crystal-realm", label: "Crystal Quest 3D", category: "3D Adventure", icon: Gem, accent: "#2dd4bf" },
  { id: "cosmic-blaster", label: "Cosmic Blaster 3D", category: "3D Sci-Fi", icon: Rocket, accent: "#38bdf8" },
  { id: "terra-builder", label: "Terra Builder 3D", category: "3D Strategy", icon: Box, accent: "#fbbf24" },
  { id: "mech-arena", label: "Mech Arena 3D", category: "3D Action", icon: Swords, accent: "#f97316" },
  { id: "forest-runner", label: "Bioluminescent Forest", category: "3D Fantasy", icon: Trees, accent: "#22d3ee" },
] as const;

const ART_BACKDROPS: Record<string, string> = {
  "neon-drift": "/images/neon-drift.png",
  "crystal-realm": "/images/crystal-realm.png",
  "cosmic-blaster": "/images/cosmic-arena.png",
  "terra-builder": "/images/terra-builder.png",
  "mech-arena": "/images/mech-arena.png",
  "forest-runner": "/images/neon-forest.png",
};

type GamePhase = "ready" | "playing" | "paused" | "gameover";

type GameStageProps = {
  engine?: string;
  title?: string;
  accent?: string;
  compact?: boolean;
  onEngineChange?: (engine: string) => void;
};

function resolveEngine(engine?: string): string {
  return GAME_ENGINES.some((game) => game.id === engine) ? engine! : "neon-drift";
}

const CONTROLS_GUIDE: Record<string, string> = {
  "neon-drift": "Use ← → or A / D to steer the 3D hypercar through the neon city. Collect cyan energy crystals and avoid glowing barriers.",
  "crystal-realm": "Use WASD or Arrow Keys to move around the floating 3D island. Collect glowing crystals, evade shadow guardians, and drag to orbit the camera.",
  "cosmic-blaster": "Fly your 3D starfighter with WASD or Arrow Keys. Press Space, click the arena, or tap FIRE to destroy incoming drones inside the asteroid corridor.",
  "terra-builder": "Select a 3D structure below and click an empty grid tile to build. Drag across the scene to orbit the floating island camera.",
  "mech-arena": "Move your 3D battle mech with WASD or Arrow Keys. Your mech auto-targets nearby bots—press Space, click the arena, or tap FIRE to launch plasma pulses.",
  "forest-runner": "Use ← → or A / D to steer along the glowing mushroom trail. Press ↑ or W to jump over red hazards and collect glowing crystals.",
};

export function GameStage({ engine, title, accent = "#a855f7", compact = false, onEngineChange }: GameStageProps) {
  const activeEngine = resolveEngine(engine);
  const activeMeta = GAME_ENGINES.find((item) => item.id === activeEngine) ?? GAME_ENGINES[0];
  const hostRef = useRef<HTMLDivElement>(null);
  const engineRef = useRef<GameEngineHandle | null>(null);
  const phaseRef = useRef<GamePhase>("ready");
  const controlsRef = useRef<GameControlState>({ left: false, right: false, up: false, down: false, fire: false });
  const scoreRef = useRef(0);
  const bestScoreRef = useRef(0);
  const [phase, setPhase] = useState<GamePhase>("ready");
  const [score, setScore] = useState(0);
  const [health, setHealth] = useState(3);
  const [timeLeft, setTimeLeft] = useState(60);
  const [bestScore, setBestScore] = useState(0);
  const [buildType, setBuildType] = useState<BuildType>("tower");
  const [buildCount, setBuildCount] = useState(9);
  const [artBackdropEnabled, setArtBackdropEnabled] = useState(true);
  const [webglError, setWebglError] = useState(false);
  const [renderQuality, setRenderQuality] = useState("PBR · SHADOWS · 60 FPS");

  useEffect(() => {
    let saved = 0;
    try {
      const parsed = Number(window.localStorage.getItem(`nversebest_${activeEngine}`) ?? "0");
      if (Number.isFinite(parsed)) saved = parsed;
    } catch {
      saved = 0;
    }
    bestScoreRef.current = saved;
    setBestScore(saved);
  }, [activeEngine]);

  const addScore = useCallback((points: number) => {
    const next = Math.max(0, Math.round(scoreRef.current + points));
    scoreRef.current = next;
    setScore(next);
    if (next > bestScoreRef.current) {
      bestScoreRef.current = next;
      setBestScore(next);
      try {
        window.localStorage.setItem(`nversebest_${activeEngine}`, String(next));
      } catch {
        // Ignore storage failures.
      }
    }
  }, [activeEngine]);

  const beginGame = useCallback(() => {
    setWebglError(false);
    scoreRef.current = 0;
    setScore(0);
    setHealth(3);
    setTimeLeft(60);
    phaseRef.current = "playing";
    setPhase("playing");
    engineRef.current?.reset();
  }, []);

  const togglePause = useCallback(() => {
    if (phaseRef.current === "playing") {
      phaseRef.current = "paused";
      setPhase("paused");
    } else if (phaseRef.current === "paused") {
      phaseRef.current = "playing";
      setPhase("playing");
    }
  }, []);

  useEffect(() => {
    engineRef.current?.setBuildType?.(buildType);
  }, [buildType]);

  useEffect(() => {
    phaseRef.current = activeEngine === "terra-builder" ? "playing" : "ready";
    setPhase(phaseRef.current);
    scoreRef.current = 0;
    setScore(0);
    setHealth(3);
    setTimeLeft(60);
    setBuildCount(activeEngine === "terra-builder" ? 9 : 0);
    setWebglError(false);

    const host = hostRef.current;
    if (!host) return;
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    } catch {
      setWebglError(true);
      return;
    }
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.65));
    const width = Math.max(host.clientWidth, 320);
    const height = Math.max(host.clientHeight, compact ? 380 : 480);
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 0);
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.04;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.innerHTML = "";
    host.appendChild(renderer.domElement);
    const canvas = renderer.domElement;
    canvas.style.display = "block";
    canvas.style.width = "100%";
    canvas.style.height = "100%";
    canvas.style.touchAction = "none";

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(58, width / height, 0.1, 180);
    const pmrem = new THREE.PMREMGenerator(renderer);
    const roomEnvironment = new RoomEnvironment();
    const envTarget = pmrem.fromScene(roomEnvironment, 0.04);
    scene.environment = envTarget.texture;
    roomEnvironment.dispose();
    pmrem.dispose();

    let frameId = 0;
    const engine = createGameEngine(activeEngine, {
      scene,
      camera,
      accent,
      callbacks: {
        addScore,
        setHealth,
        setTimeLeft,
        setBuildCount,
        onGameOver() {
          phaseRef.current = "gameover";
          setPhase("gameover");
        },
      },
    });
    engineRef.current = engine;
    engine.setBuildType?.(buildType);

    const onKeyDown = (event: KeyboardEvent) => {
      const tag = (event.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      if (event.code === "ArrowLeft" || event.code === "KeyA") controlsRef.current.left = true;
      if (event.code === "ArrowRight" || event.code === "KeyD") controlsRef.current.right = true;
      if (event.code === "ArrowUp" || event.code === "KeyW") {
        controlsRef.current.up = true;
        if (phaseRef.current === "playing" && activeEngine === "forest-runner") engine.onJump?.();
      }
      if (event.code === "ArrowDown" || event.code === "KeyS") controlsRef.current.down = true;
      if (event.code === "Space") {
        event.preventDefault();
        controlsRef.current.fire = true;
        if (phaseRef.current === "playing") engine.onFire?.();
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      if (event.code === "ArrowLeft" || event.code === "KeyA") controlsRef.current.left = false;
      if (event.code === "ArrowRight" || event.code === "KeyD") controlsRef.current.right = false;
      if (event.code === "ArrowUp" || event.code === "KeyW") controlsRef.current.up = false;
      if (event.code === "ArrowDown" || event.code === "KeyS") controlsRef.current.down = false;
      if (event.code === "Space") controlsRef.current.fire = false;
    };

    const onPointerDown = (event: PointerEvent) => {
      if (activeEngine === "terra-builder" && phaseRef.current === "playing") {
        engine.onPointerDown?.(event, canvas);
      } else if (activeEngine === "crystal-realm") {
        engine.onPointerDown?.(event, canvas);
      } else if ((activeEngine === "cosmic-blaster" || activeEngine === "mech-arena") && phaseRef.current === "playing") {
        controlsRef.current.fire = true;
        engine.onFire?.();
        window.setTimeout(() => { controlsRef.current.fire = false; }, 130);
      }
    };
    const onPointerMove = (event: PointerEvent) => {
      if (activeEngine === "terra-builder" && phaseRef.current === "playing") {
        engine.onPointerMove?.(event, canvas);
      } else if (activeEngine === "crystal-realm") {
        engine.onPointerMove?.(event, canvas);
      }
    };
    const onPointerUp = (event: PointerEvent) => {
      controlsRef.current.fire = false;
      engine.onPointerUp?.(event, canvas);
    };

    canvas.addEventListener("pointerdown", onPointerDown);
    window.addEventListener("pointermove", onPointerMove);
    window.addEventListener("pointerup", onPointerUp);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("keyup", onKeyUp);

    const resizeObserver = new ResizeObserver(() => {
      if (!host) return;
      const nextWidth = Math.max(host.clientWidth, 320);
      const nextHeight = Math.max(host.clientHeight, compact ? 380 : 480);
      camera.aspect = nextWidth / nextHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(nextWidth, nextHeight);
    });
    resizeObserver.observe(host);

    let lastTime = performance.now();
    let elapsed = 0;
    let fpsFrames = 0;
    let fpsTimer = 0;
    const animate = (now: number) => {
      frameId = requestAnimationFrame(animate);
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsed += dt;
      engine.update(dt, elapsed, controlsRef.current, phaseRef.current === "playing");
      renderer.render(scene, camera);
      fpsFrames++;
      fpsTimer += dt;
      if (fpsTimer >= 2.5) {
        const fps = Math.min(60, Math.round(fpsFrames / fpsTimer));
        setRenderQuality(`PBR · SHADOWS · ${fps} FPS`);
        fpsFrames = 0;
        fpsTimer = 0;
      }
    };
    frameId = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(frameId);
      resizeObserver.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("keyup", onKeyUp);
      if (engineRef.current === engine) engineRef.current = null;
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points || object instanceof THREE.Line) {
          object.geometry?.dispose?.();
          const materials = Array.isArray(object.material) ? object.material : [object.material];
          materials.forEach((material) => {
            if (!material) return;
            Object.values(material as unknown as Record<string, unknown>).forEach((value) => {
              if (value instanceof THREE.Texture) value.dispose();
            });
            material.dispose();
          });
        }
      });
      envTarget.dispose();
      renderer.dispose();
      if (canvas.parentElement === host) host.removeChild(canvas);
    };
  }, [activeEngine, accent, compact, addScore]); // eslint-disable-line react-hooks/exhaustive-deps

  const bindTouch = (direction: keyof GameControlState) => ({
    onPointerDown: (event: React.PointerEvent) => {
      event.preventDefault();
      controlsRef.current[direction] = true;
      if (direction === "fire") engineRef.current?.onFire?.();
      if (direction === "up" && activeEngine === "forest-runner") engineRef.current?.onJump?.();
    },
    onPointerUp: () => { controlsRef.current[direction] = false; },
    onPointerLeave: () => { controlsRef.current[direction] = false; },
    onPointerCancel: () => { controlsRef.current[direction] = false; },
  });

  return (
    <div className="overflow-hidden rounded-2xl border border-violet-400/20 bg-[#070a17] shadow-[0_22px_70px_rgba(0,0,0,0.55)]">
      {onEngineChange && (
        <div className="flex flex-wrap items-center gap-1.5 border-b border-white/10 bg-[#101426] p-2">
          {GAME_ENGINES.map((game) => {
            const Icon = game.icon;
            const selected = game.id === activeEngine;
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onEngineChange(game.id)}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-2 text-[11px] font-semibold transition-colors ${
                  selected ? "bg-violet-500/25 text-white ring-1 ring-violet-400/45" : "text-slate-400 hover:bg-white/6 hover:text-slate-100"
                }`}
              >
                <Icon className="h-3.5 w-3.5" style={{ color: game.accent }} />
                <span>{game.label}</span>
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#0c1020] px-4 py-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/20 text-violet-200 ring-1 ring-violet-400/30">
            <activeMeta.icon className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="display-font text-sm font-bold text-white">{title ?? activeMeta.label}</span>
              <span className="hidden rounded bg-emerald-500/15 px-1.5 py-0.5 text-[9px] font-bold text-emerald-300 sm:inline">REAL 3D</span>
            </div>
            <div className="text-[11px] text-slate-400">{activeMeta.category} · Three.js WebGL · {renderQuality}</div>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
            <span className="text-slate-500">SCORE </span>
            <span className="font-bold text-cyan-300">{score}</span>
          </div>
          <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
            <span className="text-slate-500">BEST </span>
            <span className="font-bold text-amber-300">{bestScore}</span>
          </div>
          {activeEngine === "crystal-realm" || activeEngine === "forest-runner" ? (
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
              <span className="text-slate-500">TIME </span>
              <span className="font-bold text-emerald-300">{timeLeft}s</span>
            </div>
          ) : activeEngine === "terra-builder" ? (
            <div className="rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
              <span className="text-slate-500">BUILT </span>
              <span className="font-bold text-amber-300">{buildCount}/25</span>
            </div>
          ) : (
            <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5">
              <Shield className="h-3.5 w-3.5 text-rose-400" />
              {[1, 2, 3].map((index) => (
                <span key={index} className={`h-2.5 w-2.5 rounded-full ${health >= index ? "bg-rose-400 shadow-[0_0_8px_#fb7185]" : "bg-slate-700"}`} />
              ))}
            </div>
          )}
          <button
            type="button"
            onClick={() => setArtBackdropEnabled((previous) => !previous)}
            className={`rounded-lg border px-2.5 py-1.5 text-[11px] font-semibold ${artBackdropEnabled ? "border-violet-400/45 bg-violet-500/20 text-violet-200" : "border-white/10 bg-white/5 text-slate-400"}`}
            title="Toggle key art environment behind the live 3D game"
          >
            Art BG: {artBackdropEnabled ? "ON" : "OFF"}
          </button>
          {phase === "playing" && activeEngine !== "terra-builder" && (
            <button type="button" onClick={togglePause} className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/12" aria-label="Pause game"><Pause className="h-4 w-4" /></button>
          )}
          <button type="button" onClick={beginGame} className="rounded-lg border border-white/10 bg-white/5 p-1.5 text-slate-300 hover:bg-white/12" aria-label="Restart game"><RotateCcw className="h-4 w-4" /></button>
        </div>
      </div>

      <div className={`relative w-full overflow-hidden bg-[#060814] ${compact ? "h-[390px] sm:h-[450px]" : "h-[470px] sm:h-[560px] lg:h-[620px]"}`}>
        {artBackdropEnabled ? (
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <img src={ART_BACKDROPS[activeEngine]} alt="" className="h-full w-full scale-[1.03] object-cover opacity-[0.52]" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#060814]/85 via-[#060814]/10 to-[#060814]/45" />
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_32%,rgba(4,6,16,0.68)_100%)]" />
          </div>
        ) : (
          <div className="pointer-events-none absolute inset-0 bg-[#070a18]" />
        )}
        <div ref={hostRef} className="relative z-10 h-full w-full" />
        {webglError && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0a0d1b] text-center">
            <Sparkles className="h-9 w-9 text-violet-400" />
            <p className="mt-3 text-sm text-slate-300">Real-time WebGL is unavailable in this browser context.</p>
          </div>
        )}
        {(phase === "ready" || phase === "paused" || phase === "gameover") && !webglError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-black/32 p-4 backdrop-blur-[2px]">
            <div className="glass-panel max-w-md rounded-2xl p-6 text-center shadow-2xl">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600/40 to-cyan-500/30 ring-1 ring-violet-400/40">
                {phase === "gameover" ? <Trophy className="h-6 w-6 text-amber-300" /> : <activeMeta.icon className="h-6 w-6 text-cyan-300" />}
              </div>
              <div className="mt-3 text-[10px] font-bold uppercase tracking-[0.2em] text-emerald-300">REAL-TIME 3D WEBGL EXPERIENCE</div>
              <h3 className="display-font mt-1.5 text-xl font-bold text-white">
                {phase === "ready" ? title ?? activeMeta.label : phase === "paused" ? "3D Game Paused" : "Mission Complete"}
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-300">{CONTROLS_GUIDE[activeEngine]}</p>
              {phase === "gameover" && (
                <div className="mt-4 rounded-xl bg-white/5 px-3 py-2 text-sm">
                  Final Score: <span className="font-bold text-cyan-300">{score}</span> · Best: <span className="font-bold text-amber-300">{bestScore}</span>
                </div>
              )}
              <button type="button" onClick={beginGame} className="btn-primary mt-5 w-full !py-3">
                <Play className="h-4 w-4 fill-current" />
                {phase === "gameover" ? "Play 3D Again" : phase === "paused" ? "Resume 3D Game" : "Launch Real 3D Game"}
              </button>
            </div>
          </div>
        )}

        {phase === "playing" && activeEngine === "terra-builder" && (
          <div className="absolute bottom-3 left-1/2 z-20 flex max-w-[95%] -translate-x-1/2 flex-wrap items-center justify-center gap-1.5 rounded-xl border border-white/15 bg-[#0b0f1f]/92 p-1.5 shadow-xl backdrop-blur-md">
            {(["tower", "house", "park", "crystal", "spire"] as BuildType[]).map((type) => (
              <button
                key={type}
                type="button"
                onClick={() => setBuildType(type)}
                className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold capitalize transition-colors ${buildType === type ? "bg-violet-500 text-white" : "text-slate-300 hover:bg-white/10"}`}
              >
                {type}
              </button>
            ))}
          </div>
        )}

        {phase === "playing" && activeEngine !== "terra-builder" && !webglError && (
          <>
            <div className="pointer-events-none absolute left-3 top-3 z-20 flex items-center gap-1.5 rounded-lg border border-emerald-400/25 bg-black/55 px-2.5 py-1.5 text-[10px] font-bold text-emerald-300 backdrop-blur-md">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              LIVE 3D ENGINE
            </div>
            <div className="pointer-events-none absolute bottom-3 left-3 right-3 z-20 flex items-end justify-between">
              <div className="pointer-events-auto flex gap-1.5 rounded-xl border border-white/12 bg-[#0b0f1e]/82 p-1.5 backdrop-blur-md">
                <button type="button" {...bindTouch("left")} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white active:bg-violet-500" aria-label="Move left"><ArrowLeft className="h-4 w-4" /></button>
                <button type="button" {...bindTouch("up")} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white active:bg-violet-500" aria-label="Move up"><ArrowUp className="h-4 w-4" /></button>
                <button type="button" {...bindTouch("down")} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white active:bg-violet-500" aria-label="Move down"><ArrowDown className="h-4 w-4" /></button>
                <button type="button" {...bindTouch("right")} className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10 text-white active:bg-violet-500" aria-label="Move right"><ArrowRight className="h-4 w-4" /></button>
              </div>
              {(activeEngine === "cosmic-blaster" || activeEngine === "mech-arena") ? (
                <button
                  type="button"
                  {...bindTouch("fire")}
                  className="pointer-events-auto flex h-11 items-center gap-1.5 rounded-xl bg-gradient-to-r from-rose-500 to-orange-500 px-4 text-xs font-bold text-white shadow-lg"
                >
                  <Crosshair className="h-4 w-4" /> FIRE PLASMA
                </button>
              ) : activeEngine === "forest-runner" ? (
                <button
                  type="button"
                  {...bindTouch("up")}
                  className="pointer-events-auto flex h-11 items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-4 text-xs font-bold text-white shadow-lg"
                >
                  <ArrowUp className="h-4 w-4" /> JUMP
                </button>
              ) : (
                <div className="hidden items-center gap-1.5 rounded-lg bg-black/60 px-3 py-1.5 text-[11px] text-slate-300 backdrop-blur-md sm:flex">
                  <Zap className="h-3.5 w-3.5 text-cyan-300" />
                  {activeEngine === "neon-drift" ? "Steer left / right · Dodge barriers" : "WASD / Arrows · Drag to orbit camera"}
                </div>
              )}
            </div>
          </>
        )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 bg-[#0b0f1d] px-4 py-2.5 text-[11px] text-slate-400">
        <span className="flex items-center gap-1.5"><Gamepad2 className="h-3.5 w-3.5 text-violet-300" /> Engine: <strong className="text-slate-200">{activeMeta.label}</strong></span>
        <span>{CONTROLS_GUIDE[activeEngine]}</span>
      </div>
    </div>
  );
}
