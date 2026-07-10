import express from 'express';
import cors from 'cors';
import { getDb } from './src/db.js';
import { config } from './config/index.js';
import { cleanConnection } from './src/common/connection.js';
import { extractPeopleFromText } from './src/common/ai.js';

const app = express();
const PORT = config.port;

app.use(cors());
app.use(express.json());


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
    const { text } = req.body;
    if (!text) {
      return res.status(400).json({ error: 'No text provided.' });
    }

    console.log('🤖 Bulk extracting data via xAI...');
    const people = await extractPeopleFromText(text);
    if (!people || people.length === 0) {
      return res.status(500).json({ error: 'Failed to extract data via AI or xAI API key is missing.' });
    }

    res.json({ people });
  } catch (error) {
    console.error('❌ Bulk extraction failed:', error);
    res.status(500).json({ error: 'Failed to extract data via AI.' });
  }
});
