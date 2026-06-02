import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const CONNECTIONS_FILE = path.join(__dirname, 'src', 'data', 'connections.json');
const VISITED_FILE = path.join(__dirname, 'src', 'data', 'visited.json');

function cleanConnection(c) {
  const cleaned = { ...c };
  delete cleaned.__threeObjPoint;
  delete cleaned.people;
  delete cleaned.clusterSize;
  delete cleaned.isCluster;
  delete cleaned.isClusterMember;
  return cleaned;
}

app.get('/api/connections', (req, res) => {
  try {
    if (!fs.existsSync(CONNECTIONS_FILE)) {
      return res.json([]);
    }
    const data = fs.readFileSync(CONNECTIONS_FILE, 'utf8');
    res.json(JSON.parse(data || '[]'));
  } catch (error) {
    console.error('❌ Failed to read connections:', error);
    res.status(500).json({ error: 'Failed to read data from disk.' });
  }
});

app.get('/api/visited', (req, res) => {
  try {
    if (!fs.existsSync(VISITED_FILE)) {
      return res.json([]);
    }
    const data = fs.readFileSync(VISITED_FILE, 'utf8');
    res.json(JSON.parse(data || '[]'));
  } catch (error) {
    console.error('❌ Failed to read visited places:', error);
    res.status(500).json({ error: 'Failed to read data from disk.' });
  }
});

app.post('/api/save', (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid data format. Expected an array.' });
    }

    const cleanedData = data.map(cleanConnection);
    fs.writeFileSync(CONNECTIONS_FILE, JSON.stringify(cleanedData, null, 2));
    console.log('✅ connections.json updated successfully.');
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to save connections:', error);
    res.status(500).json({ error: 'Failed to save data to disk.' });
  }
});

app.post('/api/save-visited', (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid data format.' });
    }

    fs.writeFileSync(VISITED_FILE, JSON.stringify(data, null, 2));
    console.log('✅ visited.json updated successfully.');
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to save visited places:', error);
    res.status(500).json({ error: 'Failed to save data to disk.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Save Server running at http://localhost:${PORT}`);
});
