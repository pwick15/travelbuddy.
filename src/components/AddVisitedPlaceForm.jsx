import React, { useState } from 'react';
import { Plus, MapPin, X } from 'lucide-react';
import './components.css';

export default function AddVisitedPlaceForm({ onAddPlace, onClose }) {
    const [name, setName] = useState('');

    const handleSubmit = (e) => {
        e.preventDefault();
        if (!name) return;
        onAddPlace({ name, type: 'city' });
        setName('');
    };

    return (
        <div className="modal-overlay">
            <div className="glass-panel modal-content scrollable">
                <button className="btn-icon close-btn" onClick={onClose}><X size={20} /></button>
                <h2>Add Visited Place</h2>
                <p className="subtitle">Keep track of the places you've explored. Countries are inferred automatically.</p>

                <form onSubmit={handleSubmit} className="connection-form">
                    <div className="form-group">
                        <label className="form-label">City Name</label>
                        <div className="input-wrapper">
                            <MapPin size={16} className="input-icon" />
                            <input
                                type="text"
                                className="input-field with-icon"
                                placeholder="e.g. Barcelona, Spain"
                                value={name}
                                onChange={e => setName(e.target.value)}
                                autoFocus
                            />
                        </div>
                    </div>

                    <button type="submit" className="btn submit-btn" disabled={!name}>
                        <Plus size={18} />
                        Add to Map
                    </button>
                </form>
            </div>
        </div>
    );
}
