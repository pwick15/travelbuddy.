import React, { useState, useMemo } from 'react';
import { Search, User, Users, ChevronLeft, ChevronRight, Filter, FilterX, MapPin, Briefcase, Bookmark, X, Check, Handshake, Heart, Globe, Plus, UploadCloud } from 'lucide-react';
import ExportButton from './ExportButton';

const CONTINENTS = ['Africa', 'Antarctica', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'];

export default function Sidebar({ 
  people = [], 
  allPeople = [], 
  filters, 
  setFilters, 
  onHover, 
  onClick, 
  hoveredId, 
  isOpen, 
  onToggle,
  onShowManualAdd,
  onShowBulkAdd,
  onShowJsonAdd
}) {
  const [showFilterPanel, setShowFilterPanel] = useState(false);
  const [showAddDropdown, setShowAddDropdown] = useState(false);

  // 1. Compute dynamic unique dropdown options
  const uniqueLocations = useMemo(() => {
    const locs = new Set();
    allPeople.forEach(p => {
      if (p.residence) locs.add(p.residence);
      else if (p.origin) locs.add(p.origin);
    });
    return Array.from(locs).sort();
  }, [allPeople]);

  const uniqueCareers = useMemo(() => {
    const careers = new Set();
    allPeople.forEach(p => {
      if (p.career) careers.add(p.career);
    });
    return Array.from(careers).sort();
  }, [allPeople]);

  const uniqueTrips = useMemo(() => {
    const trips = new Set();
    allPeople.forEach(p => {
      if (p.tripContext) trips.add(p.tripContext);
    });
    return Array.from(trips).sort();
  }, [allPeople]);

  const uniqueTags = useMemo(() => {
    const tags = new Set();
    allPeople.forEach(p => {
      if (p.tags && Array.isArray(p.tags)) {
        p.tags.forEach(t => tags.add(t));
      }
    });
    return Array.from(tags).sort();
  }, [allPeople]);

  // 2. Check if any filter is active
  const isAnyFilterActive = useMemo(() => {
    return !!(
      filters.search || 
      filters.isCareerCollaborator !== 0 || 
      filters.isLifelongFriend !== 0 ||
      filters.continents.include.length > 0 || filters.continents.exclude.length > 0 ||
      filters.locations.include.length > 0 || filters.locations.exclude.length > 0 ||
      filters.careers.include.length > 0 || filters.careers.exclude.length > 0 ||
      filters.trips.include.length > 0 || filters.trips.exclude.length > 0 ||
      filters.tags.include.length > 0 || filters.tags.exclude.length > 0
    );
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      isCareerCollaborator: 0,
      isLifelongFriend: 0,
      continents: { include: [], exclude: [] },
      locations: { include: [], exclude: [] },
      careers: { include: [], exclude: [] },
      trips: { include: [], exclude: [] },
      tags: { include: [], exclude: [] }
    });
  };

  const getNextState = (current) => {
    if (current === 0) return 1; // Ignore -> Include
    if (current === 1) return -1; // Include -> Exclude
    return 0; // Exclude -> Ignore
  };

  const toggleRelationship = (field) => {
    setFilters(prev => ({
      ...prev,
      [field]: getNextState(prev[field])
    }));
  };

  const toggleCategory = (category, value) => {
    setFilters(prev => {
      const current = prev[category] || { include: [], exclude: [] };
      const isIncluded = current.include.includes(value);
      const isExcluded = current.exclude.includes(value);

      if (!isIncluded && !isExcluded) {
        return { ...prev, [category]: { ...current, include: [...current.include, value] } };
      } else if (isIncluded) {
        return { 
          ...prev, 
          [category]: { 
            include: current.include.filter(v => v !== value),
            exclude: [...current.exclude, value]
          }
        };
      } else {
        return { 
          ...prev, 
          [category]: { ...current, exclude: current.exclude.filter(v => v !== value) }
        };
      }
    });
  };


  return (
    <div 
      className={`sidebar glass-panel ${!isOpen ? 'collapsed' : ''}`}
      onClick={!isOpen ? onToggle : undefined}
      style={{ cursor: !isOpen ? 'pointer' : 'default' }}
      title={!isOpen ? "Show Connections" : undefined}
    >
      {!isOpen ? (
        <Users size={22} color="#F97316" />
      ) : (
        <>
          <div className="sidebar-header" style={{ marginBottom: '1.25rem', position: 'relative' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h1 style={{ fontSize: '1.6rem', margin: 0 }}>Connections</h1>
              <div style={{ display: 'flex', gap: '8px' }}>
                <div className="add-connection-dropdown-wrapper" style={{ position: 'relative' }}>
                  <button 
                    className="sidebar-toggle-btn" 
                    onClick={(e) => { e.stopPropagation(); setShowAddDropdown(!showAddDropdown); }}
                    title="Add Connection"
                    style={{
                      background: 'var(--hover-bg)',
                      border: '1px solid var(--surface-border)',
                      borderRadius: '50%',
                      width: '32px',
                      height: '32px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      color: '#F97316',
                      cursor: 'pointer',
                      transition: 'all 0.2s'
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover-border)'}
                    onMouseLeave={(e) => e.currentTarget.style.background = 'var(--hover-bg)'}
                  >
                    <Plus size={16} />
                  </button>
                  
                  {showAddDropdown && (
                    <div className="add-dropdown-menu" style={{ top: '40px', right: '0' }}>
                      <button onClick={() => { setShowAddDropdown(false); onShowManualAdd && onShowManualAdd(); }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                          <User size={14} color="var(--primary)" />
                          Add Manually
                        </div>
                        <span className="tooltip-badge">Standard single connection form</span>
                      </button>
                      <button onClick={() => { setShowAddDropdown(false); onShowBulkAdd && onShowBulkAdd(); }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                          <Users size={14} color="#10B981" />
                          AI Note Extraction (Grok)
                        </div>
                        <span className="tooltip-badge">Extract multiple contacts from raw notes or chat logs</span>
                      </button>
                      <button onClick={() => { setShowAddDropdown(false); onShowJsonAdd && onShowJsonAdd(); }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: '600' }}>
                          <UploadCloud size={14} color="#38BDF8" />
                          JSON Import
                        </div>
                        <span className="tooltip-badge">Load connections from JSON backup files</span>
                      </button>
                    </div>
                  )}
                </div>

                <button 
                  className="sidebar-toggle-btn" 
                  onClick={(e) => {
                    e.stopPropagation();
                    onToggle();
                  }}
                  title="Minimize Panel"
                  style={{
                    background: 'var(--hover-bg)',
                    border: '1px solid var(--surface-border)',
                    borderRadius: '50%',
                    width: '32px',
                    height: '32px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: 'var(--text-main)',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = 'var(--hover-border)'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'var(--hover-bg)'}
                >
                  <ChevronLeft size={16} />
                </button>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '6px' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.78rem', margin: 0 }}>
                Showing {people.length} of {allPeople.length} people
              </p>
              {isAnyFilterActive && (
                <button 
                  onClick={handleResetFilters} 
                  style={{ background: 'none', border: 'none', color: 'var(--primary)', fontSize: '0.75rem', cursor: 'pointer', fontWeight: '500', display: 'flex', alignItems: 'center', gap: '4px' }}
                >
                  <FilterX size={12} /> Clear all
                </button>
              )}
            </div>
          </div>

          {/* Search Bar & Filter Toggle Button */}
          <div style={{ display: 'flex', gap: '8px', marginBottom: '0.75rem' }}>
            <div style={{ position: 'relative', flex: 1 }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
              <input 
                type="text" 
                placeholder="Search..." 
                className="input-field" 
                style={{ paddingLeft: '36px' }}
                value={filters.search}
                onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
              />
            </div>
            <button 
              className="btn-icon" 
              onClick={() => setShowFilterPanel(!showFilterPanel)} 
              title="Toggle Filter Options"
              style={{ 
                background: showFilterPanel ? 'var(--primary)' : 'var(--hover-bg)', 
                borderColor: showFilterPanel ? 'var(--primary)' : 'var(--hover-border)',
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                color: isAnyFilterActive ? 'var(--primary)' : 'var(--text-main)'
              }}
            >
              <Filter size={18} />
            </button>
          </div>

          {/* Expandable Filter Panel */}
          {showFilterPanel && (
            <div className="glass-panel" style={{ padding: '12px', border: '1px solid var(--surface-border)', borderRadius: '12px', marginBottom: '1rem', background: 'var(--filter-panel-bg)', display: 'flex', flexDirection: 'column', gap: '12px', animation: 'modal-fade-in 0.2s ease', maxHeight: '70vh', overflowY: 'auto' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Filters</span>
                <button onClick={() => setShowFilterPanel(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={14} /></button>
              </div>

              <FilterSection label="Relationship">
                  <FilterPill 
                    label="Career Collab" 
                    state={filters.isCareerCollaborator} 
                    onClick={() => toggleRelationship('isCareerCollaborator')} 
                  />
                  <FilterPill 
                    label="Lifelong Friend" 
                    state={filters.isLifelongFriend} 
                    onClick={() => toggleRelationship('isLifelongFriend')} 
                  />
              </FilterSection>

              <FilterSection label="Continents">
                {CONTINENTS.map(c => (
                  <FilterPill 
                    key={c}
                    label={c}
                    state={filters.continents.include.includes(c) ? 1 : (filters.continents.exclude.includes(c) ? -1 : 0)}
                    onClick={() => toggleCategory('continents', c)}
                  />
                ))}
              </FilterSection>

              <FilterSection label="Locations">
                {uniqueLocations.map(loc => (
                  <FilterPill 
                    key={loc}
                    label={loc}
                    state={filters.locations.include.includes(loc) ? 1 : (filters.locations.exclude.includes(loc) ? -1 : 0)}
                    onClick={() => toggleCategory('locations', loc)}
                  />
                ))}
              </FilterSection>

              <FilterSection label="Careers">
                {uniqueCareers.map(car => (
                  <FilterPill 
                    key={car}
                    label={car}
                    state={filters.careers.include.includes(car) ? 1 : (filters.careers.exclude.includes(car) ? -1 : 0)}
                    onClick={() => toggleCategory('careers', car)}
                  />
                ))}
              </FilterSection>

              <FilterSection label="Trips">
                {uniqueTrips.map(trip => (
                  <FilterPill 
                    key={trip}
                    label={trip}
                    state={filters.trips.include.includes(trip) ? 1 : (filters.trips.exclude.includes(trip) ? -1 : 0)}
                    onClick={() => toggleCategory('trips', trip)}
                  />
                ))}
              </FilterSection>

              <FilterSection label="Custom Tags">
                {uniqueTags.map(tag => {
                   const state = filters.tags.include.includes(tag) ? 1 : (filters.tags.exclude.includes(tag) ? -1 : 0);
                   return (
                    <FilterPill 
                      key={tag}
                      label={tag}
                      state={state}
                      onClick={() => toggleCategory('tags', tag)}
                    />
                  );
                })}
              </FilterSection>

              <div style={{ marginTop: '4px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                <ExportButton people={people} />
              </div>
            </div>
          )}

          {/* Connection Items List */}
          <div className="sidebar-content">
            {people.length === 0 ? (
              <div style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', marginTop: '2rem' }}>
                No connections match your filters.
              </div>
            ) : (
              people.map((person) => (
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
                    <div style={{ minWidth: 0, flex: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <div style={{ fontWeight: '500', fontSize: '1rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{person.name}</div>
                        {/* Tag Indicators */}
                        <div style={{ display: 'flex', gap: '4px' }}>
                          {person.isCareerCollaborator && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#FBBF24' }} title="Career Collaborator" />}
                          {person.isLifelongFriend && <div style={{ width: '6px', height: '6px', borderRadius: '50%', background: '#F87171' }} title="Lifelong Friend" />}
                        </div>
                      </div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {person.residence || person.origin || 'Unknown Location'}
                      </div>
                      {person.tags && person.tags.length > 0 && (
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '6px' }}>
                          {person.tags.slice(0, 3).map(tag => (
                            <span 
                              key={tag} 
                              style={{ 
                                fontSize: '0.6rem', 
                                padding: '2px 8px', 
                                borderRadius: '12px', 
                                background: 'rgba(79, 70, 229, 0.08)', 
                                color: 'var(--primary)', 
                                border: '1px solid rgba(79, 70, 229, 0.15)',
                                fontWeight: '600',
                                letterSpacing: '0.02em'
                              }}
                            >
                              {tag}
                            </span>
                          ))}
                          {person.tags.length > 3 && (
                            <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)', fontWeight: '600', alignSelf: 'center', marginLeft: '2px' }}>
                              +{person.tags.length - 3}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </>
      )}
    </div>
  );
}

function FilterSection({ label, children }) {
  return (
    <div>
      <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>{label}</label>
      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
        {children}
      </div>
    </div>
  );
}

function FilterPill({ label, state, onClick }) {
  const getStyle = (s) => {
    if (s === 1) return { background: 'rgba(34, 197, 94, 0.2)', color: '#4ADE80', borderColor: '#22C55E' };
    if (s === -1) return { background: 'rgba(239, 68, 68, 0.2)', color: '#F87171', borderColor: '#EF4444' };
    return { background: 'transparent', color: 'var(--text-muted)', borderColor: 'rgba(255,255,255,0.15)' };
  };

  return (
    <button 
      onClick={onClick}
      style={{ 
        fontSize: '0.65rem', 
        padding: '3px 8px', 
        borderRadius: '10px', 
        cursor: 'pointer',
        border: '1px solid',
        display: 'flex',
        alignItems: 'center',
        gap: '4px',
        transition: 'all 0.2s',
        ...getStyle(state)
      }}
    >
      {state === 1 && <Plus size={10} />}
      {state === -1 && <X size={10} />}
      {label}
    </button>
  );
}
