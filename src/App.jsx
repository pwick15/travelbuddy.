import React, { useState, useEffect, useMemo } from 'react';
import { Plus, MapPin } from 'lucide-react';
import GlobeView from './components/GlobeView';
import Sidebar from './components/Sidebar';
import ProfileModal from './components/ProfileModal';
import AddConnectionForm from './components/AddConnectionForm';
import AddVisitedPlaceForm from './components/AddVisitedPlaceForm';
import GroupPicker from './components/GroupPicker';
import BulkImportModal from './components/BulkImportModal';
import initialData from './data/connections.json';
import initialPlaces from './data/visited.json';
import './components/components.css';

function calculateCurrentAge(createdAt, originalAge) {
  if (!originalAge) return '';
  const ageNum = parseInt(originalAge, 10);
  if (isNaN(ageNum)) return originalAge.toString();
  if (!createdAt) return originalAge.toString();

  const created = new Date(createdAt);
  const now = new Date();
  
  let yearsDiff = now.getFullYear() - created.getFullYear();
  
  const monthDiff = now.getMonth() - created.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < created.getDate())) {
    yearsDiff--;
  }
  
  return (ageNum + Math.max(0, yearsDiff)).toString();
}

export default function App() {
  const [viewMode, setViewMode] = useState('connections'); // 'connections' | 'places'
  const [placesView, setPlacesView] = useState('cities'); // 'cities' | 'countries'
  const [showModal, setShowModal] = useState(false);
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [connections, setConnections] = useState(initialData);
  const [visitedPlaces, setVisitedPlaces] = useState(initialPlaces);

  // New Shared State
  const [hoveredPerson, setHoveredPerson] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  
  // Filtering State
  const [filters, setFilters] = useState({
    search: '',
    isCareerCollaborator: false,
    isLifelongFriend: false,
    continent: '',
    location: '',
    career: '',
    tripContext: ''
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch('http://localhost:3001/api/connections');
        if (res.ok) {
          const data = await res.json();
          setConnections(data);
        }
      } catch (err) {
        console.warn('Failed to fetch connections from server, using initialData', err);
      }

      try {
        const res = await fetch('http://localhost:3001/api/visited');
        if (res.ok) {
          const data = await res.json();
          setVisitedPlaces(data);
        }
      } catch (err) {
        console.warn('Failed to fetch visited places from server, using initialPlaces', err);
      }
    };
    fetchData();
  }, []);

  const computedConnections = useMemo(() => {
    return connections.map(c => ({
      ...c,
      age: calculateCurrentAge(c.createdAt, c.age)
    }));
  }, [connections]);

  const filteredConnections = useMemo(() => {
    return computedConnections.filter(person => {
      // 1. Search Query Filter
      if (filters.search) {
        const query = filters.search.toLowerCase();
        const matchesName = person.name && person.name.toLowerCase().includes(query);
        const matchesLocation = (person.residence && person.residence.toLowerCase().includes(query)) || 
                                (person.origin && person.origin.toLowerCase().includes(query));
        const matchesCareer = person.career && person.career.toLowerCase().includes(query);
        const matchesNotes = person.notes && person.notes.toLowerCase().includes(query);
        const matchesExcerpts = person.rawExcerpt && person.rawExcerpt.toLowerCase().includes(query);
        
        if (!matchesName && !matchesLocation && !matchesCareer && !matchesNotes && !matchesExcerpts) {
          return false;
        }
      }

      // 2. Relationship Filters
      if (filters.isCareerCollaborator && !person.isCareerCollaborator) return false;
      if (filters.isLifelongFriend && !person.isLifelongFriend) return false;

      // 3. Dropdown Filters
      if (filters.continent && person.continent !== filters.continent) return false;
      if (filters.location && person.residence !== filters.location && person.origin !== filters.location) return false;
      if (filters.career && person.career !== filters.career) return false;
      if (filters.tripContext && person.tripContext !== filters.tripContext) return false;

      return true;
    });
  }, [computedConnections, filters]);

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
      id: Date.now(),
      createdAt: new Date().toISOString()
    };

    const updatedConnections = [...connections, newConnection];
    setConnections(updatedConnections);
    setShowModal(false);

    // Save to disk
    persistToDisk(updatedConnections);
  };

  const handleBulkImportSuccess = async (extractedPeople) => {
    setShowBulkImportModal(false);
    
    // Geocode and add timestamps
    const processedPeople = [];
    for (const p of extractedPeople) {
      let coords = { lat: 0, lng: 0 };
      const loc = p.residence || p.origin;
      if (loc) {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(loc)}`, {
            headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
          });
          const data = await res.json();
          if (data && data.length > 0) {
            coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          }
        } catch (e) {
          console.error("Geocoding API failed for", loc, e);
        }
      }
      processedPeople.push({
        ...p,
        lat: coords.lat,
        lng: coords.lng,
        id: Date.now() + Math.floor(Math.random() * 10000),
        createdAt: new Date().toISOString()
      });
      // Sleep slightly to respect Nominatim API limits
      await new Promise(r => setTimeout(r, 1100));
    }

    const updatedConnections = [...connections, ...processedPeople];
    setConnections(updatedConnections);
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
    const newConnections = connections.map(c => {
      if (c.id === updatedPerson.id) {
        const computedAge = calculateCurrentAge(c.createdAt, c.age);
        const ageChanged = updatedPerson.age !== computedAge;

        return {
          ...updatedPerson,
          age: ageChanged ? updatedPerson.age : c.age,
          createdAt: ageChanged ? new Date().toISOString() : c.createdAt
        };
      }
      return c;
    });
    
    setConnections(newConnections);
    
    // Maintain selection with calculated age
    const rawUpdated = newConnections.find(c => c.id === updatedPerson.id);
    const computedUpdated = {
      ...rawUpdated,
      age: calculateCurrentAge(rawUpdated.createdAt, rawUpdated.age)
    };
    setSelectedPerson(computedUpdated);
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
          people={filteredConnections}
          allPeople={computedConnections}
          filters={filters}
          setFilters={setFilters}
          hoveredId={hoveredPerson?.id}
          onHover={setHoveredPerson}
          onClick={(person) => setSelectedPerson(person)}
          isOpen={isSidebarOpen}
          onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
        />
      )}

      <div className="globe-wrapper">
        <GlobeView
          data={filteredConnections}
          visitedPlaces={visitedPlaces}
          viewMode={viewMode}
          placesView={placesView}
          hoveredId={hoveredPerson?.id}
          selectedPerson={selectedPerson}
          onHover={handleGlobeHover}
          onClick={(p) => setSelectedPerson(p)}
          onClusterClick={(people) => setSelectedCluster(people)}
          sidebarOpen={viewMode === 'connections' ? isSidebarOpen : false}
        />

        <div className="ui-overlay glass-panel" style={{ zIndex: 100 }}>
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

        <div className="add-button-container" style={{ display: 'flex', gap: '8px' }}>
          {viewMode === 'connections' && (
            <button className="btn" style={{ background: 'var(--surface)', color: 'white' }} onClick={() => setShowBulkImportModal(true)}>
               Bulk Import
            </button>
          )}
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
      {showBulkImportModal && (
        <BulkImportModal
          onClose={() => setShowBulkImportModal(false)}
          onImportSuccess={handleBulkImportSuccess}
        />
      )}
    </div>
  );
}
