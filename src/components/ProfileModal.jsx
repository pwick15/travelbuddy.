import React, { useState } from 'react';
import { X, Briefcase, MapPin, Heart, Target, GraduationCap, Quote, Edit2, Check } from 'lucide-react';

export default function ProfileModal({ person, onClose, onUpdate }) {
  const [isEditing, setIsEditing] = useState(false);
  const [editedPerson, setEditedPerson] = useState(null);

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

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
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
              <p style={{ color: 'var(--primary)', fontWeight: '500' }}>{person.career || 'Adventurer'}</p>
            </>
          )}
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <DetailItem 
            icon={<MapPin size={18} />} 
            label="Home (Residence)" 
            value={person.residence} 
            isEditing={isEditing}
            name="residence"
            editedValue={editedPerson.residence}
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
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value, isEditing, name, editedValue, onChange }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '4px' }}>
        {icon} <span>{label}</span>
      </div>
      {isEditing ? (
        <input 
          name={name}
          className="input-field" 
          value={editedValue} 
          onChange={onChange}
          style={{ fontSize: '0.85rem', padding: '6px 10px' }}
        />
      ) : (
        <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{value || 'Unknown'}</div>
      )}
    </div>
  );
}
