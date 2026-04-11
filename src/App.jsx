import React, { useState, useEffect } from 'react';
import { Plus, MapPin } from 'lucide-react';
import GlobeView from './components/GlobeView';
import AddConnectionForm from './components/AddConnectionForm';
import AddVisitedPlaceForm from './components/AddVisitedPlaceForm';
import initialData from './data/connections.json';
import initialPlaces from './data/visited.json';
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
  const [viewMode, setViewMode] = useState('connections'); // 'connections' | 'places'
  const [placesView, setPlacesView] = useState('cities'); // 'cities' | 'countries'
  const [showModal, setShowModal] = useState(false);
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  const [connections, setConnections] = useState(initialData);
  const [visitedPlaces, setVisitedPlaces] = useState(initialPlaces);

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

  const handleAddVisitedPlace = async (newPlace) => {
    let coords = null;
    let isoCode = newPlace.isoA2 || null;

    if (newPlace.lat && newPlace.lng) {
      coords = { lat: newPlace.lat, lng: newPlace.lng };
    } else {
      coords = MOCK_GEOCODE_DB[newPlace.name.toLowerCase().split(',')[0].trim()];
    }

    if (!coords || !isoCode) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(newPlace.name)}&addressdetails=1`, {
          headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
        });
        const data = await res.json();
        if (data && data.length > 0) {
          coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          if (data[0].address && data[0].address.country_code) {
            isoCode = data[0].address.country_code.toUpperCase();
          }
        }
      } catch (e) {
        console.error("Geocoding API failed", e);
      }
    }

    if (!coords) {
      coords = { lat: 0, lng: 0 };
    }

    const place = {
      ...newPlace,
      lat: coords.lat,
      lng: coords.lng,
      isoA2: isoCode,
      id: Date.now()
    };

    setVisitedPlaces(prev => [...prev, place]);
    setShowPlacesModal(false);
  };

  return (
    <div className="app-container">
      <div className="ui-overlay" style={{ pointerEvents: 'auto' }}>
        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', background: 'rgba(0,0,0,0.3)', padding: '6px', borderRadius: '12px' }}>
          <button
            onClick={() => setViewMode('connections')}
            style={{ flex: 1, padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer', background: viewMode === 'connections' ? 'white' : 'transparent', color: viewMode === 'connections' ? 'black' : 'white', fontWeight: 'bold', transition: 'all 0.2s' }}
          >
            Connections
          </button>
          <button
            onClick={() => setViewMode('places')}
            style={{ flex: 1, padding: '0.5rem 1rem', borderRadius: '8px', border: 'none', cursor: 'pointer', background: viewMode === 'places' ? 'white' : 'transparent', color: viewMode === 'places' ? 'black' : 'white', fontWeight: 'bold', transition: 'all 0.2s' }}
          >
            Travel Log
          </button>
        </div>

        {viewMode === 'connections' ? (
          <div>
            <h1>Connections</h1>
            <p>{connections.length} {connections.length === 1 ? 'person' : 'people'} you've met.</p>
          </div>
        ) : (
          <div>
            <h1>Travel Log</h1>
            <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem', marginBottom: '0.5rem' }}>
              <button
                onClick={() => setPlacesView('cities')}
                style={{ padding: '0.25rem 0.75rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', background: placesView === 'cities' ? 'rgba(255,165,0,0.8)' : 'rgba(0,0,0,0.4)', color: 'white', cursor: 'pointer' }}
              >
                Cities
              </button>
              <button
                onClick={() => setPlacesView('countries')}
                style={{ padding: '0.25rem 0.75rem', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.2)', background: placesView === 'countries' ? 'rgba(50,205,50,0.8)' : 'rgba(0,0,0,0.4)', color: 'white', cursor: 'pointer' }}
              >
                Countries
              </button>
            </div>
            {placesView === 'cities' ? (
              <p className="places-count" style={{ opacity: 0.8, fontSize: '0.9rem' }}>
                {visitedPlaces.length} visited cities.
              </p>
            ) : (
              <p className="places-count" style={{ opacity: 0.8, fontSize: '0.9rem' }}>
                {new Set(visitedPlaces.map(p => p.isoA2).filter(Boolean)).size} visited countries.
              </p>
            )}
          </div>
        )}
      </div>

      <GlobeView
        data={connections}
        visitedPlaces={visitedPlaces}
        viewMode={viewMode}
        placesView={placesView}
      />

      <div className="add-button-container" style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {viewMode === 'places' && (
          <button className="btn add-btn" onClick={() => setShowPlacesModal(true)}>
            <MapPin size={20} />
            Add Visited Place
          </button>
        )}
        {viewMode === 'connections' && (
          <button className="btn add-btn" onClick={() => setShowModal(true)}>
            <Plus size={20} />
            Add Connection
          </button>
        )}
      </div>

      {showModal && (
        <AddConnectionForm
          onAddConnection={handleAddConnection}
          onClose={() => setShowModal(false)}
        />
      )}
      {showPlacesModal && (
        <AddVisitedPlaceForm
          onAddPlace={handleAddVisitedPlace}
          onClose={() => setShowPlacesModal(false)}
        />
      )}
    </div>
  );
}
