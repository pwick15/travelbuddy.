import React, { useRef, useEffect, useState } from 'react';
import Globe from 'react-globe.gl';
import { ZoomIn, ZoomOut } from 'lucide-react';

export default function GlobeView({ data }) {
    const globeEl = useRef();
    const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

    const handleZoom = (direction) => {
        if (!globeEl.current) return;
        const currentAlt = globeEl.current.pointOfView().altitude;
        const delta = direction === 'in' ? -0.4 : 0.4;
        // Don't zoom in closer than 0.2, or out further than 5
        const newAlt = Math.max(0.2, Math.min(5, currentAlt + delta));
        globeEl.current.pointOfView({ altitude: newAlt }, 300);
    };

    useEffect(() => {
        const handleResize = () => setDimensions({ width: window.innerWidth, height: window.innerHeight });

        const handleKeyDown = (e) => {
            // Ignore if user is typing in a form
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
                htmlElementsData={data}
                htmlLat="lat"
                htmlLng="lng"
                htmlElement={(d) => {
                    const el = document.createElement('div');
                    el.className = 'marker';

                    // Combine metadata if it exists
                    const metaLine = [d.contact, d.career, d.otherInfo].filter(Boolean).join(' • ');

                    el.innerHTML = `
            <div class="marker-content-wrapper">
              <div class="marker-dot"></div>
              <div class="marker-label">
                <div class="marker-label-content">
                  <img class="marker-avatar" src="${d.avatar || `https://ui-avatars.com/api/?name=${d.name}&background=random&color=fff&rounded=true`}" alt="${d.name}" />
                  <div class="marker-text">
                    <div class="marker-label-name">${d.name} ${d.age ? `(${d.age})` : ''}</div>
                    <div class="marker-label-origin">${d.origin}</div>
                    ${metaLine ? `<div class="marker-label-meta">${metaLine}</div>` : ''}
                  </div>
                </div>
              </div>
            </div>
          `;
                    el.style.width = '180px';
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
