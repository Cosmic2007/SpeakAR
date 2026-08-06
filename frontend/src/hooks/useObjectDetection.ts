import { useState, useEffect, useRef, useCallback } from "react";
import * as tf from "@tensorflow/tfjs";
import * as cocoSsd from "@tensorflow-models/coco-ssd";

export interface DetectedObject {
  bbox: [number, number, number, number]; // [x, y, width, height]
  class: string;
  score: number;
}

export const useObjectDetection = (videoRef: React.RefObject<HTMLVideoElement | null>, isActive: boolean) => {
  const [model, setModel] = useState<cocoSsd.ObjectDetection | null>(null);
  const [predictions, setPredictions] = useState<DetectedObject[]>([]);
  const [isLoadingModel, setIsLoadingModel] = useState(true);
  const [detectionError, setDetectionError] = useState<string | null>(null);
  const animFrameId = useRef<number | null>(null);

  // Load TensorFlow COCO SSD Model
  useEffect(() => {
    let isMounted = true;
    const loadModel = async () => {
      try {
        setIsLoadingModel(true);
        setDetectionError(null);
        await tf.ready();
        const loadedModel = await cocoSsd.load({
          base: "lite_mobilenet_v2"
        });
        if (isMounted) {
          setModel(loadedModel);
          setIsLoadingModel(false);
        }
      } catch (err) {
        console.error("TensorFlow COCO-SSD load error:", err);
        if (isMounted) {
          setDetectionError("Failed to initialize object detection engine. Camera fallback active.");
          setIsLoadingModel(false);
        }
      }
    };

    loadModel();

    return () => {
      isMounted = false;
    };
  }, []);

  // Continuous Detection Loop
  const detectFrame = useCallback(async () => {
    if (!model || !videoRef.current || !isActive) return;

    const video = videoRef.current;
    if (video.readyState === 4 && video.videoWidth > 0 && video.videoHeight > 0) {
      try {
        const detected = await model.detect(video, 5, 0.45);
        const formatted: DetectedObject[] = detected.map((item) => ({
          bbox: item.bbox,
          class: item.class,
          score: item.score
        }));
        setPredictions(formatted);
      } catch (err) {
        console.warn("Detection frame error:", err);
      }
    }

    if (isActive) {
      animFrameId.current = requestAnimationFrame(detectFrame);
    }
  }, [model, videoRef, isActive]);

  useEffect(() => {
    if (model && isActive) {
      detectFrame();
    } else {
      setPredictions([]);
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    }

    return () => {
      if (animFrameId.current) {
        cancelAnimationFrame(animFrameId.current);
      }
    };
  }, [model, isActive, detectFrame]);

  return {
    predictions,
    isLoadingModel,
    detectionError
  };
};
