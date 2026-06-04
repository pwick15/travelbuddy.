import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Plus, X, Check, Bookmark, Briefcase, Globe, MapPin } from 'lucide-react';

const CATEGORY_ICONS = {
  career: <Briefcase size={14} />,
  location: <MapPin size={14} />,
  continent: <Globe size={14} />,
  trip: <Bookmark size={14} />
};

export default function CategoryTagPicker({ 
  category, 
  options = [], 
  value = '', 
  onChange, 
  placeholder = 'Select or create...' 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [wrapperRef]);

  const filteredOptions = useMemo(() => {
    const query = search.toLowerCase();
    return options
      .filter(opt => opt && opt.toLowerCase().includes(query))
      .sort((a, b) => a.localeCompare(b));
  }, [options, search]);

  const showCreateOption = search && !options.some(opt => opt?.toLowerCase() === search.toLowerCase());

  const handleSelect = (val) => {
    onChange(val);
    setIsOpen(false);
    setSearch('');
  };

  return (
    <div className="tag-picker-wrapper" ref={wrapperRef} style={{ position: 'relative', width: '100%' }}>
      <div 
        onClick={() => setIsOpen(!isOpen)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          borderRadius: '12px',
          background: 'rgba(255,255,255,0.05)',
          border: '1px solid rgba(255,255,255,0.1)',
          cursor: 'pointer',
          minHeight: '40px',
          transition: 'all 0.2s'
        }}
      >
        <span style={{ color: 'var(--primary)', display: 'flex' }}>
          {CATEGORY_ICONS[category] || <Bookmark size={14} />}
        </span>
        {value ? (
          <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'white', flex: 1 }}>{value}</span>
        ) : (
          <span style={{ fontSize: '0.9rem', color: 'var(--text-muted)', flex: 1 }}>{placeholder}</span>
        )}
        {value && (
          <X 
            size={14} 
            className="hover-bright" 
            onClick={(e) => { e.stopPropagation(); handleSelect(''); }} 
            style={{ color: 'var(--text-muted)' }}
          />
        )}
      </div>

      {isOpen && (
        <div className="glass-panel dropdown-panel" style={{
          position: 'absolute',
          top: 'calc(100% + 8px)',
          left: 0,
          right: 0,
          zIndex: 1000,
          padding: '8px',
          maxHeight: '300px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          animation: 'modal-fade-in 0.2s ease',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          border: '1px solid rgba(255,255,255,0.1)'
        }}>
          <div style={{ position: 'relative', marginBottom: '4px' }}>
            <Search size={14} style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
            <input 
              autoFocus
              className="input-field"
              style={{ paddingLeft: '32px', fontSize: '0.85rem', height: '36px' }}
              placeholder="Search or type new..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="scrollable" style={{ overflowY: 'auto', flex: 1 }}>
            {filteredOptions.length === 0 && !showCreateOption && (
              <div style={{ padding: '12px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem' }}>
                No options found
              </div>
            )}
            
            {filteredOptions.map(opt => (
              <div 
                key={opt}
                onClick={() => handleSelect(opt)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: value === opt ? 'rgba(99, 102, 241, 0.15)' : 'transparent',
                  color: value === opt ? 'var(--primary)' : 'white',
                  transition: 'all 0.1s'
                }}
                className="dropdown-item"
              >
                {opt}
                {value === opt && <Check size={14} />}
              </div>
            ))}

            {showCreateOption && (
              <div 
                onClick={() => handleSelect(search)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '8px',
                  fontSize: '0.85rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  color: 'var(--primary)',
                  borderTop: '1px solid rgba(255,255,255,0.05)',
                  marginTop: '4px'
                }}
                className="dropdown-item"
              >
                <Plus size={14} />
                <span>Create "{search}"</span>
              </div>
            )}
          </div>
        </div>
      )}

      <style>{`
        .dropdown-item:hover {
          background: rgba(255,255,255,0.08) !important;
        }
        .hover-bright:hover {
          color: white !important;
        }
      `}</style>
    </div>
  );
}
