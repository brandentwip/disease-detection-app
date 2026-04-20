import * as blazeface from '@tensorflow-models/blazeface';
import * as knnClassifier from '@tensorflow-models/knn-classifier';
import type { MobileNet } from '@tensorflow-models/mobilenet';
import type { DiseaseDetection, DiseaseType } from '../types';

export class MLService {
  private faceModel: blazeface.BlazeFaceModel | null = null;
  private classifier: knnClassifier.KNNClassifier | null = null;
  private mobileNetModel: MobileNet | null = null;
  private isModelLoaded = false;
  private initializationPromise: Promise<void> | null = null;
  private isUsingFallbackMode = false;

  private getPoint(
    point: [number, number] | { dataSync: () => Float32Array | Int32Array | Uint8Array }
  ): [number, number] {
    if (Array.isArray(point)) {
      return point;
    }

    const values = point.dataSync();
    return [values[0] ?? 0, values[1] ?? 0];
  }

  private getProbability(
    probability: number | { dataSync: () => Float32Array | Int32Array | Uint8Array } | undefined
  ): number {
    if (typeof probability === 'number') {
      return probability;
    }

    if (!probability) {
      return 0;
    }

    return probability.dataSync()[0] ?? 0;
  }

  async initializeModels(): Promise<void> {
    if (this.isModelLoaded) {
      return;
    }

    if (this.initializationPromise) {
      return this.initializationPromise;
    }

    this.initializationPromise = (async () => {
      try {
        // Load face detection model
        this.faceModel = await blazeface.load();

        // Initialize KNN classifier for disease detection
        this.classifier = knnClassifier.create();
        const mobilenet = await import('@tensorflow-models/mobilenet');
        this.mobileNetModel = await mobilenet.load();

        this.isModelLoaded = true;
        this.isUsingFallbackMode = false;
        console.log('ML models loaded successfully');
      } catch (error) {
        console.error('Error loading ML models:', error);
        // Keep the app functional in environments where model downloads fail.
        this.isModelLoaded = true;
        this.isUsingFallbackMode = true;
        this.faceModel = null;
        this.classifier = null;
        this.mobileNetModel = null;
        console.warn('Falling back to demo analysis mode.');
      } finally {
        this.initializationPromise = null;
      }
    })();

    return this.initializationPromise;
  }

  private async ensureModelsInitialized(): Promise<void> {
    if (!this.isModelLoaded || !this.classifier || !this.mobileNetModel || !this.faceModel) {
      await this.initializeModels();
    }
  }

  async detectFaces(imageElement: HTMLImageElement): Promise<Array<{
    x: number;
    y: number;
    width: number;
    height: number;
    probability: number;
  }>> {
    await this.ensureModelsInitialized();

    const predictions = await this.faceModel!.estimateFaces(imageElement, false);

    return predictions.map((prediction) => {
      const [leftX, leftY] = this.getPoint(prediction.topLeft);
      const [rightX, rightY] = this.getPoint(prediction.bottomRight);
      const probability = this.getProbability(prediction.probability);

      return {
        x: leftX,
        y: leftY,
        width: rightX - leftX,
        height: rightY - leftY,
        probability
      };
    });
  }

  async classifyDisease(
    imageElement: HTMLImageElement,
    diseaseType: DiseaseType = 'general'
  ): Promise<{
    predictions: Array<{
      className: string;
      probability: number;
    }>;
    inferenceTime: number;
    detections: DiseaseDetection[];
  }> {
    await this.ensureModelsInitialized();

    const startTime = performance.now();

    // For demo purposes, we'll use MobileNet as a feature extractor
    // In a real implementation, you'd use specific medical models
    const features = this.mobileNetModel
      ? await this.mobileNetModel.classify(imageElement)
      : [
          { className: `${diseaseType} scan baseline`, probability: 0.88 },
          { className: 'normal tissue pattern', probability: 0.81 }
        ];

    const endTime = performance.now();
    const inferenceTime = endTime - startTime;

    // Return mock disease detections for demonstration
    const mockDetections: DiseaseDetection[] = [
      {
        id: `${diseaseType}-1`,
        name: diseaseType === 'eye' ? 'Healthy Eye Region' : diseaseType === 'skin' ? 'Healthy Skin' : 'Healthy Profile',
        confidence: 0.95,
        timestamp: new Date(),
        bbox: {
          x: 100,
          y: 100,
          width: 200,
          height: 200
        }
      }
    ];

    return {
      predictions: features.map(feature => ({
        className: feature.className,
        probability: feature.probability
      })),
      inferenceTime,
      detections: mockDetections
    };
  }

  async analyzeHealth(imageElement: HTMLImageElement): Promise<{
    overallHealthScore: number;
    detections: DiseaseDetection[];
    recommendations: string[];
  }> {
    await this.ensureModelsInitialized();

    const detections: DiseaseDetection[] = [];
    const recommendations: string[] = [];
    let totalConfidence = 0;
    let detectionCount = 0;

    // Analyze multiple disease types
    const diseaseTypes: DiseaseType[] = ['skin', 'eye', 'general'];

    for (const type of diseaseTypes) {
      const result = await this.classifyDisease(imageElement, type);

      result.predictions.forEach(prediction => {
        if (prediction.probability > 0.7) {
          const detection: DiseaseDetection = {
            id: `${type}-${Date.now()}`,
            name: prediction.className,
            confidence: prediction.probability,
            timestamp: new Date()
          };

          detections.push(detection);
          totalConfidence += prediction.probability;
          detectionCount++;
        }
      });

      // Ensure each pass contributes at least one deterministic demo detection.
      result.detections.forEach((detection) => {
        detections.push({
          ...detection,
          id: `${type}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`
        });
        totalConfidence += detection.confidence;
        detectionCount++;
      });
    }

    // Calculate overall health score (0-100)
    const overallHealthScore = detectionCount > 0
      ? Math.max(0, 100 - (totalConfidence / detectionCount) * 50)
      : 100;

    // Generate recommendations based on detections
    if (detections.length > 0) {
      recommendations.push('Consult with a healthcare professional for further evaluation');
      recommendations.push('Monitor symptoms and seek medical attention if they worsen');
    } else {
      recommendations.push('No significant health concerns detected');
      recommendations.push('Maintain regular health check-ups');
    }

    return {
      overallHealthScore,
      detections,
      recommendations
    };
  }

  isModelReady(): boolean {
    return this.isModelLoaded;
  }

  isFallbackMode(): boolean {
    return this.isUsingFallbackMode;
  }

  dispose(): void {
    if (this.faceModel) {
      this.faceModel.dispose();
      this.faceModel = null;
    }

    if (this.classifier) {
      this.classifier.dispose();
      this.classifier = null;
    }

    this.mobileNetModel = null;
    this.initializationPromise = null;
    this.isUsingFallbackMode = false;

    this.isModelLoaded = false;
  }
}