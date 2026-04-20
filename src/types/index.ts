export interface DiseaseDetection {
  id: string;
  name: string;
  confidence: number;
  bbox?: {
    x: number;
    y: number;
    width: number;
    height: number;
  };
  timestamp: Date;
}

export interface CameraFeed {
  stream: MediaStream | null;
  isActive: boolean;
  error: string | null;
}

export interface ModelResult {
  predictions: Array<{
    className: string;
    probability: number;
  }>;
  inferenceTime: number;
}

export interface HealthAssessment {
  id: string;
  timestamp: Date;
  detections: DiseaseDetection[];
  overallHealthScore: number;
  recommendations: string[];
}

export type DiseaseType = 'skin' | 'eye' | 'respiratory' | 'general';