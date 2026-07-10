import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { getDb } from './src/db.js';
import { config } from './config/index.js';
import { cleanConnection } from './src/common/connection.js';
import { extractPeopleFromText, xai } from './src/common/ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = config.discord.botToken;
const CHANNEL_ID = config.discord.channelId;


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
        let extractedPeople = [];
        
        // Try Pipe format first as it's explicit
        if (msg.content.includes('|')) {
            console.log(`🔍 Try pipe format...`);
            const singleExtracted = parsePipeFormat(msg.content);
            if (singleExtracted) {
                extractedPeople = [singleExtracted];
            }
        }

        // If not pipe or pipe failed, try AI
        if (extractedPeople.length === 0 && xai) {
            console.log(`🤖 Using xAI to extract...`);
            extractedPeople = await extractPeopleFromText(msg.content);
        }

        if (extractedPeople.length === 0) {
            console.log(`⚠️ Failed to extract data from: "${msg.content}"`);
            // Last resort: simple name-only extraction if it's just one word
            if (!msg.content.includes(' ')) {
                extractedPeople = [{ name: msg.content, age: '', career: '', origin: '', residence: '', hobbies: '', socials: '', otherInfo: '' }];
                console.log(`📝 Fallback to name-only: ${extractedPeople[0].name}`);
            } else {
                continue;
            }
        }

        for (const extracted of extractedPeople) {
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
