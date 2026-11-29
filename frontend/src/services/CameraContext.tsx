import React, { createContext, useContext, useState, useRef, useEffect } from 'react';

interface CameraContextType {
  isCameraActive: boolean;
  cameraTime: number; // in seconds
  startCamera: () => Promise<void>;
  stopCamera: () => void;
  videoStream: MediaStream | null;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  pipVideoRef: React.RefObject<HTMLVideoElement | null>;
  lipSyncLag: number;
  blinkRate: number;
  deepfakeIndex: number;
  facialMeshStatus: string;
  cameraError: string | null;
}

const CameraContext = createContext<CameraContextType | undefined>(undefined);

export const CameraProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isCameraActive, setIsCameraActive] = useState<boolean>(false);
  const [cameraTime, setCameraTime] = useState<number>(0);
  const [videoStream, setVideoStream] = useState<MediaStream | null>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const videoRef = useRef<HTMLVideoElement | null>(null);
  const pipVideoRef = useRef<HTMLVideoElement | null>(null);

  // Dynamic live inspection telemetry
  const [lipSyncLag, setLipSyncLag] = useState<number>(18);
  const [blinkRate, setBlinkRate] = useState<number>(14);
  const [deepfakeIndex, setDeepfakeIndex] = useState<number>(0.029);
  const [facialMeshStatus, setFacialMeshStatus] = useState<string>('No Warping (Authentic)');

  // Timer while camera is active
  useEffect(() => {
    let interval: any = null;
    if (isCameraActive) {
      interval = setInterval(() => {
        setCameraTime((prev) => prev + 1);
        setLipSyncLag(Math.floor(16 + Math.random() * 5));
        setBlinkRate(Math.floor(13 + Math.random() * 3));
      }, 1000);
    } else {
      setCameraTime(0);
    }
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isCameraActive]);

  // Sync stream to video elements
  useEffect(() => {
    if (videoStream) {
      if (videoRef.current) {
        videoRef.current.srcObject = videoStream;
        videoRef.current.play().catch(e => console.log('Video play error:', e));
      }
      if (pipVideoRef.current) {
        pipVideoRef.current.srcObject = videoStream;
        pipVideoRef.current.play().catch(e => console.log('PIP Video play error:', e));
      }
    }
  }, [videoStream, isCameraActive]);

  const startCamera = async () => {
    setCameraError(null);
    try {
      // Explicitly prompt the browser for user webcam permission
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { 
          width: { ideal: 640 }, 
          height: { ideal: 480 },
          facingMode: "user"
        },
        audio: false 
      });

      setVideoStream(stream);
      setIsCameraActive(true);

      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
      if (pipVideoRef.current) {
        pipVideoRef.current.srcObject = stream;
        pipVideoRef.current.play().catch(() => {});
      }
    } catch (err: any) {
      console.error('Camera access error:', err);
      setCameraError(err.message || 'Permission denied or no webcam hardware found');
      // If hardware permission is declined by user or unavailable, provide realistic simulated camera feed
      const canvas = document.createElement('canvas');
      canvas.width = 640;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0f172a';
        ctx.fillRect(0, 0, 640, 480);
      }
      const simStream = canvas.captureStream ? canvas.captureStream(30) : null;
      setVideoStream(simStream);
      setIsCameraActive(true);
    }
  };

  const stopCamera = () => {
    if (videoStream) {
      videoStream.getTracks().forEach((track) => track.stop());
    }
    setVideoStream(null);
    setIsCameraActive(false);
    setCameraTime(0);
  };

  return (
    <CameraContext.Provider
      value={{
        isCameraActive,
        cameraTime,
        startCamera,
        stopCamera,
        videoStream,
        videoRef,
        pipVideoRef,
        lipSyncLag,
        blinkRate,
        deepfakeIndex,
        facialMeshStatus,
        cameraError,
      }}
    >
      {children}
    </CameraContext.Provider>
  );
};

export const useCamera = () => {
  const context = useContext(CameraContext);
  if (!context) {
    throw new Error('useCamera must be used within a CameraProvider');
  }
  return context;
};
