import React, { useState, useEffect } from 'react';
import { X, Briefcase, MapPin, Heart, Target, GraduationCap, Quote, Edit2, Check, Trash2, Info, MessageSquare, Handshake, Globe } from 'lucide-react';
import LocationSearch from './LocationSearch';

const CONTINENTS = ['Africa', 'Antarctica', 'Asia', 'Europe', 'North America', 'Oceania', 'South America'];

export default function ProfileModal({ person, onClose, onUpdate, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPerson, setEditedPerson] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  // Sync state whenever active person changes
  React.useEffect(() => {
    if (person) {
      setEditedPerson({ ...person });
      setIsEditing(false);
    }
  }, [person]);

  if (!person || !editedPerson) return null;

  const handleSave = () => {
    onUpdate(editedPerson);
    setIsEditing(false);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setEditedPerson(prev => ({ ...prev, [name]: value }));
  };

  const handleLocationChange = (loc) => {
    setEditedPerson(prev => ({ 
      ...prev, 
      residence: loc.name,
      lat: loc.lat,
      lng: loc.lng
    }));
  };

  const handleDelete = () => {
    onDelete(person.id);
  };

  const handleToggleCollaborator = () => {
    const updated = { ...person, isCareerCollaborator: !person.isCareerCollaborator };
    onUpdate(updated);
  };

  const handleToggleLifelongFriend = () => {
    const updated = { ...person, isLifelongFriend: !person.isLifelongFriend };
    onUpdate(updated);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        {/* Top action buttons */}
        <div style={{ position: 'absolute', top: '1rem', left: '1rem', display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={handleToggleCollaborator}
            title={person.isCareerCollaborator ? 'Remove Career Collaborator' : 'Mark as Career Collaborator'}
            style={{ 
              background: person.isCareerCollaborator ? 'rgba(251, 191, 36, 0.15)' : 'rgba(255,255,255,0.05)',
              border: person.isCareerCollaborator ? '1px solid rgba(251, 191, 36, 0.4)' : '1px solid rgba(255,255,255,0.1)',
              color: person.isCareerCollaborator ? '#FBBF24' : 'var(--text-muted)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: person.isCareerCollaborator ? 'scale(1.1)' : 'scale(1)',
              boxShadow: person.isCareerCollaborator ? '0 0 16px rgba(251, 191, 36, 0.25)' : 'none'
            }}
          >
            <Handshake size={18} />
          </button>
          <button 
            onClick={handleToggleLifelongFriend}
            title={person.isLifelongFriend ? 'Remove Lifelong Friend' : 'Mark as Lifelong Friend'}
            style={{ 
              background: person.isLifelongFriend ? 'rgba(239, 68, 68, 0.15)' : 'rgba(255,255,255,0.05)',
              border: person.isLifelongFriend ? '1px solid rgba(239, 68, 68, 0.4)' : '1px solid rgba(255,255,255,0.1)',
              color: person.isLifelongFriend ? '#F87171' : 'var(--text-muted)',
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              cursor: 'pointer',
              transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
              transform: person.isLifelongFriend ? 'scale(1.1)' : 'scale(1)',
              boxShadow: person.isLifelongFriend ? '0 0 16px rgba(239, 68, 68, 0.25)' : 'none'
            }}
          >
            <Heart size={18} />
          </button>
        </div>
        <div style={{ position: 'absolute', top: '1rem', right: '1rem', display: 'flex', gap: '0.5rem' }}>
          {!isEditing ? (
            <button className="btn-icon" onClick={() => setIsEditing(true)} title="Edit Profile">
              <Edit2 size={18} />
            </button>
          ) : (
            <button className="btn-icon" style={{ background: 'var(--primary)' }} onClick={handleSave} title="Save Changes">
              <Check size={18} />
            </button>
          )}
          <button className="btn-icon" onClick={onClose}>
            <X size={24} />
          </button>
        </div>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <img 
            src={person.avatar || `https://ui-avatars.com/api/?name=${person.name}&background=random&color=fff&size=128`} 
            alt={person.name} 
            style={{ width: '100px', height: '100px', borderRadius: '50%', marginBottom: '1rem', border: '4px solid rgba(255,255,255,0.1)' }}
          />
          {isEditing ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', alignItems: 'center' }}>
              <input 
                name="name"
                className="input-field" 
                value={editedPerson.name} 
                onChange={handleChange}
                placeholder="Name"
                style={{ textAlign: 'center', fontWeight: 'bold', fontSize: '1.2rem' }}
              />
              <input 
                name="age"
                className="input-field" 
                value={editedPerson.age} 
                onChange={handleChange}
                placeholder="Age"
                style={{ textAlign: 'center', maxWidth: '80px' }}
              />
              <input 
                name="career"
                className="input-field" 
                value={editedPerson.career} 
                onChange={handleChange}
                placeholder="Career"
                style={{ textAlign: 'center', color: 'var(--primary)' }}
              />
            </div>
          ) : (
            <>
              <h2>{person.name} {person.age ? `(${person.age})` : ''}</h2>
              <p style={{ color: 'var(--primary)', fontWeight: '500', marginBottom: '4px' }}>{person.career || 'Adventurer'}</p>
              <div style={{ display: 'flex', gap: '6px', justifyContent: 'center', marginTop: '6px', flexWrap: 'wrap' }}>
                {person.isCareerCollaborator && (
                  <span style={{ fontSize: '0.7rem', fontWeight: '600', padding: '3px 10px', borderRadius: '12px', background: 'rgba(251, 191, 36, 0.12)', color: '#FBBF24', border: '1px solid rgba(251, 191, 36, 0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Handshake size={11} /> Career Collaborator
                  </span>
                )}
                {person.isLifelongFriend && (
                  <span style={{ fontSize: '0.7rem', fontWeight: '600', padding: '3px 10px', borderRadius: '12px', background: 'rgba(239, 68, 68, 0.12)', color: '#F87171', border: '1px solid rgba(239, 68, 68, 0.3)', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                    <Heart size={11} /> Lifelong Friend
                  </span>
                )}
              </div>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <DetailItem 
            icon={<MapPin size={18} />} 
            label="Home (Marker)" 
            value={person.residence} 
            isEditing={isEditing}
            name="residence"
            type="location"
            editedValue={editedPerson.residence}
            onChange={handleLocationChange}
          />
          <DetailItem 
            icon={<Globe size={18} />} 
            label="Continent" 
            value={person.continent} 
            isEditing={isEditing}
            name="continent"
            type="select"
            options={CONTINENTS}
            editedValue={editedPerson.continent}
            onChange={handleChange}
          />
          <DetailItem 
            icon={<MapPin size={18} />} 
            label="Origin" 
            value={person.origin} 
            isEditing={isEditing}
            name="origin"
            editedValue={editedPerson.origin}
            onChange={handleChange}
          />
          <DetailItem 
            icon={<Heart size={18} />} 
            label="Hobbies" 
            value={person.hobbies} 
            isEditing={isEditing}
            name="hobbies"
            editedValue={editedPerson.hobbies}
            onChange={handleChange}
          />
          <DetailItem 
            icon={<MessageSquare size={18} />} 
            label="Contact / Socials" 
            value={person.socials} 
            isEditing={isEditing}
            name="socials"
            editedValue={editedPerson.socials}
            onChange={handleChange}
          />
          <DetailItem 
            icon={<GraduationCap size={18} />} 
            label="Learnt" 
            value={person.learnt} 
            isEditing={isEditing}
            name="learnt"
            editedValue={editedPerson.learnt}
            onChange={handleChange}
          />
        </div>

        <div className="info-section" style={{ marginBottom: '1rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><Target size={16} /> Superpower</h4>
          {isEditing ? (
            <textarea 
              name="superpower"
              className="input-field" 
              value={editedPerson.superpower} 
              onChange={handleChange}
              rows={2}
            />
          ) : (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{person.superpower || 'Not discovered yet.'}</p>
          )}
        </div>

        <div className="info-section" style={{ marginBottom: '1rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><Heart size={16} /> Misc Details</h4>
          {isEditing ? (
            <textarea 
              name="otherInfo"
              className="input-field" 
              value={editedPerson.otherInfo} 
              onChange={handleChange}
              rows={2}
            />
          ) : (
            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)' }}>{person.otherInfo || 'No additional details.'}</p>
          )}
        </div>

        <div className="info-section">
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><Quote size={16} /> Core Memory</h4>
          {isEditing ? (
            <textarea 
              name="coreMemory"
              className="input-field" 
              value={editedPerson.coreMemory} 
              onChange={handleChange}
              rows={3}
            />
          ) : (
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', fontStyle: 'italic' }}>
              <p style={{ fontSize: '0.9rem' }}>{person.coreMemory || 'No core memory shared yet.'}</p>
            </div>
          )}
        </div>

        {(person.notes || isEditing) && (
        <div className="info-section" style={{ marginTop: '1rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><Info size={16} /> Notes</h4>
          {isEditing ? (
            <textarea 
              name="notes"
              className="input-field" 
              value={editedPerson.notes || ''} 
              onChange={handleChange}
              rows={3}
            />
          ) : (
            <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px' }}>
              <p style={{ fontSize: '0.9rem', whiteSpace: 'pre-wrap' }}>{person.notes}</p>
            </div>
          )}
        </div>
        )}

        {(person.rawExcerpt || isEditing) && (
        <div className="info-section" style={{ marginTop: '1rem' }}>
          <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><MessageSquare size={16} /> Raw Excerpt</h4>
          {isEditing ? (
            <textarea 
              name="rawExcerpt"
              className="input-field" 
              value={editedPerson.rawExcerpt || ''} 
              onChange={handleChange}
              rows={4}
            />
          ) : (
            <div style={{ background: 'rgba(59, 130, 246, 0.1)', borderLeft: '4px solid #3B82F6', padding: '1rem', borderRadius: '0 12px 12px 0', fontStyle: 'italic' }}>
              <p style={{ fontSize: '0.85rem', color: '#93C5FD', whiteSpace: 'pre-wrap' }}>"{person.rawExcerpt}"</p>
            </div>
          )}
        </div>
        )}

        {isEditing && (
          <div style={{ marginTop: '2rem', paddingTop: '1rem', borderTop: '1px solid rgba(255,255,255,0.1)', display: 'flex', justifyContent: 'center' }}>
            {!showDeleteConfirm ? (
              <button 
                className="btn" 
                style={{ background: 'rgba(239, 68, 68, 0.1)', color: '#EF4444', border: '1px solid rgba(239, 68, 68, 0.2)' }}
                onClick={() => setShowDeleteConfirm(true)}
              >
                <Trash2 size={16} /> Delete Connection
              </button>
            ) : (
              <div style={{ textAlign: 'center' }}>
                <p style={{ fontSize: '0.8rem', marginBottom: '8px', color: '#EF4444' }}>Are you absolutely sure?</p>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button className="btn" style={{ background: '#EF4444', color: 'white' }} onClick={handleDelete}>Yes, Delete</button>
                  <button className="btn" style={{ background: 'rgba(255,255,255,0.1)' }} onClick={() => setShowDeleteConfirm(false)}>Cancel</button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value, isEditing, name, type, editedValue, onChange, options }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '4px' }}>
        {icon} <span>{label}</span>
      </div>
      {isEditing ? (
        type === 'location' ? (
          <LocationSearch value={editedValue} onChange={onChange} />
        ) : type === 'select' ? (
          <select 
            name={name}
            className="input-field"
            value={editedValue || ''}
            onChange={onChange}
            style={{ fontSize: '0.85rem', padding: '6px 10px', width: '100%', appearance: 'none' }}
          >
            <option value="">Select...</option>
            {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
          </select>
        ) : (
          <input 
            name={name}
            className="input-field" 
            value={editedValue} 
            onChange={onChange}
            style={{ fontSize: '0.85rem', padding: '6px 10px' }}
          />
        )
      ) : (
        <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{value || 'Unknown'}</div>
      )}
    </div>
  );
}
