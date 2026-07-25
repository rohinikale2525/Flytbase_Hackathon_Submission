require('dotenv').config();
const express = require('express');
const cors = require('cors');
const path = require('path');
const { runPipeline, runStage } = require('./src/agents/orchestrator');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.post('/api/run-pipeline', async (req, res) => {
  try {
    const { apiKey, brief } = req.body;
    const effectiveKey = apiKey || process.env.GROQ_API_KEY;
    const results = await runPipeline(effectiveKey, brief);
    res.json({ success: true, data: results });
  } catch (error) {
    console.error('Pipeline error:', error);
    res.json({ success: false, error: error.message, partial: error.partial || null });
  }
});

app.post('/api/run-stage/:stage', async (req, res) => {
  try {
    const { apiKey, brief, previousData } = req.body;
    const effectiveKey = apiKey || process.env.GROQ_API_KEY;
    const result = await runStage(req.params.stage, effectiveKey, brief, previousData);
    res.json({ success: true, data: result });
  } catch (error) {
    console.error(`Stage ${req.params.stage} error:`, error);
    res.json({ success: false, error: error.message });
  }
});

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve mindmap
app.get('/mindmap', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'mindmap.html'));
});

// SPA fallback
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`🚀 FlytBase BDR Agent running on port ${PORT}`);
  console.log(`   Open: http://localhost:${PORT}`);
});
