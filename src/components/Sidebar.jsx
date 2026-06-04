import React, { useState, useMemo } from 'react';
import { Search, User, ChevronLeft, ChevronRight, Filter, FilterX, MapPin, Briefcase, Bookmark, X, Check, Handshake, Heart, Globe, Plus } from 'lucide-react';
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
  onToggle 
}) {
  const [showFilterPanel, setShowFilterPanel] = useState(false);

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
      filters.continent ||
      filters.location || 
      filters.career || 
      filters.tripContext ||
      (filters.includeTags && filters.includeTags.length > 0) ||
      (filters.excludeTags && filters.excludeTags.length > 0)
    );
  }, [filters]);

  const handleResetFilters = () => {
    setFilters({
      search: '',
      isCareerCollaborator: 0,
      isLifelongFriend: 0,
      continent: '',
      location: '',
      career: '',
      tripContext: '',
      includeTags: [],
      excludeTags: []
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

  const toggleTag = (tag) => {
    setFilters(prev => {
      const isIncluded = prev.includeTags?.includes(tag);
      const isExcluded = prev.excludeTags?.includes(tag);

      if (!isIncluded && !isExcluded) {
        // Current: None -> Next: Include
        return { ...prev, includeTags: [...(prev.includeTags || []), tag] };
      } else if (isIncluded) {
        // Current: Include -> Next: Exclude
        return { 
          ...prev, 
          includeTags: prev.includeTags.filter(t => t !== tag),
          excludeTags: [...(prev.excludeTags || []), tag]
        };
      } else {
        // Current: Exclude -> Next: None
        return { 
          ...prev, 
          excludeTags: prev.excludeTags.filter(t => t !== tag)
        };
      }
    });
  };

  const getFilterStyle = (state, type = 'tag') => {
    if (state === 1) return { // Include
      background: 'rgba(34, 197, 94, 0.2)',
      color: '#4ADE80',
      borderColor: '#22C55E'
    };
    if (state === -1) return { // Exclude
      background: 'rgba(239, 68, 68, 0.2)',
      color: '#F87171',
      borderColor: '#EF4444'
    };
    return { // Ignore
      background: 'transparent',
      color: 'var(--text-muted)',
      borderColor: 'rgba(255,255,255,0.15)'
    };
  };

  return (
    <div className={`sidebar glass-panel ${!isOpen ? 'collapsed' : ''}`}>
      <button className="sidebar-toggle" onClick={onToggle}>
        {isOpen ? <ChevronLeft size={20} /> : <ChevronRight size={20} />}
      </button>

      {isOpen && (
        <>
          <div className="sidebar-header" style={{ marginBottom: '1rem' }}>
            <h1 style={{ fontSize: '1.8rem' }}>Connections</h1>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem' }}>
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
                background: showFilterPanel ? 'var(--primary)' : 'rgba(255,255,255,0.05)', 
                borderColor: showFilterPanel ? 'var(--primary)' : 'rgba(255,255,255,0.1)',
                width: '40px',
                height: '40px',
                borderRadius: '8px',
                color: isAnyFilterActive ? '#818CF8' : 'white'
              }}
            >
              <Filter size={18} />
            </button>
          </div>

          {/* Expandable Filter Panel */}
          {showFilterPanel && (
            <div className="glass-panel" style={{ padding: '12px', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px', marginBottom: '1rem', background: 'rgba(0,0,0,0.3)', display: 'flex', flexDirection: 'column', gap: '10px', animation: 'modal-fade-in 0.2s ease' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.05)', paddingBottom: '6px' }}>
                <span style={{ fontSize: '0.8rem', fontWeight: '600', textTransform: 'uppercase', letterSpacing: '0.05em', color: 'var(--text-muted)' }}>Filters</span>
                <button onClick={() => setShowFilterPanel(false)} style={{ background: 'none', border: 'none', color: 'var(--text-muted)', cursor: 'pointer' }}><X size={14} /></button>
              </div>

              {/* Tag/Relationship Pills */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Relationship</label>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <button 
                    onClick={() => toggleRelationship('isCareerCollaborator')}
                    style={{ 
                      fontSize: '0.7rem', 
                      padding: '4px 8px', 
                      borderRadius: '12px', 
                      cursor: 'pointer',
                      border: '1px solid',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      ...getFilterStyle(filters.isCareerCollaborator)
                    }}
                  >
                    {filters.isCareerCollaborator === 1 && <Plus size={10} />}
                    {filters.isCareerCollaborator === -1 && <X size={10} />}
                    Career Collab
                  </button>
                  <button 
                    onClick={() => toggleRelationship('isLifelongFriend')}
                    style={{ 
                      fontSize: '0.7rem', 
                      padding: '4px 8px', 
                      borderRadius: '12px', 
                      cursor: 'pointer',
                      border: '1px solid',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      ...getFilterStyle(filters.isLifelongFriend)
                    }}
                  >
                    {filters.isLifelongFriend === 1 && <Plus size={10} />}
                    {filters.isLifelongFriend === -1 && <X size={10} />}
                    Lifelong Friend
                  </button>
                </div>
              </div>

              {/* Tags Filter */}
              {uniqueTags.length > 0 && (
                <div>
                  <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'block', marginBottom: '6px' }}>Tags</label>
                  <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                    {uniqueTags.map(tag => {
                      const state = filters.includeTags?.includes(tag) ? 1 : (filters.excludeTags?.includes(tag) ? -1 : 0);
                      return (
                        <button 
                          key={tag}
                          onClick={() => toggleTag(tag)}
                          style={{ 
                            fontSize: '0.65rem', 
                            padding: '3px 8px', 
                            borderRadius: '10px', 
                            cursor: 'pointer',
                            border: '1px solid',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px',
                            ...getFilterStyle(state)
                          }}
                        >
                          {state === 1 && <Plus size={10} />}
                          {state === -1 && <X size={10} />}
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Continent Select Dropdown */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <Globe size={12} /> Continent
                </label>
                <select 
                  className="input-field" 
                  style={{ padding: '6px 10px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)' }}
                  value={filters.continent}
                  onChange={(e) => setFilters(prev => ({ ...prev, continent: e.target.value }))}
                >
                  <option value="">All Continents</option>
                  {CONTINENTS.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              {/* Location Select Dropdown */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <MapPin size={12} /> Location
                </label>
                <select 
                  className="input-field" 
                  style={{ padding: '6px 10px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)' }}
                  value={filters.location}
                  onChange={(e) => setFilters(prev => ({ ...prev, location: e.target.value }))}
                >
                  <option value="">All Locations</option>
                  {uniqueLocations.map(loc => (
                    <option key={loc} value={loc}>{loc}</option>
                  ))}
                </select>
              </div>

              {/* Career Select Dropdown */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <Briefcase size={12} /> Career
                </label>
                <select 
                  className="input-field" 
                  style={{ padding: '6px 10px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)' }}
                  value={filters.career}
                  onChange={(e) => setFilters(prev => ({ ...prev, career: e.target.value }))}
                >
                  <option value="">All Careers</option>
                  {uniqueCareers.map(car => (
                    <option key={car} value={car}>{car}</option>
                  ))}
                </select>
              </div>

              {/* Trip Select Dropdown */}
              <div>
                <label style={{ fontSize: '0.75rem', fontWeight: '500', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '4px', marginBottom: '4px' }}>
                  <Bookmark size={12} /> Trip / Life Chapter
                </label>
                <select 
                  className="input-field" 
                  style={{ padding: '6px 10px', fontSize: '0.8rem', background: 'rgba(0,0,0,0.3)' }}
                  value={filters.tripContext}
                  onChange={(e) => setFilters(prev => ({ ...prev, tripContext: e.target.value }))}
                >
                  <option value="">All Trips</option>
                  {uniqueTrips.map(tr => (
                    <option key={tr} value={tr}>{tr}</option>
                  ))}
                </select>
              </div>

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
                        <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                          {person.tags.slice(0, 3).map(tag => (
                            <span key={tag} style={{ fontSize: '0.6rem', padding: '1px 5px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--text-muted)', border: '1px solid rgba(255,255,255,0.05)' }}>
                              {tag}
                            </span>
                          ))}
                          {person.tags.length > 3 && <span style={{ fontSize: '0.6rem', color: 'var(--text-muted)' }}>+{person.tags.length - 3}</span>}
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
