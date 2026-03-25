import React, { useState, useRef, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Webcam from 'react-webcam';
import {
  Camera,
  Upload,
  RotateCcw,
  Video,
  VideoOff,
  Circle,
  Sparkles,
  Menu,
  X,
  Moon,
  Sun
} from 'lucide-react';

// Human-like Emotion Configuration with correct emojis
const EMOTIONS = {
  Happy: { emoji: '🙂', color: '#4ade80', bgLight: '#f0fdf4', bgDark: '#14532d' },
  Sad: { emoji: '😔', color: '#60a5fa', bgLight: '#eff6ff', bgDark: '#1e3a5f' },
  Angry: { emoji: '😠', color: '#f87171', bgLight: '#fef2f2', bgDark: '#7f1d1d' },
  Fear: { emoji: '😨', color: '#a78bfa', bgLight: '#faf5ff', bgDark: '#4c1d95' },
  Surprise: { emoji: '😮', color: '#fb923c', bgLight: '#fff7ed', bgDark: '#7c2d12' },
  Disgust: { emoji: '🤢', color: '#a3e635', bgLight: '#f7fee7', bgDark: '#365314' },
  Neutral: { emoji: '😐', color: '#9ca3af', bgLight: '#f9fafb', bgDark: '#374151' }
};

// API base URL
const API_BASE_URL = 'http://localhost:8000';

// Theme context
const ThemeContext = React.createContext('dark');

// Clean Navigation
const Navigation = ({ theme, toggleTheme }) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
      theme === 'dark' 
        ? 'bg-slate-950/80 backdrop-blur-xl border-b border-white/5' 
        : 'bg-white/80 backdrop-blur-xl border-b border-slate-200/50'
    }`}>
      <div className="max-w-5xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <motion.div 
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            className="flex items-center gap-3"
          >
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              theme === 'dark' 
                ? 'bg-gradient-to-br from-violet-500 to-purple-600' 
                : 'bg-gradient-to-br from-violet-600 to-purple-700'
            } shadow-lg shadow-violet-500/25`}>
              <Sparkles className="w-5 h-5 text-white" />
            </div>
            <span className={`text-lg font-semibold ${theme === 'dark' ? 'text-white' : 'text-slate-800'}`}>
              EmotionSense
            </span>
          </motion.div>

          <div className="hidden md:flex items-center gap-6">
            <a href="#demo" className={`text-sm font-medium transition-colors ${
              theme === 'dark' ? 'text-slate-400 hover:text-white' : 'text-slate-500 hover:text-slate-900'
            }`}>
              Try Demo
            </a>
            <button
              onClick={toggleTheme}
              className={`p-2 rounded-lg transition-colors ${
                theme === 'dark' 
                  ? 'text-slate-400 hover:text-white hover:bg-white/5' 
                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
              }`}
            >
              {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>
          </div>

          <button 
            className={`md:hidden p-2 rounded-lg ${
              theme === 'dark' ? 'text-white' : 'text-slate-800'
            }`}
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>
    </nav>
  );
};

// Human-like Emotion Result Display
const EmotionResult = ({ emotion, confidence, theme }) => {
  const config = EMOTIONS[emotion] || EMOTIONS.Neutral;
  const [displayEmoji, setDisplayEmoji] = useState(config.emoji);
  const [displayEmotion, setDisplayEmotion] = useState(emotion);

  useEffect(() => {
    setDisplayEmoji(config.emoji);
    setDisplayEmotion(emotion);
  }, [emotion, config.emoji]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8, y: 20 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      transition={{ type: "spring", stiffness: 200, damping: 20 }}
      className="flex flex-col items-center justify-center py-8"
    >
      {/* Large Emoji */}
      <motion.div
        key={emotion}
        initial={{ scale: 0, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 15 }}
        className="text-8xl sm:text-9xl mb-4 drop-shadow-sm"
      >
        {displayEmoji}
      </motion.div>

      {/* Emotion Text */}
      <motion.h3
        key={`text-${emotion}`}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className={`text-2xl sm:text-3xl font-semibold mb-2 ${
          theme === 'dark' ? 'text-white' : 'text-slate-800'
        }`}
      >
        {displayEmotion}
      </motion.h3>

      {/* Subtle confidence indicator */}
      {confidence && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.2 }}
          className={`text-xs ${
            theme === 'dark' ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          {Math.round(confidence * 100)}% confidence
        </motion.p>
      )}
    </motion.div>
  );
};

// Loading Shimmer
const AnalyzingLoader = ({ theme }) => (
  <div className="flex flex-col items-center justify-center py-12">
    <motion.div
      animate={{ scale: [1, 1.1, 1] }}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className={`text-6xl mb-4 ${theme === 'dark' ? 'opacity-50' : 'opacity-30'}`}
    >
      😶
    </motion.div>
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: '100%' }}
      transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}
      className={`h-1 rounded-full ${
        theme === 'dark' 
          ? 'bg-gradient-to-r from-violet-500 to-purple-500' 
          : 'bg-gradient-to-r from-violet-600 to-purple-600'
      }`}
      style={{ maxWidth: '120px' }}
    />
    <motion.p
      animate={{ opacity: [0.5, 1, 0.5] }}
      transition={{ repeat: Infinity, duration: 1.5 }}
      className={`mt-4 text-sm font-medium ${
        theme === 'dark' ? 'text-slate-400' : 'text-slate-500'
      }`}
    >
      Analyzing...
    </motion.p>
  </div>
);

// Webcam Detection Component
const WebcamDetection = ({ onResult, isDetecting, setIsDetecting, theme }) => {
  const webcamRef = useRef(null);
  const [error, setError] = useState(null);
  const [lastResult, setLastResult] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const intervalRef = useRef(null);

  const capture = useCallback(() => {
    if (!webcamRef.current) return null;
    return webcamRef.current.getScreenshot();
  }, []);

  const sendFrame = useCallback(async () => {
    const imageSrc = capture();
    if (!imageSrc) return;

    setIsAnalyzing(true);
    try {
      const response = await fetch(`${API_BASE_URL}/predict/base64`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: imageSrc }),
      });
      const data = await response.json();
      if (data.success && data.results && data.results.length > 0) {
        setLastResult(data.results[0]);
        onResult(data.results);
      }
    } catch (err) {
      console.error('Error:', err);
    } finally {
      setIsAnalyzing(false);
    }
  }, [capture, onResult]);

  useEffect(() => {
    if (isDetecting) {
      intervalRef.current = setInterval(sendFrame, 800);
    } else {
      if (intervalRef.current) clearInterval(intervalRef.current);
    }
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [isDetecting, sendFrame]);

  return (
    <div className="space-y-6">
      {/* Webcam Container */}
      <div className={`relative rounded-2xl overflow-hidden ${
        theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'
      }`}>
        <div className="aspect-video relative">
          <Webcam
            ref={webcamRef}
            screenshotFormat="image/jpeg"
            className="w-full h-full object-cover"
            mirrored={true}
            onUserMediaError={(err) => setError(err.message)}
          />

          {/* Live indicator */}
          <AnimatePresence>
            {isDetecting && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-red-500/90 backdrop-blur-sm"
              >
                <div className="w-2 h-2 bg-white rounded-full animate-pulse" />
                <span className="text-xs font-medium text-white">Live</span>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Error state */}
          {error && (
            <div className={`absolute inset-0 flex items-center justify-center ${
              theme === 'dark' ? 'bg-slate-900/95' : 'bg-white/95'
            }`}>
              <div className="text-center p-6">
                <VideoOff className={`w-10 h-10 mx-auto mb-3 ${
                  theme === 'dark' ? 'text-red-400' : 'text-red-500'
                }`} />
                <p className={`font-medium ${theme === 'dark' ? 'text-red-400' : 'text-red-600'}`}>
                  Camera unavailable
                </p>
                <p className={`text-sm mt-1 ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
                  Please allow camera access
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Control Button */}
      <motion.button
        whileHover={{ scale: 1.01 }}
        whileTap={{ scale: 0.99 }}
        onClick={() => setIsDetecting(!isDetecting)}
        className={`w-full py-4 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
          isDetecting
            ? 'bg-red-500 hover:bg-red-600 text-white'
            : theme === 'dark'
              ? 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/25'
              : 'bg-gradient-to-r from-violet-600 to-purple-600 hover:from-violet-500 hover:to-purple-500 text-white shadow-lg shadow-violet-500/25'
        }`}
      >
        {isDetecting ? (
          <>
            <Circle className="w-4 h-4 fill-current" />
            Stop Detection
          </>
        ) : (
          <>
            <Video className="w-4 h-4" />
            Start Live Detection
          </>
        )}
      </motion.button>

      {/* Result Display */}
      <AnimatePresence mode="wait">
        {isAnalyzing && !lastResult && (
          <AnalyzingLoader theme={theme} />
        )}
        {lastResult && !isAnalyzing && (
          <motion.div
            key="result"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`rounded-2xl p-6 ${
              theme === 'dark' 
                ? 'bg-slate-900/50 border border-white/5' 
                : 'bg-white border border-slate-200/50 shadow-sm'
            }`}
          >
            <EmotionResult
              emotion={lastResult.emotion}
              confidence={lastResult.confidence}
              theme={theme}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Image Upload Component
const ImageUpload = ({ onResult, setLoading, isLoading, theme }) => {
  const [preview, setPreview] = useState(null);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);

  const handleFileChange = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setLoading(true);
    setResults(null);

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target.result;
      setPreview(imageData);

      try {
        const formData = new FormData();
        formData.append('file', file);

        const response = await fetch(`${API_BASE_URL}/predict`, {
          method: 'POST',
          body: formData,
        });
        const data = await response.json();

        if (data.success) {
          setResults(data.results);
          onResult(data.results);
        }
      } catch (err) {
        console.error('Error:', err);
      } finally {
        setLoading(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const resetUpload = () => {
    setPreview(null);
    setResults(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleFileChange}
        className="hidden"
      />

      {!preview ? (
        <motion.div
          whileHover={{ scale: 1.005 }}
          whileTap={{ scale: 0.995 }}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all ${
            theme === 'dark' 
              ? 'border-slate-700 hover:border-violet-500/50 hover:bg-slate-900/50' 
              : 'border-slate-300 hover:border-violet-500 hover:bg-slate-50'
          }`}
        >
          <div className={`w-16 h-16 rounded-full mx-auto flex items-center justify-center mb-4 ${
            theme === 'dark' 
              ? 'bg-gradient-to-br from-violet-500/20 to-purple-500/20' 
              : 'bg-gradient-to-br from-violet-100 to-purple-100'
          }`}>
            <Upload className={`w-7 h-7 ${
              theme === 'dark' ? 'text-violet-400' : 'text-violet-600'
            }`} />
          </div>
          <p className={`text-lg font-medium mb-1 ${
            theme === 'dark' ? 'text-white' : 'text-slate-800'
          }`}>
            Drop an image or click to upload
          </p>
          <p className={`text-sm ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
            JPG, PNG, WEBP supported
          </p>
        </motion.div>
      ) : (
        <div className="space-y-4">
          <div className={`rounded-2xl overflow-hidden ${
            theme === 'dark' ? 'bg-slate-900' : 'bg-slate-100'
          }`}>
            <img
              src={preview}
              alt="Preview"
              className="w-full max-h-72 object-contain"
            />
          </div>

          <div className="flex gap-3">
            <button
              onClick={resetUpload}
              className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                theme === 'dark' 
                  ? 'border border-slate-700 text-slate-300 hover:bg-slate-800' 
                  : 'border border-slate-300 text-slate-600 hover:bg-slate-50'
              }`}
            >
              <RotateCcw className="w-4 h-4" />
              Clear
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className={`flex-1 py-3 rounded-xl font-medium flex items-center justify-center gap-2 transition-all ${
                theme === 'dark' 
                  ? 'bg-slate-800 text-white hover:bg-slate-700' 
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              <Upload className="w-4 h-4" />
              New Image
            </button>
          </div>
        </div>
      )}

      <AnimatePresence mode="wait">
        {isLoading && <AnalyzingLoader theme={theme} />}
        
        {!isLoading && results && results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl p-6 ${
              theme === 'dark' 
                ? 'bg-slate-900/50 border border-white/5' 
                : 'bg-white border border-slate-200/50 shadow-sm'
            }`}
          >
            <EmotionResult
              emotion={results[0].emotion}
              confidence={results[0].confidence}
              theme={theme}
            />
          </motion.div>
        )}

        {!isLoading && preview && results && results.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className={`text-center py-8 rounded-2xl ${
              theme === 'dark' ? 'bg-slate-900/50' : 'bg-slate-50'
            }`}
          >
            <p className={theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}>
              No face detected in this image
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Main Demo Section
const DemoSection = ({ theme }) => {
  const [activeTab, setActiveTab] = useState('webcam');
  const [isLoading, setIsLoading] = useState(false);
  const [isDetecting, setIsDetecting] = useState(false);
  const [results, setResults] = useState([]);

  return (
    <section id="demo" className="py-20">
      <div className="max-w-2xl mx-auto px-6">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <h1 className={`text-3xl sm:text-4xl font-bold mb-3 ${
            theme === 'dark' ? 'text-white' : 'text-slate-900'
          }`}>
            Facial Emotion Recognition
          </h1>
          <p className={`text-base ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
            Detect emotions from facial expressions in real-time
          </p>
        </motion.div>

        {/* Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className={`rounded-3xl overflow-hidden ${
            theme === 'dark' 
              ? 'bg-slate-900/50 border border-white/5' 
              : 'bg-white border border-slate-200/50 shadow-xl shadow-slate-200/50'
          }`}
        >
          {/* Tabs */}
          <div className={`flex border-b ${
            theme === 'dark' ? 'border-white/5' : 'border-slate-200'
          }`}>
            <button
              onClick={() => setActiveTab('webcam')}
              className={`flex-1 py-4 px-6 font-medium flex items-center justify-center gap-2 transition-all ${
                activeTab === 'webcam'
                  ? theme === 'dark'
                    ? 'text-white bg-white/5 border-b-2 border-violet-500'
                    : 'text-slate-900 bg-slate-50 border-b-2 border-violet-500'
                  : theme === 'dark'
                    ? 'text-slate-500 hover:text-white'
                    : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Video className="w-4 h-4" />
              Live Camera
            </button>
            <button
              onClick={() => setActiveTab('upload')}
              className={`flex-1 py-4 px-6 font-medium flex items-center justify-center gap-2 transition-all ${
                activeTab === 'upload'
                  ? theme === 'dark'
                    ? 'text-white bg-white/5 border-b-2 border-violet-500'
                    : 'text-slate-900 bg-slate-50 border-b-2 border-violet-500'
                  : theme === 'dark'
                    ? 'text-slate-500 hover:text-white'
                    : 'text-slate-400 hover:text-slate-600'
              }`}
            >
              <Camera className="w-4 h-4" />
              Upload Image
            </button>
          </div>

          {/* Content */}
          <div className="p-6">
            <AnimatePresence mode="wait">
              {activeTab === 'webcam' ? (
                <WebcamDetection
                  key="webcam"
                  onResult={setResults}
                  isDetecting={isDetecting}
                  setIsDetecting={setIsDetecting}
                  theme={theme}
                />
              ) : (
                <ImageUpload
                  key="upload"
                  onResult={setResults}
                  setLoading={setIsLoading}
                  isLoading={isLoading}
                  theme={theme}
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>

        {/* Emotion Legend */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.3 }}
          className={`mt-8 text-center ${
            theme === 'dark' ? 'text-slate-500' : 'text-slate-400'
          }`}
        >
          <p className="text-xs uppercase tracking-wider mb-3">Detectable Emotions</p>
          <div className="flex flex-wrap justify-center gap-2">
            {Object.entries(EMOTIONS).map(([emotion, config]) => (
              <span
                key={emotion}
                className="text-lg"
                title={emotion}
              >
                {config.emoji}
              </span>
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  );
};

// Simple Footer
const Footer = ({ theme }) => (
  <footer className={`py-8 border-t ${
    theme === 'dark' ? 'border-white/5' : 'border-slate-200'
  }`}>
    <div className="max-w-2xl mx-auto px-6 text-center">
      <p className={`text-sm ${theme === 'dark' ? 'text-slate-500' : 'text-slate-400'}`}>
        © 2024 EmotionSense. AI-powered emotion recognition.
      </p>
    </div>
  </footer>
);

// Main App Component
function App() {
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.body.className = theme === 'dark' ? 'bg-slate-950' : 'bg-slate-50';
  }, [theme]);

  const toggleTheme = () => {
    setTheme(prev => prev === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className={`min-h-screen transition-colors duration-500 ${
      theme === 'dark' ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'
    }`}>
      <Navigation theme={theme} toggleTheme={toggleTheme} />
      <main className="pt-20">
        <DemoSection theme={theme} />
      </main>
      <Footer theme={theme} />
    </div>
  );
}

export default App;