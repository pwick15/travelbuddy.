import express from 'express';
import cors from 'cors';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import OpenAI from 'openai';
import dotenv from 'dotenv';
import { getDb } from './src/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3001;

app.use(cors());
app.use(express.json());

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

// Ensure DB is initialized before starting
let db;
getDb().then(database => {
  db = database;
  app.listen(PORT, () => {
    console.log(`🚀 Save Server running at http://localhost:${PORT}`);
  });
}).catch(console.error);

// --- CONNECTIONS API ---

app.get('/api/connections', async (req, res) => {
  try {
    const rows = await db.all('SELECT * FROM connections');
    const connections = rows.map(r => ({
      ...r,
      isLifelongFriend: !!r.isLifelongFriend,
      isCareerCollaborator: !!r.isCareerCollaborator,
      tags: r.tags ? JSON.parse(r.tags) : []
    }));
    res.json(connections);
  } catch (error) {
    console.error('❌ Failed to get connections:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// Legacy Bulk Save Endpoint (Keep for backwards compatibility and bulk import tool)
app.post('/api/save', async (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) return res.status(400).json({ error: 'Expected array' });
    
    await db.exec('BEGIN TRANSACTION');
    await db.run('DELETE FROM connections');
    
    const cleanedData = data.map(cleanConnection);
    const stmt = await db.prepare(`
      INSERT INTO connections (
        id, name, age, origin, residence, socials, career, hobbies, otherInfo,
        tripContext, superpower, currentChallenge, learnt, coreMemory, lat, lng,
        createdAt, continent, isLifelongFriend, isCareerCollaborator, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    for (const c of cleanedData) {
      await stmt.run([
        c.id, c.name, c.age, c.origin, c.residence, c.socials, c.career, c.hobbies, c.otherInfo,
        c.tripContext, c.superpower, c.currentChallenge, c.learnt, c.coreMemory, c.lat, c.lng,
        c.createdAt, c.continent, c.isLifelongFriend ? 1 : 0, c.isCareerCollaborator ? 1 : 0,
        JSON.stringify(c.tags || [])
      ]);
    }
    await stmt.finalize();
    await db.exec('COMMIT');
    
    console.log('✅ Connections bulk saved to SQL.');
    res.json({ success: true });
  } catch (error) {
    await db.exec('ROLLBACK');
    console.error('❌ Failed to save connections:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// RESTful Endpoints for connections
app.post('/api/connections', async (req, res) => {
  try {
    const c = cleanConnection(req.body);
    await db.run(`
      INSERT INTO connections (
        id, name, age, origin, residence, socials, career, hobbies, otherInfo,
        tripContext, superpower, currentChallenge, learnt, coreMemory, lat, lng,
        createdAt, continent, isLifelongFriend, isCareerCollaborator, tags
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `, [
      c.id, c.name, c.age, c.origin, c.residence, c.socials, c.career, c.hobbies, c.otherInfo,
      c.tripContext, c.superpower, c.currentChallenge, c.learnt, c.coreMemory, c.lat, c.lng,
      c.createdAt, c.continent, c.isLifelongFriend ? 1 : 0, c.isCareerCollaborator ? 1 : 0,
      JSON.stringify(c.tags || [])
    ]);
    res.json({ success: true, connection: c });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.put('/api/connections/:id', async (req, res) => {
  try {
    const c = cleanConnection(req.body);
    await db.run(`
      UPDATE connections SET
        name = ?, age = ?, origin = ?, residence = ?, socials = ?, career = ?, 
        hobbies = ?, otherInfo = ?, tripContext = ?, superpower = ?, currentChallenge = ?, 
        learnt = ?, coreMemory = ?, lat = ?, lng = ?, createdAt = ?, continent = ?, 
        isLifelongFriend = ?, isCareerCollaborator = ?, tags = ?
      WHERE id = ?
    `, [
      c.name, c.age, c.origin, c.residence, c.socials, c.career, c.hobbies, c.otherInfo,
      c.tripContext, c.superpower, c.currentChallenge, c.learnt, c.coreMemory, c.lat, c.lng,
      c.createdAt, c.continent, c.isLifelongFriend ? 1 : 0, c.isCareerCollaborator ? 1 : 0,
      JSON.stringify(c.tags || []),
      req.params.id
    ]);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.delete('/api/connections/:id', async (req, res) => {
  try {
    await db.run('DELETE FROM connections WHERE id = ?', [req.params.id]);
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Database error' });
  }
});

// --- VISITED PLACES API ---

app.get('/api/visited', async (req, res) => {
  try {
    const places = await db.all('SELECT * FROM visited_places');
    res.json(places);
  } catch (error) {
    console.error('❌ Failed to get visited places:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/save-visited', async (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) return res.status(400).json({ error: 'Expected array' });
    
    await db.exec('BEGIN TRANSACTION');
    await db.run('DELETE FROM visited_places');
    
    const stmt = await db.prepare(`
      INSERT INTO visited_places (name, lat, lng, isoA2, fullName)
      VALUES (?, ?, ?, ?, ?)
    `);

    for (const p of data) {
      await stmt.run([p.name, p.lat, p.lng, p.isoA2, p.fullName]);
    }
    await stmt.finalize();
    await db.exec('COMMIT');
    
    console.log('✅ Visited places bulk saved to SQL.');
    res.json({ success: true });
  } catch (error) {
    await db.exec('ROLLBACK');
    console.error('❌ Failed to save visited places:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// --- VISITED COUNTRIES API ---

app.get('/api/visited-countries', async (req, res) => {
  try {
    const countries = await db.all('SELECT code FROM visited_countries');
    res.json(countries.map(c => c.code));
  } catch (error) {
    console.error('❌ Failed to get visited countries:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

app.post('/api/save-visited-countries', async (req, res) => {
  try {
    const data = req.body;
    if (!Array.isArray(data)) return res.status(400).json({ error: 'Expected array' });
    
    await db.exec('BEGIN TRANSACTION');
    await db.run('DELETE FROM visited_countries');
    
    const stmt = await db.prepare('INSERT INTO visited_countries (code) VALUES (?)');
    for (const code of data) {
      await stmt.run([code]);
    }
    await stmt.finalize();
    await db.exec('COMMIT');
    
    console.log('✅ Visited countries bulk saved to SQL.');
    res.json({ success: true });
  } catch (error) {
    await db.exec('ROLLBACK');
    console.error('❌ Failed to save visited countries:', error);
    res.status(500).json({ error: 'Database error' });
  }
});

// --- AI EXTRACTION API ---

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
