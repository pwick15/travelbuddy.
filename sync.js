import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const BOT_TOKEN = process.env.DISCORD_BOT_TOKEN;
const CHANNEL_ID = process.env.DISCORD_CHANNEL_ID;
const CONNECTIONS_FILE = path.join(__dirname, 'src', 'data', 'connections.json');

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

async function syncConnections() {
    const messages = await fetchDiscordMessages();

    let existingConnections = [];
    try {
        const data = fs.readFileSync(CONNECTIONS_FILE, 'utf8');
        if (data) existingConnections = JSON.parse(data);
    } catch (e) {
        // file doesn't exist or is empty
    }

    const existingMessageIds = new Set(existingConnections.map(c => c.discordMsgId).filter(Boolean));
    let newEntriesCount = 0;

    // Discord returns messages from newest to oldest. We want to process oldest to newest to preserve chronological order.
    for (const msg of messages.reverse()) {
        // Ignore if we already processed it
        if (existingMessageIds.has(msg.id)) continue;

        // Ignore empty or bot messages
        if (!msg.content || msg.author.bot) continue;

        // Expected format: Name | Age | Location | Contact | Career | Other Info
        const parts = msg.content.split('|').map(s => s.trim());

        let name = parts[0];
        let age = '';
        let origin = '';
        let contact = '';
        let career = '';
        let otherInfo = '';

        if (parts.length >= 2) {
            if (parts.length === 2) {
                origin = parts[1]; // Name | Location
            } else {
                age = parts[1];
                origin = parts[2];
                if (parts[3]) contact = parts[3];
                if (parts[4]) career = parts[4];
                if (parts[5]) otherInfo = parts[5];
            }
        } else {
            continue;
        }

        const normalizedOrigin = origin.toLowerCase().split(',')[0].trim();
        let coords = MOCK_GEOCODE_DB[normalizedOrigin];

        if (!coords) {
            try {
                await new Promise(r => setTimeout(r, 1000)); // Respect nominatim rate limit of 1 req/sec
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(origin)}`, {
                    headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
                });
                const data = await res.json();
                if (data && data.length > 0) {
                    coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
                }
            } catch (e) {
                console.error("Geocoding failed for", origin);
            }
        }

        if (!coords) {
            coords = { lat: 0, lng: 0 };
        }

        const newConnection = {
            id: Date.now() + Math.floor(Math.random() * 1000), // Random ID
            discordMsgId: msg.id,
            name,
            age,
            origin,
            contact,
            career,
            otherInfo,
            lat: coords.lat,
            lng: coords.lng
        };

        existingConnections.push(newConnection);
        newEntriesCount++;
    }

    if (newEntriesCount > 0) {
        fs.writeFileSync(CONNECTIONS_FILE, JSON.stringify(existingConnections, null, 2));
        console.log(`✅ Successfully synced ${newEntriesCount} new connections from Discord!`);
    } else {
        console.log(`👍 No new messages found on Discord. Up to date!`);
    }
}

syncConnections().catch(console.error);
