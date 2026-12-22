import React, { useState, useRef, useEffect, useCallback } from 'react';
import { Canvas } from '@react-three/fiber';
import * as THREE from 'three';
import {
  GAME_STATES,
  GAME_MODES,
  BEE_TYPES,
  WEAPONS,
  POWERUP_TYPES
} from './constants/gameData';
import { useARCamera, CAMERA_STATUS } from './hooks/useARCamera';
import { useDeviceOrientationAim } from './hooks/useDeviceOrientationAim';
import { ARBattleScene } from './components/ARBattleScene';
import { GameHUD } from './components/GameHUD';
import { RadarMinimap } from './components/RadarMinimap';
import {
  TitleScreen,
  TutorialModal,
  LoadoutScreen,
  CameraPermissionModal,
  CountdownOverlay,
  PauseModal,
  ResultScreen
} from './components/MenuScreens';
import { soundManager } from './utils/soundManager';

let entityIdCounter = 1;
function nextEntityId(prefix = 'ent') {
  entityIdCounter += 1;
  return `${prefix}_${entityIdCounter}_${Math.random().toString(36).slice(2, 6)}`;
}

function createExplosionDirections(count = 14) {
  const dirs = [];
  for (let i = 0; i < count; i += 1) {
    const theta = Math.random() * Math.PI * 2;
    const phi = Math.acos(2 * Math.random() - 1);
    dirs.push({
      x: Math.sin(phi) * Math.cos(theta),
      y: Math.sin(phi) * Math.sin(theta),
      z: Math.cos(phi),
      speed: 0.55 + Math.random() * 0.85
    });
  }
  return dirs;
}

export default function App() {
  const [gameState, setGameState] = useState(GAME_STATES.TITLE);
  const [selectedModeId, setSelectedModeId] = useState('SURVIVAL');
  const [selectedWeaponId, setSelectedWeaponId] = useState('BUG_BLASTER');
  const [countdown, setCountdown] = useState(3);
  const [isMuted, setIsMuted] = useState(false);
  const [endlessUnlocked, setEndlessUnlocked] = useState(false);

  // Camera & AR hook
  const {
    attachVideoElement,
    cameraStatus,
    cameraError,
    webXRSupported,
    arTrackingMode,
    requestRearCamera,
    activateSimulatedAR
  } = useARCamera();

  // Aiming & Gyroscope hook
  const {
    gyroEnabled,
    gyroSupported,
    lookOffsetRef,
    enableGyro,
    toggleGyro,
    recenterAim,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp
  } = useDeviceOrientationAim();

  // Mutable 3D entity refs for zero-allocation 60fps animation loop
  const beesRef = useRef([]);
  const powerUpsRef = useRef([]);
  const burstsRef = useRef([]);
  const beamsRef = useRef([]);
  const activeCameraRef = useRef(null);
  const [sceneEntityVersion, setSceneEntityVersion] = useState(0);

  // Game progression & weapon cooldown refs
  const waveSpawnQueueRef = useRef([]);
  const lastSpawnAtRef = useRef(0);
  const lastPowerUpSpawnAtRef = useRef(0);
  const lastShotAtRef = useRef(0);
  const comboTimeoutRef = useRef(null);
  const rapidFireUntilRef = useRef(0);
  const reloadTimeoutRef = useRef(null);

  // React state for HUD and end-of-game stats
  const [hudState, setHudState] = useState({
    modeId: 'SURVIVAL',
    wave: 1,
    score: 0,
    combo: 1,
    maxCombo: 1,
    kills: 0,
    bossesDefeated: 0,
    shotsFired: 0,
    shotsHit: 0,
    health: 100,
    shield: 50,
    remainingBees: 0,
    timeLeft: 90,
    isReloading: false,
    laserHeat: 0,
    laserOverheated: false,
    rapidFireActive: false,
    damageFlash: false,
    nukeFlash: false,
    ammoByWeapon: {
      BUG_BLASTER: Infinity,
      LASER_GUN: WEAPONS.LASER_GUN.maxAmmo,
      FREEZE_CANNON: WEAPONS.FREEZE_CANNON.maxAmmo,
      ELECTRIC_BLASTER: WEAPONS.ELECTRIC_BLASTER.maxAmmo,
      MEGA_BOMB: WEAPONS.MEGA_BOMB.maxAmmo
    }
  });

  const [floatingPopups, setFloatingPopups] = useState([]);
  const [hitMarker, setHitMarker] = useState(null);
  const [muzzleFlash, setMuzzleFlash] = useState(null);

  const addFloatingPopup = useCallback((text, colorClass = 'text-amber-300', size = 'md') => {
    const id = nextEntityId('pop');
    const offsetX = Math.round((Math.random() - 0.5) * 90);
    setFloatingPopups((prev) => [...prev.slice(-6), { id, text, colorClass, size, offsetX }]);
    setTimeout(() => {
      setFloatingPopups((prev) => prev.filter((p) => p.id !== id));
    }, 850);
  }, []);

  const spawnExplosionBurst = useCallback((position, color = '#f59e0b', radius = 2.4, scale = 1.2) => {
    const burst = {
      id: nextEntityId('burst'),
      position: { ...position },
      color,
      radius,
      scale,
      createdAt: performance.now(),
      durationMs: 460,
      directions: createExplosionDirections(14)
    };
    burstsRef.current = [...burstsRef.current, burst];
    setSceneEntityVersion((v) => v + 1);
  }, []);

  const spawnBeamEffect = useCallback((start, end, color = '#d8b4fe') => {
    const beam = {
      id: nextEntityId('beam'),
      start: { ...start },
      end: { ...end },
      color,
      createdAt: performance.now(),
      durationMs: 180
    };
    beamsRef.current = [...beamsRef.current, beam];
    setSceneEntityVersion((v) => v + 1);
  }, []);

  // Build wave spawn queue based on game mode and wave number
  const buildWaveQueue = useCallback((modeId, waveNumber) => {
    const queue = [];

    if (modeId === 'BOSS_BATTLE') {
      queue.push('BOSS');
      const giantCount = 1 + waveNumber;
      const workerCount = 3 + waveNumber * 2;
      for (let i = 0; i < giantCount; i += 1) queue.push('GIANT');
      for (let i = 0; i < workerCount; i += 1) queue.push('WORKER');
      queue.push('EXPLOSIVE');
      return queue;
    }

    const totalStandard = 5 + waveNumber * 3;
    for (let i = 0; i < totalStandard; i += 1) {
      const roll = Math.random();
      if (waveNumber >= 2 && roll < 0.22) {
        queue.push('EXPLOSIVE');
      } else if (waveNumber >= 2 && roll < 0.44) {
        queue.push('GIANT');
      } else {
        queue.push('WORKER');
      }
    }

    // Milestone Boss Queen encounter every 3rd wave (Wave 3, 6, 9...)
    if (waveNumber % 3 === 0) {
      queue.unshift('BOSS');
    }

    return queue;
  }, []);

  const spawnBeeFromType = useCallback((type, waveNumber) => {
    const cfg = BEE_TYPES[type] || BEE_TYPES.WORKER;
    const difficultyMultiplier = 1 + (waveNumber - 1) * 0.12;

    // Spawn in a 3D arc relative to the player's current camera heading so bees appear in real-world space
    const currentYaw = lookOffsetRef.current ? lookOffsetRef.current.yaw : 0;
    const angleYaw = currentYaw + (Math.random() - 0.5) * 1.45;
    const distance = type === 'BOSS' ? 11.5 : 8.5 + Math.random() * 5.0;
    const targetDistance = type === 'BOSS' ? 6.5 : 2.6 + Math.random() * 1.2;
    const height = (Math.random() - 0.5) * 3.2;

    const x = Math.sin(angleYaw) * distance;
    const z = -Math.cos(angleYaw) * distance;

    const bee = {
      id: nextEntityId('bee'),
      type,
      hp: Math.round(cfg.maxHp * (type === 'BOSS' ? 1 + (waveNumber - 1) * 0.18 : difficultyMultiplier)),
      maxHp: Math.round(cfg.maxHp * (type === 'BOSS' ? 1 + (waveNumber - 1) * 0.18 : difficultyMultiplier)),
      speed: cfg.speed * (1 + (waveNumber - 1) * 0.07),
      currentDistance: distance,
      targetDistance,
      baseY: height * 0.45,
      position: { x, y: height, z },
      originAngle: angleYaw,
      phase: Math.random() * Math.PI * 2,
      strafeSpeed: 1.0 + Math.random() * 1.1,
      strafeRadius: type === 'BOSS' ? 0.28 : 0.16 + Math.random() * 0.16,
      lastHitAt: 0,
      lastAttackAt: performance.now(),
      lastBossSummonAt: performance.now(),
      slowedUntil: 0,
      dying: false,
      dyingStartedAt: 0
    };

    beesRef.current = [...beesRef.current, bee];
    setSceneEntityVersion((v) => v + 1);
  }, []);

  const spawnRandomPowerUpCrate = useCallback(() => {
    const types = Object.keys(POWERUP_TYPES);
    const chosen = types[Math.floor(Math.random() * types.length)];
    const currentYaw = lookOffsetRef.current ? lookOffsetRef.current.yaw : 0;
    const angle = currentYaw + (Math.random() - 0.5) * 1.1;
    const dist = 6.5 + Math.random() * 2.5;
    const crate = {
      id: nextEntityId('pwr'),
      powerUpType: chosen,
      position: {
        x: Math.sin(angle) * dist,
        y: (Math.random() - 0.5) * 2.2,
        z: -Math.cos(angle) * dist
      },
      phase: Math.random() * Math.PI * 2,
      createdAt: performance.now()
    };
    powerUpsRef.current = [...powerUpsRef.current.slice(-2), crate];
    setSceneEntityVersion((v) => v + 1);
  }, [lookOffsetRef]);

  const startWave = useCallback(
    (waveNumber, modeId) => {
      const queue = buildWaveQueue(modeId, waveNumber);
      waveSpawnQueueRef.current = queue;
      lastSpawnAtRef.current = performance.now() - 800;

      const isBossWave = queue.includes('BOSS');
      soundManager.playWaveAlert(isBossWave);
      addFloatingPopup(
        isBossWave ? `⚠ WAVE ${waveNumber}: QUEEN VESPIRA INCOMING!` : `WAVE ${waveNumber} STARTED!`,
        isBossWave ? 'text-purple-300' : 'text-amber-300',
        'lg'
      );

      setHudState((prev) => ({
        ...prev,
        wave: waveNumber,
        remainingBees: queue.length + beesRef.current.filter((b) => !b.dying).length
      }));
    },
    [buildWaveQueue, addFloatingPopup]
  );

  // Initialize a fresh match and start 3-2-1 countdown
  const beginCountdownAndMatch = useCallback(
    (modeId = selectedModeId) => {
      beesRef.current = [];
      powerUpsRef.current = [];
      burstsRef.current = [];
      beamsRef.current = [];
      waveSpawnQueueRef.current = [];
      rapidFireUntilRef.current = 0;
      setEndlessUnlocked(false);
      recenterAim();

      const modeConfig = GAME_MODES[modeId] || GAME_MODES.SURVIVAL;

      setHudState({
        modeId,
        wave: 1,
        score: 0,
        combo: 1,
        maxCombo: 1,
        kills: 0,
        bossesDefeated: 0,
        shotsFired: 0,
        shotsHit: 0,
        health: 100,
        shield: modeId === 'BOSS_BATTLE' ? 100 : 50,
        remainingBees: 0,
        timeLeft: modeConfig.durationSeconds || 90,
        isReloading: false,
        laserHeat: 0,
        laserOverheated: false,
        rapidFireActive: false,
        damageFlash: false,
        nukeFlash: false,
        ammoByWeapon: {
          BUG_BLASTER: Infinity,
          LASER_GUN: WEAPONS.LASER_GUN.maxAmmo,
          FREEZE_CANNON: WEAPONS.FREEZE_CANNON.maxAmmo,
          ELECTRIC_BLASTER: WEAPONS.ELECTRIC_BLASTER.maxAmmo,
          MEGA_BOMB: WEAPONS.MEGA_BOMB.maxAmmo
        }
      });

      setSceneEntityVersion((v) => v + 1);
      setCountdown(3);
      setGameState(GAME_STATES.COUNTDOWN);
    },
    [selectedModeId, recenterAim]
  );

  // Countdown timer effect
  useEffect(() => {
    if (gameState !== GAME_STATES.COUNTDOWN) return undefined;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setGameState(GAME_STATES.PLAYING);
          soundManager.startSwarmBuzz();
          startWave(1, selectedModeId);
          return 0;
        }
        return prev - 1;
      });
    }, 850);

    return () => clearInterval(timer);
  }, [gameState, selectedModeId, startWave]);

  // Auto-pause when browser tab becomes hidden/inactive
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden && gameState === GAME_STATES.PLAYING) {
        setGameState(GAME_STATES.PAUSED);
        soundManager.updateSwarmBuzz(0);
      }
    };
    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, [gameState]);

  // Reload current weapon
  const handleReload = useCallback(() => {
    const weapon = WEAPONS[selectedWeaponId];
    if (!weapon || weapon.maxAmmo === Infinity) return;

    setHudState((prev) => {
      if (prev.isReloading || prev.ammoByWeapon[selectedWeaponId] === weapon.maxAmmo) {
        return prev;
      }
      soundManager.playReload();
      if (reloadTimeoutRef.current) clearTimeout(reloadTimeoutRef.current);
      reloadTimeoutRef.current = setTimeout(() => {
        setHudState((curr) => ({
          ...curr,
          isReloading: false,
          laserHeat: selectedWeaponId === 'LASER_GUN' ? 0 : curr.laserHeat,
          laserOverheated: false,
          ammoByWeapon: {
            ...curr.ammoByWeapon,
            [selectedWeaponId]: weapon.maxAmmo
          }
        }));
        addFloatingPopup(`${weapon.shortName} RELOADED!`, 'text-cyan-300', 'md');
      }, weapon.reloadTimeMs);

      return { ...prev, isReloading: true };
    });
  }, [selectedWeaponId, addFloatingPopup]);

  // Apply power-up effect when player shoots a floating Power-Up Crate
  const activatePowerUp = useCallback(
    (powerUpType) => {
      const cfg = POWERUP_TYPES[powerUpType];
      if (!cfg) return;
      soundManager.playPowerUp();
      addFloatingPopup(cfg.shortLabel, 'text-emerald-300', 'lg');

      const now = performance.now();
      if (powerUpType === 'RAPID_FIRE') {
        rapidFireUntilRef.current = now + cfg.durationMs;
        setHudState((prev) => ({
          ...prev,
          rapidFireActive: true,
          laserHeat: 0,
          laserOverheated: false
        }));
      } else if (powerUpType === 'SHIELD') {
        setHudState((prev) => ({
          ...prev,
          shield: Math.min(100, prev.shield + cfg.amount)
        }));
      } else if (powerUpType === 'HEALTH_PACK') {
        setHudState((prev) => ({
          ...prev,
          health: Math.min(100, prev.health + cfg.amount)
        }));
      } else if (powerUpType === 'BONUS_SCORE') {
        setHudState((prev) => ({
          ...prev,
          score: prev.score + cfg.scoreBonus * prev.combo,
          combo: Math.min(10, prev.combo + 1)
        }));
      } else if (powerUpType === 'EXTRA_AMMO') {
        setHudState((prev) => ({
          ...prev,
          isReloading: false,
          ammoByWeapon: {
            BUG_BLASTER: Infinity,
            LASER_GUN: WEAPONS.LASER_GUN.maxAmmo,
            FREEZE_CANNON: WEAPONS.FREEZE_CANNON.maxAmmo,
            ELECTRIC_BLASTER: WEAPONS.ELECTRIC_BLASTER.maxAmmo,
            MEGA_BOMB: Math.min(5, prev.ammoByWeapon.MEGA_BOMB + 1)
          }
        }));
      }
    },
    [addFloatingPopup]
  );

  // Handle bee defeat, chain explosions, score & combo updates
  const markBeeDefeated = useCallback(
    (bee, isCrit = false) => {
      if (bee.dying) return { bonusScore: 0, killsCount: 0, bossesCount: 0 };

      bee.dying = true;
      bee.dyingStartedAt = performance.now();

      const cfg = BEE_TYPES[bee.type] || BEE_TYPES.WORKER;
      const isBoss = bee.type === 'BOSS';
      const isExplosive = bee.type === 'EXPLOSIVE';

      soundManager.playBeeDefeat(isBoss, isExplosive);
      spawnExplosionBurst(
        bee.position,
        isExplosive ? '#ef4444' : isBoss ? '#a855f7' : cfg.bodyColor,
        isBoss ? 4.2 : isExplosive ? 3.5 : 2.1,
        isBoss ? 1.8 : 1.15
      );

      let totalScore = cfg.score * (isCrit ? 1.5 : 1);
      let totalKills = 1;
      let totalBosses = isBoss ? 1 : 0;

      // If an Explosive Bee is defeated, trigger a chain blast that damages nearby bees!
      if (isExplosive) {
        addFloatingPopup('💥 VOLATILE CHAIN BLAST!', 'text-red-400', 'lg');
        beesRef.current.forEach((other) => {
          if (other.id !== bee.id && !other.dying) {
            const dx = other.position.x - bee.position.x;
            const dy = other.position.y - bee.position.y;
            const dz = other.position.z - bee.position.z;
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
            if (dist <= BEE_TYPES.EXPLOSIVE.explosionRadius) {
              other.hp -= BEE_TYPES.EXPLOSIVE.explosionDamageToBees;
              other.lastHitAt = performance.now();
              if (other.hp <= 0) {
                const sub = markBeeDefeated(other, false);
                totalScore += sub.bonusScore;
                totalKills += sub.killsCount;
                totalBosses += sub.bossesCount;
              }
            }
          }
        });
      }

      // Chance to drop a Power-Up Crate on defeat
      if (Math.random() < (isBoss ? 1.0 : 0.22)) {
        spawnRandomPowerUpCrate();
      }

      return {
        bonusScore: Math.round(totalScore),
        killsCount: totalKills,
        bossesCount: totalBosses
      };
    },
    [spawnExplosionBurst, addFloatingPopup, spawnRandomPowerUpCrate]
  );

  // Core Shooting Mechanics & Screen-Space / Ray-Aligned Hit Detection
  const handleFireWeapon = useCallback(() => {
    if (gameState !== GAME_STATES.PLAYING) return;

    const weapon = WEAPONS[selectedWeaponId] || WEAPONS.BUG_BLASTER;
    const now = performance.now();
    const isRapid = now < rapidFireUntilRef.current;
    const effectiveCooldown = isRapid ? weapon.fireRateMs * 0.48 : weapon.fireRateMs;

    if (now - lastShotAtRef.current < effectiveCooldown) return;
    if (hudState.isReloading) return;

    if (selectedWeaponId === 'LASER_GUN' && hudState.laserOverheated) {
      addFloatingPopup('LASER COOLING DOWN!', 'text-red-400', 'md');
      return;
    }

    const currentAmmo = hudState.ammoByWeapon[selectedWeaponId];
    if (weapon.maxAmmo !== Infinity && currentAmmo <= 0) {
      handleReload();
      return;
    }

    lastShotAtRef.current = now;
    soundManager.playWeaponFire(selectedWeaponId);
    setMuzzleFlash({ id: nextEntityId('mzl') });

    const camera = activeCameraRef.current;
    const muzzleOrigin = {
      x: Math.sin(lookOffsetRef.current.yaw) * 0.4,
      y: -0.35 + Math.sin(lookOffsetRef.current.pitch) * 0.2,
      z: -0.6
    };

    let anyHit = false;
    let anyCrit = false;
    let scoreGained = 0;
    let killsGained = 0;
    let bossesGained = 0;

    // 1. Check if player shot a floating Power-Up Crate
    if (camera && powerUpsRef.current.length > 0) {
      const remainingCrates = [];
      powerUpsRef.current.forEach((crate) => {
        const vec = new THREE.Vector3(crate.position.x, crate.position.y, crate.position.z);
        vec.project(camera);
        const screenDist = Math.hypot(vec.x, vec.y);
        if (vec.z < 1 && screenDist <= 0.22) {
          anyHit = true;
          spawnExplosionBurst(crate.position, '#22c55e', 1.8, 1.0);
          activatePowerUp(crate.powerUpType);
        } else {
          remainingCrates.push(crate);
        }
      });
      powerUpsRef.current = remainingCrates;
    }

    // 2. MEGA BOMB special: Screen-wide shockwave hitting all active bees
    if (selectedWeaponId === 'MEGA_BOMB') {
      setHudState((prev) => ({ ...prev, nukeFlash: true }));
      setTimeout(() => setHudState((prev) => ({ ...prev, nukeFlash: false })), 450);

      beesRef.current.forEach((bee) => {
        if (bee.dying) return;
        anyHit = true;
        const dmg = bee.type === 'BOSS' ? weapon.bossDamage : weapon.damage;
        bee.hp -= dmg;
        bee.lastHitAt = now;
        spawnExplosionBurst(bee.position, '#f97316', 2.8, 1.35);

        if (bee.hp <= 0) {
          const res = markBeeDefeated(bee, true);
          scoreGained += res.bonusScore;
          killsGained += res.killsCount;
          bossesGained += res.bossesCount;
        }
      });
      addFloatingPopup('☢ NOVA SHOCKWAVE DETONATED!', 'text-amber-300', 'lg');
    } else if (camera) {
      // 3. Precision Ray / Screen-Center Crosshair Collision Detection for directional weapons
      const candidates = [];
      beesRef.current.forEach((bee) => {
        if (bee.dying) return;
        const cfg = BEE_TYPES[bee.type] || BEE_TYPES.WORKER;
        const worldPos = new THREE.Vector3(bee.position.x, bee.position.y, bee.position.z);
        const distance = worldPos.length();
        const projected = worldPos.clone().project(camera);

        // Must be in front of camera (projected.z < 1)
        if (projected.z < 1) {
          const radialNDC = Math.hypot(projected.x, projected.y);
          // Apparent angular hit tolerance scales with bee hitRadius, distance, and weapon spread
          const angularHitThreshold =
            (cfg.hitRadius / Math.max(2.2, distance)) * 1.45 * (0.85 + weapon.spread * 0.25);

          if (radialNDC <= angularHitThreshold) {
            candidates.push({
              bee,
              radialNDC,
              distance,
              isBullseye: radialNDC <= angularHitThreshold * 0.38
            });
          }
        }
      });

      // Sort by closest to crosshair center & nearest distance
      candidates.sort((a, b) => a.distance - b.distance);

      if (candidates.length > 0) {
        const primary = candidates[0];
        const targetBee = primary.bee;
        anyHit = true;
        anyCrit = primary.isBullseye;

        const critMultiplier = anyCrit ? 1.5 : 1.0;
        const finalDamage = Math.round(weapon.damage * critMultiplier);
        targetBee.hp -= finalDamage;
        targetBee.lastHitAt = now;

        spawnBeamEffect(muzzleOrigin, targetBee.position, weapon.beamColor);
        spawnExplosionBurst(targetBee.position, weapon.color, 1.3, 0.85);
        soundManager.playHit(anyCrit);

        if (anyCrit) {
          addFloatingPopup(`CRITICAL HIT! -${finalDamage}`, 'text-red-400', 'md');
        }

        // FREEZE CANNON: Chills & slows target + nearby bees
        if (selectedWeaponId === 'FREEZE_CANNON') {
          targetBee.slowedUntil = now + weapon.slowDurationMs;
          beesRef.current.forEach((other) => {
            if (!other.dying) {
              const dist = Math.hypot(
                other.position.x - targetBee.position.x,
                other.position.y - targetBee.position.y,
                other.position.z - targetBee.position.z
              );
              if (dist <= weapon.SplashRadius) {
                other.slowedUntil = now + weapon.slowDurationMs;
                if (other.id !== targetBee.id) {
                  other.hp -= Math.round(weapon.damage * 0.5);
                  other.lastHitAt = now;
                }
              }
            }
          });
          addFloatingPopup('❄ CRYO-SLOW APPLIED!', 'text-cyan-300', 'md');
        }

        // ELECTRIC BLASTER: Chains lightning across nearby bees
        if (selectedWeaponId === 'ELECTRIC_BLASTER') {
          const nearby = beesRef.current
            .filter((b) => !b.dying && b.id !== targetBee.id)
            .map((b) => ({
              bee: b,
              dist: Math.hypot(
                b.position.x - targetBee.position.x,
                b.position.y - targetBee.position.y,
                b.position.z - targetBee.position.z
              )
            }))
            .filter((item) => item.dist <= weapon.chainRadius)
            .sort((a, b) => a.dist - b.dist)
            .slice(0, weapon.maxChains);

          let prevPos = targetBee.position;
          nearby.forEach(({ bee: chainedBee }) => {
            chainedBee.hp -= weapon.chainDamage;
            chainedBee.lastHitAt = now;
            spawnBeamEffect(prevPos, chainedBee.position, '#d8b4fe');
            prevPos = chainedBee.position;
            if (chainedBee.hp <= 0) {
              const chainRes = markBeeDefeated(chainedBee, false);
              scoreGained += chainRes.bonusScore;
              killsGained += chainRes.killsCount;
              bossesGained += chainRes.bossesCount;
            }
          });
          if (nearby.length > 0) {
            addFloatingPopup(`⚡ ${nearby.length + 1}x ARC CHAIN!`, 'text-purple-300', 'md');
          }
        }

        if (targetBee.hp <= 0) {
          const res = markBeeDefeated(targetBee, anyCrit);
          scoreGained += res.bonusScore;
          killsGained += res.killsCount;
          bossesGained += res.bossesCount;
        }
      }
    }

    if (anyHit) {
      setHitMarker({ id: nextEntityId('hit'), isCrit: anyCrit });
      if (comboTimeoutRef.current) clearTimeout(comboTimeoutRef.current);
      comboTimeoutRef.current = setTimeout(() => {
        setHudState((prev) => ({ ...prev, combo: 1 }));
      }, 4200);
    }

    setHudState((prev) => {
      const nextAmmo =
        weapon.maxAmmo === Infinity
          ? Infinity
          : Math.max(0, prev.ammoByWeapon[selectedWeaponId] - 1);

      const nextCombo = anyHit
        ? Math.min(10, prev.combo + (killsGained > 0 ? 1 : 0))
        : prev.combo;

      const addedHeat =
        selectedWeaponId === 'LASER_GUN' && !isRapid ? weapon.heatPerShot || 28 : 0;
      const nextHeat = Math.min(100, prev.laserHeat + addedHeat);
      const nextOverheated = nextHeat >= 100 ? true : prev.laserOverheated;

      return {
        ...prev,
        shotsFired: prev.shotsFired + 1,
        shotsHit: prev.shotsHit + (anyHit ? 1 : 0),
        score: prev.score + scoreGained * prev.combo,
        combo: nextCombo,
        maxCombo: Math.max(prev.maxCombo, nextCombo),
        kills: prev.kills + killsGained,
        bossesDefeated: prev.bossesDefeated + bossesGained,
        laserHeat: nextHeat,
        laserOverheated: nextOverheated,
        ammoByWeapon: {
          ...prev.ammoByWeapon,
          [selectedWeaponId]: nextAmmo
        }
      };
    });

    setSceneEntityVersion((v) => v + 1);
  }, [
    gameState,
    selectedWeaponId,
    hudState.isReloading,
    hudState.laserOverheated,
    hudState.ammoByWeapon,
    lookOffsetRef,
    handleReload,
    addFloatingPopup,
    spawnExplosionBurst,
    spawnBeamEffect,
    activatePowerUp,
    markBeeDefeated
  ]);

  // Keyboard support for desktop testing (Space = Fire, R = Reload, 1-5 = Weapons, P/Escape = Pause)
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== GAME_STATES.PLAYING) return;
      if (e.code === 'Space') {
        e.preventDefault();
        handleFireWeapon();
      } else if (e.code === 'KeyR') {
        handleReload();
      } else if (e.code === 'Digit1') {
        setSelectedWeaponId('BUG_BLASTER');
      } else if (e.code === 'Digit2') {
        setSelectedWeaponId('LASER_GUN');
      } else if (e.code === 'Digit3') {
        setSelectedWeaponId('FREEZE_CANNON');
      } else if (e.code === 'Digit4') {
        setSelectedWeaponId('ELECTRIC_BLASTER');
      } else if (e.code === 'Digit5') {
        setSelectedWeaponId('MEGA_BOMB');
      } else if (e.code === 'Escape' || e.code === 'KeyP') {
        setGameState(GAME_STATES.PAUSED);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [gameState, handleFireWeapon, handleReload]);

  // Main 60fps 3D Scene Tick: AI movement, spawning, boss summons, attacks, and wave progression
  const handleSceneTick = useCallback(
    (delta, camera) => {
      activeCameraRef.current = camera;
      const now = performance.now();
      const modeConfig = GAME_MODES[selectedModeId] || GAME_MODES.SURVIVAL;

      // 1. Spawn queued bees at wave-scaled intervals
      const spawnIntervalMs = Math.max(480, 1450 - hudState.wave * 110);
      if (
        waveSpawnQueueRef.current.length > 0 &&
        beesRef.current.length < 14 &&
        now - lastSpawnAtRef.current >= spawnIntervalMs
      ) {
        const nextType = waveSpawnQueueRef.current.shift();
        lastSpawnAtRef.current = now;
        spawnBeeFromType(nextType, hudState.wave);
      }

      // 2. Periodic Power-Up Crate spawns in Practice or intense waves
      if (now - lastPowerUpSpawnAtRef.current > 14000) {
        lastPowerUpSpawnAtRef.current = now;
        if (powerUpsRef.current.length < 2) {
          spawnRandomPowerUpCrate();
        }
      }

      // 3. Update active bees flight paths, hovering, boss minion summons & player attacks
      let playerDamageTaken = 0;
      let closestBeeDist = 20;
      let closestBeePanX = 0;
      let hasBossAlive = false;
      let needsCleanup = false;

      beesRef.current.forEach((bee) => {
        if (bee.dying) {
          if (now - bee.dyingStartedAt > 360) {
            needsCleanup = true;
          }
          return;
        }

        if (bee.type === 'BOSS') hasBossAlive = true;

        const isSlowed = now < bee.slowedUntil;
        const speedFactor = isSlowed ? 0.35 : 1.0;
        const t = now * 0.001;

        // Advance bee radially toward its 3D world-anchored attack perimeter
        if (bee.currentDistance > bee.targetDistance) {
          bee.currentDistance = Math.max(
            bee.targetDistance,
            bee.currentDistance - bee.speed * speedFactor * delta * 0.85
          );
        }

        const currentAngle =
          bee.originAngle +
          Math.sin(t * bee.strafeSpeed + bee.phase) * bee.strafeRadius * speedFactor;
        const targetX = Math.sin(currentAngle) * bee.currentDistance;
        const targetZ = -Math.cos(currentAngle) * bee.currentDistance;
        const targetY =
          (bee.baseY || 0) + Math.cos(t * (bee.strafeSpeed * 1.3) + bee.phase) * 0.85;

        bee.position.x = THREE.MathUtils.lerp(bee.position.x, targetX, delta * 3.5);
        bee.position.z = THREE.MathUtils.lerp(bee.position.z, targetZ, delta * 3.5);
        bee.position.y = THREE.MathUtils.lerp(bee.position.y, targetY, delta * 2.5);

        const dist = Math.hypot(bee.position.x, bee.position.y, bee.position.z);
        if (dist < closestBeeDist) {
          closestBeeDist = dist;
          closestBeePanX = Math.max(-1, Math.min(1, bee.position.x / 8));
        }

        // Boss Queen special pattern: summons Worker or Explosive minions every 7.5 seconds
        if (bee.type === 'BOSS' && now - bee.lastBossSummonAt > 7500) {
          bee.lastBossSummonAt = now;
          if (beesRef.current.length < 12) {
            spawnBeeFromType('WORKER', hudState.wave);
            spawnBeeFromType(Math.random() < 0.4 ? 'EXPLOSIVE' : 'WORKER', hudState.wave);
            addFloatingPopup('👑 QUEEN SUMMONED SWARM DRONES!', 'text-purple-300', 'md');
          }
        }

        // Attack player when bee reaches strike range
        const attackInterval = bee.type === 'EXPLOSIVE' ? 1600 : 2300;
        if (bee.currentDistance <= bee.targetDistance + 0.6 && now - bee.lastAttackAt >= attackInterval) {
          bee.lastAttackAt = now;
          const cfg = BEE_TYPES[bee.type] || BEE_TYPES.WORKER;
          playerDamageTaken += cfg.damage;

          // Explosive bee detonates on contact with player
          if (bee.type === 'EXPLOSIVE') {
            bee.dying = true;
            bee.dyingStartedAt = now;
            spawnExplosionBurst(bee.position, '#ef4444', 3.2, 1.5);
            needsCleanup = true;
          }
        }
      });

      // Remove finished bursts, beams, and defeated bees
      const prevBurstsLen = burstsRef.current.length;
      burstsRef.current = burstsRef.current.filter((b) => now - b.createdAt < b.durationMs);
      const prevBeamsLen = beamsRef.current.length;
      beamsRef.current = beamsRef.current.filter((b) => now - b.createdAt < b.durationMs);

      if (needsCleanup) {
        beesRef.current = beesRef.current.filter(
          (b) => !(b.dying && now - b.dyingStartedAt > 360)
        );
      }

      if (
        needsCleanup ||
        burstsRef.current.length !== prevBurstsLen ||
        beamsRef.current.length !== prevBeamsLen
      ) {
        setSceneEntityVersion((v) => v + 1);
      }

      // Update spatialized Web Audio bee buzzing
      const activeCount = beesRef.current.filter((b) => !b.dying).length;
      soundManager.updateSwarmBuzz(activeCount, closestBeeDist, closestBeePanX, hasBossAlive);

      // Handle player damage (if mode has damage enabled)
      if (playerDamageTaken > 0 && modeConfig.hasDamage) {
        soundManager.playPlayerDamage();
        setHudState((prev) => {
          let remDmg = playerDamageTaken;
          let nextShield = prev.shield;
          if (nextShield > 0) {
            const absorbed = Math.min(nextShield, remDmg);
            nextShield -= absorbed;
            remDmg -= absorbed;
          }
          const nextHealth = Math.max(0, prev.health - remDmg);
          if (nextHealth <= 0) {
            soundManager.stopSwarmBuzz();
            setGameState(GAME_STATES.GAME_OVER);
          }
          return {
            ...prev,
            shield: nextShield,
            health: nextHealth,
            combo: 1,
            damageFlash: true
          };
        });
        setTimeout(() => {
          setHudState((prev) => ({ ...prev, damageFlash: false }));
        }, 280);
      }

      // Update HUD timers, laser cooldown, rapid-fire status & wave progression
      setHudState((prev) => {
        const nextHeat = Math.max(0, prev.laserHeat - delta * 26);
        const nextOverheated = nextHeat <= 15 ? false : prev.laserOverheated;
        const nextRapid = now < rapidFireUntilRef.current;
        const totalRemaining = activeCount + waveSpawnQueueRef.current.length;

        let nextTimeLeft = prev.timeLeft;
        if (modeConfig.hasTimer) {
          nextTimeLeft = Math.max(0, prev.timeLeft - delta);
          if (nextTimeLeft <= 0) {
            soundManager.stopSwarmBuzz();
            setGameState(GAME_STATES.VICTORY);
          }
        }

        // Check wave completion
        if (totalRemaining === 0 && gameState === GAME_STATES.PLAYING) {
          const maxWaves = modeConfig.maxWaves || 6;
          if (!modeConfig.hasTimer && !endlessUnlocked && prev.wave >= maxWaves) {
            soundManager.stopSwarmBuzz();
            setGameState(GAME_STATES.VICTORY);
          } else {
            const nextWaveNum = prev.wave + 1;
            setTimeout(() => {
              startWave(nextWaveNum, selectedModeId);
            }, 50);
          }
        }

        return {
          ...prev,
          remainingBees: totalRemaining,
          laserHeat: nextHeat,
          laserOverheated: nextOverheated,
          rapidFireActive: nextRapid,
          timeLeft: nextTimeLeft
        };
      });
    },
    [
      selectedModeId,
      hudState.wave,
      gameState,
      endlessUnlocked,
      spawnBeeFromType,
      spawnRandomPowerUpCrate,
      addFloatingPopup,
      spawnExplosionBurst,
      startWave
    ]
  );

  const activeBossBee = beesRef.current.find((b) => b.type === 'BOSS' && !b.dying) || null;
  const activeMode = GAME_MODES[selectedModeId] || GAME_MODES.SURVIVAL;

  return (
    <div
      className={`relative w-full h-full bg-zinc-950 overflow-hidden select-none ${
        gameState === GAME_STATES.PLAYING ? 'touch-none' : ''
      }`}
      onPointerDown={(e) => {
        if (gameState === GAME_STATES.PLAYING) {
          handlePointerDown(e.clientX, e.clientY);
        }
      }}
      onPointerMove={(e) => {
        if (gameState === GAME_STATES.PLAYING) {
          handlePointerMove(e.clientX, e.clientY);
        }
      }}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerUp}
    >
      {/* 1. LIVE REAR CAMERA FEED BACKGROUND */}
      <video
        ref={attachVideoElement}
        playsInline
        muted
        autoPlay
        className={`fixed inset-0 w-full h-full object-cover z-0 transition-opacity duration-500 ${
          cameraStatus === CAMERA_STATUS.ACTIVE_VIDEO ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
      />

      {/* Simulated Cyber-Hive Atmospheric Backdrop when Camera is inactive or in menu */}
      {cameraStatus !== CAMERA_STATUS.ACTIVE_VIDEO && (
        <div
          className="fixed inset-0 z-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-amber-950/35 via-zinc-950 to-black"
        />
      )}

      {/* Subtle Sci-Fi Scanline & Vignette Overlay */}
      <div className="pointer-events-none fixed inset-0 z-10 scanline-overlay opacity-35" />

      {/* 2. THREE.JS / REACT THREE FIBER 3D AUGMENTED REALITY OVERLAY */}
      <div className="fixed inset-0 z-10">
        <Canvas
          gl={{ alpha: true, antialias: true, powerPreference: 'high-performance' }}
          camera={{ position: [0, 0, 0], fov: 65, near: 0.1, far: 100 }}
        >
          <ARBattleScene
            beesRef={beesRef}
            powerUpsRef={powerUpsRef}
            burstsRef={burstsRef}
            beamsRef={beamsRef}
            lookOffsetRef={lookOffsetRef}
            isPlaying={gameState === GAME_STATES.PLAYING}
            arTrackingMode={arTrackingMode}
            onSceneTick={handleSceneTick}
            renderTrigger={sceneEntityVersion}
          />
        </Canvas>
      </div>

      {/* 3. ACTIVE GAMEPLAY HUD & RADAR MINIMAP */}
      {(gameState === GAME_STATES.PLAYING || gameState === GAME_STATES.PAUSED) && (
        <>
          <RadarMinimap bees={beesRef.current} lookYaw={lookOffsetRef.current.yaw} />
          <GameHUD
            hudState={hudState}
            selectedWeaponId={selectedWeaponId}
            onSelectWeapon={(wId) => {
              setSelectedWeaponId(wId);
              soundManager.init();
            }}
            onFire={handleFireWeapon}
            onReload={handleReload}
            onPause={() => {
              soundManager.updateSwarmBuzz(0);
              setGameState(GAME_STATES.PAUSED);
            }}
            onRecenterAim={recenterAim}
            gyroEnabled={gyroEnabled}
            gyroSupported={gyroSupported}
            onToggleGyro={toggleGyro}
            isMuted={isMuted}
            onToggleMute={() => {
              const muted = soundManager.toggleMute();
              setIsMuted(muted);
            }}
            arTrackingMode={arTrackingMode}
            bossBee={activeBossBee}
            floatingPopups={floatingPopups}
            hitMarker={hitMarker}
            muzzleFlash={muzzleFlash}
          />
        </>
      )}

      {/* 4. GAME STATE MENUS & FLOW OVERLAYS */}
      {gameState === GAME_STATES.TITLE && (
        <TitleScreen
          onStartSetup={() => {
            soundManager.init();
            setGameState(GAME_STATES.LOADOUT);
          }}
          onOpenTutorial={() => {
            soundManager.init();
            setGameState(GAME_STATES.TUTORIAL);
          }}
        />
      )}

      {gameState === GAME_STATES.TUTORIAL && (
        <TutorialModal
          onBack={() => setGameState(GAME_STATES.TITLE)}
          onContinue={() => setGameState(GAME_STATES.LOADOUT)}
        />
      )}

      {gameState === GAME_STATES.LOADOUT && (
        <LoadoutScreen
          selectedModeId={selectedModeId}
          onSelectMode={setSelectedModeId}
          selectedWeaponId={selectedWeaponId}
          onSelectWeapon={setSelectedWeaponId}
          onBack={() => setGameState(GAME_STATES.TITLE)}
          onProceedToAR={() => {
            soundManager.init();
            setGameState(GAME_STATES.PERMISSIONS);
          }}
        />
      )}

      {gameState === GAME_STATES.PERMISSIONS && (
        <CameraPermissionModal
          cameraStatus={cameraStatus}
          cameraError={cameraError}
          webXRSupported={webXRSupported}
          onBack={() => setGameState(GAME_STATES.LOADOUT)}
          onRequestCamera={async () => {
            soundManager.init();
            await enableGyro();
            await requestRearCamera();
            beginCountdownAndMatch(selectedModeId);
          }}
          onStartSimulatedAR={async () => {
            soundManager.init();
            await enableGyro();
            activateSimulatedAR();
            beginCountdownAndMatch(selectedModeId);
          }}
        />
      )}

      {gameState === GAME_STATES.COUNTDOWN && (
        <CountdownOverlay
          count={countdown}
          modeName={activeMode.name}
          wave={hudState.wave}
        />
      )}

      {gameState === GAME_STATES.PAUSED && (
        <PauseModal
          arTrackingMode={arTrackingMode}
          onResume={() => {
            soundManager.startSwarmBuzz();
            setGameState(GAME_STATES.PLAYING);
          }}
          onRestart={() => beginCountdownAndMatch(selectedModeId)}
          onExitToMenu={() => {
            soundManager.stopSwarmBuzz();
            setGameState(GAME_STATES.TITLE);
          }}
        />
      )}

      {(gameState === GAME_STATES.GAME_OVER || gameState === GAME_STATES.VICTORY) && (
        <ResultScreen
          isVictory={gameState === GAME_STATES.VICTORY}
          stats={hudState}
          onRestart={() => beginCountdownAndMatch(selectedModeId)}
          onContinueEndless={
            gameState === GAME_STATES.VICTORY && !activeMode.hasTimer
              ? () => {
                  setEndlessUnlocked(true);
                  setGameState(GAME_STATES.PLAYING);
                  soundManager.startSwarmBuzz();
                  startWave(hudState.wave + 1, selectedModeId);
                }
              : null
          }
          onExitToMenu={() => {
            soundManager.stopSwarmBuzz();
            setGameState(GAME_STATES.TITLE);
          }}
        />
      )}
    </div>
  );
}
