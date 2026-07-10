import React, { useState, useEffect, useRef } from 'react';
import { Search, MapPin, Loader2 } from 'lucide-react';

export default function LocationSearch({ value, onChange, placeholder = "Search location..." }) {
  const [query, setQuery] = useState(value || '');
  const [prevValue, setPrevValue] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const searchTimeout = useRef(null);
  const containerRef = useRef(null);

  if (value !== prevValue) {
    setPrevValue(value || '');
    if (!showDropdown) {
      setQuery(value || '');
    }
  }

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setShowDropdown(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchSuggestions = async (q) => {
    if (q.length < 3) {
      setSuggestions([]);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&addressdetails=1&limit=5`, {
        headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
      });
      const data = await res.json();
      setSuggestions(data);
      setShowDropdown(true);
    } catch (error) {
      console.error('Geocoding search failed:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const val = e.target.value;
    setQuery(val);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);
    
    searchTimeout.current = setTimeout(() => {
      fetchSuggestions(val);
    }, 800); // 800ms debounce to respect Nominatim limits
  };

  const handleSelect = (s) => {
    // Try to get a canonical name from address details
    const addr = s.address || {};
    const canonicalName = addr.city || addr.town || addr.village || addr.municipality || addr.state || addr.country || s.display_name.split(',')[0];
    
    const name = canonicalName;
    const lat = parseFloat(s.lat);
    const lng = parseFloat(s.lon);
    
    setQuery(name);
    setShowDropdown(false);
    
    // Pass everything back to parent
    onChange({ name, lat, lng, full_display_name: s.display_name });
  };

  return (
    <div className="location-search-container" ref={containerRef} style={{ position: 'relative', width: '100%' }}>
      <div className="input-wrapper">
        {loading ? <Loader2 size={16} className="input-icon spinning" /> : <Search size={16} className="input-icon" />}
        <input
          type="text"
          className="input-field with-icon"
          placeholder={placeholder}
          value={query}
          onChange={handleInputChange}
          onFocus={() => query.length >= 3 && setShowDropdown(true)}
        />
      </div>

      {showDropdown && suggestions.length > 0 && (
        <div className="location-dropdown glass-panel" style={{
          position: 'absolute',
          top: '100%',
          left: 0,
          right: 0,
          zIndex: 1000,
          marginTop: '8px',
          maxHeight: '200px',
          overflowY: 'auto',
          padding: '8px',
          boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.3)'
        }}>
          {suggestions.map((s, i) => (
            <div
              key={i}
              className="location-suggestion-item"
              onClick={() => handleSelect(s)}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'flex-start',
                gap: '8px',
                transition: 'background 0.2s'
              }}
            >
              <MapPin size={14} style={{ marginTop: '3px', flexShrink: 0, opacity: 0.6 }} />
              <span>{s.display_name}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
