import React, { useEffect, useState } from "react";

interface ARCameraProps {
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isStreaming: boolean;
  onStreamStart?: () => void;
  onStreamError?: (error: string) => void;
}

export const ARCamera: React.FC<ARCameraProps> = ({ videoRef, isStreaming, onStreamStart, onStreamError }) => {
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraError, setCameraError] = useState<string | null>(null);

  useEffect(() => {
    let currentStream: MediaStream | null = null;

    const startCamera = async () => {
      if (!isStreaming) return;
      try {
        setCameraError(null);
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: facingMode },
            width: { ideal: 1280 },
            height: { ideal: 720 }
          },
          audio: false
        });

        currentStream = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
          if (onStreamStart) onStreamStart();
        }
      } catch (err: any) {
        console.error("Camera access error:", err);
        const errMsg = err?.name === "NotAllowedError"
          ? "Camera permission denied. Please allow camera access in browser settings."
          : "Unable to access device camera. Please check camera availability.";
        setCameraError(errMsg);
        if (onStreamError) onStreamError(errMsg);
      }
    };

    startCamera();

    return () => {
      if (currentStream) {
        currentStream.getTracks().forEach((track) => track.stop());
      }
      if (videoRef.current) {
        videoRef.current.srcObject = null;
      }
    };
  }, [isStreaming, facingMode, videoRef, onStreamStart, onStreamError]);

  const toggleCameraFacing = () => {
    setFacingMode((prev) => (prev === "environment" ? "user" : "environment"));
  };

  return (
    <div className="relative w-full h-full min-h-[400px] overflow-hidden rounded-3xl bg-gray-950 shadow-2xl border border-gray-800">
      <video
        ref={videoRef}
        playsInline
        muted
        className="w-full h-full object-cover rounded-3xl"
      />

      {/* Switch Camera Button */}
      <button
        onClick={toggleCameraFacing}
        className="absolute top-4 right-4 z-20 flex h-10 w-10 items-center justify-center rounded-2xl bg-gray-900/80 backdrop-blur-md text-white border border-gray-700/60 shadow-lg hover:bg-gray-800 transition"
        title="Switch Camera"
      >
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
        </svg>
      </button>

      {/* Error Overlay */}
      {cameraError && (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-6 bg-gray-950/90 text-center z-30">
          <div className="flex h-14 w-14 items-center justify-center rounded-full bg-rose-500/20 text-rose-400 mb-4 border border-rose-500/30">
            <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
          </div>
          <p className="text-sm font-semibold text-rose-300 max-w-xs">{cameraError}</p>
        </div>
      )}
    </div>
  );
};
