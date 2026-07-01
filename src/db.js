import sqlite3 from 'sqlite3';
import { open } from 'sqlite';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let dbInstance = null;

export async function getDb() {
  if (dbInstance) return dbInstance;

  dbInstance = await open({
    filename: path.join(__dirname, 'data', 'database.sqlite'),
    driver: sqlite3.Database
  });

  // Create tables if they don't exist
  await dbInstance.exec(`
    CREATE TABLE IF NOT EXISTS connections (
      id TEXT PRIMARY KEY,
      name TEXT,
      age TEXT,
      origin TEXT,
      residence TEXT,
      socials TEXT,
      career TEXT,
      hobbies TEXT,
      otherInfo TEXT,
      tripContext TEXT,
      superpower TEXT,
      currentChallenge TEXT,
      learnt TEXT,
      coreMemory TEXT,
      lat REAL,
      lng REAL,
      createdAt TEXT,
      continent TEXT,
      isLifelongFriend INTEGER,
      isCareerCollaborator INTEGER,
      tags TEXT
    );

    CREATE TABLE IF NOT EXISTS visited_countries (
      code TEXT PRIMARY KEY
    );

    CREATE TABLE IF NOT EXISTS visited_places (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT,
      lat REAL,
      lng REAL,
      isoA2 TEXT,
      fullName TEXT
    );
  `);

  return dbInstance;
}
