import React, { useEffect, useRef, useState } from 'react';
import type { CameraFeed } from '../types';
import { CameraService } from '../services/camera';
import { Camera, X, AlertCircle } from 'lucide-react';

interface CameraProps {
  onFrameCaptured?: (frame: string) => void;
  isActive: boolean;
}

export const CameraComponent: React.FC<CameraProps> = ({
  onFrameCaptured,
  isActive
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [cameraFeed, setCameraFeed] = useState<CameraFeed>({
    stream: null,
    isActive: false,
    error: null
  });
  const [cameraService] = useState(() => new CameraService());

  useEffect(() => {
    if (isActive && !cameraFeed.isActive) {
      initializeCamera();
    } else if (!isActive && cameraFeed.isActive) {
      stopCamera();
    }

    return () => {
      if (cameraFeed.isActive) {
        stopCamera();
      }
    };
  }, [isActive]);

  const initializeCamera = async () => {
    if (!videoRef.current) return;

    const feed = await cameraService.initializeCamera(videoRef.current);
    setCameraFeed(feed);

    if (feed.error) {
      console.error('Camera initialization failed:', feed.error);
    }
  };

  const stopCamera = async () => {
    await cameraService.stopCamera();
    setCameraFeed({
      stream: null,
      isActive: false,
      error: null
    });
  };

  const captureFrame = async () => {
    if (!cameraFeed.isActive || !onFrameCaptured) return;

    const frame = await cameraService.captureFrame();
    if (frame) {
      onFrameCaptured(frame);
    } else {
      console.error('Frame capture failed. Camera stream might not be ready yet.');
    }
  };

  if (cameraFeed.error) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-4">
        <div className="flex items-center gap-2 text-red-700">
          <AlertCircle className="w-5 h-5" />
          <span className="font-medium">Camera Error</span>
        </div>
        <p className="text-red-600 mt-1">{cameraFeed.error}</p>
        <button
          onClick={() => window.location.reload()}
          className="mt-3 px-4 py-2 bg-red-600 text-white rounded hover:bg-red-700 transition-colors"
        >
          Retry
        </button>
      </div>
    );
  }

  return (
    <div className="relative bg-gray-900 rounded-lg overflow-hidden aspect-video">
      {!cameraFeed.isActive && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-800">
          <div className="text-center text-gray-400">
            <Camera className="w-16 h-16 mx-auto mb-4" />
            <p>Camera not active</p>
          </div>
        </div>
      )}

      <video
        ref={videoRef}
        className="w-full h-full object-cover"
        playsInline
        muted
        autoPlay
      />

      {cameraFeed.isActive && (
        <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2">
          <button
            onClick={captureFrame}
            className="w-16 h-16 bg-red-600 hover:bg-red-700 rounded-full flex items-center justify-center transition-all transform hover:scale-105 shadow-lg"
          >
            <div className="w-12 h-12 bg-white rounded-full opacity-20"></div>
          </button>
        </div>
      )}

      {cameraFeed.isActive && (
        <button
          onClick={stopCamera}
          className="absolute top-4 right-4 p-2 bg-black bg-opacity-50 hover:bg-opacity-70 rounded-full text-white transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      )}
    </div>
  );
};