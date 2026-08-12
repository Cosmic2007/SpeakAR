import { useState, useEffect, useRef, useCallback } from "react";
import { apiUrl } from "../lib/api";

export interface BoundingBoxRect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface DetectedObject {
  classId: number;
  className: string;
  class: string; // compatibility alias
  confidence: number;
  score: number; // compatibility alias
  boundingBox: BoundingBoxRect;
  bbox: [number, number, number, number]; // compatibility alias [x, y, w, h]
  isConfirmed?: boolean;
}

export type DetectionState =
  | "idle"
  | "loading"
  | "camera_ready"
  | "detecting"
  | "candidate"
  | "confirmed"
  | "error"
  | "stopped";

export interface DebugStats {
  model: string;
  fps: number;
  inferenceTimeMs: number;
  rawDetectionsCount: number;
  confirmedObjectsCount: number;
}

const CONFIDENCE_THRESHOLD = 0.35;
const OBJECT_CONFIRMATION_FRAMES = 3;
const OBJECT_HISTORY_WINDOW = 5;
const INFERENCE_INTERVAL_MS = 110; // ~9 FPS controlled stream

export const useObjectDetection = (
  videoRef: React.RefObject<HTMLVideoElement | null>,
  isActive: boolean
) => {
  const [detectionState, setDetectionState] = useState<DetectionState>("idle");
  const [predictions, setPredictions] = useState<DetectedObject[]>([]);
  const [confirmedObjects, setConfirmedObjects] = useState<DetectedObject[]>([]);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const [debugStats, setDebugStats] = useState<DebugStats>({
    model: "YOLO11l",
    fps: 0,
    inferenceTimeMs: 0,
    rawDetectionsCount: 0,
    confirmedObjectsCount: 0
  });

  const isDetectingRef = useRef(false);
  const intervalTimerRef = useRef<NodeJS.Timeout | null>(null);
  const frameHistoryRef = useRef<Map<string, { count: number; history: boolean[]; lastBox: BoundingBoxRect }>>(
    new Map()
  );
  const frameCountRef = useRef(0);
  const lastFpsCheckRef = useRef(Date.now());

  // Convert canvas/video frame to compressed JPEG Base64
  const captureFrameBase64 = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.readyState !== 4 || video.videoWidth === 0 || video.videoHeight === 0) {
      return null;
    }

    try {
      const canvas = document.createElement("canvas");
      const maxDim = 640;
      let width = video.videoWidth;
      let height = video.videoHeight;

      if (width > maxDim || height > maxDim) {
        if (width > height) {
          height = Math.round((height * maxDim) / width);
          width = maxDim;
        } else {
          width = Math.round((width * maxDim) / height);
          height = maxDim;
        }
      }

      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) return null;

      ctx.drawImage(video, 0, 0, width, height);
      return canvas.toDataURL("image/jpeg", 0.75);
    } catch (err) {
      console.warn("Frame capture error:", err);
      return null;
    }
  }, [videoRef]);

  // Execute YOLO11l Inference via Proxy Endpoint
  const processFrame = useCallback(async () => {
    if (!isActive || isDetectingRef.current) return;

    const base64Image = captureFrameBase64();
    if (!base64Image) return;

    isDetectingRef.current = true;
    const startTime = Date.now();

    try {
      const token = localStorage.getItem("token");
      const response = await fetch(apiUrl("/api/ar/detect"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          image: base64Image,
          confidenceThreshold: CONFIDENCE_THRESHOLD
        })
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.message || "YOLO11l detection error");
      }

      const data = await response.json();
      const rawDetections: DetectedObject[] = (data.detections || []).map((det: any) => ({
        classId: det.classId,
        className: det.className,
        class: det.className,
        confidence: det.confidence,
        score: det.confidence,
        boundingBox: det.boundingBox,
        bbox: [det.boundingBox.x, det.boundingBox.y, det.boundingBox.width, det.boundingBox.height]
      }));

      // Calculate FPS
      frameCountRef.current += 1;
      const now = Date.now();
      const elapsed = (now - lastFpsCheckRef.current) / 1000;
      let currentFps = debugStats.fps;
      if (elapsed >= 1.0) {
        currentFps = Math.round((frameCountRef.current / elapsed) * 10) / 10;
        frameCountRef.current = 0;
        lastFpsCheckRef.current = now;
      }

      const inferenceTime = Math.round((now - startTime) * 10) / 10;

      // --- Multi-Frame Temporal Verification & Stability ---
      const currentFrameSeenClasses = new Set<string>();
      const confirmedList: DetectedObject[] = [];

      rawDetections.forEach((det) => {
        const clsKey = det.className.toLowerCase();
        currentFrameSeenClasses.add(clsKey);

        let record = frameHistoryRef.current.get(clsKey);
        if (!record) {
          record = { count: 0, history: [], lastBox: det.boundingBox };
          frameHistoryRef.current.set(clsKey, record);
        }

        // Bounding Box Spatial Stability check (dx, dy center displacement)
        const prevBox = record.lastBox;
        const currentCenter = { x: det.boundingBox.x + det.boundingBox.width / 2, y: det.boundingBox.y + det.boundingBox.height / 2 };
        const prevCenter = { x: prevBox.x + prevBox.width / 2, y: prevBox.y + prevBox.height / 2 };
        const dx = Math.abs(currentCenter.x - prevCenter.x);
        const dy = Math.abs(currentCenter.y - prevCenter.y);

        // Record history window (last 5 frames)
        const isLocallyStable = dx < 180 && dy < 180;
        record.history.push(isLocallyStable);
        if (record.history.length > OBJECT_HISTORY_WINDOW) {
          record.history.shift();
        }
        record.lastBox = det.boundingBox;

        // 3 of last 5 frames requirement
        const positiveFrames = record.history.filter(Boolean).length;
        if (positiveFrames >= OBJECT_CONFIRMATION_FRAMES) {
          confirmedList.push({
            ...det,
            isConfirmed: true
          });
        }
      });

      // Update un-seen class histories
      frameHistoryRef.current.forEach((val, key) => {
        if (!currentFrameSeenClasses.has(key)) {
          val.history.push(false);
          if (val.history.length > OBJECT_HISTORY_WINDOW) {
            val.history.shift();
          }
        }
      });

      setPredictions(rawDetections);
      setConfirmedObjects(confirmedList);
      setDetectionState(confirmedList.length > 0 ? "confirmed" : rawDetections.length > 0 ? "candidate" : "detecting");
      setDetectionError(null);

      setDebugStats({
        model: data.model || "YOLO11l",
        fps: currentFps,
        inferenceTimeMs: inferenceTime,
        rawDetectionsCount: rawDetections.length,
        confirmedObjectsCount: confirmedList.length
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : "Inference service error";
      console.warn("YOLO11l frame processing error:", msg);
      if (detectionState !== "error") {
        setDetectionError(msg);
      }
    } finally {
      isDetectingRef.current = false;
    }
  }, [isActive, captureFrameBase64, debugStats.fps, detectionState]);

  // Start / Stop Controlled Frame Loop
  useEffect(() => {
    if (isActive) {
      setDetectionState("loading");
      setDetectionError(null);

      intervalTimerRef.current = setInterval(() => {
        void processFrame();
      }, INFERENCE_INTERVAL_MS);

      setDetectionState("detecting");
    } else {
      if (intervalTimerRef.current) {
        clearInterval(intervalTimerRef.current);
        intervalTimerRef.current = null;
      }
      setPredictions([]);
      setConfirmedObjects([]);
      frameHistoryRef.current.clear();
      setDetectionState("stopped");
    }

    return () => {
      if (intervalTimerRef.current) {
        clearInterval(intervalTimerRef.current);
        intervalTimerRef.current = null;
      }
    };
  }, [isActive, processFrame]);

  return {
    detectionState,
    predictions,
    confirmedObjects,
    isLoadingModel: detectionState === "loading",
    detectionError,
    debugStats
  };
};
