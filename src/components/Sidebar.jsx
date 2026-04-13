import React from 'react';
import { Search, User, ChevronLeft, ChevronRight } from 'lucide-react';

export default function Sidebar({ people = [], onHover, onClick, hoveredId, isOpen, onToggle }) {
  const [search, setSearch] = React.useState('');

  const filteredPeople = people.filter(p => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    (p.residence && p.residence.toLowerCase().includes(search.toLowerCase())) ||
    (p.origin && p.origin.toLowerCase().includes(search.toLowerCase()))
  );

  return (
    <div className={`sidebar glass-panel ${!isOpen ? 'collapsed' : ''}`}>
      <button className="sidebar-toggle" onClick={onToggle}>
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>

      {isOpen && (
        <>
          <div className="sidebar-header">
            <h1>Connections</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>{people.length} people met</p>
          </div>

          <div style={{ position: 'relative', marginBottom: '1rem' }}>
            <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            <input 
              type="text" 
              placeholder="Search people or places..." 
              className="input-field" 
              style={{ paddingLeft: '36px' }}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="sidebar-content">
            {filteredPeople.map((person) => (
              <div 
                key={person.id}
                className={`connection-item ${hoveredId === person.id ? 'highlighted' : ''}`}
                onMouseEnter={() => onHover(person)}
                onMouseLeave={() => onHover(null)}
                onClick={() => onClick(person)}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center', minWidth: 0 }}>
                  <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', flexShrink: 0 }}>
                    <img 
                      src={person.avatar || `https://ui-avatars.com/api/?name=${person.name}&background=random&color=fff`} 
                      alt={person.name} 
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                    />
                  </div>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: '500', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{person.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {person.residence || person.origin || 'Unknown Location'}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
