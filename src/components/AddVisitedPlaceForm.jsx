import React, { useState, useEffect } from 'react';
import { Plus, MapPin, X, Loader2 } from 'lucide-react';
import './components.css';

export default function AddVisitedPlaceForm({ onAddPlace, onClose }) {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState([]);
    const [isSearching, setIsSearching] = useState(false);
    const [selectedPlace, setSelectedPlace] = useState(null);

    useEffect(() => {
        // Assume selection is valid if we have one, don't re-search unless query changes heavily
        if (selectedPlace && query.includes(selectedPlace.display_name.split(',')[0])) {
            return;
        }

        if (query.trim().length < 2) {
            setResults([]);
            return;
        }

        const delayDebounceFn = setTimeout(async () => {
            setIsSearching(true);
            try {
                const res = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addressdetails=1&featuretype=city&limit=5`, {
                    headers: { 'User-Agent': 'WorldWideConnectionsApp/1.0' }
                });
                const data = await res.json();
                setResults(data || []);
            } catch (error) {
                console.error("Autocompletion fetch failed", error);
                setResults([]);
            } finally {
                setIsSearching(false);
            }
        }, 500);

        return () => clearTimeout(delayDebounceFn);
    }, [query, selectedPlace]);

    const handleSelect = (place) => {
        setSelectedPlace(place);
        setQuery(place.display_name.split(',')[0].trim());
        setResults([]); // close dropdown
    };

    const handleChange = (e) => {
        setQuery(e.target.value);
        if (selectedPlace) {
            setSelectedPlace(null);
        }
    };

    const handleSubmit = (e) => {
        e.preventDefault();

        if (selectedPlace) {
            // Already matched exactly by user
            onAddPlace({
                name: selectedPlace.display_name.split(',')[0].trim(),
                lat: parseFloat(selectedPlace.lat),
                lng: parseFloat(selectedPlace.lon),
                isoA2: selectedPlace.address?.country_code?.toUpperCase(),
                fullName: selectedPlace.display_name
            });
        } else if (query) {
            // Unmatched raw text, server will fallback to attempting its own search if needed
            onAddPlace({ name: query });
        } else {
            return;
        }
    };

    return (
        <div className="modal-overlay">
            <div className="glass-panel modal-content scrollable">
                <button className="btn-icon close-btn" onClick={onClose}><X size={20} /></button>
                <h2>Add Visited Place</h2>
                <p className="subtitle">Keep track of the places you've explored. Countries are inferred automatically.</p>

                <form onSubmit={handleSubmit} className="connection-form">
                    <div className="form-group" style={{ position: 'relative' }}>
                        <label className="form-label">City Name</label>
                        <div className="input-wrapper">
                            <MapPin size={16} className="input-icon" />
                            <input
                                type="text"
                                className="input-field with-icon"
                                placeholder="e.g. Barcelona..."
                                value={query}
                                onChange={handleChange}
                                autoFocus
                                autoComplete="off"
                            />
                            {isSearching && (
                                <Loader2 size={16} className="input-icon" style={{ right: '12px', left: 'auto', animation: 'spin 1s linear infinite' }} />
                            )}
                        </div>

                        {results.length > 0 && (
                            <ul style={{
                                position: 'absolute',
                                top: '100%',
                                left: 0,
                                right: 0,
                                background: '#222',
                                borderRadius: '8px',
                                marginTop: '4px',
                                padding: '4px 0',
                                listStyle: 'none',
                                zIndex: 10,
                                maxHeight: '200px',
                                overflowY: 'auto',
                                boxShadow: '0 4px 6px rgba(0,0,0,0.5)',
                                border: '1px solid rgba(255,255,255,0.1)'
                            }}>
                                {results.map(place => (
                                    <li
                                        key={place.place_id}
                                        onClick={() => handleSelect(place)}
                                        style={{
                                            padding: '8px 12px',
                                            cursor: 'pointer',
                                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                                            fontSize: '0.9rem',
                                            lineHeight: '1.2'
                                        }}
                                        onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                                        onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                                    >
                                        <div style={{ fontWeight: 'bold' }}>{place.name}</div>
                                        <div style={{ fontSize: '0.8rem', opacity: 0.7 }}>{place.display_name.split(',').slice(1).join(',').trim()}</div>
                                    </li>
                                ))}
                            </ul>
                        )}
                    </div>

                    <button type="submit" className="btn submit-btn" disabled={!query}>
                        <Plus size={18} />
                        Add to Map
                    </button>
                </form>
            </div>
        </div>
    );
}
