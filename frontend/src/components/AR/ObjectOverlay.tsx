import React, { useEffect, useState } from "react";
import { DetectedObject } from "../../hooks/useObjectDetection";
import { BoundingBox } from "./BoundingBox";

interface ObjectOverlayProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  predictions: DetectedObject[];
  selectedClass?: string | null;
  onSelectObject: (objectClass: string) => void;
  isLoadingModel?: boolean;
}

export const ObjectOverlay: React.FC<ObjectOverlayProps> = ({
  containerRef,
  videoRef,
  predictions,
  selectedClass,
  onSelectObject,
  isLoadingModel
}) => {
  const [dimensions, setDimensions] = useState({
    containerWidth: 0,
    containerHeight: 0,
    videoWidth: 1280,
    videoHeight: 720
  });

  useEffect(() => {
    const updateDimensions = () => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const video = videoRef.current;
        setDimensions({
          containerWidth: rect.width,
          containerHeight: rect.height,
          videoWidth: video?.videoWidth || 1280,
          videoHeight: video?.videoHeight || 720
        });
      }
    };

    updateDimensions();
    window.addEventListener("resize", updateDimensions);
    const interval = setInterval(updateDimensions, 1000);

    return () => {
      window.removeEventListener("resize", updateDimensions);
      clearInterval(interval);
    };
  }, [containerRef, videoRef]);

  return (
    <div className="absolute inset-0 pointer-events-none z-20">
      {/* Loading Status Indicator */}
      {isLoadingModel && (
        <div className="absolute top-4 left-4 flex items-center gap-2 rounded-2xl bg-gray-900/80 px-3.5 py-2 text-xs font-semibold text-cyan-300 border border-cyan-500/30 backdrop-blur-md shadow-lg">
          <svg className="h-4 w-4 animate-spin text-cyan-400" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
          </svg>
          Loading TensorFlow COCO SSD AI Engine...
        </div>
      )}

      {/* Render Bounding Boxes */}
      {predictions.map((pred, index) => (
        <BoundingBox
          key={`${pred.class}-${index}`}
          prediction={pred}
          containerWidth={dimensions.containerWidth}
          containerHeight={dimensions.containerHeight}
          videoWidth={dimensions.videoWidth}
          videoHeight={dimensions.videoHeight}
          isSelected={selectedClass?.toLowerCase() === pred.class.toLowerCase()}
          onSelect={onSelectObject}
        />
      ))}
    </div>
  );
};
