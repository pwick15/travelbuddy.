import React from 'react';
import { X, Briefcase, MapPin, Heart, Target, GraduationCap, Quote } from 'lucide-react';

export default function ProfileModal({ person, onClose }) {
  if (!person) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" onClick={(e) => e.stopPropagation()}>
        <button className="close-modal" onClick={onClose}>
          <X size={24} />
        </button>

        <div style={{ textAlign: 'center', marginBottom: '1.5rem' }}>
          <img 
            src={person.avatar || `https://ui-avatars.com/api/?name=${person.name}&background=random&color=fff&size=128`} 
            alt={person.name} 
            style={{ width: '100px', height: '100px', borderRadius: '50%', marginBottom: '1rem', border: '4px solid rgba(255,255,255,0.1)' }}
          />
          <h2>{person.name} {person.age ? `(${person.age})` : ''}</h2>
          <p style={{ color: 'var(--primary)', fontWeight: '500' }}>{person.career || 'Adventurer'}</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1.5rem' }}>
          <DetailItem icon={<MapPin size={18} />} label="Residence" value={person.residence} />
          <DetailItem icon={<MapPin size={18} />} label="Origin" value={person.origin} />
          <DetailItem icon={<Heart size={18} />} label="Hobbies" value={person.hobbies} />
          <DetailItem icon={<GraduationCap size={18} />} label="Learnt" value={person.learnt} />
        </div>

        {person.superpower && (
          <div className="info-section">
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}><Target size={16} /> Superpower</h4>
            <p className="sidebar-text">{person.superpower}</p>
          </div>
        )}

        {person.coreMemory && (
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '1rem', borderRadius: '12px', marginTop: '1rem', fontStyle: 'italic', position: 'relative' }}>
            <Quote size={16} style={{ position: 'absolute', top: '-8px', left: '8px', opacity: 0.2 }} />
            <p style={{ fontSize: '0.9rem' }}>{person.coreMemory}</p>
          </div>
        )}
      </div>
    </div>
  );
}

function DetailItem({ icon, label, value }) {
  if (!value) return null;
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-muted)', fontSize: '0.75rem', marginBottom: '2px' }}>
        {icon} <span>{label}</span>
      </div>
      <div style={{ fontSize: '0.9rem', fontWeight: '500' }}>{value}</div>
    </div>
  );
}
