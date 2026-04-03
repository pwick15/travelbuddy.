import React, { useRef, useEffect, useState } from 'react';
import Globe from 'react-globe.gl';

export default function GlobeView({ data }) {
    const globeEl = useRef();
    const [dimensions, setDimensions] = useState({ width: window.innerWidth, height: window.innerHeight });

    useEffect(() => {
        const handleResize = () => {
            setDimensions({ width: window.innerWidth, height: window.innerHeight });
        };
        window.addEventListener('resize', handleResize);
        return () => window.removeEventListener('resize', handleResize);
    }, []);

    useEffect(() => {
        if (globeEl.current) {
            // Setup initial position and rotation
            globeEl.current.controls().autoRotate = false;
            globeEl.current.controls().autoRotateSpeed = 0.5;
            globeEl.current.pointOfView({ altitude: 2.2 });
        }
    }, []);

    return (
        <div className="globe-container">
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
                    el.innerHTML = `
            <div class="marker-dot"></div>
            <div class="marker-label">
              <div class="marker-label-name">${d.name} ${d.age ? `(${d.age})` : ''}</div>
              <div class="marker-label-origin">${d.origin}</div>
            </div>
          `;
                    el.style.width = '120px';
                    el.style.textAlign = 'center';
                    el.style['pointer-events'] = 'auto';
                    el.style.cursor = 'pointer';
                    el.onclick = () => console.info('Clicked on:', d);
                    return el;
                }}
                htmlTransitionDuration={1000}
            />
        </div>
    );
}
