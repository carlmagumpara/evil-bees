import React, { useRef, useMemo } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { BEE_TYPES } from '../constants/gameData';

// Shared geometries to minimize mobile GPU allocations across waves
const headGeo = new THREE.SphereGeometry(0.32, 14, 14);
const eyeGeo = new THREE.SphereGeometry(0.11, 10, 10);
const thoraxGeo = new THREE.SphereGeometry(0.38, 16, 16);
const abdomenGeo = new THREE.SphereGeometry(0.46, 18, 18);
const stripeGeo = new THREE.CylinderGeometry(0.45, 0.43, 0.14, 16);
const stingerGeo = new THREE.ConeGeometry(0.15, 0.46, 10);
const wingGeo = new THREE.PlaneGeometry(0.85, 0.42);
const crownRingGeo = new THREE.TorusGeometry(0.28, 0.045, 8, 20);
const auraGeo = new THREE.SphereGeometry(0.65, 14, 14);

export function BeeModel3D({ bee }) {
  const groupRef = useRef();
  const leftWingRef = useRef();
  const rightWingRef = useRef();
  const leftBackWingRef = useRef();
  const rightBackWingRef = useRef();
  const abdomenRef = useRef();
  const auraRef = useRef();

  const config = BEE_TYPES[bee.type] || BEE_TYPES.WORKER;
  const now = performance.now();
  const isRecentlyHit = now - bee.lastHitAt < 130;
  const isSlowed = now < bee.slowedUntil;

  const materials = useMemo(() => {
    const bodyColor = isRecentlyHit ? '#ffffff' : isSlowed ? '#38bdf8' : config.bodyColor;
    const stripeColor = isRecentlyHit ? '#ef4444' : config.stripeColor;
    const eyeColor = isSlowed ? '#06b6d4' : config.eyeColor;

    return {
      body: new THREE.MeshStandardMaterial({
        color: bodyColor,
        roughness: 0.32,
        metalness: 0.45,
        emissive: isRecentlyHit ? '#ffffff' : isSlowed ? '#0284c7' : config.glowColor,
        emissiveIntensity: isRecentlyHit ? 0.85 : isSlowed ? 0.45 : 0.18
      }),
      stripe: new THREE.MeshStandardMaterial({
        color: stripeColor,
        roughness: 0.5,
        metalness: 0.6
      }),
      eye: new THREE.MeshStandardMaterial({
        color: eyeColor,
        emissive: eyeColor,
        emissiveIntensity: 1.8,
        roughness: 0.1
      }),
      wing: new THREE.MeshStandardMaterial({
        color: isSlowed ? '#67e8f9' : '#e0f2fe',
        transparent: true,
        opacity: 0.48,
        side: THREE.DoubleSide,
        emissive: isSlowed ? '#06b6d4' : '#38bdf8',
        emissiveIntensity: 0.35
      }),
      stinger: new THREE.MeshStandardMaterial({
        color: bee.type === 'EXPLOSIVE' ? '#ef4444' : '#e4e4e7',
        emissive: bee.type === 'EXPLOSIVE' ? '#dc2626' : '#f59e0b',
        emissiveIntensity: bee.type === 'EXPLOSIVE' ? 1.4 : 0.4,
        metalness: 0.8,
        roughness: 0.2
      }),
      crown: new THREE.MeshStandardMaterial({
        color: '#facc15',
        emissive: '#f59e0b',
        emissiveIntensity: 0.8,
        metalness: 0.9,
        roughness: 0.15
      }),
      aura: new THREE.MeshBasicMaterial({
        color: bee.type === 'EXPLOSIVE' ? '#ef4444' : '#a855f7',
        transparent: true,
        opacity: 0.2,
        wireframe: true
      })
    };
  }, [config, isRecentlyHit, isSlowed, bee.type]);

  useFrame((state) => {
    const t = state.clock.getElapsedTime();
    if (!groupRef.current) return;

    // Position and orientation toward player camera (0, 0, 0)
    groupRef.current.position.set(bee.position.x, bee.position.y, bee.position.z);
    groupRef.current.lookAt(0, 0, 0);

    // Hit wobble or dying spin
    if (bee.dying) {
      const progress = Math.min(1, (performance.now() - bee.dyingStartedAt) / 360);
      const shrink = Math.max(0.05, config.scale * (1 - progress * 0.85));
      groupRef.current.scale.setScalar(shrink);
      groupRef.current.rotation.z += 0.38;
      groupRef.current.rotation.x += 0.22;
    } else {
      const hitPulse = isRecentlyHit ? 1.16 : 1.0;
      const bankAngle = Math.sin(t * 4.5 + bee.phase) * 0.18;
      groupRef.current.scale.setScalar(config.scale * hitPulse);
      groupRef.current.rotation.z += bankAngle;
    }

    // High-speed wing flapping
    const flapSpeed = isSlowed ? 18 : 52;
    const flapAngle = Math.sin(t * flapSpeed + bee.phase) * 0.65;
    if (leftWingRef.current && rightWingRef.current) {
      leftWingRef.current.rotation.z = 0.35 + flapAngle;
      rightWingRef.current.rotation.z = -0.35 - flapAngle;
    }
    if (leftBackWingRef.current && rightBackWingRef.current) {
      leftBackWingRef.current.rotation.z = 0.2 - flapAngle * 0.8;
      rightBackWingRef.current.rotation.z = -0.2 + flapAngle * 0.8;
    }

    // Abdomen breathing / pulsing
    if (abdomenRef.current) {
      const pulse = 1 + Math.sin(t * (bee.type === 'EXPLOSIVE' ? 14 : 6) + bee.phase) * 0.08;
      abdomenRef.current.scale.set(pulse, pulse, 1.35 * pulse);
    }

    // Explosive / Boss aura rotation
    if (auraRef.current) {
      auraRef.current.rotation.y = t * 2.4;
      auraRef.current.rotation.x = t * 1.5;
    }
  });

  const hpPercent = Math.max(0, Math.min(1, bee.hp / bee.maxHp));

  return (
    <group ref={groupRef}>
      {/* Head */}
      <mesh geometry={headGeo} material={materials.stripe} position={[0, 0.04, 0.52]} />

      {/* Glowing Evil Red Eyes */}
      <mesh geometry={eyeGeo} material={materials.eye} position={[-0.17, 0.1, 0.74]} />
      <mesh geometry={eyeGeo} material={materials.eye} position={[0.17, 0.1, 0.74]} />

      {/* Antennae */}
      <mesh
        geometry={stingerGeo}
        material={materials.stripe}
        position={[-0.12, 0.34, 0.68]}
        rotation={[0.5, 0, 0.3]}
        scale={[0.35, 0.65, 0.35]}
      />
      <mesh
        geometry={stingerGeo}
        material={materials.stripe}
        position={[0.12, 0.34, 0.68]}
        rotation={[0.5, 0, -0.3]}
        scale={[0.35, 0.65, 0.35]}
      />

      {/* Queen Boss Royal Crown */}
      {bee.type === 'BOSS' && (
        <mesh
          geometry={crownRingGeo}
          material={materials.crown}
          position={[0, 0.42, 0.48]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      )}

      {/* Thorax */}
      <mesh geometry={thoraxGeo} material={materials.body} position={[0, 0, 0.1]} />

      {/* Striped Abdomen */}
      <group ref={abdomenRef} position={[0, -0.05, -0.52]}>
        <mesh geometry={abdomenGeo} material={materials.body} />
        <mesh
          geometry={stripeGeo}
          material={materials.stripe}
          position={[0, 0, 0.12]}
          rotation={[Math.PI / 2, 0, 0]}
        />
        <mesh
          geometry={stripeGeo}
          material={materials.stripe}
          position={[0, 0, -0.14]}
          rotation={[Math.PI / 2, 0, 0]}
        />
      </group>

      {/* Razor Stinger */}
      <mesh
        geometry={stingerGeo}
        material={materials.stinger}
        position={[0, -0.06, -1.22]}
        rotation={[-Math.PI / 2, 0, 0]}
      />

      {/* Animated Forewings */}
      <group position={[-0.28, 0.28, 0.18]} ref={leftWingRef}>
        <mesh
          geometry={wingGeo}
          material={materials.wing}
          position={[-0.38, 0, 0]}
          rotation={[0.25, 0.15, 0]}
        />
      </group>
      <group position={[0.28, 0.28, 0.18]} ref={rightWingRef}>
        <mesh
          geometry={wingGeo}
          material={materials.wing}
          position={[0.38, 0, 0]}
          rotation={[0.25, -0.15, 0]}
        />
      </group>

      {/* Animated Hindwings */}
      <group position={[-0.24, 0.22, -0.1]} ref={leftBackWingRef}>
        <mesh
          geometry={wingGeo}
          material={materials.wing}
          position={[-0.28, 0, 0]}
          scale={[0.72, 0.72, 0.72]}
          rotation={[0.2, 0.25, 0]}
        />
      </group>
      <group position={[0.24, 0.22, -0.1]} ref={rightBackWingRef}>
        <mesh
          geometry={wingGeo}
          material={materials.wing}
          position={[0.28, 0, 0]}
          scale={[0.72, 0.72, 0.72]}
          rotation={[0.2, -0.25, 0]}
        />
      </group>

      {/* Special Aura for Explosive or Boss Bees */}
      {(bee.type === 'EXPLOSIVE' || bee.type === 'BOSS') && (
        <mesh ref={auraRef} geometry={auraGeo} material={materials.aura} scale={[1.45, 1.45, 1.45]} />
      )}

      {/* Floating 3D Health Bar above injured or Giant/Boss bees */}
      {(hpPercent < 1 || bee.type === 'GIANT' || bee.type === 'BOSS') && !bee.dying && (
        <group position={[0, 0.78, 0]}>
          <mesh>
            <planeGeometry args={[1.1, 0.12]} />
            <meshBasicMaterial color="#09090b" transparent opacity={0.75} />
          </mesh>
          <mesh position={[-(1.04 * (1 - hpPercent)) / 2, 0, 0.01]}>
            <planeGeometry args={[1.04 * hpPercent, 0.08]} />
            <meshBasicMaterial
              color={hpPercent > 0.5 ? '#22c55e' : hpPercent > 0.25 ? '#facc15' : '#ef4444'}
            />
          </mesh>
        </group>
      )}
    </group>
  );
}
