# EmotionSense - Facial Expression Recognition

A modern web application that uses a Convolutional Neural Network (CNN) to detect and recognize facial expressions/emotions in real-time. Built with TensorFlow/Keras, FastAPI, React, and Tailwind CSS.

![EmotionSense Banner](https://img.shields.io/badge/EmotionSense-AI%20Powered-blue)

## 🎯 Features

- **Real-time Webcam Detection**: Live emotion detection from webcam feed
- **Image Upload**: Upload images for emotion analysis
- **6 Emotion Types**: Happy, Sad, Angry, Surprise, Fear, Neutral
- **Face Bounding Box**: Visual face detection with emotion labels
- **Confidence Scores**: Detailed probability breakdown for all emotions
- **Modern UI**: Beautiful, responsive design with smooth animations
- **Fast API**: RESTful backend with WebSocket support

## 🏗️ Project Structure

```
FacialepressionRecognition project/
├── backend/
│   ├── main.py              # FastAPI application
│   ├── train_model.py       # CNN model training script
│   ├── requirements.txt     # Python dependencies
│   └── model/
│       └── emotion_model.h5 # Trained CNN model (created after training)
│
├── frontend/
│   ├── src/
│   │   ├── App.jsx         # Main React component
│   │   ├── main.jsx        # Entry point
│   │   └── index.css       # Tailwind CSS styles
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   ├── tailwind.config.js
│   └── postcss.config.js
│
└── README.md
```

## 🛠️ Tech Stack

### Backend
- **TensorFlow/Keras**: Deep learning framework
- **FastAPI**: Modern Python web framework
- **OpenCV**: Face detection
- **Uvicorn**: ASGI server

### Frontend
- **React 18**: UI library
- **Vite**: Build tool
- **Tailwind CSS**: Styling
- **Framer Motion**: Animations
- **React Webcam**: Webcam integration
- **Lucide React**: Icons

## 📋 Prerequisites

- Python 3.9+
- Node.js 18+
- npm or yarn
- Webcam (for real-time detection)

## 🚀 Quick Start

### 1. Clone the Repository

```bash
cd "c:\Users\ADMIN\Downloads\FacialemotionRecognition project"
```

### 2. Backend Setup

```bash
# Create virtual environment
cd backend
python -m venv venv

# Activate virtual environment
# Windows:
venv\Scripts\activate
# Linux/Mac:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Go back to project root
cd ..
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Go back to project root
cd ..
```

### 4. Train the Model (Optional)

If you have the FER2013 dataset:

```bash
cd backend

# Train from CSV
python train_model.py --csv path/to/fer2013.csv --epochs 50

# Or train from directory structure
python train_model.py --dir path/to/fer2013 --epochs 50

cd ..
```

> **Note**: If no trained model exists, the backend will create a model structure on startup. For accurate predictions, train the model with FER2013 data.

### 5. Run the Application

#### Terminal 1 - Start Backend:
```bash
cd backend
python main.py
```
The API will be available at `http://localhost:8000`

#### Terminal 2 - Start Frontend:
```bash
cd frontend
npm run dev
```
The web app will be available at `http://localhost:3000`

## 📊 FER2013 Dataset

The FER2013 dataset contains 35,887 grayscale face images (48x48 pixels) with 7 emotion labels.

### Download Options:

1. **Kaggle**: [FER2013 Dataset](https://www.kaggle.com/datasets/msambare/fer2013)
2. **Papers With Code**: [FER2013](https://paperswithcode.com/dataset/fer2013)

### Dataset Structure:

#### Option A: CSV Format
```
emotion,pixels,Usage
0,"70 80 82 72 71 74...",Training
```

#### Option B: Directory Structure
```
fer2013/
├── train/
│   ├── angry/
│   ├── disgust/
│   ├── fear/
│   ├── happy/
│   ├── sad/
│   ├── surprise/
│   └── neutral/
└── test/
    ├── angry/
    ├── disgust/
    ├── fear/
    ├── happy/
    ├── sad/
    ├── surprise/
    └── neutral/
```

## 🔌 API Endpoints

### `GET /`
Root endpoint with API information.

### `GET /health`
Health check endpoint.

### `POST /predict`
Upload an image for emotion prediction.

**Request:**
- `file`: Image file (multipart/form-data)

**Response:**
```json
{
  "success": true,
  "message": "Detected 1 face(s)",
  "results": [
    {
      "box": {"x": 100, "y": 100, "width": 200, "height": 200},
      "emotion": "Happy",
      "confidence": 0.89,
      "all_emotions": {
        "Happy": 0.89,
        "Sad": 0.05,
        "Angry": 0.02,
        "Fear": 0.01,
        "Surprise": 0.02,
        "Neutral": 0.01
      }
    }
  ],
  "image_with_boxes": "base64_encoded_image..."
}
```

### `POST /predict/base64`
Predict emotion from base64 encoded image.

### `WebSocket /webcam`
Real-time emotion detection for webcam frames.

## 🧠 Model Architecture

```
CNN Model:
├── Block 1: Conv2D (64) → BatchNorm → ReLU → Conv2D (64) → BatchNorm → ReLU → MaxPool → Dropout
├── Block 2: Conv2D (128) → BatchNorm → ReLU → Conv2D (128) → BatchNorm → ReLU → MaxPool → Dropout
├── Block 3: Conv2D (256) → BatchNorm → ReLU → Conv2D (256) → BatchNorm → ReLU → MaxPool → Dropout
├── Block 4: Conv2D (512) → BatchNorm → ReLU → Conv2D (512) → BatchNorm → ReLU → MaxPool → Dropout
├── Flatten
├── Dense (512) → BatchNorm → ReLU → Dropout
├── Dense (256) → BatchNorm → ReLU → Dropout
└── Dense (7) → Softmax
```

**Training Parameters:**
- Optimizer: Adam (lr=0.001)
- Loss: Categorical Cross-Entropy
- Batch Size: 64
- Epochs: 50 (with early stopping)

## 🎨 UI Features

- **Gradient Backgrounds**: Beautiful gradient color schemes
- **Glass Morphism**: Modern frosted glass effect
- **Smooth Animations**: Powered by Framer Motion
- **Responsive Design**: Works on desktop and mobile
- **Dark/Light Elements**: Visual hierarchy with shadows
- **Emotion Emojis**: Visual representation of emotions
- **Progress Bars**: Confidence visualization

## ⚡ Performance

- **Response Time**: < 500ms per prediction
- **Face Detection**: Haar Cascade (OpenCV)
- **Model Inference**: TensorFlow with GPU support (optional)

## 🔧 Troubleshooting

### Common Issues:

1. **Webcam not working**:
   - Ensure browser has camera permissions
   - Use HTTPS or localhost for webcam access

2. **Model not found**:
   - Train the model or let the backend create a basic structure
   - Check `backend/model/` directory

3. **CORS errors**:
   - Backend has CORS enabled for all origins
   - Check API URL in frontend (`http://localhost:8000`)

4. **Slow predictions**:
   - Consider using GPU for TensorFlow
   - Reduce prediction frequency in webcam mode

## 📝 License

MIT License

## 🙏 Acknowledgments

- FER2013 Dataset by Kaggle
- TensorFlow/Keras Team
- FastAPI Framework
- React Community

---

Built with ❤️ using AI/ML technologies