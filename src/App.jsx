import React, { useState, useEffect, useMemo } from 'react';
import { Plus, MapPin, UploadCloud, Users, User, Sun, Moon } from 'lucide-react';
import GlobeView from './components/GlobeView';
import Sidebar from './components/Sidebar';
import ProfileModal from './components/ProfileModal';
import AddConnectionForm from './components/AddConnectionForm';
import AddVisitedPlaceForm from './components/AddVisitedPlaceForm';
import GroupPicker from './components/GroupPicker';
import BulkImportModal from './components/BulkImportModal';
import TravelLog from './components/TravelLog';
import JsonImportModal from './components/JsonImportModal';
import initialData from './data/connections-template.json';
import initialPlaces from './data/visited-template.json';
import './components/components.css';

const COUNTRY_TO_CONTINENT = {
  // Africa
  'Algeria': 'Africa', 'Angola': 'Africa', 'Benin': 'Africa', 'Botswana': 'Africa', 'Burkina Faso': 'Africa', 'Burundi': 'Africa', 'Cabo Verde': 'Africa', 'Cameroon': 'Africa', 'Central African Republic': 'Africa', 'Chad': 'Africa', 'Comoros': 'Africa', 'Congo': 'Africa', 'Djibouti': 'Africa', 'Egypt': 'Africa', 'Equatorial Guinea': 'Africa', 'Eritrea': 'Africa', 'Eswatini': 'Africa', 'Ethiopia': 'Africa', 'Gabon': 'Africa', 'Gambia': 'Africa', 'Ghana': 'Africa', 'Guinea': 'Africa', 'Guinea-Bissau': 'Africa', 'Ivory Coast': 'Africa', 'Kenya': 'Africa', 'Lesotho': 'Africa', 'Liberia': 'Africa', 'Libya': 'Africa', 'Madagascar': 'Africa', 'Malawi': 'Africa', 'Mali': 'Africa', 'Mauritania': 'Africa', 'Mauritius': 'Africa', 'Morocco': 'Africa', 'Mozambique': 'Africa', 'Namibia': 'Africa', 'Niger': 'Africa', 'Nigeria': 'Africa', 'Rwanda': 'Africa', 'Sao Tome and Principe': 'Africa', 'Senegal': 'Africa', 'Seychelles': 'Africa', 'Sierra Leone': 'Africa', 'Somalia': 'Africa', 'South Africa': 'Africa', 'South Sudan': 'Africa', 'Sudan': 'Africa', 'Tanzania': 'Africa', 'Togo': 'Africa', 'Tunisia': 'Africa', 'Uganda': 'Africa', 'Zambia': 'Africa', 'Zimbabwe': 'Africa',
  // Asia
  'Afghanistan': 'Asia', 'Armenia': 'Asia', 'Azerbaijan': 'Asia', 'Bahrain': 'Asia', 'Bangladesh': 'Asia', 'Bhutan': 'Asia', 'Brunei': 'Asia', 'Cambodia': 'Asia', 'China': 'Asia', 'Cyprus': 'Asia', 'Georgia': 'Asia', 'India': 'Asia', 'Indonesia': 'Asia', 'Iran': 'Asia', 'Iraq': 'Asia', 'Israel': 'Asia', 'Japan': 'Asia', 'Jordan': 'Asia', 'Kazakhstan': 'Asia', 'Kuwait': 'Asia', 'Kyrgyzstan': 'Asia', 'Laos': 'Asia', 'Lebanon': 'Asia', 'Malaysia': 'Asia', 'Maldives': 'Asia', 'Mongolia': 'Asia', 'Myanmar': 'Asia', 'Nepal': 'Asia', 'North Korea': 'Asia', 'Oman': 'Asia', 'Pakistan': 'Asia', 'Palestine': 'Asia', 'Philippines': 'Asia', 'Qatar': 'Asia', 'Russia': 'Asia', 'Saudi Arabia': 'Asia', 'Singapore': 'Asia', 'South Korea': 'Asia', 'Sri Lanka': 'Asia', 'Syria': 'Asia', 'Taiwan': 'Asia', 'Tajikistan': 'Asia', 'Thailand': 'Asia', 'Timor-Leste': 'Asia', 'Turkey': 'Asia', 'Turkmenistan': 'Asia', 'United Arab Emirates': 'Asia', 'Uzbekistan': 'Asia', 'Vietnam': 'Asia', 'Yemen': 'Asia',
  // Europe
  'Albania': 'Europe', 'Andorra': 'Europe', 'Austria': 'Europe', 'Belarus': 'Europe', 'Belgium': 'Europe', 'Bosnia and Herzegovina': 'Europe', 'Bulgaria': 'Europe', 'Croatia': 'Europe', 'Czech Republic': 'Europe', 'Czechia': 'Europe', 'Denmark': 'Europe', 'Estonia': 'Europe', 'Finland': 'Europe', 'France': 'Europe', 'Germany': 'Europe', 'Greece': 'Europe', 'Hungary': 'Europe', 'Iceland': 'Europe', 'Ireland': 'Europe', 'Italy': 'Europe', 'Kosovo': 'Europe', 'Latvia': 'Europe', 'Liechtenstein': 'Europe', 'Lithuania': 'Europe', 'Luxembourg': 'Europe', 'Malta': 'Europe', 'Moldova': 'Europe', 'Monaco': 'Europe', 'Montenegro': 'Europe', 'Netherlands': 'Europe', 'North Macedonia': 'Europe', 'Norway': 'Europe', 'Poland': 'Europe', 'Portugal': 'Europe', 'Romania': 'Europe', 'San Marino': 'Europe', 'Serbia': 'Europe', 'Slovakia': 'Europe', 'Slovenia': 'Europe', 'Spain': 'Europe', 'Sweden': 'Europe', 'Switzerland': 'Europe', 'Ukraine': 'Europe', 'United Kingdom': 'Europe', 'Vatican City': 'Europe',
  // North America
  'Antigua and Barbuda': 'North America', 'Bahamas': 'North America', 'Barbados': 'North America', 'Belize': 'North America', 'Canada': 'North America', 'Costa Rica': 'North America', 'Cuba': 'North America', 'Dominica': 'North America', 'Dominican Republic': 'North America', 'El Salvador': 'North America', 'Grenada': 'North America', 'Guatemala': 'North America', 'Haiti': 'North America', 'Honduras': 'North America', 'Jamaica': 'North America', 'Mexico': 'North America', 'Nicaragua': 'North America', 'Panama': 'North America', 'Saint Kitts and Nevis': 'North America', 'Saint Lucia': 'North America', 'Saint Vincent and the Grenadines': 'North America', 'Trinidad and Tobago': 'North America', 'United States': 'North America', 'USA': 'North America', 'United States of America': 'North America',
  // South America
  'Argentina': 'South America', 'Bolivia': 'South America', 'Brazil': 'South America', 'Chile': 'South America', 'Colombia': 'South America', 'Ecuador': 'South America', 'Guyana': 'South America', 'Paraguay': 'South America', 'Peru': 'South America', 'Suriname': 'South America', 'Uruguay': 'South America', 'Venezuela': 'South America',
  // Oceania
  'Australia': 'Oceania', 'Fiji': 'Oceania', 'Kiribati': 'Oceania', 'Marshall Islands': 'Oceania', 'Micronesia': 'Oceania', 'Nauru': 'Oceania', 'New Zealand': 'Oceania', 'Palau': 'Oceania', 'Papua New Guinea': 'Oceania', 'Samoa': 'Oceania', 'Solomon Islands': 'Oceania', 'Tonga': 'Oceania', 'Tuvalu': 'Oceania', 'Vanuatu': 'Oceania'
};

function inferContinent(person) {
  const address = (person.residence || person.origin || '').toLowerCase();
  
  // 1. String matching (reliable if country name is in the address string)
  for (const [country, continent] of Object.entries(COUNTRY_TO_CONTINENT)) {
    if (address.includes(country.toLowerCase())) return continent;
  }
  
  // 2. Coordinate fallback (very useful for "Austin, Texas" style entries that lack the country name)
  if (person.lat && person.lng) {
    const { lat, lng } = person;
    // Rough bounding boxes for continents
    if (lat > 7 && lat < 85 && lng > -170 && lng < -50) return 'North America';
    if (lat > -56 && lat < 13 && lng > -95 && lng < -30) return 'South America';
    if (lat > 34 && lat < 82 && lng > -25 && lng < 45) return 'Europe';
    if (lat > -35 && lat < 38 && lng > -20 && lng < 52) return 'Africa';
    if (lat > -10 && lat < 82 && lng > 25 && lng < 180) return 'Asia';
    if (lat > -50 && lat < 0 && lng > 110 && lng < 180) return 'Oceania';
    if (lat < -60) return 'Antarctica';
  }
  
  return '';
}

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
  const [theme, setTheme] = useState('dark');
  const [viewMode, setViewMode] = useState('connections'); // 'connections' | 'places'
  const [placesView, setPlacesView] = useState('cities'); // 'cities' | 'countries'
  const [showModal, setShowModal] = useState(false);
  const [showPlacesModal, setShowPlacesModal] = useState(false);
  const [showBulkImportModal, setShowBulkImportModal] = useState(false);
  const [showJsonImportModal, setShowJsonImportModal] = useState(false);
  const [showAddDropdown, setShowAddDropdown] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  
  const [connections, setConnections] = useState(initialData);
  const [visitedPlaces, setVisitedPlaces] = useState(initialPlaces);
  const [visitedCountries, setVisitedCountries] = useState([]);

  // Migration Effect: Auto-fill missing continents
  useEffect(() => {
    if (connections.length > 0) {
      const needsUpdate = connections.some(c => !c.continent && (c.residence || c.origin));
      if (needsUpdate) {
        const updated = connections.map(c => {
          if (!c.continent) {
            return { ...c, continent: inferContinent(c) };
          }
          return c;
        });
        setConnections(updated);
        persistToDisk(updated);
      }
    }
  }, [connections]);

  // New Shared State
  const [hoveredPerson, setHoveredPerson] = useState(null);
  const [selectedPerson, setSelectedPerson] = useState(null);
  const [selectedCluster, setSelectedCluster] = useState(null);
  
  // Filtering State
  const [filters, setFilters] = useState({
    search: '',
    // Relationship filters: 0 = ignore, 1 = include, -1 = exclude
    isCareerCollaborator: 0, 
    isLifelongFriend: 0,
    continents: { include: [], exclude: [] },
    locations: { include: [], exclude: [] },
    careers: { include: [], exclude: [] },
    trips: { include: [], exclude: [] },
    tags: { include: [], exclude: [] }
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

      try {
        const res = await fetch('http://localhost:3001/api/visited-countries');
        if (res.ok) {
          const data = await res.json();
          setVisitedCountries(data);
        }
      } catch (err) {
        console.warn('Failed to fetch visited countries from server', err);
      }
    };
    fetchData();
  }, []);

  const handleToggleVisitedCountry = async (countryCode) => {
    const updatedCountries = visitedCountries.includes(countryCode)
      ? visitedCountries.filter(c => c !== countryCode)
      : [...visitedCountries, countryCode];
    
    setVisitedCountries(updatedCountries);
    
    try {
      const response = await fetch('http://localhost:3001/api/save-visited-countries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedCountries)
      });
      if (!response.ok) throw new Error('Failed to save to disk');
      console.log('✅ Changes persisted to visited_countries.json');
    } catch (error) {
      console.error('❌ Save visited countries failed:', error);
    }
  };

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

      // 2. Relationship Filters (0=ignore, 1=must have, -1=must NOT have)
      if (filters.isCareerCollaborator === 1 && !person.isCareerCollaborator) return false;
      if (filters.isCareerCollaborator === -1 && person.isCareerCollaborator) return false;
      
      if (filters.isLifelongFriend === 1 && !person.isLifelongFriend) return false;
      if (filters.isLifelongFriend === -1 && person.isLifelongFriend) return false;

      // 3. Category Filters (Include/Exclude)
      const checkCategory = (value, filter) => {
        if (!filter) return true;
        const { include = [], exclude = [] } = filter;
        if (include.length > 0 && !include.includes(value)) return false;
        if (exclude.length > 0 && exclude.includes(value)) return false;
        return true;
      };

      if (!checkCategory(person.continent, filters.continents)) return false;
      
      // Location is special as it checks both residence and origin
      const locFilter = filters.locations;
      if (locFilter.include.length > 0) {
        const hasMatch = locFilter.include.some(l => person.residence === l || person.origin === l);
        if (!hasMatch) return false;
      }
      if (locFilter.exclude.length > 0) {
        const hasMatch = locFilter.exclude.some(l => person.residence === l || person.origin === l);
        if (hasMatch) return false;
      }

      if (!checkCategory(person.career, filters.careers)) return false;
      if (!checkCategory(person.tripContext, filters.trips)) return false;

      // 4. Tag Filters (Include/Exclude)
      const personTags = person.tags || [];
      if (filters.tags.include.length > 0) {
        const hasAllIncludes = filters.tags.include.every(t => personTags.includes(t));
        if (!hasAllIncludes) return false;
      }
      if (filters.tags.exclude.length > 0) {
        const hasAnyExcludes = filters.tags.exclude.some(t => personTags.includes(t));
        if (hasAnyExcludes) return false;
      }

      return true;
    });
  }, [computedConnections, filters]);

  const handleAddConnection = async (newPerson) => {
    // If LocationSearch already gave us coords, use them. Otherwise, geocode.
    let coords = newPerson.lat !== undefined ? { lat: newPerson.lat, lng: newPerson.lng } : null;
    let finalAddress = newPerson.residence || newPerson.origin;

    if (!coords) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(finalAddress)}`, {
          headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
        });
        const data = await res.json();
        if (data && data.length > 0) {
          coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
          finalAddress = data[0].display_name;
        }
      } catch (e) {
        console.error("Geocoding API failed", e);
      }
    }

    if (!coords) coords = { lat: 0, lng: 0 };

    const newConnection = {
      ...newPerson,
      continent: inferContinent({ ...newPerson, lat: coords.lat, lng: coords.lng }) || newPerson.continent,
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
      let loc = p.residence || p.origin;
      let finalLoc = loc;
      if (loc) {
        try {
          const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(loc)}`, {
            headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
          });
          const data = await res.json();
          if (data && data.length > 0) {
            coords = { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) };
            finalLoc = data[0].display_name;
          }
        } catch (e) {
          console.error("Geocoding API failed for", loc, e);
        }
      }
      processedPeople.push({
        ...p,
        continent: inferContinent({ ...p, residence: finalLoc, lat: coords.lat, lng: coords.lng }) || p.continent,
        lat: coords.lat,
        lng: coords.lng,
        id: Date.now() + Math.floor(Math.random() * 10000),
        createdAt: new Date().toISOString()
      });      // Sleep slightly to respect Nominatim API limits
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
        
        // Auto-update continent if residence or lat/lng changed
        const residenceChanged = updatedPerson.residence !== c.residence || 
                                updatedPerson.lat !== c.lat || 
                                updatedPerson.lng !== c.lng;
        
        const newContinent = residenceChanged ? inferContinent(updatedPerson) : updatedPerson.continent;

        return {
          ...updatedPerson,
          continent: newContinent || updatedPerson.continent,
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

  const handleRenameGlobalOption = async (category, oldVal, newVal) => {
    if (!newVal || oldVal === newVal) return;

    const updated = connections.map(c => {
      const person = { ...c };
      if (category === 'tags') {
        person.tags = (person.tags || []).map(t => t === oldVal ? newVal : t);
      } else if (category === 'location') {
        if (person.residence === oldVal) person.residence = newVal;
        if (person.origin === oldVal) person.origin = newVal;
      } else if (category === 'career') {
        if (person.career === oldVal) person.career = newVal;
      } else if (category === 'trip') {
        if (person.tripContext === oldVal) person.tripContext = newVal;
      } else if (category === 'continent') {
        if (person.continent === oldVal) person.continent = newVal;
      }
      return person;
    });

    setConnections(updated);
    persistToDisk(updated);
    
    // Update selection if it was affected
    if (selectedPerson) {
      const affected = updated.find(p => p.id === selectedPerson.id);
      if (affected) {
        setSelectedPerson({
          ...affected,
          age: calculateCurrentAge(affected.createdAt, affected.age)
        });
      }
    }
  };

  const handleDeleteGlobalOption = async (category, val) => {
    const updated = connections.map(c => {
      const person = { ...c };
      if (category === 'tags') {
        person.tags = (person.tags || []).filter(t => t !== val);
      } else if (category === 'location') {
        if (person.residence === val) { person.residence = ''; person.lat = 0; person.lng = 0; }
        if (person.origin === val) person.origin = '';
      } else if (category === 'career') {
        if (person.career === val) person.career = '';
      } else if (category === 'trip') {
        if (person.tripContext === val) person.tripContext = '';
      } else if (category === 'continent') {
        if (person.continent === val) person.continent = '';
      }
      return person;
    });

    setConnections(updated);
    persistToDisk(updated);

    if (selectedPerson) {
      const affected = updated.find(p => p.id === selectedPerson.id);
      if (affected) {
        setSelectedPerson({
          ...affected,
          age: calculateCurrentAge(affected.createdAt, affected.age)
        });
      }
    }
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
    <div className="app-container" data-theme={theme} style={{ flexDirection: 'column' }}>
      {/* Top Branding Bar */}
      <div style={{
        height: '60px',
        width: '100%',
        display: 'flex',
        alignItems: 'center',
        padding: '0 1.5rem',
        borderBottom: '1px solid var(--surface-border)',
        zIndex: 50,
        background: 'var(--bg-color)',
        flexShrink: 0
      }}>
        <h1 style={{
          margin: 0,
          fontFamily: "'Outfit', 'Inter', sans-serif",
          fontSize: '1.5rem',
          fontWeight: '800',
          letterSpacing: '-1px',
          color: 'var(--text-main)',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          travelbuddy<span style={{ color: '#F97316' }}>.</span>
        </h1>
      </div>

      {/* Main Content Wrapper */}
      <div style={{ flex: 1, position: 'relative', overflow: 'hidden', width: '100%' }}>
        
        {/* Centered Control Pill with Mode Toggle & Add Dropdown */}
        <div className="centered-control-pill">
          <div className="switcher-tab-container">
          <button
            onClick={() => setViewMode('connections')}
            className={`switch-tab-btn ${viewMode === 'connections' ? 'active' : ''}`}
          >
            Connections
          </button>
          <button
            onClick={() => setViewMode('places')}
            className={`switch-tab-btn ${viewMode === 'places' ? 'active' : ''}`}
          >
            Travel Log
          </button>
        </div>
        
        <button
          onClick={() => setTheme(prev => prev === 'dark' ? 'light' : 'dark')}
          className="btn-circle-add"
          title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{ background: 'var(--surface)', border: '1px solid var(--surface-border)' }}
        >
          {theme === 'dark' ? <Sun size={18} color="var(--text-main)" /> : <Moon size={18} color="var(--text-main)" />}
        </button>

        <div className="add-connection-dropdown-wrapper">
          <button 
            className="btn-circle-add" 
            onClick={() => setShowAddDropdown(!showAddDropdown)}
            title="Add Connection Options"
          >
            <Plus size={20} />
          </button>
          
          {showAddDropdown && (
            <div className="add-dropdown-menu">
              <button onClick={() => { setShowAddDropdown(false); setShowModal(true); }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                  <User size={14} color="var(--primary)" />
                  Add Manually
                </div>
                <span className="tooltip-badge">Standard single connection form</span>
              </button>
              <button onClick={() => { setShowAddDropdown(false); setShowBulkImportModal(true); }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                  <Users size={14} color="#10B981" />
                  AI Note Extraction (Grok)
                </div>
                <span className="tooltip-badge">Extract multiple contacts from raw notes or chat logs</span>
              </button>
              <button onClick={() => { setShowAddDropdown(false); setShowJsonImportModal(true); }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                  <UploadCloud size={14} color="#38BDF8" />
                  JSON Import
                </div>
                <span className="tooltip-badge">Load connections from JSON backup files</span>
              </button>
            </div>
          )}
        </div>
      </div>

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

      {viewMode === 'connections' ? (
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
            sidebarOpen={isSidebarOpen}
            theme={theme}
          />
        </div>
      ) : (
        <div style={{ flex: 1, height: '100%', position: 'relative' }}>
          <TravelLog
            visitedCountries={visitedCountries}
            onToggleVisitedCountry={handleToggleVisitedCountry}
            theme={theme}
          />
        </div>
      )}

      </div>

      <ProfileModal 
        key={selectedPerson?.id}
        person={selectedPerson} 
        connections={connections}
        onClose={() => setSelectedPerson(null)} 
        onUpdate={handleUpdatePerson}
        onDelete={handleDeletePerson}
        onRenameOption={handleRenameGlobalOption}
        onDeleteOption={handleDeleteGlobalOption}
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
          connections={connections}
          onAddConnection={handleAddConnection}
          onClose={() => setShowModal(false)}
          onRenameOption={handleRenameGlobalOption}
          onDeleteOption={handleDeleteGlobalOption}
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
      {showJsonImportModal && (
        <JsonImportModal
          onClose={() => setShowJsonImportModal(false)}
          onImportSuccess={handleBulkImportSuccess}
        />
      )}
    </div>
  );
}
