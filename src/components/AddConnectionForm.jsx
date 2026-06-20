import React, { useState, useMemo } from 'react';
import { Plus, User, MapPin, X, Briefcase, Phone, Info, Heart, Home, GraduationCap, Zap, AlertCircle, Bookmark, Quote, Handshake, MessageSquare, Globe } from 'lucide-react';
import LocationSearch from './LocationSearch';
import CategoryTagPicker from './CategoryTagPicker';
import './components.css';

export default function AddConnectionForm({ onAddConnection, onClose, connections = [], onRenameOption, onDeleteOption }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [origin, setOrigin] = useState('');
  const [residence, setResidence] = useState('');
  const [contactMethod, setContactMethod] = useState('');
  const [contactHandle, setContactHandle] = useState('');
  const [career, setCareer] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [otherInfo, setOtherInfo] = useState('');
  
  // New Fields
  const [tripContext, setTripContext] = useState('');
  const [superpower, setSuperpower] = useState('');
  const [currentChallenge, setCurrentChallenge] = useState('');
  const [learnt, setLearnt] = useState('');
  const [coreMemory, setCoreMemory] = useState('');
  const [notes, setNotes] = useState('');
  const [rawExcerpt, setRawExcerpt] = useState('');
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState('');
  const [isCareerCollaborator, setIsCareerCollaborator] = useState(false);
  const [isLifelongFriend, setIsLifelongFriend] = useState(false);
  const [coordinates, setCoordinates] = useState(null); // { lat, lng }

  // Extract unique options for TagPickers
  const uniqueCareers = useMemo(() => Array.from(new Set(connections.map(c => c.career).filter(Boolean))), [connections]);
  const uniqueTrips = useMemo(() => Array.from(new Set(connections.map(c => c.tripContext).filter(Boolean))), [connections]);
  const uniqueLocations = useMemo(() => Array.from(new Set(connections.flatMap(c => [c.residence, c.origin]).filter(Boolean))), [connections]);

  const handleAddTag = (e) => {
    if (e.key === 'Enter' && tagInput.trim()) {
      e.preventDefault();
      if (!tags.includes(tagInput.trim())) {
        setTags([...tags, tagInput.trim()]);
      }
      setTagInput('');
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter(t => t !== tagToRemove));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || (!residence && !origin)) return;
    onAddConnection({ 
      name, age, origin, residence, contactMethod, contactHandle, career, hobbies, otherInfo,
      tripContext, superpower, currentChallenge, learnt, coreMemory,
      notes, rawExcerpt, tags,
      isCareerCollaborator,
      isLifelongFriend,
      lat: coordinates?.lat,
      lng: coordinates?.lng
    });
    // Reset all
    setName(''); setAge(''); setOrigin(''); setResidence(''); setContactMethod(''); setContactHandle(''); setCareer(''); setHobbies(''); setOtherInfo('');
    setTripContext(''); setSuperpower(''); setCurrentChallenge(''); setLearnt(''); setCoreMemory('');
    setNotes(''); setRawExcerpt(''); setTags([]); setTagInput('');
    setIsCareerCollaborator(false);
    setIsLifelongFriend(false);
    setCoordinates(null);
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content scrollable">
        <button className="btn-icon close-btn" onClick={onClose}><X size={20} /></button>
        <h2>New Connection</h2>
        <p className="subtitle">Capture the essence of who you met.</p>

        <form onSubmit={handleSubmit} className="connection-form">
          <div className="form_section">
            <h3 className="section-title">Identity & Location</h3>
            <div className="form-group row">
              <div className="flex-1">
                <label className="form-label">Name</label>
                <div className="input-wrapper">
                  <User size={16} className="input-icon" />
                  <input type="text" className="input-field with-icon" placeholder="e.g. Maria" value={name} onChange={e => setName(e.target.value)} />
                </div>
              </div>
              <div style={{ width: '80px' }}>
                <label className="form-label">Age</label>
                <input type="number" className="input-field" placeholder="25" value={age} onChange={e => setAge(e.target.value)} />
              </div>
            </div>

            <div className="form-group row">
              <div className="flex-1">
                <label className="form-label">Profession / Career</label>
                <CategoryTagPicker 
                  category="career"
                  options={uniqueCareers}
                  value={career}
                  onChange={setCareer}
                  onRename={onRenameOption}
                  onDelete={onDeleteOption}
                  placeholder="e.g. Software Engineer"
                />
              </div>
            </div>

            <div className="form-group row">
              <div className="flex-1">
                <label className="form-label">From (Origin)</label>
                <CategoryTagPicker 
                  category="location"
                  options={uniqueLocations}
                  value={origin}
                  onChange={(val) => {
                    setOrigin(val);
                    const existing = connections.find(c => (c.residence === val || c.origin === val) && c.lat);
                    if (existing && !residence) {
                       // Optional: auto-fill residence if empty? Maybe not.
                    }
                  }}
                  onRename={onRenameOption}
                  onDelete={onDeleteOption}
                  placeholder="Select existing or search below..."
                />
                <div style={{ marginTop: '8px' }}>
                  <LocationSearch 
                    value="" 
                    placeholder="Search new location..."
                    onChange={(loc) => setOrigin(loc.name)} 
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Lives in (Marker location)</label>
              <CategoryTagPicker 
                category="location"
                options={uniqueLocations}
                value={residence}
                onChange={(val) => {
                  setResidence(val);
                  const existing = connections.find(c => (c.residence === val || c.origin === val) && c.lat);
                  if (existing) {
                    setCoordinates({ lat: existing.lat, lng: existing.lng });
                  }
                }}
                onRename={onRenameOption}
                onDelete={onDeleteOption}
                placeholder="Select existing or search below..."
              />
              <div style={{ marginTop: '8px' }}>
                <LocationSearch 
                  value="" 
                  placeholder="Search new location..."
                  onChange={(loc) => {
                    setResidence(loc.name);
                    setCoordinates({ lat: loc.lat, lng: loc.lng });
                  }} 
                />
              </div>
            </div>
            
            <div className="form-group">
                <label className="form-label">Trip / Life Chapter</label>
                <CategoryTagPicker 
                  category="trip"
                  options={uniqueTrips}
                  value={tripContext}
                  onChange={setTripContext}
                  onRename={onRenameOption}
                  onDelete={onDeleteOption}
                  placeholder="e.g. Euro Summer 2025"
                />
              </div>
          </div>

          <div className="form_section">
            <h3 className="section-title">The Connection</h3>
            <div className="form-group">
              <label className="form-label">Superpower (How they can help)</label>
              <div className="input-wrapper">
                <Zap size={16} className="input-icon" />
                <input type="text" className="input-field with-icon" placeholder="e.g. Local food expert" value={superpower} onChange={e => setSuperpower(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Their Challenge (How you can help)</label>
              <div className="input-wrapper">
                <AlertCircle size={16} className="input-icon" />
                <input type="text" className="input-field with-icon" placeholder="e.g. Moving to Berlin" value={currentChallenge} onChange={e => setCurrentChallenge(e.target.value)} />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">What I Learnt from Them</label>
              <div className="input-wrapper">
                <GraduationCap size={16} className="input-icon" />
                <input type="text" className="input-field with-icon" placeholder="e.g. About tea culture" value={learnt} onChange={e => setLearnt(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="form_section">
            <h3 className="section-title">Relationship Focus</h3>
            <div className="form-group" style={{ display: 'flex', gap: '10px' }}>
              <button
                type="button"
                onClick={() => setIsCareerCollaborator(!isCareerCollaborator)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  flex: 1,
                  border: isCareerCollaborator ? '1px solid rgba(251, 191, 36, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                  background: isCareerCollaborator ? 'rgba(251, 191, 36, 0.12)' : 'rgba(0,0,0,0.2)',
                  color: isCareerCollaborator ? '#FBBF24' : 'var(--text-muted)',
                  transition: 'all 0.25s ease',
                  fontFamily: 'inherit',
                  fontSize: '0.85rem',
                  fontWeight: '500'
                }}
              >
                <Handshake size={18} />
                <span>{isCareerCollaborator ? 'Career Collab ✓' : 'Career Collab'}</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLifelongFriend(!isLifelongFriend)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  padding: '10px 12px',
                  borderRadius: '12px',
                  cursor: 'pointer',
                  flex: 1,
                  border: isLifelongFriend ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255,255,255,0.1)',
                  background: isLifelongFriend ? 'rgba(239, 68, 68, 0.12)' : 'rgba(0,0,0,0.2)',
                  color: isLifelongFriend ? '#F87171' : 'var(--text-muted)',
                  transition: 'all 0.25s ease',
                  fontFamily: 'inherit',
                  fontSize: '0.85rem',
                  fontWeight: '500'
                }}
              >
                <Heart size={18} />
                <span>{isLifelongFriend ? 'Lifelong Friend ✓' : 'Lifelong Friend'}</span>
              </button>
            </div>
            
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label className="form-label">Custom Tags</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', alignItems: 'center' }}>
                <div className="input-wrapper" style={{ width: '150px' }}>
                  <Bookmark size={14} className="input-icon" />
                  <input 
                    type="text" 
                    className="input-field with-icon" 
                    placeholder="New Tag..." 
                    style={{ padding: '6px 12px 6px 32px', borderRadius: '20px', fontSize: '0.8rem' }}
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                  />
                </div>
                {tags.map(tag => (
                  <span 
                    key={tag} 
                    onClick={() => removeTag(tag)}
                    style={{
                      background: 'rgba(129, 140, 248, 0.15)',
                      color: '#818CF8',
                      padding: '6px 12px',
                      borderRadius: '20px',
                      fontSize: '0.75rem',
                      fontWeight: '600',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '6px',
                      border: '1px solid rgba(129, 140, 248, 0.3)'
                    }}
                  >
                    <Bookmark size={12} />
                    {tag} <X size={12} />
                  </span>
                ))}
              </div>
            </div>
          </div>

          <div className="form_section">
            <h3 className="section-title">Metadata</h3>
            <div className="form-group row">
                <div style={{ flex: '0.4' }}>
                    <label className="form-label">Contact Method</label>
                    <div className="input-wrapper">
                        <MessageSquare size={16} className="input-icon" />
                        <input type="text" className="input-field with-icon" placeholder="WhatsApp / IG..." value={contactMethod} onChange={e => setContactMethod(e.target.value)} />
                    </div>
                </div>
                <div style={{ flex: '0.6' }}>
                    <label className="form-label">Handle / Number</label>
                    <div className="input-wrapper">
                        <User size={16} className="input-icon" />
                        <input type="text" className="input-field with-icon" placeholder="@handle or +123..." value={contactHandle} onChange={e => setContactHandle(e.target.value)} />
                    </div>
                </div>
            </div>
            
            <div className="form-group row">
                <div className="flex-1">
                    <label className="form-label">Hobbies</label>
                    <div className="input-wrapper">
                        <Heart size={16} className="input-icon" />
                        <input type="text" className="input-field with-icon" placeholder="Surfing..." value={hobbies} onChange={e => setHobbies(e.target.value)} />
                    </div>
                </div>
            </div>
            
            <div className="form-group">
                <label className="form-label">Core Memory</label>
                <div className="input-wrapper">
                    <Quote size={16} className="input-icon" style={{ top: '12px' }} />
                    <textarea 
                        className="input-field with-icon" 
                        style={{ minHeight: '80px', paddingTop: '10px' }}
                        placeholder="Snippet of the interaction..." 
                        value={coreMemory} 
                        onChange={e => setCoreMemory(e.target.value)} 
                    />
                </div>
            </div>

            <div className="form-group">
                <label className="form-label">Notes (Ad-hoc info)</label>
                <div className="input-wrapper">
                    <Info size={16} className="input-icon" style={{ top: '12px' }} />
                    <textarea 
                        className="input-field with-icon" 
                        style={{ minHeight: '80px', paddingTop: '10px' }}
                        placeholder="Quirks, observations, random context..." 
                        value={notes} 
                        onChange={e => setNotes(e.target.value)} 
                    />
                </div>
            </div>

            <div className="form-group">
                <label className="form-label">Raw Excerpt</label>
                <div className="input-wrapper">
                    <Quote size={16} className="input-icon" style={{ top: '12px' }} />
                    <textarea 
                        className="input-field with-icon" 
                        style={{ minHeight: '80px', paddingTop: '10px' }}
                        placeholder="Raw message or text excerpt..." 
                        value={rawExcerpt} 
                        onChange={e => setRawExcerpt(e.target.value)} 
                    />
                </div>
            </div>
          </div>

          <button type="submit" className="btn submit-btn" disabled={!name || (!residence && !origin)}>
            <Plus size={18} />
            Add to Globe
          </button>
        </form>
      </div>
    </div>
  );
}
