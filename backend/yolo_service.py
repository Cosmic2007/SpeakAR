import io
import os
import base64
import time
from typing import List, Optional
from contextlib import asynccontextmanager
from PIL import Image
from fastapi import FastAPI, HTTPException, Body
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel

# Configurable Parameters
CONFIDENCE_THRESHOLD = float(os.getenv("AR_CONFIDENCE_THRESHOLD", "0.35"))
IOU_THRESHOLD = float(os.getenv("AR_IOU_THRESHOLD", "0.45"))
MODEL_NAME = os.getenv("YOLO_MODEL_NAME", "yolo11l.pt")

ALLOWED_AR_CLASSES = {
    "person", "chair", "table", "dining table", "book", "laptop", "keyboard", "mouse",
    "cell phone", "phone", "bottle", "cup", "backpack", "handbag", "umbrella", "clock",
    "bed", "door", "lamp", "plant", "potted plant", "shoe", "bicycle", "car", "bus",
    "dog", "cat", "bowl", "fork", "knife", "spoon", "plate", "tv", "remote",
    "couch", "sofa", "scissors", "vase", "teddy bear", "toothbrush"
}

# Global Model Reference
yolo_model = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global yolo_model
    try:
        print(f"Loading {MODEL_NAME} PyTorch model into memory once on startup...", flush=True)
        from ultralytics import YOLO
        yolo_model = YOLO(MODEL_NAME)
        print(f"SUCCESS: {MODEL_NAME} loaded successfully!", flush=True)
    except Exception as e:
        print(f"CRITICAL ERROR loading {MODEL_NAME}: {str(e)}", flush=True)
        yolo_model = None
    yield

# Initialize FastAPI App
app = FastAPI(title="SpeakAR YOLO11l Object Detection Service", lifespan=lifespan)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

class DetectionRequest(BaseModel):
    image: str
    confidenceThreshold: Optional[float] = None

class BoundingBox(BaseModel):
    x: float
    y: float
    width: float
    height: float

class DetectionResult(BaseModel):
    classId: int
    className: str
    confidence: float
    boundingBox: BoundingBox

class DetectionResponse(BaseModel):
    model: str
    inferenceTimeMs: float
    confidenceThreshold: float
    detections: List[DetectionResult]

@app.get("/health")
def health_check():
    return {
        "status": "online" if yolo_model is not None else "model_failed",
        "model": MODEL_NAME,
        "confidenceThreshold": CONFIDENCE_THRESHOLD,
        "allowedClassesCount": len(ALLOWED_AR_CLASSES)
    }

@app.post("/detect", response_model=DetectionResponse)
def detect_objects(payload: DetectionRequest):
    global yolo_model
    if yolo_model is None:
        raise HTTPException(status_code=503, detail="YOLO11l vision model not initialized.")

    image_data = payload.image.strip()
    if not image_data:
        raise HTTPException(status_code=400, detail="Image data is required.")

    conf_thresh = payload.confidenceThreshold if payload.confidenceThreshold is not None else CONFIDENCE_THRESHOLD

    try:
        if "," in image_data:
            image_data = image_data.split(",")[1]
        
        image_bytes = base64.b64decode(image_data)
        img = Image.open(io.BytesIO(image_bytes)).convert("RGB")
        img_width, img_height = img.size
    except Exception as err:
        raise HTTPException(status_code=400, detail=f"Invalid base64 image: {str(err)}")

    start_time = time.time()
    
    # Execute YOLO11l Inference (torch.no_grad() prevents RAM gradient accumulation)
    import torch
    with torch.no_grad():
        results = yolo_model(img, conf=conf_thresh, iou=IOU_THRESHOLD, verbose=False)
        
    inference_time = (time.time() - start_time) * 1000.0

    detections: List[DetectionResult] = []

    if results and len(results) > 0:
        boxes = results[0].boxes
        if boxes is not None and len(boxes) > 0:
            for box in boxes:
                conf = float(box.conf[0].item())
                
                # Confidence Filtering
                if conf < conf_thresh:
                    continue

                cls_id = int(box.cls[0].item())
                raw_class_name = str(results[0].names[cls_id]).lower()

                # Class Filtering
                if raw_class_name not in ALLOWED_AR_CLASSES:
                    continue

                # Bounding Box Validation & Normalization
                xyxy = box.xyxy[0].tolist()  # [xmin, ymin, xmax, ymax]
                xmin = max(0.0, min(float(xyxy[0]), float(img_width)))
                ymin = max(0.0, min(float(xyxy[1]), float(img_height)))
                xmax = max(0.0, min(float(xyxy[2]), float(img_width)))
                ymax = max(0.0, min(float(xyxy[3]), float(img_height)))

                box_w = xmax - xmin
                box_h = ymax - ymin

                # Reject Invalid Bounding Boxes
                if box_w <= 0.0 or box_h <= 0.0:
                    continue

                detections.append(
                    DetectionResult(
                        classId=cls_id,
                        className=raw_class_name,
                        confidence=round(conf, 3),
                        boundingBox=BoundingBox(
                            x=round(xmin, 1),
                            y=round(ymin, 1),
                            width=round(box_w, 1),
                            height=round(box_h, 1)
                        )
                    )
                )

    # Sort by confidence descending
    detections.sort(key=lambda d: d.confidence, reverse=True)

    return DetectionResponse(
        model=MODEL_NAME,
        inferenceTimeMs=round(inference_time, 1),
        confidenceThreshold=conf_thresh,
        detections=detections
    )

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="127.0.0.1", port=5001)
