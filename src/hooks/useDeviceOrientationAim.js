import { useState, useEffect, useRef, useCallback } from 'react';
import * as THREE from 'three';

const DEG2RAD = Math.PI / 180;

// Helper to compute true 3D camera quaternion from W3C DeviceOrientation (alpha, beta, gamma)
// so 3D AR entities stay world-anchored and move counter to the real-world camera feed.
function computeDeviceQuaternion(alphaDeg, betaDeg, gammaDeg, screenOrientDeg) {
  const alpha = (alphaDeg || 0) * DEG2RAD; // Z-axis compass heading
  const beta = (betaDeg || 0) * DEG2RAD; // X-axis front/back tilt
  const gamma = (gammaDeg || 0) * DEG2RAD; // Y-axis left/right tilt
  const orient = (screenOrientDeg || 0) * DEG2RAD;

  const euler = new THREE.Euler(beta, alpha, -gamma, 'YXZ');
  const quaternion = new THREE.Quaternion().setFromEuler(euler);

  // Rotate from device coordinate frame (looking down at screen) to rear-camera frame (-Z looking out back)
  const q1 = new THREE.Quaternion(-Math.sqrt(0.5), 0, 0, Math.sqrt(0.5));
  quaternion.multiply(q1);

  // Adjust for portrait / landscape screen orientation
  const q2 = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 0, 1), -orient);
  quaternion.multiply(q2);

  return quaternion;
}

function shortestAngleDiff(targetRad, baseRad) {
  let diff = targetRad - baseRad;
  while (diff > Math.PI) diff -= Math.PI * 2;
  while (diff < -Math.PI) diff += Math.PI * 2;
  return diff;
}

export function useDeviceOrientationAim() {
  const [gyroEnabled, setGyroEnabled] = useState(true);
  const [gyroSupported, setGyroSupported] = useState(false);

  // Combined camera orientation state (supports full 360° yaw and wide pitch)
  const lookOffsetRef = useRef({
    yaw: 0,
    pitch: 0,
    roll: 0
  });

  // Separate accumulators for touch-drag offset vs physical device orientation
  const manualOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const sensorEulerBaselineRef = useRef(null);
  const lastSensorAnglesRef = useRef({ yaw: 0, pitch: 0, roll: 0 });
  const dragStateRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const hasOrientation =
      typeof window !== 'undefined' &&
      ('DeviceOrientationEvent' in window || 'ondeviceorientation' in window);
    setGyroSupported(hasOrientation);
  }, []);

  useEffect(() => {
    if (!gyroEnabled) {
      sensorEulerBaselineRef.current = null;
      return undefined;
    }

    const getScreenOrientationAngle = () => {
      if (typeof window === 'undefined') return 0;
      if (window.screen?.orientation && typeof window.screen.orientation.angle === 'number') {
        return window.screen.orientation.angle;
      }
      if (typeof window.orientation === 'number') {
        return window.orientation;
      }
      return 0;
    };

    const handleOrientation = (event) => {
      if (event.beta === null && event.gamma === null && event.alpha === null) return;

      const q = computeDeviceQuaternion(
        event.alpha ?? 0,
        event.beta ?? 90,
        event.gamma ?? 0,
        getScreenOrientationAngle()
      );

      const euler = new THREE.Euler().setFromQuaternion(q, 'YXZ');

      if (!sensorEulerBaselineRef.current) {
        sensorEulerBaselineRef.current = {
          yaw: euler.y,
          pitch: euler.x,
          roll: euler.z
        };
      }

      const relYaw = shortestAngleDiff(euler.y, sensorEulerBaselineRef.current.yaw);
      const relPitch = shortestAngleDiff(euler.x, sensorEulerBaselineRef.current.pitch);
      const relRoll = shortestAngleDiff(euler.z, sensorEulerBaselineRef.current.roll);

      lastSensorAnglesRef.current = {
        yaw: relYaw,
        pitch: relPitch,
        roll: relRoll
      };

      lookOffsetRef.current.yaw = relYaw + manualOffsetRef.current.yaw;
      lookOffsetRef.current.pitch = Math.max(
        -1.25,
        Math.min(1.25, relPitch + manualOffsetRef.current.pitch)
      );
      lookOffsetRef.current.roll = relRoll * 0.35;
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [gyroEnabled]);

  const enableGyro = useCallback(async () => {
    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') {
          setGyroEnabled(false);
          return false;
        }
      }
      sensorEulerBaselineRef.current = null;
      setGyroEnabled(true);
      return true;
    } catch {
      sensorEulerBaselineRef.current = null;
      setGyroEnabled(true);
      return true;
    }
  }, []);

  const toggleGyro = useCallback(async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      sensorEulerBaselineRef.current = null;
      lastSensorAnglesRef.current = { yaw: 0, pitch: 0, roll: 0 };
      lookOffsetRef.current = {
        yaw: manualOffsetRef.current.yaw,
        pitch: manualOffsetRef.current.pitch,
        roll: 0
      };
      return false;
    }
    return enableGyro();
  }, [gyroEnabled, enableGyro]);

  const recenterAim = useCallback(() => {
    sensorEulerBaselineRef.current = null;
    manualOffsetRef.current = { yaw: 0, pitch: 0 };
    lastSensorAnglesRef.current = { yaw: 0, pitch: 0, roll: 0 };
    lookOffsetRef.current = { yaw: 0, pitch: 0, roll: 0 };
  }, []);

  const handlePointerDown = useCallback((clientX, clientY) => {
    dragStateRef.current = {
      active: true,
      lastX: clientX,
      lastY: clientY
    };
  }, []);

  const handlePointerMove = useCallback((clientX, clientY) => {
    if (!dragStateRef.current.active) return;
    const dx = clientX - dragStateRef.current.lastX;
    const dy = clientY - dragStateRef.current.lastY;
    dragStateRef.current.lastX = clientX;
    dragStateRef.current.lastY = clientY;

    const sensitivity = 0.0042;
    manualOffsetRef.current.yaw -= dx * sensitivity;
    manualOffsetRef.current.pitch = Math.max(
      -1.15,
      Math.min(1.15, manualOffsetRef.current.pitch - dy * sensitivity)
    );

    lookOffsetRef.current.yaw =
      lastSensorAnglesRef.current.yaw + manualOffsetRef.current.yaw;
    lookOffsetRef.current.pitch = Math.max(
      -1.25,
      Math.min(1.25, lastSensorAnglesRef.current.pitch + manualOffsetRef.current.pitch)
    );
  }, []);

  const handlePointerUp = useCallback(() => {
    dragStateRef.current.active = false;
  }, []);

  return {
    gyroEnabled,
    gyroSupported,
    lookOffsetRef,
    enableGyro,
    toggleGyro,
    recenterAim,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp
  };
}
