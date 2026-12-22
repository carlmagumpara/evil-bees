import { useState, useEffect, useRef, useCallback } from 'react';

export function useDeviceOrientationAim() {
  const [gyroEnabled, setGyroEnabled] = useState(false);
  const [gyroSupported, setGyroSupported] = useState(false);
  const lookOffsetRef = useRef({ yaw: 0, pitch: 0 });
  const gyroBaselineRef = useRef(null);
  const dragStateRef = useRef({ active: false, lastX: 0, lastY: 0 });

  useEffect(() => {
    const hasOrientation = typeof window !== 'undefined' && 'DeviceOrientationEvent' in window;
    setGyroSupported(hasOrientation);
  }, []);

  useEffect(() => {
    if (!gyroEnabled) {
      gyroBaselineRef.current = null;
      return;
    }

    const handleOrientation = (event) => {
      if (event.gamma === null || event.beta === null) return;

      if (!gyroBaselineRef.current) {
        gyroBaselineRef.current = {
          gamma: event.gamma,
          beta: event.beta
        };
      }

      const deltaGamma = (event.gamma - gyroBaselineRef.current.gamma) * 0.015;
      const deltaBeta = (event.beta - gyroBaselineRef.current.beta) * 0.015;

      lookOffsetRef.current.yaw = Math.max(-0.85, Math.min(0.85, -deltaGamma));
      lookOffsetRef.current.pitch = Math.max(-0.55, Math.min(0.55, deltaBeta));
    };

    window.addEventListener('deviceorientation', handleOrientation, true);
    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, [gyroEnabled]);

  const toggleGyro = useCallback(async () => {
    if (gyroEnabled) {
      setGyroEnabled(false);
      gyroBaselineRef.current = null;
      return false;
    }

    try {
      if (
        typeof DeviceOrientationEvent !== 'undefined' &&
        typeof DeviceOrientationEvent.requestPermission === 'function'
      ) {
        const permission = await DeviceOrientationEvent.requestPermission();
        if (permission !== 'granted') {
          return false;
        }
      }
      gyroBaselineRef.current = null;
      setGyroEnabled(true);
      return true;
    } catch {
      setGyroEnabled(true);
      return true;
    }
  }, [gyroEnabled]);

  const recenterAim = useCallback(() => {
    lookOffsetRef.current = { yaw: 0, pitch: 0 };
    gyroBaselineRef.current = null;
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

    const sensitivity = 0.0032;
    lookOffsetRef.current.yaw = Math.max(
      -0.95,
      Math.min(0.95, lookOffsetRef.current.yaw - dx * sensitivity)
    );
    lookOffsetRef.current.pitch = Math.max(
      -0.6,
      Math.min(0.6, lookOffsetRef.current.pitch - dy * sensitivity)
    );
  }, []);

  const handlePointerUp = useCallback(() => {
    dragStateRef.current.active = false;
  }, []);

  return {
    gyroEnabled,
    gyroSupported,
    lookOffsetRef,
    toggleGyro,
    recenterAim,
    handlePointerDown,
    handlePointerMove,
    handlePointerUp
  };
}
