import React, { useState, useEffect, useMemo } from 'react';
import { Plus, MapPin } from 'lucide-react';
import GlobeView from './components/GlobeView';
import Sidebar from './components/Sidebar';
import ProfileModal from './components/ProfileModal';
import AddConnectionForm from './components/AddConnectionForm';
import AddVisitedPlaceForm from './components/AddVisitedPlaceForm';
import initialData from './data/connections.json';
import initialPlaces from './data/visited.json';
import './components/components.css';

export default function App() {
  const [viewMode, setViewMode] = useState('connections'); // 'connections' | 'places'
  const [placesView, setPlacesView] = useState('cities'); // 'cities' | 'countries'
  const [showModal, setShowModal] = useState(false);
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  
  const [connections, setConnections] = useState(initialData);
  const [visitedPlaces, setVisitedPlaces] = useState(initialPlaces);

  // New Shared State
  const [hoveredPerson, setHoveredPerson] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);

  const handleAddConnection = async (newPerson) => {
    let coords = null;
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(newPerson.origin || newPerson.residence)}`, {
        headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
      });
      const data = await res.json();
      if (data && data.length > 0) {
        coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
      }
    } catch (e) {
      console.error("Geocoding API failed", e);
    }

    if (!coords) coords = { lat: 0, lng: 0 };

    const newConnection = {
      ...newPerson,
      lat: coords.lat,
      lng: coords.lng,
      id: Date.now()
    };

    setConnections(prev => [...prev, newConnection]);
    setShowModal(false);
  };

  const handleGlobeHover = (point) => {
    if (!point) {
      setHoveredPerson(null);
      return;
    }
    // If it's a cluster, we don't necessarily highlight a single person in the sidebar 
    // unless we want to highlight all of them? For now, we just pass the ID.
    setHoveredPerson(point);
  };

  return (
    <div className="app-container">
      {viewMode === 'connections' && (
        <Sidebar 
          people={connections} 
          hoveredId={hoveredPerson?.id}
          onHover={setHoveredPerson}
          onClick={(person) => setSelectedPerson(person)}
        />
      )}

      <div className="globe-wrapper">
        <div className="ui-overlay glass-panel">
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', background: 'rgba(0,0,0,0.3)', padding: '6px', borderRadius: '12px' }}>
            <button
              onClick={() => setViewMode('connections')}
              className="btn"
              style={{ flex: 1, background: viewMode === 'connections' ? 'white' : 'transparent', color: viewMode === 'connections' ? 'black' : 'white' }}
            >
              Connections
            </button>
            <button
              onClick={() => setViewMode('places')}
              className="btn"
              style={{ flex: 1, background: viewMode === 'places' ? 'white' : 'transparent', color: viewMode === 'places' ? 'black' : 'white' }}
            >
              Travel Log
            </button>
          </div>

          {viewMode === 'places' && (
            <div>
              <h1>Travel Log</h1>
              <div style={{ display: 'flex', gap: '0.5rem', marginTop: '0.5rem' }}>
                <button onClick={() => setPlacesView('cities')} className="btn" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>Cities</button>
                <button onClick={() => setPlacesView('countries')} className="btn" style={{ fontSize: '0.8rem', padding: '4px 12px' }}>Countries</button>
              </div>
            </div>
          )}
        </div>

        <GlobeView
          data={connections}
          visitedPlaces={visitedPlaces}
          viewMode={viewMode}
          placesView={placesView}
          hoveredId={hoveredPerson?.id}
          onHover={handleGlobeHover}
          onClick={(p) => setSelectedPerson(p)}
        />

        <div className="add-button-container">
          <button className="btn add-btn" onClick={() => viewMode === 'connections' ? setShowModal(true) : setShowPlacesModal(true)}>
             <Plus size={20} /> Add {viewMode === 'connections' ? 'Connection' : 'Place'}
          </button>
        </div>
      </div>

      <ProfileModal 
        person={selectedPerson} 
        onClose={() => setSelectedPerson(null)} 
      />

      {showModal && (
        <AddConnectionForm
          onAddConnection={handleAddConnection}
          onClose={() => setShowModal(false)}
        />
      )}
      {showPlacesModal && (
        <AddVisitedPlaceForm
          onAddPlace={(p) => { setVisitedPlaces(prev => [...prev, p]); setShowPlacesModal(false); }}
          onClose={() => setShowPlacesModal(false)}
        />
      )}
    </div>
  );
}
