import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, ZoomIn, ZoomOut, RotateCcw, Check, Sun, Moon, MapPin, Globe, X } from 'lucide-react';
import worldCountries from '../data/world-countries.json';

// Helper to get native flag emoji from ISO-2 code
const getFlagEmoji = (countryCode) => {
  if (!countryCode || countryCode.length !== 2 || countryCode === '-99') return '🏳️';
  try {
    const codePoints = countryCode
      .toUpperCase()
      .split('')
      .map(char => 127397 + char.charCodeAt(0));
    return String.fromCodePoint(...codePoints);
  } catch (e) {
    return '🏳️';
  }
};

// Helper to calculate average coordinate (center) of country geometry
function getCountryCenter(feature) {
  if (feature.bbox) {
    return {
      lng: (feature.bbox[0] + feature.bbox[2]) / 2,
      lat: (feature.bbox[1] + feature.bbox[3]) / 2
    };
  }
  
  let sumLng = 0;
  let sumLat = 0;
  let count = 0;
  
  const processRing = (ring) => {
    ring.forEach(([lng, lat]) => {
      sumLng += lng;
      sumLat += lat;
      count++;
    });
  };
  
  const geom = feature.geometry;
  if (geom.type === 'Polygon') {
    geom.coordinates.forEach(processRing);
  } else if (geom.type === 'MultiPolygon') {
    geom.coordinates.forEach(poly => poly.forEach(processRing));
  }
  
  if (count > 0) {
    return { lng: sumLng / count, lat: sumLat / count };
  }
  return { lng: 0, lat: 0 };
}

// Convert GeoJSON polygon ring to SVG path instructions
function getSVGPath(geometry, width, height) {
  if (!geometry) return '';
  const { type, coordinates } = geometry;
  
  const project = (lng, lat) => {
    const x = (lng + 180) * (width / 360);
    const y = (90 - lat) * (height / 180);
    return `${x.toFixed(1)},${y.toFixed(1)}`;
  };

  if (type === 'Polygon') {
    return coordinates.map(ring => {
      if (!ring || ring.length === 0) return '';
      return 'M ' + ring.map(([lng, lat]) => project(lng, lat)).join(' L ') + ' Z';
    }).join(' ');
  }
  
  if (type === 'MultiPolygon') {
    return coordinates.map(polygon => {
      return polygon.map(ring => {
        if (!ring || ring.length === 0) return '';
        return 'M ' + ring.map(([lng, lat]) => project(lng, lat)).join(' L ') + ' Z';
      }).join(' ');
    }).join(' ');
  }
  
  return '';
}

export default function TravelLog({
  visitedCountries = [], // Array of ISO_A2 codes
  onToggleVisitedCountry = () => {},
  theme = 'dark'
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCountryCode, setSelectedCountryCode] = useState(null);
  
  // Zoom & Pan state for SVG world map
  // Set default zoom and pan to center and fit populated world beautifully
  const [zoom, setZoom] = useState(0.85);
  const [pan, setPan] = useState({ x: 50, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [mouseDownPos, setMouseDownPos] = useState({ x: 0, y: 0 });
  const [hoveredCountry, setHoveredCountry] = useState(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });
  const [isMinimized, setIsMinimized] = useState(false);

  const mapSvgRef = useRef(null);

  const SVG_WIDTH = 2000;
  const SVG_HEIGHT = 1000;

  // Precompile country data for rendering and searching
  const countryList = useMemo(() => {
    return worldCountries.features
      .map(f => {
        const code = f.properties.ISO_A2 || f.properties.ADM0_A3 || '';
        const name = f.properties.NAME || f.properties.ADMIN || '';
        return {
          id: code.trim(),
          name: name,
          continent: f.properties.CONTINENT || '',
          path: getSVGPath(f.geometry, SVG_WIDTH, SVG_HEIGHT),
          feature: f
        };
      })
      .filter(c => c.path && c.id && c.id !== '-99' && c.id !== '')
      .sort((a, b) => a.name.localeCompare(b.name));
  }, []);

  // Map of country ID -> country data for fast lookups
  const countryMap = useMemo(() => {
    const map = {};
    countryList.forEach(c => {
      map[c.id] = c;
    });
    return map;
  }, [countryList]);

  // Selected Country data
  const selectedCountry = useMemo(() => {
    if (!selectedCountryCode) return null;
    return countryMap[selectedCountryCode] || null;
  }, [selectedCountryCode, countryMap]);

  // Search Results
  const searchResults = useMemo(() => {
    if (!searchQuery.trim()) return [];
    const query = searchQuery.toLowerCase();
    return countryList.filter(c => 
      c.name.toLowerCase().includes(query) || 
      c.continent.toLowerCase().includes(query)
    ).slice(0, 10);
  }, [searchQuery, countryList]);

  // Trackpad pinch-to-zoom and wheel scroll zoom-to-mouse effects
  useEffect(() => {
    const svgEl = mapSvgRef.current;
    if (!svgEl) return;

    const handleWheel = (e) => {
      e.preventDefault();
      
      // Pinch gestures on trackpads have e.ctrlKey set to true
      const zoomFactor = e.ctrlKey ? 1.03 : 1.08; 
      
      const rect = svgEl.getBoundingClientRect();
      const mouseX = e.clientX - rect.left;
      const mouseY = e.clientY - rect.top;
      
      // Map mouse position to current SVG scale coordinates
      const svgMouseX = (mouseX - pan.x) / zoom;
      const svgMouseY = (mouseY - pan.y) / zoom;
      
      // Calculate next zoom level
      const delta = -e.deltaY;
      const nextZoom = delta > 0 ? zoom * zoomFactor : zoom / zoomFactor;
      const boundedZoom = Math.max(1, Math.min(10, nextZoom));
      
      // Calculate new pan offsets to zoom exactly into the mouse pointer
      const newPanX = mouseX - svgMouseX * boundedZoom;
      const newPanY = mouseY - svgMouseY * boundedZoom;
      
      setZoom(boundedZoom);
      setPan({ x: newPanX, y: newPanY });
    };

    svgEl.addEventListener('wheel', handleWheel, { passive: false });
    return () => {
      svgEl.removeEventListener('wheel', handleWheel);
    };
  }, [zoom, pan]);

  // Center view on a specific country coordinates
  const centerOnCountry = (country) => {
    if (!country) return;
    const center = getCountryCenter(country.feature);
    const x = (center.lng + 180) * (SVG_WIDTH / 360);
    const y = (90 - center.lat) * (SVG_HEIGHT / 180);

    const targetZoom = 2.5;
    setZoom(targetZoom);
    
    // Centering: ContainerCenter(1000, 500) - TargetCoord * Zoom
    setPan({
      x: 1000 - x * targetZoom,
      y: 500 - y * targetZoom
    });
  };

  // Zoom buttons center on viewport center
  const handleZoomIn = () => {
    const nextZoom = Math.min(10, zoom * 1.3);
    const centerX = 1000;
    const centerY = 500;
    const svgCenterX = (centerX - pan.x) / zoom;
    const svgCenterY = (centerY - pan.y) / zoom;
    
    setZoom(nextZoom);
    setPan({
      x: centerX - svgCenterX * nextZoom,
      y: centerY - svgCenterY * nextZoom
    });
  };

  const handleZoomOut = () => {
    const nextZoom = Math.max(1, zoom / 1.3);
    const centerX = 1000;
    const centerY = 500;
    const svgCenterX = (centerX - pan.x) / zoom;
    const svgCenterY = (centerY - pan.y) / zoom;
    
    setZoom(nextZoom);
    setPan({
      x: centerX - svgCenterX * nextZoom,
      y: centerY - svgCenterY * nextZoom
    });
  };

  const handleReset = () => {
    setZoom(1.15);
    setPan({ x: -120, y: -45 });
  };

  // Drag handlers
  const handleMouseDown = (e) => {
    if (e.button !== 0) return; // Only drag on left click
    setIsDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
    setMouseDownPos({ x: e.clientX, y: e.clientY });
  };

  const handleMouseMove = (e) => {
    // Tooltip position updates based on client coordinates
    if (hoveredCountry) {
      const rect = mapSvgRef.current?.getBoundingClientRect();
      if (rect) {
        setTooltipPos({
          x: e.clientX - rect.left + 15,
          y: e.clientY - rect.top - 15
        });
      }
    }

    if (!isDragging) return;
    setPan({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y
    });
  };

  const handleMouseUp = (e, country = null) => {
    setIsDragging(false);
    
    // Check if it was a quick click rather than a drag
    const dx = Math.abs(e.clientX - mouseDownPos.x);
    const dy = Math.abs(e.clientY - mouseDownPos.y);
    if (dx < 5 && dy < 5) {
      if (country) {
        setSelectedCountryCode(country.id);
        setSearchQuery('');
        // Toggle visited status instantly when clicking on the map
        onToggleVisitedCountry(country.id);
      } else {
        setSelectedCountryCode(null);
      }
    }
  };

  // When selected country changes, center the map on it
  const handleSelectCountry = (country) => {
    setSelectedCountryCode(country.id);
    setSearchQuery('');
    centerOnCountry(country);
  };

  // Toggle visited status for selected or targeted country
  const handleToggleVisited = (code) => {
    onToggleVisitedCountry(code);
  };

  return (
    <div className="travel-log-container" style={{
      display: 'flex',
      width: '100%',
      height: '100%',
      position: 'relative',
      background: 'var(--bg-color)',
      overflow: 'hidden',
      '--text-main': theme === 'dark' ? '#f8fafc' : '#0f172a',
      '--text-muted': theme === 'dark' ? '#94a3b8' : '#64748b',
      '--glass-bg': theme === 'dark' ? 'rgba(15, 23, 42, 0.7)' : 'rgba(255, 255, 255, 0.75)',
      '--glass-border': theme === 'dark' ? '1px solid rgba(255, 255, 255, 0.08)' : '1px solid rgba(0, 0, 0, 0.1)',
      '--panel-shadow': theme === 'dark' ? '0 20px 50px -15px rgba(0, 0, 0, 0.6)' : '0 20px 50px -15px rgba(0, 0, 0, 0.1)',
      '--input-bg': theme === 'dark' ? 'rgba(0,0,0,0.3)' : 'rgba(0,0,0,0.05)',
      '--input-color': theme === 'dark' ? '#fff' : '#0f172a',
      '--dropdown-bg': theme === 'dark' ? '#0e1322' : '#ffffff',
      '--dropdown-shadow': theme === 'dark' ? '0 8px 24px rgba(0,0,0,0.8)' : '0 8px 24px rgba(0,0,0,0.1)',
      '--divider-color': theme === 'dark' ? 'rgba(255,255,255,0.08)' : 'rgba(0,0,0,0.08)'
    }}>
      {/* Sidebar Panel */}
      <div className="sidebar-floating-panel glass-panel" style={{
        position: 'absolute',
        top: '1.5rem',
        left: '1.5rem',
        bottom: isMinimized ? 'auto' : '1.5rem',
        width: isMinimized ? '60px' : '340px',
        height: isMinimized ? '60px' : 'auto',
        padding: isMinimized ? '0' : '1.5rem',
        display: 'flex',
        flexDirection: isMinimized ? 'row' : 'column',
        alignItems: isMinimized ? 'center' : 'stretch',
        justifyContent: isMinimized ? 'center' : 'flex-start',
        gap: isMinimized ? '0' : '1.25rem',
        border: 'var(--glass-border)',
        zIndex: 10,
        boxShadow: 'var(--panel-shadow)',
        borderRadius: isMinimized ? '30px' : '24px',
        background: 'var(--glass-bg)',
        backdropFilter: 'blur(20px)',
        webkitBackdropFilter: 'blur(20px)',
        cursor: isMinimized ? 'pointer' : 'default',
        transition: 'all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275)'
      }}
      onClick={() => isMinimized && setIsMinimized(false)}
      >
        {isMinimized ? (
          <Globe size={28} style={{ color: '#F97316' }} />
        ) : (
          <>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <Globe size={24} style={{ color: '#F97316' }} />
                <h2 style={{ fontSize: '1.5rem', fontWeight: '700', color: 'var(--text-main)', margin: 0 }}>Travel Log</h2>
              </div>
              <button 
                onClick={(e) => { e.stopPropagation(); setIsMinimized(true); }}
                style={{ 
                  background: 'transparent', 
                  border: 'none', 
                  color: 'var(--text-muted)',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  padding: '4px',
                  borderRadius: '50%',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
                onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
              >
                <X size={20} />
              </button>
            </div>
        
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: 0, lineHeight: 1.4 }}>
          Log the countries you have travelled to. Search a country below, or click directly on the map.
        </p>

        {/* Search Box */}
        <div style={{ position: 'relative' }}>
          <div className="input-wrapper" style={{ position: 'relative' }}>
            <Search size={16} className="input-icon" style={{
              position: 'absolute',
              left: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              color: 'var(--text-muted)'
            }} />
            <input
              type="text"
              className="input-field"
              placeholder="Search countries..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              style={{
                paddingLeft: '36px',
                width: '100%',
                background: 'var(--input-bg)',
                border: 'var(--glass-border)',
                borderRadius: '8px',
                color: 'var(--input-color)',
                fontSize: '0.9rem',
                height: '40px'
              }}
            />
          </div>

          {/* Autocomplete Dropdown */}
          {searchResults.length > 0 && (
            <ul style={{
              position: 'absolute',
              top: '100%',
              left: 0,
              right: 0,
              background: 'var(--dropdown-bg)',
              borderRadius: '8px',
              marginTop: '6px',
              padding: '6px 0',
              listStyle: 'none',
              zIndex: 20,
              maxHeight: '220px',
              overflowY: 'auto',
              boxShadow: 'var(--dropdown-shadow)',
              border: 'var(--glass-border)'
            }}>
              {searchResults.map(country => (
                <li
                  key={country.id}
                  onClick={() => handleSelectCountry(country)}
                  style={{
                    padding: '10px 14px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    borderBottom: '1px solid var(--divider-color)',
                    fontSize: '0.9rem',
                    color: 'var(--text-main)'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(249, 115, 22, 0.15)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'transparent'}
                >
                  <span style={{ fontSize: '1.25rem' }}>{getFlagEmoji(country.id)}</span>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: '600' }}>{country.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{country.continent}</div>
                  </div>
                  {visitedCountries.includes(country.id) && (
                    <Check size={16} style={{ color: '#F97316' }} />
                  )}
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Selected Country Preview Card */}
        {selectedCountry && (
          <div style={{
            background: 'rgba(255, 255, 255, 0.03)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            borderRadius: '12px',
            padding: '1.25rem',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            animation: 'fadeIn 0.2s ease-out'
          }}>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <div style={{
                width: '64px',
                height: '42px',
                borderRadius: '6px',
                overflow: 'hidden',
                boxShadow: '0 4px 10px rgba(0,0,0,0.3)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                background: '#1a1d2e',
                border: '1px solid rgba(255,255,255,0.08)',
                padding: '2px'
              }}>
                <img
                  src={`https://flagcdn.com/w80/${selectedCountry.id.toLowerCase()}.png`}
                  alt={selectedCountry.name}
                  style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                    const parent = e.currentTarget.parentElement;
                    if (parent) {
                      parent.innerHTML = `<span style="font-size: 2rem">${getFlagEmoji(selectedCountry.id)}</span>`;
                    }
                  }}
                />
              </div>
              <div style={{ flex: 1 }}>
                <h4 style={{ margin: 0, fontSize: '1.1rem', fontWeight: '700', color: 'var(--text-main)' }}>
                  {selectedCountry.name}
                </h4>
                <p style={{ margin: '2px 0 0 0', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                  {selectedCountry.continent}
                </p>
              </div>
            </div>

            {!visitedCountries.includes(selectedCountry.id) && (
              <button 
                onClick={() => handleToggleVisited(selectedCountry.id)}
                className="btn-primary"
                style={{
                  width: '100%',
                  marginTop: '1rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  background: 'var(--primary)',
                  color: '#fff',
                  border: 'none',
                  padding: '10px',
                  fontSize: '0.9rem',
                  fontWeight: '600',
                  cursor: 'pointer',
                  borderRadius: '8px',
                  transition: 'all 0.2s ease'
                }}
              >
                <Check size={16} /> Mark as Visited
              </button>
            )}
          </div>
        )}

        {/* Compiled List of Flags */}
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          flex: 1,
          minHeight: '180px',
          overflow: 'hidden'
        }}>
          <h4 style={{
            fontSize: '0.9rem',
            fontWeight: '600',
            color: 'var(--text-main)',
            marginBottom: '0.25rem',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}>
            <span>Travelled Countries</span>
            <span style={{
              background: 'rgba(249, 115, 22, 0.15)',
              color: '#F97316',
              padding: '2px 8px',
              borderRadius: '20px',
              fontSize: '0.75rem',
              fontWeight: '700'
            }}>
              {visitedCountries.length} / {Object.keys(countryMap).length}
            </span>
          </h4>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginBottom: '0.5rem',
            fontSize: '0.75rem',
            color: 'var(--text-muted)'
          }}>
            <span>World Explored</span>
            <span style={{ fontWeight: '600', color: 'var(--text-main)' }}>
              {Object.keys(countryMap).length > 0 
                ? ((visitedCountries.length / Object.keys(countryMap).length) * 100).toFixed(1)
                : 0}%
            </span>
          </div>

          {/* Progress Bar */}
          <div style={{
            width: '100%',
            height: '4px',
            background: 'var(--divider-color)',
            borderRadius: '2px',
            marginBottom: '1rem',
            overflow: 'hidden'
          }}>
            <div style={{
              height: '100%',
              background: '#F97316',
              width: `${Object.keys(countryMap).length > 0 ? (visitedCountries.length / Object.keys(countryMap).length) * 100 : 0}%`,
              transition: 'width 0.8s cubic-bezier(0.4, 0, 0.2, 1)'
            }} />
          </div>

          {visitedCountries.length > 0 ? (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(8, 1fr)',
              gridAutoRows: 'max-content',
              alignContent: 'start',
              gap: '6px',
              overflowY: 'auto',
              paddingRight: '4px',
              flex: 1
            }}>
              {visitedCountries.map(code => {
                const c = countryMap[code];
                const name = c ? c.name : code;
                return (
                  <div
                    key={code}
                    onClick={() => onToggleVisitedCountry(code)}
                    title={`Remove ${name}`}
                    style={{
                      aspectRatio: '4/3',
                      borderRadius: '4px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      border: selectedCountryCode === code ? '2px solid #F97316' : '1px solid var(--divider-color)',
                      boxShadow: 'var(--dropdown-shadow)',
                      transition: 'all 0.15s ease',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'var(--input-bg)',
                      padding: '2px',
                      position: 'relative'
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'scale(1.1)';
                      e.currentTarget.style.borderColor = '#EF4444'; // Red border on hover to indicate removal
                      const cross = e.currentTarget.querySelector('.remove-cross');
                      if (cross) cross.style.opacity = '1';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'scale(1)';
                      if (selectedCountryCode !== code) {
                        e.currentTarget.style.borderColor = 'var(--divider-color)';
                      }
                      const cross = e.currentTarget.querySelector('.remove-cross');
                      if (cross) cross.style.opacity = '0';
                    }}
                  >
                    <img
                      src={`https://flagcdn.com/w80/${code.toLowerCase()}.png`}
                      alt={name}
                      style={{ width: '100%', height: '100%', objectFit: 'contain' }}
                      onError={(e) => {
                        e.currentTarget.style.display = 'none';
                        const parent = e.currentTarget.parentElement;
                        if (parent) {
                          parent.innerHTML = `<span style="font-size: 1.3rem">${getFlagEmoji(code)}</span>`;
                        }
                      }}
                    />
                    <div 
                      className="remove-cross"
                      style={{
                        position: 'absolute',
                        top: '0',
                        right: '0',
                        background: '#EF4444',
                        color: 'white',
                        borderBottomLeftRadius: '4px',
                        width: '14px',
                        height: '14px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        boxShadow: '0 2px 4px rgba(0,0,0,0.3)',
                        zIndex: 10
                      }}
                    >
                      <X size={10} strokeWidth={3} />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem', color: 'var(--text-muted)', textAlign: 'center', borderRadius: '8px', background: 'rgba(0,0,0,0.1)' }}>
              No countries visited yet
            </div>
          )}
        </div>
          </>
        )}
      </div>

      {/* Map Area */}
      <div className="map-view-area" style={{
        flex: 1,
        height: '100%',
        position: 'relative',
        cursor: isDragging ? 'grabbing' : 'grab'
      }}>
        {/* Floating Tools on Map */}
        <div style={{
          position: 'absolute',
          top: '1.25rem',
          right: '1.25rem',
          display: 'flex',
          gap: '0.75rem',
          zIndex: 5
        }}>
          {/* Zoom Controls */}
          <div className="glass-panel" style={{
            display: 'flex',
            flexDirection: 'column',
            padding: '4px',
            borderRadius: '10px',
            gap: '4px',
            background: 'var(--glass-bg)',
            backdropFilter: 'blur(10px)',
            border: 'var(--glass-border)'
          }}>
            <button className="btn-icon" onClick={handleZoomIn} title="Zoom In" style={{ width: '32px', height: '32px', border: 'none' }}>
              <ZoomIn size={16} />
            </button>
            <button className="btn-icon" onClick={handleZoomOut} title="Zoom Out" style={{ width: '32px', height: '32px', border: 'none' }}>
              <ZoomOut size={16} />
            </button>
            <button className="btn-icon" onClick={handleReset} title="Reset view" style={{ width: '32px', height: '32px', border: 'none' }}>
              <RotateCcw size={16} />
            </button>
          </div>
        </div>

        {/* 2D Map SVG */}
        <svg
          ref={mapSvgRef}
          viewBox={`0 0 ${SVG_WIDTH} ${SVG_HEIGHT}`}
          width="100%"
          height="100%"
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={(e) => handleMouseUp(e)}
          onMouseLeave={() => {
            setIsDragging(false);
            setHoveredCountry(null);
          }}
          style={{
            background: theme === 'dark' ? '#0b0f19' : 'linear-gradient(135deg, #e4f0fa 0%, #c6ddf3 100%)',
            transition: 'background-color 0.3s ease',
            display: 'block',
            userSelect: 'none'
          }}
        >
          {/* Zoomable / Pannable Group */}
          <g transform={`translate(${pan.x}, ${pan.y}) scale(${zoom})`} style={{ transition: isDragging ? 'none' : 'transform 0.15s ease-out' }}>
            {countryList.map(country => {
              const isVisited = country.id && visitedCountries.includes(country.id);
              const isSelected = selectedCountryCode === country.id;
              
              // Styling parameters based on theme
              let fillColor = '';
              let strokeColor = '';
              let hoverColor = '';
              
              if (theme === 'dark') {
                fillColor = isVisited ? '#E07A5F' : '#1e293b'; // Terracotta orange / premium dark slate
                strokeColor = isSelected ? '#38bdf8' : '#0f172a'; // Vibrant sky blue for selected / deep slate outline
                hoverColor = isVisited ? '#e78a72' : '#334155'; // Terracotta hover / slate-700 hover
              } else {
                fillColor = isVisited ? '#E07A5F' : '#A9C8E6'; // Terracotta orange / soft pastel blue
                strokeColor = isSelected ? '#0284C7' : '#FFFFFF'; // Deep vibrant blue for selected / crisp white outline
                hoverColor = isVisited ? '#e78a72' : '#94B9DF'; // Terracotta hover / slightly darker pastel blue hover
              }

              const isHovered = hoveredCountry && country.id && hoveredCountry.id === country.id;

              return (
                <path
                  key={country.id}
                  d={country.path}
                  fill={isHovered ? hoverColor : fillColor}
                  stroke={isHovered ? (theme === 'dark' ? '#64748b' : '#ffffff') : strokeColor}
                  strokeWidth={isSelected ? 1.8 / zoom : (isHovered ? 1.2 / zoom : 0.6 / zoom)}
                  style={{
                    cursor: 'pointer',
                    transition: 'fill 0.15s ease, stroke 0.15s ease'
                  }}
                  onMouseEnter={() => setHoveredCountry(country)}
                  onMouseLeave={() => setHoveredCountry(null)}
                  onMouseUp={(e) => {
                    e.stopPropagation();
                    handleMouseUp(e, country);
                  }}
                />
              );
            })}
          </g>
        </svg>

        {/* Local Map Tooltip */}
        {hoveredCountry && (
          <div style={{
            position: 'absolute',
            left: `${tooltipPos.x}px`,
            top: `${tooltipPos.y}px`,
            background: 'rgba(7, 11, 20, 0.95)',
            border: '1px solid rgba(255, 255, 255, 0.15)',
            borderRadius: '6px',
            padding: '6px 12px',
            pointerEvents: 'none',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            color: '#fff',
            boxShadow: '0 4px 12px rgba(0,0,0,0.5)',
            fontSize: '0.85rem',
            fontWeight: '600',
            zIndex: 100,
            whiteSpace: 'nowrap'
          }}>
            <span style={{ fontSize: '1.1rem' }}>{getFlagEmoji(hoveredCountry.id)}</span>
            <span>{hoveredCountry.name}</span>
            {visitedCountries.includes(hoveredCountry.id) && (
              <span style={{
                background: '#E07A5F',
                fontSize: '0.65rem',
                color: '#fff',
                padding: '1px 6px',
                borderRadius: '4px',
                marginLeft: '4px'
              }}>Visited</span>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
