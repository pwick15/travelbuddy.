import React, { useState, useEffect, useMemo } from 'react';
import { Plus, MapPin } from 'lucide-react';
import GlobeView from './components/GlobeView';
import Sidebar from './components/Sidebar';
import ProfileModal from './components/ProfileModal';
import AddConnectionForm from './components/AddConnectionForm';
import AddVisitedPlaceForm from './components/AddVisitedPlaceForm';
import GroupPicker from './components/GroupPicker';
import initialData from './data/connections.json';
import initialPlaces from './data/visited.json';
import './components/components.css';

export default function App() {
  const [viewMode, setViewMode] = useState('connections'); // 'connections' | 'places'
  const [placesView, setPlacesView] = useState('cities'); // 'cities' | 'countries'
  const [showModal, setShowModal] = useState(false);
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [connections, setConnections] = useState(initialData);
  const [visitedPlaces, setVisitedPlaces] = useState(initialPlaces);

  // New Shared State
  const [hoveredPerson, setHoveredPerson] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);

  const handleAddConnection = async (newPerson) => {
    // If LocationSearch already gave us coords, use them. Otherwise, geocode.
    let coords = newPerson.lat !== undefined ? { lat: newPerson.lat, lng: newPerson.lng } : null;
    
    if (!coords) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(newPerson.residence || newPerson.origin)}`, {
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

    if (!coords) coords = { lat: 0, lng: 0 };

    const newConnection = {
      ...newPerson,
      lat: coords.lat,
      lng: coords.lng,
      id: Date.now()
    };

    const updatedConnections = [...connections, newConnection];
    setConnections(updatedConnections);
    setShowModal(false);

    // Save to disk
    persistToDisk(updatedConnections);
  };

  const handleAddVisitedPlace = async (newPlace) => {
    const updatedPlaces = [...visitedPlaces, newPlace];
    setVisitedPlaces(updatedPlaces);
    setShowPlacesModal(false);

    // Persist to visited.json
    try {
      const response = await fetch('http://localhost:3001/api/save-visited', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPlaces)
      });
      if (!response.ok) throw new Error('Failed to save to disk');
      console.log('✅ Changes persisted to visited.json');
    } catch (error) {
      console.error('❌ Save visited failed:', error);
    }
  };

  const handleUpdatePerson = async (updatedPerson) => {
    const newConnections = connections.map(c => 
      c.id === updatedPerson.id ? updatedPerson : c
    );
    
    setConnections(newConnections);
    setSelectedPerson(updatedPerson);
    persistToDisk(newConnections);
  };

  const handleDeletePerson = async (id) => {
    const newConnections = connections.filter(c => c.id !== id);
    setConnections(newConnections);
    setSelectedPerson(null);
    persistToDisk(newConnections);
  };

  const persistToDisk = async (data) => {
    try {
      const response = await fetch('http://localhost:3001/api/save', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (!response.ok) throw new Error('Failed to save to disk');
      console.log('✅ Changes persisted to connections.json');
    } catch (error) {
      console.error('❌ Save failed:', error);
    }
  };

  const handleGlobeHover = (point) => {
    if (!point) {
      setHoveredPerson(null);
      return;
    }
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
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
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

          {!isSidebarOpen && viewMode === 'connections' && (
             <button 
                className="btn-icon" 
                onClick={() => setIsSidebarOpen(true)}
                style={{ position: 'absolute', left: '-55px', top: '10px' }}
             >
                <Plus size={20} />
             </button>
          )}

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
          selectedPerson={selectedPerson}
          onHover={handleGlobeHover}
          onClick={(p) => setSelectedPerson(p)}
          onClusterClick={(people) => setSelectedCluster(people)}
          sidebarOpen={isSidebarOpen}
        />

        <div className="add-button-container">
          <button className="btn add-btn" onClick={() => viewMode === 'connections' ? setShowModal(true) : setShowPlacesModal(true)}>
             <Plus size={20} /> Add {viewMode === 'connections' ? 'Connection' : 'Place'}
          </button>
        </div>
      </div>

      <ProfileModal 
        key={selectedPerson?.id}
        person={selectedPerson} 
        onClose={() => setSelectedPerson(null)} 
        onUpdate={handleUpdatePerson}
        onDelete={handleDeletePerson}
      />

      <GroupPicker 
        people={selectedCluster} 
        onClose={() => setSelectedCluster(null)}
        onSelect={(person) => {
          setSelectedCluster(null);
          setSelectedPerson(person);
        }}
      />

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
