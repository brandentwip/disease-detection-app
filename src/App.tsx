import { useState, useEffect } from 'react';
import { CameraComponent } from './components/Camera';
import { DetectionResults } from './components/DetectionResults';
import type { HealthAssessment } from './types';
import { MLService } from './services/mlService';
import { ApiService } from './services/api';
import { Camera, Activity, Zap, Shield } from 'lucide-react';

function App() {
  const [isActive, setIsActive] = useState(false);
  const [assessment, setAssessment] = useState<HealthAssessment | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [isFallbackMode, setIsFallbackMode] = useState(false);
  const [mlService] = useState(() => new MLService());
  const [apiService] = useState(() => new ApiService());

  useEffect(() => {
    initializeMLModels();
    return () => {
      mlService.dispose();
    };
  }, [mlService]);

  const initializeMLModels = async () => {
    try {
      await mlService.initializeModels();
      setIsFallbackMode(mlService.isFallbackMode());
      await apiService.getHealthStatus();
      console.log('ML models initialized successfully');
    } catch (error) {
      console.error('Failed to initialize ML models:', error);
    }
  };

  const handleFrameCaptured = async (frame: string) => {
    setIsLoading(true);
    setAnalysisError(null);

    try {
      if (!frame) {
        throw new Error('No frame data was captured from the camera.');
      }

      // Create image element from captured frame
      const img = new Image();
      img.src = frame;
      await img.decode();

      let analysis: {
        detections: HealthAssessment['detections'];
        overallHealthScore: number;
        recommendations: string[];
      };

      try {
        const apiResult = await apiService.analyzeImage(frame, 'general-health');
        analysis = {
          detections: apiResult.detections.map((detection) => ({
            ...detection,
            timestamp: new Date(detection.timestamp)
          })),
          overallHealthScore: apiResult.overallHealthScore,
          recommendations: apiResult.recommendations
        };
        setIsFallbackMode(false);
      } catch (apiError) {
        console.warn('API analysis unavailable, switching to fallback analyzer:', apiError);
        const fallback = await mlService.analyzeHealth(img);
        setIsFallbackMode(true);
        analysis = fallback;
      }

      setAssessment({
        id: Date.now().toString(),
        timestamp: new Date(),
        detections: analysis.detections,
        overallHealthScore: analysis.overallHealthScore,
        recommendations: analysis.recommendations
      });
    } catch (error) {
      console.error('Error analyzing image:', error);
      setAnalysisError(error instanceof Error ? error.message : 'Failed to analyze captured image');
    } finally {
      setIsLoading(false);
    }
  };

  const startCamera = () => {
    setIsActive(true);
  };

  const stopCamera = () => {
    setIsActive(false);
  };

  const resetAnalysis = () => {
    setAssessment(null);
    setAnalysisError(null);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-600 rounded-lg">
                <Camera className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-900">
                  HealthScan AI
                </h1>
                <p className="text-sm text-gray-500">
                  Advanced Disease Detection System
                </p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              {isFallbackMode && (
                <div className="rounded-full border border-amber-300 bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
                  Demo Mode: Models Offline
                </div>
              )}
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                <Activity className="w-4 h-4" />
                <span>AI-Powered Analysis</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                <Zap className="w-4 h-4" />
                <span>High Performance</span>
              </div>
              <div className="hidden sm:flex items-center gap-2 text-sm text-gray-600">
                <Shield className="w-4 h-4" />
                <span>Secure & Private</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Camera Section */}
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-gray-900">
                Camera Feed
              </h2>
              <div className="flex gap-2">
                {!isActive ? (
                  <button
                    onClick={startCamera}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center gap-2"
                  >
                    <Camera className="w-4 h-4" />
                    Start Camera
                  </button>
                ) : (
                  <button
                    onClick={stopCamera}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors flex items-center gap-2"
                  >
                    Stop Camera
                  </button>
                )}
                {assessment && (
                  <button
                    onClick={resetAnalysis}
                    className="px-4 py-2 bg-gray-600 text-white rounded-lg hover:bg-gray-700 transition-colors"
                  >
                    Reset
                  </button>
                )}
              </div>
            </div>

            <CameraComponent
              isActive={isActive}
              onFrameCaptured={handleFrameCaptured}
            />

            <div className="bg-white rounded-lg shadow p-4">
              <h3 className="font-medium text-gray-900 mb-2">Instructions</h3>
              <ul className="text-sm text-gray-600 space-y-1">
                <li>• Click "Start Camera" to begin</li>
                <li>• Position yourself well-lit in the frame</li>
                <li>• Click the red button to capture and analyze</li>
                <li>• Results will appear in the panel</li>
              </ul>
            </div>
          </div>

          {/* Results Section */}
          <div>
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Health Analysis
            </h2>
            <DetectionResults
              assessment={assessment}
              isLoading={isLoading}
            />
            {analysisError && (
              <div className="mt-4 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-700">
                {analysisError}
              </div>
            )}
          </div>
        </div>

        {/* Performance Stats */}
        {mlService.isModelReady() && (
          <div className="mt-8 bg-white rounded-lg shadow p-4">
            <h3 className="font-medium text-gray-900 mb-2">System Status</h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-sm">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>ML Models: Ready</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Camera: {isActive ? 'Active' : 'Inactive'}</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Analysis Engine: Running</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                <span>Privacy: Protected</span>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;