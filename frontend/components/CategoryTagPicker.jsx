import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Search, Plus, X, Check, Bookmark, Briefcase, Globe, MapPin, Edit2, Trash2 } from 'lucide-react';

const CATEGORY_ICONS = {
  career: <Briefcase size={14} />,
  location: <MapPin size={14} />,
  continent: <Globe size={14} />,
  trip: <Bookmark size={14} />,
  tags: <Bookmark size={14} />
};

export default function CategoryTagPicker({ 
  category, 
  options = [], 
  value = '', 
  onChange, 
  onRename,
  onDelete,
  placeholder = 'Select or create...' 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const [editingOption, setEditingOption] = useState(null); // { oldVal, newVal }
  const [deletingOption, setDeletingOption] = useState(null);
  const wrapperRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target)) {
        setIsOpen(false);
        setEditingOption(null);
        setDeletingOption(null);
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
    if (editingOption || deletingOption) return;
    onChange(val);
    setIsOpen(false);
    setSearch('');
  };

  const startRename = (e, opt) => {
    e.stopPropagation();
    setEditingOption({ oldVal: opt, newVal: opt });
  };

  const confirmRename = (e) => {
    e.stopPropagation();
    if (editingOption && editingOption.newVal.trim() && editingOption.newVal !== editingOption.oldVal) {
      onRename?.(category, editingOption.oldVal, editingOption.newVal.trim());
    }
    setEditingOption(null);
  };

  const startDelete = (e, opt) => {
    e.stopPropagation();
    setDeletingOption(opt);
  };

  const confirmDelete = (e) => {
    e.stopPropagation();
    if (deletingOption) {
      onDelete?.(category, deletingOption);
      if (value === deletingOption) onChange('');
    }
    setDeletingOption(null);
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
          background: 'var(--hover-bg)',
          border: '1px solid var(--surface-border)',
          cursor: 'pointer',
          minHeight: '40px',
          transition: 'all 0.2s'
        }}
      >
        <span style={{ color: 'var(--primary)', display: 'flex' }}>
          {CATEGORY_ICONS[category] || <Bookmark size={14} />}
        </span>
        {value ? (
          <span style={{ fontSize: '0.9rem', fontWeight: '500', color: 'var(--text-main)', flex: 1 }}>{value}</span>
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
          boxShadow: 'var(--glass-shadow)',
          border: 'var(--glass-border)',
          background: 'var(--dropdown-bg)',
          backdropFilter: 'none',
          WebkitBackdropFilter: 'none'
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
                  color: value === opt ? 'var(--primary)' : 'var(--text-main)',
                  transition: 'all 0.1s',
                  position: 'relative'
                }}
                className="dropdown-item group"
              >
                {editingOption?.oldVal === opt ? (
                  <div style={{ display: 'flex', gap: '4px', width: '100%' }} onClick={e => e.stopPropagation()}>
                    <input 
                      autoFocus
                      className="input-field"
                      style={{ fontSize: '0.8rem', height: '28px', padding: '0 8px' }}
                      value={editingOption.newVal}
                      onChange={e => setEditingOption({ ...editingOption, newVal: e.target.value })}
                      onKeyDown={e => e.key === 'Enter' && confirmRename(e)}
                    />
                    <button className="btn-icon" style={{ padding: '4px' }} onClick={confirmRename}><Check size={14} /></button>
                  </div>
                ) : deletingOption === opt ? (
                  <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%', alignItems: 'center' }} onClick={e => e.stopPropagation()}>
                    <span style={{ color: '#EF4444', fontSize: '0.75rem' }}>Delete globally?</span>
                    <div style={{ display: 'flex', gap: '4px' }}>
                      <button className="btn-icon" style={{ padding: '4px', color: '#EF4444' }} onClick={confirmDelete}><Check size={14} /></button>
                      <button className="btn-icon" style={{ padding: '4px' }} onClick={() => setDeletingOption(null)}><X size={14} /></button>
                    </div>
                  </div>
                ) : (
                  <>
                    <span style={{ flex: 1 }}>{opt}</span>
                    <div className="item-actions" style={{ display: 'flex', gap: '8px', opacity: 0, transition: 'opacity 0.2s' }}>
                      <Edit2 size={12} className="hover-bright" onClick={(e) => startRename(e, opt)} />
                      <Trash2 size={12} className="hover-bright" onClick={(e) => startDelete(e, opt)} style={{ color: 'rgba(239, 68, 68, 0.6)' }} />
                      {value === opt && <Check size={14} />}
                    </div>
                  </>
                )}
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
                  borderTop: '1px solid var(--surface-border)',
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
          background: var(--hover-bg) !important;
        }
        .dropdown-item:hover .item-actions {
          opacity: 1 !important;
        }
        .hover-bright:hover {
          color: var(--text-main) !important;
        }
      `}</style>
    </div>
  );
}
