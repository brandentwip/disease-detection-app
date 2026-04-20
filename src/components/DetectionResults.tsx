import React from 'react';
import type { HealthAssessment } from '../types';
import { CheckCircle, Heart, Activity, TrendingUp } from 'lucide-react';

interface DetectionResultsProps {
  assessment: HealthAssessment | null;
  isLoading: boolean;
}

export const DetectionResults: React.FC<DetectionResultsProps> = ({
  assessment,
  isLoading
}) => {
  if (isLoading) {
    return (
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-center py-8">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <span className="ml-3 text-gray-600">Analyzing...</span>
        </div>
      </div>
    );
  }

  if (!assessment) {
    return (
      <div className="bg-gray-50 rounded-lg shadow-lg p-6 text-center">
        <Activity className="w-16 h-16 mx-auto mb-4 text-gray-400" />
        <p className="text-gray-500">No health assessment available</p>
        <p className="text-sm text-gray-400 mt-1">Capture an image to begin analysis</p>
      </div>
    );
  }

  const getHealthColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      {/* Overall Health Score */}
      <div className="mb-6 p-4 rounded-lg border">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold flex items-center gap-2">
            <Heart className="w-5 h-5 text-red-500" />
            Overall Health Score
          </h3>
          <div className={`px-3 py-1 rounded-full text-sm font-medium ${getHealthColor(assessment.overallHealthScore)}`}>
            {assessment.overallHealthScore}/100
          </div>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-3">
          <div
            className={`h-3 rounded-full transition-all duration-500 ${
              assessment.overallHealthScore >= 80
                ? 'bg-green-500'
                : assessment.overallHealthScore >= 60
                ? 'bg-yellow-500'
                : 'bg-red-500'
            }`}
            style={{ width: `${assessment.overallHealthScore}%` }}
          ></div>
        </div>
      </div>

      {/* Disease Detections */}
      {assessment.detections.length > 0 && (
        <div className="mb-6">
          <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-blue-500" />
            Detected Conditions
          </h3>
          <div className="space-y-3">
            {assessment.detections.map((detection) => (
              <div
                key={detection.id}
                className="p-3 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="font-medium text-gray-900">{detection.name}</h4>
                    <p className="text-sm text-gray-500">
                      Confidence: {(detection.confidence * 100).toFixed(1)}%
                    </p>
                  </div>
                  <div className={`px-2 py-1 rounded text-xs font-medium ${
                    detection.confidence >= 0.9
                      ? 'bg-green-100 text-green-800'
                      : detection.confidence >= 0.7
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-red-100 text-red-800'
                  }`}>
                    {detection.confidence >= 0.9 ? 'High' : detection.confidence >= 0.7 ? 'Medium' : 'Low'}
                  </div>
                </div>
                {detection.bbox && (
                  <div className="mt-2 text-xs text-gray-400">
                    Location: ({detection.bbox.x}, {detection.bbox.y})
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recommendations */}
      <div>
        <h3 className="text-lg font-semibold mb-3">Recommendations</h3>
        <ul className="space-y-2">
          {assessment.recommendations.map((recommendation, index) => (
            <li
              key={index}
              className="flex items-start gap-2 p-3 bg-blue-50 rounded-lg"
            >
              <CheckCircle className="w-5 h-5 text-blue-500 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-gray-700">{recommendation}</span>
            </li>
          ))}
        </ul>
      </div>

      {/* Medical Disclaimer */}
      <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
        <p className="text-sm text-yellow-800">
          <strong>Medical Disclaimer:</strong> This tool is for demonstration purposes only and should not be used for actual medical diagnosis. Always consult with a qualified healthcare professional for medical advice and diagnosis.
        </p>
      </div>
    </div>
  );
};