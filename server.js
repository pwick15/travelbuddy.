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

app.post('/api/save', (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid data format. Expected an array.' });
    }

    fs.writeFileSync(CONNECTIONS_FILE, JSON.stringify(data, null, 2));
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
