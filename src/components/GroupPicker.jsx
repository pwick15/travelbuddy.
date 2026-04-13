import React from 'react';
import { X, Users } from 'lucide-react';

export default function GroupPicker({ people, onSelect, onClose }) {
  if (!people || people.length === 0) return null;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div 
        className="modal-content glass-panel" 
        style={{ maxWidth: '400px', padding: '1.5rem' }} 
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '8px' }}>
              <Users size={18} color="white" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.1rem' }}>People at this location</h3>
          </div>
          <button className="btn-icon" onClick={onClose}>
            <X size={20} />
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '60vh', overflowY: 'auto' }}>
          {people.map(person => (
            <div 
              key={person.id}
              onClick={() => onSelect(person)}
              className="group-picker-item"
              style={{ 
                display: 'flex', 
                alignItems: 'center', 
                gap: '12px', 
                padding: '10px', 
                borderRadius: '12px',
                background: 'rgba(255,255,255,0.05)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <img 
                src={person.avatar || `https://ui-avatars.com/api/?name=${person.name}&background=random&color=fff`} 
                alt={person.name} 
                style={{ width: '40px', height: '40px', borderRadius: '50%' }}
              />
              <div style={{ flex: 1 }}>
                <div style={{ fontWeight: '600', fontSize: '0.95rem' }}>{person.name}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{person.career}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
