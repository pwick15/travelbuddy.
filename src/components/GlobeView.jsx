import React, { useRef, useEffect, useState } from 'react';
import Globe from 'react-globe.gl';
import { ZoomIn, ZoomOut } from 'lucide-react';

export default function GlobeView({ data = [], visitedPlaces = [], viewMode = 'connections', placesView = 'cities' }) {
  const globeEl = useRef();
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [countriesGeoJson, setCountriesGeoJson] = useState({ features: [] });

  useEffect(() => {
    // Fetch countries GeoJSON on mount
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(geoJson => setCountriesGeoJson(geoJson));
  }, []);

  const handleZoom = (direction) => {
    if (!globeEl.current) return;
    const currentAlt = globeEl.current.pointOfView().altitude;
    const delta = direction === 'in' ? -0.4 : 0.4;
    const newAlt = Math.max(0.2, Math.min(5, currentAlt + delta));
    globeEl.current.pointOfView({ altitude: newAlt }, 300);
  };

  useEffect(() => {
    const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });

    const handleKeyDown = (e) => {
      if (e.target.tagName.toLowerCase() === 'input' || e.target.tagName.toLowerCase() === 'textarea') return;
      if (e.key === '=' || e.key === '+') handleZoom('in');
      if (e.key === '-' || e.key === '_') handleZoom('out');
    };

    window.addEventListener('resize', handleResize);
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    if (globeEl.current) {
      globeEl.current.controls().autoRotate = false;
      globeEl.current.pointOfView({ altitude: 2.2 });
    }
  }, []);

  // Derive computed properties based on active viewMode
  const showConnections = viewMode === 'connections';
  const showCities = viewMode === 'places' && placesView === 'cities';
  const showCountries = viewMode === 'places' && placesView === 'countries';
  const cityPlaces = visitedPlaces; // All added places show as cities

  // Create a Set of ISO_A2 codes for fast lookup (taken from all places)
  const visitedIsoCodes = new Set(visitedPlaces.map(c => c.isoA2).filter(Boolean));

  return (
    <div className="globe-container">
      <div className="zoom-controls">
        <button className="btn-icon" onClick={() => handleZoom('in')} title="Zoom In (+)"><ZoomIn size={20} /></button>
        <button className="btn-icon" onClick={() => handleZoom('out')} title="Zoom Out (-)"><ZoomOut size={20} /></button>
      </div>
      <Globe
        ref={globeEl}
        width={dimensions.width}
        height={dimensions.height}
        globeImageUrl="//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl="//unpkg.com/three-globe/example/img/night-sky.png"

        // --- Countries Layer ---
        polygonsData={showCountries ? countriesGeoJson.features : []}
        polygonAltitude={0.01} // Flush with globe instead of sticking out
        polygonCapColor={d => visitedIsoCodes.has(d.properties.ISO_A2) ? 'rgba(50, 205, 50, 0.7)' : 'rgba(200, 200, 200, 0.1)'}
        polygonSideColor={() => 'rgba(0, 100, 0, 0.15)'}
        polygonStrokeColor={() => '#111'}
        polygonLabel={({ properties: d }) => `
                  <div style="background: rgba(0,0,0,0.8); padding: 4px 8px; border-radius: 4px; color: white;">
                    <b>${d.ADMIN}</b> <br />
                    ${visitedIsoCodes.has(d.ISO_A2) ? 'Visited' : 'Not visited yet'}
                  </div>
                `}

        // --- Cities Highlight Layer ---
        ringsData={showCities ? cityPlaces : []}
        ringColor={() => t => `rgba(255,165,0,${1 - t})`}
        ringMaxRadius={5}
        ringPropagationSpeed={1}
        ringRepeatPeriod={1000}

        // --- Cities Label Layer ---
        labelsData={showCities ? cityPlaces : []}
        labelLat="lat"
        labelLng="lng"
        labelText="name"
        labelSize={1.5}
        labelDotRadius={0.5}
        labelColor={() => 'rgba(255, 165, 0, 0.9)'}
        labelResolution={2}

        // --- Connections Layer ---
        htmlElementsData={showConnections ? data : []}
        htmlLat="lat"
        htmlLng="lng"
        htmlElement={(d) => {
          const el = document.createElement('div');
          el.className = 'marker';

          const expandedContent = [
            d.residence || d.origin ? `
              <div class="marker-detail-item">
                <span class="marker-detail-icon">📍</span>
                <div class="marker-text">
                   <span class="marker-detail-label">Location</span>
                   <span class="marker-detail-text">${[d.residence ? `Lives in ${d.residence}` : '', d.origin ? `From ${d.origin}` : ''].filter(Boolean).join(' • ')}</span>
                </div>
              </div>` : '',
            
            d.career || d.socials || d.hobbies ? `
              <div class="marker-detail-item">
                <span class="marker-detail-icon">👤</span>
                <div class="marker-text">
                   <span class="marker-detail-label">Background</span>
                   <span class="marker-detail-text">${[d.career, d.socials, d.hobbies].filter(Boolean).join(' • ')}</span>
                </div>
              </div>` : '',

            d.superpower ? `
              <div class="marker-detail-item">
                <span class="marker-detail-icon">⚡</span>
                <div class="marker-text">
                   <span class="marker-detail-label">Superpower</span>
                   <span class="marker-detail-text">${d.superpower}</span>
                </div>
              </div>` : '',

            d.currentChallenge ? `
              <div class="marker-detail-item">
                <span class="marker-detail-icon">🚧</span>
                <div class="marker-text">
                   <span class="marker-detail-label">Challenge</span>
                   <span class="marker-detail-text">${d.currentChallenge}</span>
                </div>
              </div>` : '',

            d.learnt ? `
              <div class="marker-detail-item">
                <span class="marker-detail-icon">🎓</span>
                <div class="marker-text">
                   <span class="marker-detail-label">Lesson learnt</span>
                   <span class="marker-detail-text">${d.learnt}</span>
                </div>
              </div>` : '',

            d.coreMemory ? `<div class="marker-quote">"${d.coreMemory}"</div>` : ''
          ].filter(Boolean).join('');

          el.innerHTML = `
            <div class="marker-content-wrapper">
              <div class="marker-dot"></div>
              <div class="marker-label">
                <div class="marker-label-content">
                  <img class="marker-avatar" src="${d.avatar || `https://ui-avatars.com/api/?name=${d.name}&background=random&color=fff&rounded=true`}" alt="${d.name}" />
                  <div class="marker-text">
                    <div class="marker-label-name">${d.name} ${d.age ? `(${d.age})` : ''}</div>
                    ${d.tripContext ? `<div class="marker-label-tag">${d.tripContext}</div>` : ''}
                    
                    <div class="marker-label-expanded">
                        ${expandedContent}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          `;
          el.style.display = 'flex';
          el.style.flexDirection = 'column';
          el.style.alignItems = 'center';
          el.style.textAlign = 'left';
          el.style['pointer-events'] = 'auto';
          el.style.cursor = 'pointer';
          el.onclick = () => console.info('Clicked on:', d);
          return el;
        }}
        htmlTransitionDuration={0}
      />
    </div>
  );
}
