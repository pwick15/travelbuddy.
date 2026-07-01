import React, { useRef, useEffect, useState, useMemo } from 'react';
import Globe from 'react-globe.gl';
import { ZoomIn, ZoomOut } from 'lucide-react';

export default function GlobeView({ 
  data = [], 
  visitedPlaces = [], 
  viewMode = 'connections', 
  placesView = 'cities',
  hoveredId = null,
  selectedPerson = null,
  onHover = () => {},
  onClick = () => {},
  onClusterClick = () => {},
  sidebarOpen = true,
  theme = 'dark'
}) {
  const globeEl = useRef();
  const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });
  const [countriesGeoJson, setCountriesGeoJson] = useState({ features: [] });
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    fetch('https://raw.githubusercontent.com/vasturiano/react-globe.gl/master/example/datasets/ne_110m_admin_0_countries.geojson')
      .then(res => res.json())
      .then(geoJson => setCountriesGeoJson(geoJson));
  }, []);

  useEffect(() => {
    const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // Sync Camera to Selection (Sidebar -> Globe)
  useEffect(() => {
    if (selectedPerson && globeEl.current) {
      globeEl.current.pointOfView({ 
        lat: selectedPerson.lat, 
        lng: selectedPerson.lng, 
        altitude: 1.2 
      }, 1200);
    }
  }, [selectedPerson]);

  // 1. Group Data by Location for Stacking
  const processedData = useMemo(() => {
    if (viewMode !== 'connections') return [];

    const groups = {};
    data.forEach(p => {
      const key = `${p.lat.toFixed(4)},${p.lng.toFixed(4)}`;
      if (!groups[key]) groups[key] = [];
      groups[key].push(p);
    });

    const points = [];
    Object.keys(groups).forEach(key => {
      const group = groups[key];
      
      points.push({
        ...group[0],
        clusterSize: group.length,
        people: group,
        isCluster: group.length > 1,
        name: group.length > 1 ? `${group.length} People in ${group[0].residence || group[0].origin}` : group[0].name
      });
    });

    return points;
  }, [data, viewMode]);

  const handlePointClick = (point) => {
    if (point.isCluster) {
      onClusterClick(point.people);
      globeEl.current.pointOfView({ lat: point.lat, lng: point.lng, altitude: 0.8 }, 1000);
    } else {
      onClick(point);
    }
  };

  const handleZoom = (direction) => {
    if (!globeEl.current) return;
    const currentAlt = globeEl.current.pointOfView().altitude;
    const delta = direction === 'in' ? -0.4 : 0.4;
    globeEl.current.pointOfView({ altitude: Math.max(0.2, Math.min(5, currentAlt + delta)) }, 300);
  };

  // Find info for tooltip
  const hoveredPointData = useMemo(() => {
    if (!hoveredId) return null;
    return data.find(p => p.id === hoveredId) || processedData.find(p => p.id === hoveredId);
  }, [hoveredId, data, processedData]);

  const visitedIsoCodes = new Set(visitedPlaces.map(c => c.isoA2).filter(Boolean));

  return (
    <div 
      className="globe-wrapper" 
      onMouseMove={(e) => setMousePos({ x: e.clientX, y: e.clientY })}
      style={{
        marginLeft: sidebarOpen ? '360px' : '80px',
        transition: 'margin-left 0.4s cubic-bezier(0.4, 0, 0.2, 1)',
        width: `calc(100vw - ${sidebarOpen ? 360 : 80}px)`
      }}
    >
      <div className="zoom-controls">
        <button className="btn-icon" onClick={() => handleZoom('in')}><ZoomIn size={20} /></button>
        <button className="btn-icon" onClick={() => handleZoom('out')}><ZoomOut size={20} /></button>
      </div>

      {hoveredPointData && (
        <div className="globe-tooltip" style={{ left: mousePos.x + 15, top: mousePos.y - 15 }}>
          <div style={{ fontWeight: '600' }}>{hoveredPointData.name}</div>
          <div style={{ fontSize: '0.75rem', opacity: 0.8 }}>{hoveredPointData.residence || hoveredPointData.origin}</div>
          {hoveredPointData.isCluster && (
            <div style={{ color: 'var(--primary)', fontSize: '0.7rem', marginTop: '4px' }}>
              Click to view {hoveredPointData.clusterSize} people
            </div>
          )}
        </div>
      )}

      <Globe
        ref={globeEl}
        width={dimensions.width - (sidebarOpen ? 360 : 80)} 
        height={dimensions.height}
        globeImageUrl={theme === 'light' ? "//unpkg.com/three-globe/example/img/earth-day.jpg" : "//unpkg.com/three-globe/example/img/earth-blue-marble.jpg"}
        bumpImageUrl="//unpkg.com/three-globe/example/img/earth-topology.png"
        backgroundImageUrl={theme === 'light' ? "" : "//unpkg.com/three-globe/example/img/night-sky.png"}
        backgroundColor="rgba(0,0,0,0)"
        pointsTransitionDuration={500}

        // --- Connections Layer (Points/Bars) ---
        pointsData={processedData}
        pointLat="lat"
        pointLng="lng"
        pointAltitude={d => d.isCluster ? (d.clusterSize * 0.03) : 0.02}
        pointRadius={d => d.isCluster ? 0.45 : 0.35}
        pointColor={d => {
          if (hoveredId === d.id) {
            return theme === 'light' ? '#D97706' : '#FCD34D';
          }
          if (d.isCluster) {
            return theme === 'light' ? '#B45309' : '#F59E0B';
          }
          return theme === 'light' ? '#E11D48' : '#10B981';
        }}
        pointLabel={null}
        onPointHover={(d) => onHover(d)}
        onPointClick={handlePointClick}

        // --- Countries Layer ---
        polygonsData={viewMode === 'places' && placesView === 'countries' ? countriesGeoJson.features : []}
        polygonAltitude={0.01}
        polygonCapColor={d => visitedIsoCodes.has(d.properties.ISO_A2) ? 'rgba(50, 205, 50, 0.7)' : 'rgba(200, 200, 200, 0.1)'}
        polygonSideColor={() => 'rgba(0, 100, 0, 0.15)'}
        polygonStrokeColor={() => '#111'}
        
        // --- Cities Layer ---
        labelsData={viewMode === 'places' && placesView === 'cities' ? visitedPlaces : []}
        labelLat="lat"
        labelLng="lng"
        labelText="name"
        labelSize={1.5}
        labelDotRadius={0.5}
        labelColor={() => 'rgba(255, 165, 0, 0.9)'}
      />
    </div>
  );
}
