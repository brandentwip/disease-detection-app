# HealthScan AI - High-Performance Disease Detection Web App

A cutting-edge web application that uses device cameras and artificial intelligence to detect various health conditions in real-time. Built with React, TypeScript, and TensorFlow.js for high-performance, privacy-first health screening.

## 🚀 Features

- **Real-time Camera Integration**: Access device webcam for live health monitoring
- **Multi-Disease Detection**: Support for skin conditions, eye diseases, and general health screening
- **AI-Powered Analysis**: Uses TensorFlow.js models for accurate health assessments
- **High Performance**: Optimized for medical-grade accuracy with efficient model inference
- **Privacy-First**: All processing happens locally - no data leaves your device
- **Medical-Grade UI**: Professional interface with clear health indicators
- **Export Functionality**: Generate health reports for healthcare professionals

## 🛠️ Technology Stack

### Frontend
- **React 19** with TypeScript
- **Vite** for fast development and building
- **TensorFlow.js** for machine learning in the browser
- **Lucide React** for beautiful icons
- **Recharts** for health data visualization

### Backend
- **Node.js** with Express.js
- **MongoDB** for data storage (optional)
- **CORS** enabled for cross-origin requests

### ML Models
- **BlazeFace** for face detection
- **MobileNet** for feature extraction
- **KNN Classifier** for disease detection
- Pre-trained medical models (extensible)

## 📦 Installation

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Setup

1. Clone the repository:
```bash
git clone <repository-url>
cd disease-detection-app
```

2. Install dependencies:
```bash
npm install
```

3. Install server dependencies:
```bash
cd server
npm install
cd ..
```

4. Start the development server:
```bash
# Frontend (port 5173)
npm run dev

# In another terminal, Backend (port 3001)
cd server
npm run dev
```

5. Open your browser and navigate to:
- Frontend: http://localhost:5173
- Backend API: http://localhost:3001

## 🎯 Usage

1. **Start Camera**: Click "Start Camera" to activate your webcam
2. **Position**: Ensure good lighting and position yourself in the frame
3. **Capture**: Click the red button to capture and analyze
4. **View Results**: See your health assessment with confidence scores
5. **Export**: Download health reports for medical consultation

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the root directory:

```env
VITE_API_BASE_URL=http://localhost:3001
NODE_ENV=development
```

### Model Configuration

Models are stored in `public/models/`. You can add custom models by:

1. Placing model files in the appropriate directory
2. Updating `src/services/mlService.ts` to load new models
3. Adding model metadata to the backend API

## 🚨 Important Disclaimers

⚠️ **Medical Disclaimer**: This application is for demonstration purposes only and should not be used for actual medical diagnosis. Always consult with a qualified healthcare professional for medical advice and diagnosis.

⚠️ **Privacy**: All image processing occurs locally in your browser. No images or health data are transmitted to servers unless explicitly enabled.

⚠️ **Accuracy**: While using state-of-the-art models, this system is not 100% accurate. False positives and negatives are possible.

## 📊 Performance Optimization

The app includes several optimizations for high-performance medical analysis:

- **Web Workers**: Offload ML inference to prevent UI blocking
- **Model Quantization**: Optimized models for faster loading
- **Frame Throttling**: Process at 1-2 FPS for medical accuracy
- **Lazy Loading**: Load models only when needed
- **Caching**: Cache model weights and results

## 🏗️ Project Structure

```
disease-detection-app/
├── src/
│   ├── components/          # React components
│   │   ├── Camera.tsx      # Camera feed component
│   │   └── DetectionResults.tsx # Results display
│   ├── services/           # Business logic
│   │   ├── camera.ts       # Camera service
│   │   ├── mlService.ts    # ML model service
│   │   └── api.ts          # API service
│   ├── types/              # TypeScript definitions
│   │   └── index.ts
│   └── App.tsx             # Main app component
├── server/
│   ├── index.js           # Express server
│   └── package.json       # Server dependencies
├── public/
│   └── models/            # ML model files
└── package.json           # Frontend dependencies
```

## 🧪 Testing

```bash
npm run lint       # Run ESLint
npm run build      # Build for production
npm run preview    # Preview production build
```

## 🔮 Future Enhancements

- [ ] HIPAA-compliant cloud storage
- [ ] Integration with electronic health records
- [ ] Multi-language support
- [ ] Mobile apps (React Native)
- [ ] Wearable device integration
- [ ] Real-time telemedicine features

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is for educational and demonstration purposes only. Not for medical use.

## 🆘 Support

For support and questions:
- Check the documentation
- Open an issue on GitHub
- Contact the development team

---

Built with ❤️ for better healthcare accessibility through AI.