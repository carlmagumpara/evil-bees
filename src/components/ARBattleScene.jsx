import React, { useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { BeeModel3D } from './BeeModel3D';
import { BEE_TYPES, POWERUP_TYPES } from '../constants/gameData';

const powerupOctaGeo = new THREE.OctahedronGeometry(0.45, 0);
const powerupRingGeo = new THREE.TorusGeometry(0.62, 0.04, 8, 24);
const particleSphereGeo = new THREE.SphereGeometry(0.11, 8, 8);

function PowerUpCrate3D({ crate }) {
  const groupRef = useRef();
  const ringRef = useRef();
  const pConfig = POWERUP_TYPES[crate.powerUpType] || POWERUP_TYPES.RAPID_FIRE;

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!groupRef.current) return;
    groupRef.current.position.set(
      crate.position.x,
      crate.position.y + Math.sin(t * 3 + crate.phase) * 0.22,
      crate.position.z
    );
    groupRef.current.rotation.y = t * 1.8;
    if (ringRef.current) {
      ringRef.current.rotation.x = t * 2.5;
      ringRef.current.rotation.y = -t * 1.4;
    }
  });

  return (
    <group ref={groupRef}>
      <mesh geometry={powerupOctaGeo}>
        <meshStandardMaterial
          color={pConfig.color}
          emissive={pConfig.color}
          emissiveIntensity={1.1}
          roughness={0.15}
          metalness={0.8}
        />
      </mesh>
      <mesh ref={ringRef} geometry={powerupRingGeo}>
        <meshBasicMaterial color="#ffffff" transparent opacity={0.75} />
      </mesh>
    </group>
  );
}

function ExplosionBurst3D({ burst }) {
  const groupRef = useRef();

  useFrame(() => {
    if (!groupRef.current) return;
    const elapsed = performance.now() - burst.createdAt;
    const progress = Math.min(1, elapsed / burst.durationMs);
    groupRef.current.position.set(burst.position.x, burst.position.y, burst.position.z);

    groupRef.current.children.forEach((mesh, idx) => {
      const dir = burst.directions[idx];
      if (!dir) return;
      const dist = progress * burst.radius * dir.speed;
      mesh.position.set(dir.x * dist, dir.y * dist, dir.z * dist);
      const scale = Math.max(0.01, (1 - progress) * burst.scale);
      mesh.scale.setScalar(scale);
    });
  });

  return (
    <group ref={groupRef}>
      {burst.directions.map((dir, i) => (
        <mesh key={i} geometry={particleSphereGeo}>
          <meshBasicMaterial color={i % 2 === 0 ? burst.color : '#ffffff'} />
        </mesh>
      ))}
    </group>
  );
}

function FunctionBeamLine({ beam }) {
  const geometry = React.useMemo(() => {
    const pts = [
      new THREE.Vector3(beam.start.x, beam.start.y, beam.start.z),
      new THREE.Vector3(beam.end.x, beam.end.y, beam.end.z)
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, [beam.start.x, beam.start.y, beam.start.z, beam.end.x, beam.end.y, beam.end.z]);

  return (
    <line geometry={geometry}>
      <lineBasicMaterial color={beam.color || '#d8b4fe'} transparent opacity={0.9} />
    </line>
  );
}

function lerpAngleRadians(current, target, alpha) {
  let diff = target - current;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return current + diff * alpha;
}

export function ARBattleScene({
  beesRef,
  powerUpsRef,
  burstsRef,
  beamsRef,
  lookOffsetRef,
  isPlaying,
  arTrackingMode,
  onSceneTick,
  renderTrigger
}) {
  const { camera } = useThree();
  const gridRef = useRef();

  useFrame((state, delta) => {
    const clampedDelta = Math.min(0.06, delta);

    // Update 3D AR camera orientation from real-time DeviceOrientation sensors + touch pan
    // Using high-responsiveness angular lerp so bees stay locked to real-world camera movement
    if (lookOffsetRef.current) {
      camera.rotation.order = 'YXZ';
      camera.rotation.y = lerpAngleRadians(
        camera.rotation.y,
        lookOffsetRef.current.yaw,
        0.48
      );
      camera.rotation.x = THREE.MathUtils.lerp(
        camera.rotation.x,
        lookOffsetRef.current.pitch,
        0.48
      );
      camera.rotation.z = THREE.MathUtils.lerp(
        camera.rotation.z,
        lookOffsetRef.current.roll || 0,
        0.35
      );
    }

    if (gridRef.current) {
      gridRef.current.position.z = ((state.clock.getElapsedTime() * 1.5) % 2);
    }

    if (isPlaying && onSceneTick) {
      onSceneTick(clampedDelta, camera);
    }
  });

  const bees = beesRef.current || [];
  const powerUps = powerUpsRef.current || [];
  const bursts = burstsRef.current || [];
  const beams = beamsRef.current || [];

  return (
    <>
      <ambientLight intensity={0.85} />
      <directionalLight position={[4, 8, 5]} intensity={1.4} color="#fef08a" />
      <pointLight position={[-4, -2, -4]} intensity={0.9} color="#ef4444" />

      {/* In Simulated AR mode (when camera permission is denied/unavailable), render a sleek Cyber-Hive 3D World Grid */}
      {arTrackingMode === 'HOLO_SIM_AR' && (
        <group ref={gridRef}>
          <gridHelper args={[44, 44, '#f59e0b', '#1e293b']} position={[0, -3.2, -10]} />
          <gridHelper args={[44, 44, '#06b6d4', '#0f172a']} position={[0, 4.8, -10]} />
        </group>
      )}

      {/* Active 3D Evil Bees */}
      {bees.map((bee) => (
        <BeeModel3D key={bee.id} bee={bee} />
      ))}

      {/* Floating Shootable Power-Up Crates */}
      {powerUps.map((crate) => (
        <PowerUpCrate3D key={crate.id} crate={crate} />
      ))}

      {/* 3D Particle Bursts & Explosions */}
      {bursts.map((burst) => (
        <ExplosionBurst3D key={burst.id} burst={burst} />
      ))}

      {/* Electric Chain Lightning & Laser Beams */}
      {beams.map((beam) => (
        <FunctionBeamLine key={beam.id} beam={beam} />
      ))}
    </>
  );
}
