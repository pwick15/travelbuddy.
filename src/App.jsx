import React, { useState, useEffect } from 'react';
import { Plus } from 'lucide-react';
import GlobeView from './components/GlobeView';
import AddConnectionForm from './components/AddConnectionForm';
import initialData from './data/connections.json';
import './components/components.css';

// Mock geocoding service for the rapid prototype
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

export default function App() {
  const [showModal, setShowModal] = useState(false);
  const [connections, setConnections] = useState(initialData);

  const handleAddConnection = async (newPerson) => {
    let coords = MOCK_GEOCODE_DB[newPerson.origin.toLowerCase().split(',')[0].trim()];

    if (!coords) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(newPerson.origin)}`, {
          headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
        });
        const data = await res.json();
        if (data && data.length > 0) {
          coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
        }
      } catch (e) {
        console.error("Geocoding API failed", e);
      }
    }

    if (!coords) {
      coords = { lat: 0, lng: 0 };
    }

    const newConnection = {
      ...newPerson,
      lat: coords.lat,
      lng: coords.lng,
      id: Date.now()
    };

    setConnections(prev => [...prev, newConnection]);
    setShowModal(false);
  };

  return (
    <div className="app-container">
      <div className="ui-overlay">
        <h1>World Wide Connections</h1>
        <p>{connections.length} {connections.length === 1 ? 'person' : 'people'} you've met around the world.</p>
      </div>

      <GlobeView data={connections} />

      <div className="add-button-container">
        <button className="btn add-btn" onClick={() => setShowModal(true)}>
          <Plus size={20} />
          Add Connection
        </button>
      </div>

      {showModal && (
        <AddConnectionForm
          onAddConnection={handleAddConnection}
          onClose={() => setShowModal(false)}
        />
      )}
    </div>
  );
}
