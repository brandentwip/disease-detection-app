import axios from 'axios';
const API_BASE_URL = 'http://localhost:3001/api';

export interface ModelInfo {
  id: string;
  name: string;
  version: string;
  accuracy: number;
  size: string;
  description: string;
}

export interface AnalysisResult {
  id: string;
  timestamp: string;
  predictions: Array<{
    className: string;
    probability: number;
  }>;
  inferenceTime: number;
  detections: Array<{
    id: string;
    name: string;
    confidence: number;
    timestamp: string;
    bbox?: {
      x: number;
      y: number;
      width: number;
      height: number;
    };
  }>;
  overallHealthScore: number;
  recommendations: string[];
}

export class ApiService {
  private axios = axios.create({
    baseURL: API_BASE_URL,
    timeout: 30000,
  });

  async getHealthStatus(): Promise<{ status: string; timestamp: string }> {
    const response = await this.axios.get('/health');
    return response.data;
  }

  async getModels(): Promise<ModelInfo[]> {
    const response = await this.axios.get('/models');
    return response.data;
  }

  async uploadModel(file: File, modelType: string): Promise<{ message: string }> {
    const formData = new FormData();
    formData.append('model', file);
    formData.append('type', modelType);

    const response = await this.axios.post('/models/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    });

    return response.data;
  }

  async analyzeImage(imageData: string, modelId?: string): Promise<AnalysisResult> {
    const response = await this.axios.post('/analyze', {
      imageData,
      modelId,
    });

    return response.data;
  }

  async saveResult(result: AnalysisResult): Promise<{ id: string }> {
    const response = await this.axios.post('/results', result);
    return response.data;
  }

  async getStats(): Promise<{
    totalAnalyses: number;
    modelsLoaded: number;
    uptime: number;
    memoryUsage: any;
  }> {
    const response = await this.axios.get('/stats');
    return response.data;
  }

  async updateModel(modelId: string, updates: any): Promise<{ message: string }> {
    const response = await this.axios.put(`/models/${modelId}`, updates);
    return response.data;
  }
}