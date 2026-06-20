import React, { useState, useCallback, useMemo } from 'react';
import { X, Briefcase, MapPin, Heart, Target, GraduationCap, Quote, Edit2, Check, Trash2, Info, MessageSquare, Handshake, Globe, Home, Save, Loader2, Bookmark } from 'lucide-react';
import LocationSearch from './LocationSearch';
import CategoryTagPicker from './CategoryTagPicker';

export default function ProfileModal({ person, onClose, onUpdate, onDelete, connections = [], onRenameOption, onDeleteOption }) {
  const [localPerson, setLocalPerson] = useState(null);
  const [prevPerson, setPrevPerson] = useState(null);
  const [isSaving, setIsSaving] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeLocationField, setActiveLocationField] = useState(null); // 'residence' | 'origin' | null

  if (person !== prevPerson) {
    setPrevPerson(person);
    setLocalPerson(person ? { ...person } : null);
  }

  const triggerUpdate = useCallback((updatedData) => {
    setIsSaving(true);
    onUpdate(updatedData);
    setTimeout(() => setIsSaving(false), 800);
  }, [onUpdate]);

  // Extract unique options for TagPickers
  const uniqueCareers = useMemo(() => Array.from(new Set(connections.map(c => c.career).filter(Boolean))), [connections]);
  const uniqueTrips = useMemo(() => Array.from(new Set(connections.map(c => c.tripContext).filter(Boolean))), [connections]);
  const uniqueLocations = useMemo(() => Array.from(new Set(connections.flatMap(c => [c.residence, c.origin]).filter(Boolean))), [connections]);
  const allUniqueTags = useMemo(() => {
    const tags = new Set();
    connections.forEach(c => (c.tags || []).forEach(t => tags.add(t)));
    return Array.from(tags).sort();
  }, [connections]);

  if (!person || !localPerson) return null;

  const handleChange = (e) => {
    const { name, value } = e.target;
    setLocalPerson(prev => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    const { name } = e.target;
    if (localPerson[name] !== person[name]) {
      triggerUpdate(localPerson);
    }
  };

  const handleLocationChange = (loc, field) => {
    const updated = { 
      ...localPerson, 
      [field]: loc.name,
      ...(field === 'residence' ? { lat: loc.lat, lng: loc.lng } : {})
    };
    setLocalPerson(updated);
    triggerUpdate(updated);
    setActiveLocationField(null);
  };

  const handleToggleBadge = (field) => {
    const updated = { ...localPerson, [field]: !localPerson[field] };
    setLocalPerson(updated);
    triggerUpdate(updated);
  };

  const handleRemoveTag = (tagToRemove) => {
    const updated = { 
      ...localPerson, 
      tags: (localPerson.tags || []).filter(t => t !== tagToRemove) 
    };
    setLocalPerson(updated);
    triggerUpdate(updated);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" style={{ maxWidth: '650px', padding: '24px' }} onClick={(e) => e.stopPropagation()}>
        {/* Top Header Actions */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', flex: 1, marginRight: '20px' }}>
            <BadgeButton 
                active={localPerson.isCareerCollaborator} 
                onClick={() => handleToggleBadge('isCareerCollaborator')}
                icon={<Handshake size={14} />}
                color="#FBBF24"
                label="Career Collab"
            />
            <BadgeButton 
                active={localPerson.isLifelongFriend} 
                onClick={() => handleToggleBadge('isLifelongFriend')}
                icon={<Heart size={14} />}
                color="#F87171"
                label="Lifelong Friend"
            />
            
            {(localPerson.tags || []).map(tag => (
                <div 
                    key={tag} 
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        padding: '6px 12px',
                        borderRadius: '20px',
                        border: '1px solid rgba(129, 140, 248, 0.4)',
                        background: 'rgba(129, 140, 248, 0.1)',
                        color: '#818CF8',
                        fontSize: '0.75rem',
                        fontWeight: '600'
                    }}
                >
                    <Bookmark size={12} />
                    <span>{tag}</span>
                    <X 
                        size={12} 
                        style={{ cursor: 'pointer', opacity: 0.7 }} 
                        onClick={(e) => { e.stopPropagation(); handleRemoveTag(tag); }} 
                    />
                </div>
            ))}

            <div style={{ position: 'relative' }}>
                <CategoryTagPicker 
                    category="tags"
                    options={allUniqueTags}
                    value=""
                    onChange={(val) => {
                        if (!val) return;
                        const currentTags = localPerson.tags || [];
                        if (!currentTags.includes(val)) {
                            const updated = { ...localPerson, tags: [...currentTags, val] };
                            setLocalPerson(updated);
                            triggerUpdate(updated);
                        }
                    }}
                    onRename={onRenameOption}
                    onDelete={onDeleteOption}
                    placeholder="+ New Tag"
                />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
            {isSaving && <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', fontSize: '0.7rem', fontWeight: 600 }}>
                <Loader2 size={12} className="spinning" /> SAVING
            </div>}
            <button className="btn-icon" onClick={() => setShowDeleteConfirm(true)} title="Delete Connection" style={{ opacity: 0.5 }}>
              <Trash2 size={18} />
            </button>
            <button className="btn-icon" onClick={onClose} title="Close">
              <X size={22} />
            </button>
          </div>
        </div>

        {/* Profile Hero */}
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center', marginBottom: '2rem' }}>
          <img 
            src={localPerson.avatar || `https://ui-avatars.com/api/?name=${localPerson.name}&background=random&color=fff&size=128`} 
            alt={localPerson.name} 
            style={{ width: '80px', height: '80px', borderRadius: '50%', border: '3px solid rgba(255,255,255,0.1)', objectFit: 'cover' }}
          />
          <div style={{ flex: 1 }}>
             <div style={{ display: 'flex', alignItems: 'baseline', gap: '10px' }}>
                <input 
                    name="name"
                    value={localPerson.name || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="live-input-header"
                    placeholder="Name"
                    style={{ fontSize: '1.8rem', fontWeight: '700', width: 'auto', flex: '0 1 auto' }}
                />
                <input 
                    name="age"
                    value={localPerson.age || ''}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    className="live-input-header"
                    placeholder="Age"
                    style={{ fontSize: '1.2rem', opacity: 0.5, width: '40px' }}
                />
             </div>
             <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--primary)', marginTop: '2px', width: '100%' }}>
                <Briefcase size={14} />
                <CategoryTagPicker 
                  category="career"
                  options={uniqueCareers}
                  value={localPerson.career}
                  onChange={(val) => {
                    const updated = { ...localPerson, career: val };
                    setLocalPerson(updated);
                    triggerUpdate(updated);
                  }}
                  onRename={onRenameOption}
                  onDelete={onDeleteOption}
                  placeholder="Career / Role"
                />
             </div>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '2rem' }}>
          {/* Left Column: Locations & Big Text */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <section style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                <div className="location-item">
                    <div className="location-label"><MapPin size={14} /> CURRENTLY IN</div>
                    <CategoryTagPicker 
                      category="location"
                      options={uniqueLocations}
                      value={localPerson.residence}
                      onChange={(val) => {
                        if (!val) {
                          const updated = { ...localPerson, residence: '', lat: 0, lng: 0 };
                          setLocalPerson(updated);
                          triggerUpdate(updated);
                          return;
                        }
                        const existing = connections.find(c => (c.residence === val || c.origin === val) && c.lat);
                        const updated = { 
                          ...localPerson, 
                          residence: val,
                          ...(existing ? { lat: existing.lat, lng: existing.lng } : {})
                        };
                        setLocalPerson(updated);
                        triggerUpdate(updated);
                        if (!existing) setActiveLocationField('residence');
                        else setActiveLocationField(null);
                      }}
                      onRename={onRenameOption}
                      onDelete={onDeleteOption}
                    />
                    {activeLocationField === 'residence' && (
                        <div style={{ marginTop: '4px' }}>
                          <LocationSearch placeholder="Search for new location..." value="" onChange={(loc) => handleLocationChange(loc, 'residence')} />
                        </div>
                    )}
                </div>
                <div className="location-item">
                    <div className="location-label"><Home size={14} /> ORIGINALLY FROM</div>
                    <CategoryTagPicker 
                      category="location"
                      options={uniqueLocations}
                      value={localPerson.origin}
                      onChange={(val) => {
                        const updated = { ...localPerson, origin: val };
                        setLocalPerson(updated);
                        triggerUpdate(updated);
                        const existing = connections.find(c => (c.residence === val || c.origin === val) && c.lat);
                        if (!existing && val) setActiveLocationField('origin');
                        else setActiveLocationField(null);
                      }}
                      onRename={onRenameOption}
                      onDelete={onDeleteOption}
                    />
                    {activeLocationField === 'origin' && (
                        <div style={{ marginTop: '4px' }}>
                          <LocationSearch placeholder="Search for new location..." value="" onChange={(loc) => handleLocationChange(loc, 'origin')} />
                        </div>
                    )}
                </div>
            </section>

            <ExpandingLiveText 
                label="Core Memory" 
                name="coreMemory" 
                icon={<Quote size={14} />}
                value={localPerson.coreMemory} 
                onChange={handleChange} 
                onBlur={handleBlur}
                isQuote 
            />
            <ExpandingLiveText 
                label="Notes" 
                name="notes" 
                icon={<Info size={14} />}
                value={localPerson.notes} 
                onChange={handleChange} 
                onBlur={handleBlur}
            />
          </div>

          {/* Right Column: Grid Details */}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '1rem' }}>
            <DetailItemLive 
                icon={<MessageSquare size={16} />} 
                label="Contact" 
                name="socials"
                value={localPerson.socials}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="IG, WhatsApp, Email..."
            />
            <DetailItemLive 
                icon={<Heart size={16} />} 
                label="Hobbies" 
                name="hobbies"
                value={localPerson.hobbies}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="What they love doing..."
            />
            <DetailItemLive 
                icon={<Bookmark size={16} />} 
                label="Trip / Context" 
                name="tripContext"
                value={localPerson.tripContext}
                isPicker
                picker={
                  <CategoryTagPicker 
                    category="trip"
                    options={uniqueTrips}
                    value={localPerson.tripContext}
                    onChange={(val) => {
                      const updated = { ...localPerson, tripContext: val };
                      setLocalPerson(updated);
                      triggerUpdate(updated);
                    }}
                    onRename={onRenameOption}
                    onDelete={onDeleteOption}
                  />
                }
            />
            <DetailItemLive 
                icon={<Target size={16} />} 
                label="Superpower" 
                name="superpower"
                value={localPerson.superpower}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="How they can help..."
            />
            <DetailItemLive 
                icon={<GraduationCap size={16} />} 
                label="Learnt" 
                name="learnt"
                value={localPerson.learnt}
                onChange={handleChange}
                onBlur={handleBlur}
                placeholder="What they taught you..."
            />
          </div>
        </div>

        {/* Delete Confirmation Overlay */}
        {showDeleteConfirm && (
            <div className="delete-confirm-overlay">
                <div className="glass-panel" style={{ padding: '24px', textAlign: 'center', border: '1px solid rgba(239, 68, 68, 0.3)' }}>
                    <h3 style={{ color: '#EF4444', marginBottom: '8px' }}>Delete {localPerson.name}?</h3>
                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '20px' }}>This action cannot be undone.</p>
                    <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
                        <button className="btn" style={{ background: '#EF4444', color: 'white' }} onClick={() => onDelete(localPerson.id)}>Yes, Delete</button>
                        <button className="btn" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                    </div>
                </div>
            </div>
        )}
      </div>

      <style>{`
        .live-input-header {
            background: transparent;
            border: none;
            color: white;
            padding: 2px 4px;
            border-radius: 4px;
            transition: all 0.2s;
            outline: none;
            border-bottom: 2px solid transparent;
        }
        .live-input-header:hover, .live-input-header:focus {
            background: rgba(255,255,255,0.05);
            border-bottom-color: var(--primary);
        }
        .live-input-sub {
            background: transparent;
            border: none;
            color: inherit;
            padding: 1px 4px;
            border-radius: 4px;
            width: 100%;
            outline: none;
        }
        .live-input-sub:hover, .live-input-sub:focus {
            background: rgba(255,255,255,0.05);
        }
        .location-item {
            display: flex;
            flex-direction: column;
            gap: 4px;
        }
        .location-label {
            font-size: 0.6rem;
            color: var(--text-muted);
            letter-spacing: 0.05em;
            display: flex;
            align-items: center;
            gap: 4px;
        }
        .location-value {
            font-size: 0.9rem;
            font-weight: 500;
            cursor: pointer;
            padding: 6px 10px;
            background: rgba(255,255,255,0.03);
            border-radius: 8px;
            transition: all 0.2s;
            border: 1px solid transparent;
        }
        .location-value:hover {
            background: rgba(255,255,255,0.07);
            border-color: rgba(255,255,255,0.1);
        }
        .location-continent {
            opacity: 0.5;
            font-weight: 400;
            margin-left: 6px;
            font-size: 0.8rem;
        }
        .delete-confirm-overlay {
            position: absolute;
            inset: 0;
            background: rgba(0,0,0,0.7);
            backdrop-filter: blur(4px);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 1000;
            border-radius: 24px;
        }
      `}</style>
    </div>
  );
}

function BadgeButton({ active, onClick, icon, color, label }) {
    return (
        <button 
            onClick={onClick}
            style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '20px',
                border: `1px solid ${active ? color : 'rgba(255,255,255,0.1)'}`,
                background: active ? `${color}15` : 'transparent',
                color: active ? color : 'var(--text-muted)',
                cursor: 'pointer',
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                fontSize: '0.75rem',
                fontWeight: '600'
            }}
        >
            {icon}
            <span>{label}</span>
        </button>
    );
}

function DetailItemLive({ icon, label, name, value, onChange, onBlur, placeholder, isPicker, picker }) {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ 
            display: 'flex', 
            gap: '12px', 
            alignItems: 'center', 
            padding: '8px 12px', 
            borderRadius: '12px', 
            background: focused ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.02)',
            border: `1px solid ${focused ? 'rgba(255,255,255,0.15)' : 'transparent'}`,
            transition: 'all 0.2s',
            position: 'relative',
            zIndex: focused ? 10 : 1,
            transform: focused ? 'scale(1.02)' : 'scale(1)'
        }}>
            <div style={{ color: focused ? 'var(--primary)' : 'var(--text-muted)', transition: 'color 0.2s' }}>{icon}</div>
            <div style={{ flex: 1 }}>
                <div style={{ fontSize: '0.55rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{label}</div>
                {isPicker ? (
                  picker
                ) : (
                  <input 
                      name={name}
                      value={value || ''}
                      onChange={onChange}
                      onBlur={onBlur}
                      onFocus={() => setFocused(true)}
                      onBlurCapture={() => setFocused(false)}
                      placeholder={placeholder}
                      style={{
                          background: 'transparent',
                          border: 'none',
                          color: 'white',
                          width: '100%',
                          fontSize: '0.85rem',
                          fontWeight: '500',
                          outline: 'none',
                          padding: '2px 0'
                      }}
                  />
                )}
            </div>
        </div>
    );
}

function ExpandingLiveText({ icon, label, name, value, onChange, onBlur, isQuote }) {
    const [focused, setFocused] = useState(false);
    return (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', position: 'relative', zIndex: focused ? 20 : 1 }}>
            <div style={{ fontSize: '0.6rem', color: 'var(--text-muted)', letterSpacing: '0.05em', display: 'flex', alignItems: 'center', gap: '6px', textTransform: 'uppercase' }}>
                {icon} {label}
            </div>
            <textarea 
                name={name}
                value={value || ''}
                onChange={onChange}
                onBlur={(e) => { setFocused(false); onBlur(e); }}
                onFocus={() => setFocused(true)}
                rows={focused ? 5 : 2}
                style={{
                    background: focused ? 'rgba(10,10,15,0.95)' : isQuote ? 'rgba(56, 189, 248, 0.04)' : 'rgba(255,255,255,0.03)',
                    border: `1px solid ${focused ? 'var(--primary)' : isQuote ? 'rgba(56, 189, 248, 0.2)' : 'transparent'}`,
                    borderLeft: isQuote ? `3px solid #38bdf8` : focused ? `1px solid var(--primary)` : 'none',
                    borderRadius: '12px',
                    padding: '12px',
                    color: 'white',
                    fontSize: '0.85rem',
                    lineHeight: '1.5',
                    outline: 'none',
                    resize: 'none',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    fontStyle: isQuote ? 'italic' : 'normal',
                    width: '100%',
                    transform: focused ? 'scale(1.02)' : 'scale(1)',
                    boxShadow: focused ? '0 10px 30px rgba(0,0,0,0.5)' : 'none'
                }}
            />
        </div>
    );
}