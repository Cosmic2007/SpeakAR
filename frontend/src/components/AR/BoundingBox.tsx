import React from "react";
import { DetectedObject } from "../../hooks/useObjectDetection";

interface BoundingBoxProps {
  prediction: DetectedObject;
  containerWidth: number;
  containerHeight: number;
  videoWidth: number;
  videoHeight: number;
  isSelected?: boolean;
  onSelect?: (objectClass: string) => void;
}

export const BoundingBox: React.FC<BoundingBoxProps> = ({
  prediction,
  containerWidth,
  containerHeight,
  videoWidth,
  videoHeight,
  isSelected,
  onSelect
}) => {
  if (!containerWidth || !containerHeight || !videoWidth || !videoHeight) return null;

  const [x, y, width, height] = prediction.bbox;

  // Scale bbox from video resolution to container dimensions
  const scaleX = containerWidth / videoWidth;
  const scaleY = containerHeight / videoHeight;

  const left = x * scaleX;
  const top = y * scaleY;
  const boxWidth = width * scaleX;
  const boxHeight = height * scaleY;

  const labelName = prediction.class.charAt(0).toUpperCase() + prediction.class.slice(1);
  const confidencePercent = Math.round(prediction.score * 100);

  return (
    <div
      onClick={() => onSelect && onSelect(prediction.class)}
      className={`absolute cursor-pointer transition-all duration-200 pointer-events-auto group ${
        isSelected ? "z-30" : "z-20 hover:z-25"
      }`}
      style={{
        left: `${left}px`,
        top: `${top}px`,
        width: `${boxWidth}px`,
        height: `${boxHeight}px`
      }}
    >
      {/* Box Border & Corner Glow */}
      <div
        className={`w-full h-full rounded-xl border-2 transition-all ${
          isSelected
            ? "border-cyan-400 bg-cyan-500/15 shadow-[0_0_20px_rgba(34,211,238,0.5)]"
            : "border-indigo-400/80 bg-indigo-500/10 hover:border-indigo-300 hover:bg-indigo-500/20 shadow-[0_0_12px_rgba(99,102,241,0.3)]"
        }`}
      />

      {/* Target Crosshair Corners */}
      <span className="absolute -top-1 -left-1 h-3 w-3 border-t-2 border-l-2 border-white rounded-tl" />
      <span className="absolute -top-1 -right-1 h-3 w-3 border-t-2 border-r-2 border-white rounded-tr" />
      <span className="absolute -bottom-1 -left-1 h-3 w-3 border-b-2 border-l-2 border-white rounded-bl" />
      <span className="absolute -bottom-1 -right-1 h-3 w-3 border-b-2 border-r-2 border-white rounded-br" />

      {/* Label Badge */}
      <div
        className={`absolute -top-8 left-0 flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold text-white shadow-lg backdrop-blur-md transition-all ${
          isSelected
            ? "bg-gradient-to-r from-cyan-500 to-indigo-600 border border-cyan-300/40 shadow-cyan-500/30"
            : "bg-gray-900/85 border border-gray-700/60"
        }`}
      >
        <span>{labelName}</span>
        <span className="text-[10px] text-cyan-300 opacity-90">{confidencePercent}%</span>
      </div>
    </div>
  );
};
