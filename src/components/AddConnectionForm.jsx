import React, { useState } from 'react';
import { Plus, User, MapPin, X, Briefcase, Phone, Info, Heart, Home } from 'lucide-react';
import './components.css';

export default function AddConnectionForm({ onAddConnection, onClose }) {
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [origin, setOrigin] = useState('');
  const [residence, setResidence] = useState('');
  const [socials, setSocials] = useState('');
  const [career, setCareer] = useState('');
  const [hobbies, setHobbies] = useState('');
  const [otherInfo, setOtherInfo] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name || (!residence && !origin)) return;
    onAddConnection({ name, age, origin, residence, socials, career, hobbies, otherInfo });
    setName(''); setAge(''); setOrigin(''); setResidence(''); setSocials(''); setCareer(''); setHobbies(''); setOtherInfo('');
  };

  return (
    <div className="modal-overlay">
      <div className="glass-panel modal-content scrollable">
        <button className="btn-icon close-btn" onClick={onClose}><X size={20} /></button>
        <h2>New Connection</h2>
        <p className="subtitle">Add a new person you met on your travels.</p>

        <form onSubmit={handleSubmit} className="connection-form">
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
              <label className="form-label">From (Origin)</label>
              <div className="input-wrapper">
                <MapPin size={16} className="input-icon" />
                <input type="text" className="input-field with-icon" placeholder="e.g. Berlin" value={origin} onChange={e => setOrigin(e.target.value)} />
              </div>
            </div>
            <div className="flex-1">
              <label className="form-label">Lives in (Marker)</label>
              <div className="input-wrapper">
                <Home size={16} className="input-icon" />
                <input type="text" className="input-field with-icon" placeholder="e.g. London" value={residence} onChange={e => setResidence(e.target.value)} />
              </div>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Socials / Contact</label>
            <div className="input-wrapper">
              <Phone size={16} className="input-icon" />
              <input type="text" className="input-field with-icon" placeholder="IG / WhatsApp" value={socials} onChange={e => setSocials(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Career / Study</label>
            <div className="input-wrapper">
              <Briefcase size={16} className="input-icon" />
              <input type="text" className="input-field with-icon" placeholder="e.g. Software Engineer" value={career} onChange={e => setCareer(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Hobbies / Likes</label>
            <div className="input-wrapper">
              <Heart size={16} className="input-icon" />
              <input type="text" className="input-field with-icon" placeholder="Surfing, Reading..." value={hobbies} onChange={e => setHobbies(e.target.value)} />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Other Info</label>
            <div className="input-wrapper">
              <Info size={16} className="input-icon" />
              <input type="text" className="input-field with-icon" placeholder="Met at hostel..." value={otherInfo} onChange={e => setOtherInfo(e.target.value)} />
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
