import { useState, useEffect, useRef, useCallback } from 'react';

export const CAMERA_STATUS = {
  IDLE: 'IDLE',
  REQUESTING: 'REQUESTING',
  ACTIVE_VIDEO: 'ACTIVE_VIDEO',
  ACTIVE_WEBXR: 'ACTIVE_WEBXR',
  FALLBACK_SIM: 'FALLBACK_SIM',
  DENIED: 'DENIED',
  ERROR: 'ERROR'
};

export function useARCamera() {
  const videoRef = useRef(null);
  const streamRef = useRef(null);
  const [cameraStatus, setCameraStatus] = useState(CAMERA_STATUS.IDLE);
  const [cameraError, setCameraError] = useState(null);
  const [webXRSupported, setWebXRSupported] = useState(false);
  const [arTrackingMode, setArTrackingMode] = useState('SIMULATED_AR'); // 'SPATIAL_WEBXR' | 'CAMERA_OVERLAY_AR' | 'HOLO_SIM_AR'

  // Check if WebXR immersive-ar is supported on the device
  useEffect(() => {
    let mounted = true;
    async function checkXR() {
      try {
        if (typeof navigator !== 'undefined' && 'xr' in navigator && navigator.xr) {
          const supported = await navigator.xr.isSessionSupported('immersive-ar');
          if (mounted) {
            setWebXRSupported(Boolean(supported));
          }
        }
      } catch {
        if (mounted) {
          setWebXRSupported(false);
        }
      }
    }
    checkXR();
    return () => {
      mounted = false;
    };
  }, []);

  const stopCamera = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => {
        try {
          track.stop();
        } catch {
          // Ignore track stop errors
        }
      });
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
  }, []);

  const requestRearCamera = useCallback(async () => {
    setCameraStatus(CAMERA_STATUS.REQUESTING);
    setCameraError(null);

    if (typeof navigator === 'undefined' || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera API is unavailable (requires HTTPS or localhost). You can play in Holo-Grid AR Simulation Mode.'
      );
      setCameraStatus(CAMERA_STATUS.ERROR);
      setArTrackingMode('HOLO_SIM_AR');
      return { ok: false, mode: 'HOLO_SIM_AR' };
    }

    try {
      stopCamera();

      const constraints = {
        audio: false,
        video: {
          facingMode: { ideal: 'environment' },
          width: { ideal: 1280 },
          height: { ideal: 720 }
        }
      };

      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      streamRef.current = stream;

      // Monitor stream track interruptions (e.g. OS camera lock or phone call)
      const videoTrack = stream.getVideoTracks()[0];
      if (videoTrack) {
        videoTrack.onended = () => {
          setCameraError('Camera feed was interrupted by the device. Switched to Holo-Grid backup.');
          setCameraStatus(CAMERA_STATUS.FALLBACK_SIM);
          setArTrackingMode('HOLO_SIM_AR');
        };
      }

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play().catch(() => {});
      }

      const mode = webXRSupported ? 'SPATIAL_WEBXR' : 'CAMERA_OVERLAY_AR';
      setArTrackingMode(mode);
      setCameraStatus(CAMERA_STATUS.ACTIVE_VIDEO);
      return { ok: true, mode };
    } catch (err) {
      let friendlyMsg = 'Unable to access rear camera.';
      if (err && (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError')) {
        friendlyMsg =
          'Camera permission was denied. Allow camera access in browser settings for real-world AR, or launch with the Cyber-Grid AR Simulator.';
        setCameraStatus(CAMERA_STATUS.DENIED);
      } else if (err && err.name === 'NotFoundError') {
        friendlyMsg = 'No physical camera detected on this device. Cyber-Grid AR Simulator is ready.';
        setCameraStatus(CAMERA_STATUS.ERROR);
      } else {
        friendlyMsg = `Camera unavailable (${err?.message || 'Hardware busy'}). Cyber-Grid AR Simulator is ready.`;
        setCameraStatus(CAMERA_STATUS.ERROR);
      }
      setCameraError(friendlyMsg);
      setArTrackingMode('HOLO_SIM_AR');
      return { ok: false, mode: 'HOLO_SIM_AR', error: friendlyMsg };
    }
  }, [stopCamera, webXRSupported]);

  const activateSimulatedAR = useCallback(() => {
    stopCamera();
    setCameraError(null);
    setCameraStatus(CAMERA_STATUS.FALLBACK_SIM);
    setArTrackingMode('HOLO_SIM_AR');
  }, [stopCamera]);

  // Attach stream if videoRef mounts after stream is already acquired
  const attachVideoElement = useCallback((node) => {
    videoRef.current = node;
    if (node && streamRef.current && node.srcObject !== streamRef.current) {
      node.srcObject = streamRef.current;
      node.play().catch(() => {});
    }
  }, []);

  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, [stopCamera]);

  return {
    videoRef,
    attachVideoElement,
    cameraStatus,
    cameraError,
    webXRSupported,
    arTrackingMode,
    requestRearCamera,
    activateSimulatedAR,
    stopCamera
  };
}
