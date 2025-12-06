"use client";

import { useEffect } from "react";
import { X, Camera, SwitchCamera, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCamera } from "@/hooks/useCamera";

interface CameraCaptureProps {
  onCapture: (file: File) => void;
  onClose: () => void;
  facingMode?: "user" | "environment";
}

export function CameraCapture({ onCapture, onClose, facingMode = "environment" }: CameraCaptureProps) {
  const {
    videoRef,
    canvasRef,
    isStreaming,
    error,
    startCamera,
    stopCamera,
    capturePhoto,
    switchCamera,
    facingMode: currentFacingMode,
  } = useCamera({ facingMode });

  // Start camera when component mounts
  useEffect(() => {
    // Small delay to ensure DOM is ready
    const timer = setTimeout(() => {
      startCamera();
    }, 100);

    return () => {
      clearTimeout(timer);
      stopCamera();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleCapture = () => {
    const file = capturePhoto();
    if (file) {
      stopCamera();
      onCapture(file);
    }
  };

  const handleClose = () => {
    stopCamera();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex flex-col bg-black">
      {/* Header */}
      <div className="flex items-center justify-between p-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={handleClose}
          className="text-white hover:bg-white/20"
        >
          <X className="h-6 w-6" />
        </Button>
        <span className="text-white font-medium">Take Photo</span>
        <Button
          variant="ghost"
          size="icon"
          onClick={switchCamera}
          className="text-white hover:bg-white/20"
          disabled={!isStreaming}
        >
          <SwitchCamera className="h-6 w-6" />
        </Button>
      </div>

      {/* Camera View */}
      <div className="relative flex-1 flex items-center justify-center overflow-hidden">
        {error ? (
          <div className="text-center text-white p-4">
            <p className="text-red-400 mb-4">{error}</p>
            <Button onClick={startCamera} variant="secondary">
              Try Again
            </Button>
          </div>
        ) : !isStreaming ? (
          <div className="text-white flex flex-col items-center gap-2">
            <Loader2 className="h-8 w-8 animate-spin" />
            <span>Starting camera...</span>
          </div>
        ) : null}

        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`max-h-full max-w-full object-contain ${currentFacingMode === "user" ? "scale-x-[-1]" : ""} ${!isStreaming ? "hidden" : ""}`}
        />
        <canvas ref={canvasRef} className="hidden" />
      </div>

      {/* Capture Button */}
      <div className="flex justify-center p-6 pb-10">
        <button
          onClick={handleCapture}
          disabled={!isStreaming}
          className="h-20 w-20 rounded-full bg-white flex items-center justify-center transition-transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed ring-4 ring-white/30"
        >
          <Camera className="h-8 w-8 text-neutral-800" />
        </button>
      </div>
    </div>
  );
}
