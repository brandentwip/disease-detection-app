const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    timestamp: new Date().toISOString(),
    uptime: process.uptime()
  });
});

// Model management endpoints
app.get('/api/models', (req, res) => {
  // Return list of available models
  const models = [
    {
      id: 'skin-detection',
      name: 'Skin Condition Detection',
      version: '1.0.0',
      accuracy: 0.94,
      size: '45MB',
      description: 'Detects skin conditions, moles, and lesions'
    },
    {
      id: 'retinal-analysis',
      name: 'Retinal Analysis',
      version: '1.2.0',
      accuracy: 0.91,
      size: '67MB',
      description: 'Analyzes retinal images for diseases'
    },
    {
      id: 'general-health',
      name: 'General Health Screening',
      version: '0.9.0',
      accuracy: 0.87,
      size: '89MB',
      description: 'Multi-disease screening model'
    }
  ];
  res.json(models);
});

app.post('/api/models/upload', (req, res) => {
  // Handle model upload (placeholder)
  res.json({ message: 'Model upload endpoint - to be implemented' });
});

// Analysis endpoints
app.post('/api/analyze', (req, res) => {
  const { imageData, modelId } = req.body || {};

  if (!imageData || typeof imageData !== 'string') {
    return res.status(400).json({ error: 'imageData is required' });
  }

  // Simple hash from image payload to produce stable-but-variable demo outputs.
  let hash = 0;
  const maxChars = Math.min(imageData.length, 4096);
  for (let i = 0; i < maxChars; i++) {
    hash = (hash * 31 + imageData.charCodeAt(i)) >>> 0;
  }

  const conditions = [
    'Healthy Skin',
    'Mild Redness',
    'Dark Circle Pattern',
    'Possible Dehydration Signs',
    'Irritation Marker',
    'Normal Tissue Pattern'
  ];

  const selected = [
    conditions[hash % conditions.length],
    conditions[(hash + 3) % conditions.length]
  ];

  const primaryConfidence = 0.65 + ((hash % 30) / 100);
  const secondaryConfidence = 0.55 + (((hash >> 3) % 30) / 100);

  const detections = [
    {
      id: `det-${Date.now()}-1`,
      name: selected[0],
      confidence: Number(Math.min(primaryConfidence, 0.97).toFixed(2)),
      timestamp: new Date().toISOString(),
      bbox: { x: 100 + (hash % 40), y: 90 + ((hash >> 2) % 40), width: 220, height: 220 }
    },
    {
      id: `det-${Date.now()}-2`,
      name: selected[1],
      confidence: Number(Math.min(secondaryConfidence, 0.93).toFixed(2)),
      timestamp: new Date().toISOString(),
      bbox: { x: 180 + ((hash >> 4) % 40), y: 130 + ((hash >> 5) % 40), width: 180, height: 180 }
    }
  ];

  const predictions = detections.map((detection) => ({
    className: detection.name,
    probability: detection.confidence
  }));

  const avgConfidence = detections.reduce((sum, item) => sum + item.confidence, 0) / detections.length;
  const overallHealthScore = Math.max(35, Math.round(100 - avgConfidence * 40));
  const recommendations = avgConfidence > 0.8
    ? ['Monitor the highlighted area for 24-48 hours', 'Consult a healthcare professional if symptoms persist']
    : ['Maintain hydration and proper rest', 'Repeat scan under better lighting for improved confidence'];

  return res.json({
    id: `analysis-${Date.now()}`,
    modelId: modelId || 'general-health',
    timestamp: new Date().toISOString(),
    predictions,
    inferenceTime: 120 + (hash % 180),
    detections,
    overallHealthScore,
    recommendations
  });
});

// Results storage
app.post('/api/results', (req, res) => {
  // Store analysis results (placeholder)
  res.json({ message: 'Results storage endpoint - to be implemented' });

  // In a real implementation, you would:
  // 1. Validate the data
  // 2. Anonymize health data
  // 3. Store in secure database
  // 4. Handle HIPAA compliance
});

// Model update endpoints
app.put('/api/models/:id', (req, res) => {
  // Update model version (placeholder)
  res.json({ message: 'Model update endpoint - to be implemented' });
});

// Statistics
app.get('/api/stats', (req, res) => {
  res.json({
    totalAnalyses: 0,
    modelsLoaded: 3,
    uptime: process.uptime(),
    memoryUsage: process.memoryUsage()
  });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    error: 'Something went wrong!',
    message: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found' });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
  console.log(`Environment: ${process.env.NODE_ENV || 'development'}`);
});