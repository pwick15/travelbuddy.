import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

const CONNECTIONS_FILE = path.join(__dirname, 'src', 'data', 'connections.json');
const VISITED_FILE = path.join(__dirname, 'src', 'data', 'visited.json');
const VISITED_COUNTRIES_FILE = path.join(__dirname, 'src', 'data', 'visited_countries.json');

// Auto-initialize files from templates if missing on start
const CONNECTIONS_TEMPLATE = path.join(__dirname, 'src', 'data', 'connections-template.json');
const VISITED_TEMPLATE = path.join(__dirname, 'src', 'data', 'visited-template.json');
const VISITED_COUNTRIES_TEMPLATE = path.join(__dirname, 'src', 'data', 'visited_countries-template.json');

if (!fs.existsSync(CONNECTIONS_FILE) && fs.existsSync(CONNECTIONS_TEMPLATE)) {
  fs.copyFileSync(CONNECTIONS_TEMPLATE, CONNECTIONS_FILE);
}
if (!fs.existsSync(VISITED_FILE) && fs.existsSync(VISITED_TEMPLATE)) {
  fs.copyFileSync(VISITED_TEMPLATE, VISITED_FILE);
}
if (!fs.existsSync(VISITED_COUNTRIES_FILE) && fs.existsSync(VISITED_COUNTRIES_TEMPLATE)) {
  fs.copyFileSync(VISITED_COUNTRIES_TEMPLATE, VISITED_COUNTRIES_FILE);
}

const XAI_API_KEY = process.env.XAI_API_KEY || process.env.xai_api_key;
const xai = XAI_API_KEY ? new OpenAI({ 
    apiKey: XAI_API_KEY,
    baseURL: "https://api.x.ai/v1"
}) : null;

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

app.get('/api/visited-countries', (req, res) => {
  try {
    if (!fs.existsSync(VISITED_COUNTRIES_FILE)) {
      return res.json([]);
    }
    const data = fs.readFileSync(VISITED_COUNTRIES_FILE, 'utf8');
    res.json(JSON.parse(data || '[]'));
  } catch (error) {
    console.error('❌ Failed to read visited countries:', error);
    res.status(500).json({ error: 'Failed to read data from disk.' });
  }
});

app.post('/api/save-visited-countries', (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) {
      return res.status(400).json({ error: 'Invalid data format.' });
    }

    fs.writeFileSync(VISITED_COUNTRIES_FILE, JSON.stringify(data, null, 2));
    console.log('✅ visited_countries.json updated successfully.');
    res.json({ success: true });
  } catch (error) {
    console.error('❌ Failed to save visited countries:', error);
    res.status(500).json({ error: 'Failed to save data to disk.' });
  }
});

app.post('/api/bulk-extract', async (req, res) => {
  try {
    if (!xai) {
      return res.status(500).json({ error: 'xAI API key missing on server.' });
    }

    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'No text provided.' });
    }

    console.log('🤖 Bulk extracting data via xAI...');
    const response = await xai.chat.completions.create({
        model: "grok-4.3",
        messages: [
            {
                role: "system",
                content: `You are a data extractor. The user will provide a block of text containing notes about one or multiple people they met.
                Extract details for EACH person and return ONLY a JSON object with a single key "people" mapping to an array of objects.
                Each object must have these keys:
                name, age, career, origin (where from), residence (lives now), continent, hobbies, socials, otherInfo, coreMemory, superpower, currentChallenge, learnt, tripContext, notes, rawExcerpt, isCareerCollaborator, isLifelongFriend, tags.
                
                - "tags": An array of short, descriptive strings representing keywords, interests, or categories for the person (e.g. ["Tech", "Hiking", "Founder"]).
                - "continent": The continent where the person resides (Africa, Antarctica, Asia, Europe, North America, Oceania, South America).
                - "notes": Any out-of-scope details, quirks, funny observations, or extra info that doesn't fit the structured fields.
                - "rawExcerpt": The specific sentence or sentences from the text that pertain to this person.
                - "isCareerCollaborator": Boolean. Set to true if the person is a current or potential business collaborator, client, or career-related connection. Otherwise false.
                - "isLifelongFriend": Boolean. Set to true if the person is described as a close, deep, or lifelong friend. Otherwise false.
                
                Unknown fields should be empty strings (or false for booleans). Be inferential (e.g. if they "code React", career/superpower is "React Developer").`
            },
            { role: "user", content: text }
        ],
        response_format: { type: "json_object" }
    });

    const parsed = JSON.parse(response.choices[0].message.content);
    if (!parsed.people || !Array.isArray(parsed.people)) {
      throw new Error("Invalid format returned from AI.");
    }

    res.json({ people: parsed.people });
  } catch (error) {
    console.error('❌ Bulk extraction failed:', error);
    res.status(500).json({ error: 'Failed to extract data via AI.' });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Save Server running at http://localhost:${PORT}`);
});
