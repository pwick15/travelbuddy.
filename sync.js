import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import OpenAI from 'openai';
import { getDb } from './src/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const CHANNEL_ID = process.env.DISCORD_CHANNEL_ID;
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

// Geocoder mock logic identical to frontend
const MOCK_GEOCODE_DB = {
    'london': { lat: 51.5074, lng: -0.1278 },
    'paris': { lat: 48.8566, lng: 2.3522 },
    'tokyo': { lat: 35.6762, lng: 139.6503 },
    'sydney': { lat: -33.8688, lng: 151.2093 },
    'new york': { lat: 40.7128, lng: -74.0060 },
    'berlin': { lat: 52.5200, lng: 13.4050 },
    'toronto': { lat: 43.6532, lng: -79.3832 },
    'cape town': { lat: -33.9249, lng: 18.4241 },
};

async function fetchDiscordMessages() {
    if (!BOT_TOKEN || !CHANNEL_ID) {
        console.error("Missing DISCORD_BOT_TOKEN or DISCORD_CHANNEL_ID in .env!");
        process.exit(1);
    }

    console.log(`📡 Fetching messages from Discord channel ${CHANNEL_ID}...`);
    const response = await fetch(`https://discord.com/api/v10/channels/${CHANNEL_ID}/messages`, {
        headers: {
            Authorization: `Bot ${BOT_TOKEN}`
        }
    });

    if (!response.ok) {
        console.error(`Discord API Error: ${response.status} ${response.statusText}`);
        const errorBody = await response.text();
        console.error(errorBody);
        process.exit(1);
    }

    const messages = await response.json();
    return messages;
}

/**
 * Extract connection info from casual text using xAI Grok
 */
async function extractWithAI(text) {
    if (!xai) {
        console.warn("⚠️ xAI API key missing, skipping AI extraction.");
        return null;
    }

    try {
        const response = await xai.chat.completions.create({
            model: "grok-4.3",
            messages: [
                {
                    role: "system",
                    content: `Extract personal connection details from the message. Return ONLY as JSON with keys: 
                    name, age, career, origin (where from), residence (lives now), hobbies, socials, otherInfo,
                    coreMemory (the vibe/interaction context),
                    superpower (their unique skill or how they can help - infer from career/story),
                    currentChallenge (what they are working through/need help with),
                    learnt (specific lesson or insight you got from them),
                    tripContext (the trip or life chapter this belongs to),
                    notes (any additional context, quirks, funny observations, or details that do not fit into the specific fields. Put all out-of-scope information here),
                    isPartner, isCollaborator, isCareerHelp.
                    
                    - "isPartner": Boolean. Set to true if the person is a potential or current business partner. Otherwise false.
                    - "isCollaborator": Boolean. Set to true if the person is a potential or current business collaborator/client/work connection. Otherwise false.
                    - "isCareerHelp": Boolean. Set to true if the person can help career-wise, mentor the user, or connect them with job opportunities. Otherwise false.
                    
                    BE INFERENTIAL: If they are a "React pro", their superpower is "React Development". 
                    If they "taught me about tea", learnt is "Tea culture/ceremony".
                    Unknown fields should be empty strings (or false for booleans). Keep values concise.`
                },
                { role: "user", content: text }
            ],
            response_format: { type: "json_object" }
        });

        return JSON.parse(response.choices[0].message.content);
    } catch (error) {
        console.error("AI Extraction failed:", error.message);
        return null;
    }
}

/**
 * Fallback parser for pipe-separated format
 */
function parsePipeFormat(text) {
    const parts = text.split('|').map(s => s.trim());
    if (parts.length < 2) return null;

    let connection = {
        name: parts[0],
        age: '',
        career: '',
        origin: '',
        residence: '',
        hobbies: '',
        socials: '',
        otherInfo: ''
    };

    if (parts.length === 2) {
        connection.residence = parts[1]; // Name | Location
    } else {
        connection.age = parts[1];
        connection.residence = parts[2]; // Pipe format historically used location 3 for current residence/marker
        if (parts[3]) connection.socials = parts[3];
        if (parts[4]) connection.career = parts[4];
        if (parts[5]) connection.otherInfo = parts[5];
    }
    return connection;
}

async function syncConnections() {
    const messages = await fetchDiscordMessages();
    const db = await getDb();

    let existingConnections = [];
    try {
        const rows = await db.all('SELECT * FROM connections');
        existingConnections = rows.map(r => ({
            ...r,
            isLifelongFriend: !!r.isLifelongFriend,
            isCareerCollaborator: !!r.isCareerCollaborator,
            tags: r.tags ? JSON.parse(r.tags) : []
        }));
    } catch (e) {
        console.error("Failed to read existing connections from DB", e);
    }

    const manualConnections = existingConnections.filter(c => !c.discordMsgId).map(c => {
        const cleaned = cleanConnection(c);
        if (!cleaned.createdAt) {
            const timestamp = (cleaned.id && cleaned.id > 1000000000000) ? cleaned.id : Date.now();
            cleaned.createdAt = new Date(timestamp).toISOString();
        }
        return cleaned;
    });
    const oldDiscordMap = new Map(existingConnections.filter(c => c.discordMsgId).map(c => [c.discordMsgId, c]));

    let newDiscordConnections = [];
    let apiHits = 0;
    let editsCount = 0;

    // Discord returns messages from newest to oldest. Process oldest to newest.
    console.log(`💬 Processing ${messages.length} messages...`);
    for (const msg of messages.reverse()) {
        if (!msg.content || msg.author.bot) {
            console.log(`⏭️ Skipping bot or empty message: ${msg.id}`);
            continue;
        }

        console.log(`\n--- Processing Message ${msg.id} ---`);
        
        // --- SMART SKIP: If we already have this message, keep it as is ---
        const oldEntry = oldDiscordMap.get(msg.id);
        if (oldEntry) {
            console.log(`✅ Message ${msg.id} already exists in local data. Skipping extraction to save AI costs and preserve manual edits.`);
            const cleanedEntry = cleanConnection(oldEntry);
            if (!cleanedEntry.createdAt) {
                cleanedEntry.createdAt = msg.timestamp || new Date(Number((BigInt(msg.id) >> 22n) + 1420070400000n)).toISOString();
            }
            newDiscordConnections.push(cleanedEntry);
            continue;
        }

        console.log(`Content: "${msg.content}"`);
        let extracted = null;
        
        // Try Pipe format first as it's explicit
        if (msg.content.includes('|')) {
            console.log(`🔍 Try pipe format...`);
            extracted = parsePipeFormat(msg.content);
        }

        // If not pipe or pipe failed, try AI
        if (!extracted && xai) {
            console.log(`🤖 Using xAI to extract...`);
            extracted = await extractWithAI(msg.content);
        }

        if (!extracted) {
            console.log(`⚠️ Failed to extract data from: "${msg.content}"`);
            // Last resort: simple name-only extraction if it's just one word
            if (!msg.content.includes(' ')) {
                extracted = { name: msg.content, age: '', career: '', origin: '', residence: '', hobbies: '', socials: '', otherInfo: '' };
                console.log(`📝 Fallback to name-only: ${extracted.name}`);
            } else {
                continue;
            }
        }

        console.log(`✅ Extracted: ${extracted.name} | Res: ${extracted.residence} | Origin: ${extracted.origin}`);

        const locationForMarker = extracted.residence || extracted.origin;
        if (!locationForMarker) {
            console.log(`❌ No location for marker found. Skipping.`);
            continue;
        }

        const normalizedLoc = locationForMarker.toLowerCase().split(',')[0].trim();
        let coords = MOCK_GEOCODE_DB[normalizedLoc];

        if (!coords) {
            try {
                await new Promise(r => setTimeout(r, 1000)); // Respect nominatim rate limit
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(locationForMarker)}`, {
                    headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
                });
                const data = await res.json();
                if (data && data.length > 0) {
                    coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                }
            } catch (e) {
                console.error("Geocoding failed for", locationForMarker);
            }
            apiHits++;
        }

        if (!coords) coords = { lat: 0, lng: 0 };

        const createdAt = msg.timestamp || new Date(Number((BigInt(msg.id) >> 22n) + 1420070400000n)).toISOString();
        newDiscordConnections.push({
            id: Date.now() + Math.floor(Math.random() * 1000),
            discordMsgId: msg.id,
            createdAt,
            rawExcerpt: msg.content,
            ...extracted,
            lat: coords.lat,
            lng: coords.lng
        });
    }

    const finalConnections = [...manualConnections, ...newDiscordConnections];
    
    // Save to SQLite
    try {
        await db.exec('BEGIN TRANSACTION');
        await db.run('DELETE FROM connections');
        
        const stmt = await db.prepare(`
          INSERT INTO connections (
            id, name, age, origin, residence, socials, career, hobbies, otherInfo,
            tripContext, superpower, currentChallenge, learnt, coreMemory, lat, lng,
            createdAt, continent, isLifelongFriend, isCareerCollaborator, tags
          ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `);

        for (const c of finalConnections) {
          await stmt.run([
            c.id, c.name, c.age, c.origin, c.residence, c.socials, c.career, c.hobbies, c.otherInfo,
            c.tripContext, c.superpower, c.currentChallenge, c.learnt, c.coreMemory, c.lat, c.lng,
            c.createdAt, c.continent, c.isLifelongFriend ? 1 : 0, c.isCareerCollaborator ? 1 : 0,
            JSON.stringify(c.tags || [])
          ]);
        }
        await stmt.finalize();
        await db.exec('COMMIT');
        console.log(`✅ Sync complete: ${finalConnections.length} total connections saved to SQLite database. Geocoding done: ${apiHits}.`);
    } catch (dbError) {
        await db.exec('ROLLBACK');
        console.error("❌ Failed to save synced connections to SQLite database:", dbError);
    }
}

syncConnections().catch(console.error);
