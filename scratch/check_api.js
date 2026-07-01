import fs from 'fs';

async function check() {
  try {
    const res = await fetch('http://localhost:3001/api/visited-countries');
    const data = await res.json();
    fs.writeFileSync('scratch/api_output.json', JSON.stringify(data, null, 2));
    console.log('Successfully written API output.');
  } catch (e) {
    fs.writeFileSync('scratch/api_output.json', JSON.stringify({ error: e.message }));
    console.log('Failed to fetch from API:', e.message);
  }
}

check();
