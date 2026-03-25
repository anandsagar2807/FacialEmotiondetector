"""
FastAPI Backend for Facial Expression Recognition
Provides REST API endpoints for emotion prediction
"""

import os
import base64
import numpy as np
import cv2
from fastapi import FastAPI, File, UploadFile, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel
from typing import Optional
import tensorflow as tf
from PIL import Image
import io

# Initialize FastAPI app
app = FastAPI(
    title="Facial Expression Recognition API",
    description="API for detecting emotions from facial expressions",
    version="1.0.0"
)

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Emotion labels
EMOTIONS = ['Angry', 'Fear', 'Happy', 'Sad', 'Surprise', 'Neutral']

# Global model and face cascade
model = None
face_cascade = None


def load_model():
    """Load the trained CNN model"""
    global model
    model_path = os.path.join(os.path.dirname(__file__), 'model', 'emotion_model.h5')
    
    if os.path.exists(model_path):
        print(f"Loading model from {model_path}")
        model = tf.keras.models.load_model(model_path)
        print("Model loaded successfully!")
    else:
        print(f"Model not found at {model_path}")
        print("Creating a new model...")
        from train_model import create_cnn_model
        model = create_cnn_model()
        model.compile(
            optimizer=tf.keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        # Save the model structure
        os.makedirs(os.path.dirname(model_path), exist_ok=True)
        model.save(model_path)
        print("New model created and saved!")


def load_face_detector():
    """Load OpenCV face detector"""
    global face_cascade
    cascade_path = cv2.data.haarcascades + 'haarcascade_frontalface_default.xml'
    face_cascade = cv2.CascadeClassifier(cascade_path)
    
    if face_cascade.empty():
        raise IOError("Unable to load face cascade classifier")
    
    print("Face detector loaded successfully!")


def preprocess_face(face_img):
    """Preprocess face image for model prediction"""
    # Resize to 48x48
    face = cv2.resize(face_img, (48, 48))
    
    # Convert to grayscale if needed
    if len(face.shape) == 3:
        face = cv2.cvtColor(face, cv2.COLOR_BGR2GRAY)
    
    # Normalize
    face = face / 255.0
    
    # Reshape for model input (1, 48, 48, 1)
    face = face.reshape(1, 48, 48, 1)
    
    return face


def detect_emotions(image_bytes):
    """
    Detect faces and emotions from image bytes
    Returns list of detected faces with their emotions
    """
    # Convert bytes to numpy array
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    
    if img is None:
        return None, "Could not decode image"
    
    # Convert to grayscale for face detection
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    
    # Detect faces
    faces = face_cascade.detectMultiScale(
        gray,
        scaleFactor=1.1,
        minNeighbors=5,
        minSize=(30, 30)
    )
    
    results = []
    
    for (x, y, w, h) in faces:
        # Extract face region
        face_roi = gray[y:y+h, x:x+w]
        
        # Preprocess face
        processed_face = preprocess_face(face_roi)
        
        # Predict emotion
        predictions = model.predict(processed_face, verbose=0)[0]
        
        # Get emotion with highest probability
        emotion_idx = np.argmax(predictions)
        emotion = EMOTIONS[emotion_idx]
        confidence = float(predictions[emotion_idx])
        
        # Get all emotion probabilities
        emotion_probs = {EMOTIONS[i]: float(predictions[i]) for i in range(len(EMOTIONS))}
        
        results.append({
            "box": {"x": int(x), "y": int(y), "width": int(w), "height": int(h)},
            "emotion": emotion,
            "confidence": confidence,
            "all_emotions": emotion_probs
        })
    
    return results, None


class EmotionResponse(BaseModel):
    success: bool
    message: str
    results: Optional[list] = None
    image_with_boxes: Optional[str] = None


@app.on_event("startup")
async def startup_event():
    """Initialize model and face detector on startup"""
    load_model()
    load_face_detector()


@app.get("/")
async def root():
    """Root endpoint"""
    return {
        "message": "Facial Expression Recognition API",
        "version": "1.0.0",
        "endpoints": {
            "/predict": "POST - Upload image for emotion prediction",
            "/webcam": "WebSocket - Real-time webcam emotion detection",
            "/health": "GET - Health check"
        }
    }


@app.get("/health")
async def health_check():
    """Health check endpoint"""
    return {
        "status": "healthy",
        "model_loaded": model is not None,
        "face_detector_loaded": face_cascade is not None
    }


@app.post("/predict", response_model=EmotionResponse)
async def predict_emotion(file: UploadFile = File(...)):
    """
    Predict emotion from uploaded image
    Returns detected faces with emotion predictions
    """
    try:
        # Read uploaded file
        image_bytes = await file.read()
        
        # Detect emotions
        results, error = detect_emotions(image_bytes)
        
        if error:
            return EmotionResponse(
                success=False,
                message=error,
                results=None
            )
        
        if not results:
            return EmotionResponse(
                success=True,
                message="No faces detected in the image",
                results=[]
            )
        
        # Create image with bounding boxes
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        
        for result in results:
            box = result["box"]
            x, y, w, h = box["x"], box["y"], box["width"], box["height"]
            
            # Draw bounding box
            cv2.rectangle(img, (x, y), (x+w, y+h), (0, 255, 0), 2)
            
            # Draw emotion label
            label = f"{result['emotion']}: {result['confidence']*100:.1f}%"
            cv2.putText(img, label, (x, y-10), 
                       cv2.FONT_HERSHEY_SIMPLEX, 0.9, (0, 255, 0), 2)
        
        # Convert to base64
        _, buffer = cv2.imencode('.jpg', img)
        img_base64 = base64.b64encode(buffer).decode('utf-8')
        
        return EmotionResponse(
            success=True,
            message=f"Detected {len(results)} face(s)",
            results=results,
            image_with_boxes=img_base64
        )
        
    except Exception as e:
        return EmotionResponse(
            success=False,
            message=f"Error processing image: {str(e)}",
            results=None
        )


@app.post("/predict/base64")
async def predict_emotion_base64(data: dict):
    """
    Predict emotion from base64 encoded image
    """
    try:
        if "image" not in data:
            return {"success": False, "message": "No image data provided"}
        
        # Decode base64 image
        image_data = data["image"]
        if "base64," in image_data:
            image_data = image_data.split("base64,")[1]
        
        image_bytes = base64.b64decode(image_data)
        
        # Detect emotions
        results, error = detect_emotions(image_bytes)
        
        if error:
            return {"success": False, "message": error}
        
        return {
            "success": True,
            "results": results if results else [],
            "message": f"Detected {len(results)} face(s)" if results else "No faces detected"
        }
        
    except Exception as e:
        return {"success": False, "message": f"Error: {str(e)}"}


@app.websocket("/webcam")
async def webcam_detection(websocket: WebSocket):
    """
    WebSocket endpoint for real-time webcam emotion detection
    Receives base64 encoded frames and returns emotion predictions
    """
    await websocket.accept()
    print("WebSocket connection established")
    
    try:
        while True:
            # Receive frame data
            data = await websocket.receive_text()
            
            try:
                import json
                json_data = json.loads(data)
                
                if "image" not in json_data:
                    await websocket.send_json({
                        "success": False,
                        "message": "No image data provided"
                    })
                    continue
                
                # Decode base64 image
                image_data = json_data["image"]
                if "base64," in image_data:
                    image_data = image_data.split("base64,")[1]
                
                image_bytes = base64.b64decode(image_data)
                
                # Detect emotions
                results, error = detect_emotions(image_bytes)
                
                if error:
                    await websocket.send_json({
                        "success": False,
                        "message": error
                    })
                    continue
                
                # Send results
                await websocket.send_json({
                    "success": True,
                    "results": results if results else [],
                    "message": f"Detected {len(results)} face(s)" if results else "No faces detected"
                })
                
            except json.JSONDecodeError:
                await websocket.send_json({
                    "success": False,
                    "message": "Invalid JSON data"
                })
                
    except WebSocketDisconnect:
        print("WebSocket connection closed")
    except Exception as e:
        print(f"WebSocket error: {str(e)}")


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)