import React, { useState } from 'react';
import { X, Users, UploadCloud, Loader } from 'lucide-react';
import './components.css';

export default function BulkImportModal({ onClose, onImportSuccess }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleImport = async () => {
    if (!text.trim()) return;
    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/bulk-extract', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text })
      });

      if (!response.ok) {
        throw new Error('Failed to extract data. Check server logs.');
      }

      const data = await response.json();
      if (data.people && Array.isArray(data.people)) {
        onImportSuccess(data.people);
      } else {
        throw new Error('Invalid data returned from server.');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" style={{ maxWidth: '600px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
             <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '8px' }}>
                <Users size={18} color="white" />
             </div>
             <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Bulk Import</h3>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem', marginBottom: '1rem' }}>
          Paste your notes, journal entries, or chat logs below. AI will automatically extract everyone mentioned into separate connections.
        </p>

        <textarea
          className="input-field"
          style={{ width: '100%', minHeight: '200px', marginBottom: '1rem', padding: '12px', resize: 'vertical' }}
          placeholder="e.g., Met Jonas today, he's 26 studying economics... Later bumped into Sarah, she's a graphic designer from Spain..."
          value={text}
          onChange={(e) => setText(e.target.value)}
          disabled={loading}
        />

        {error && <div style={{ color: '#EF4444', marginBottom: '1rem', fontSize: '0.9rem' }}>{error}</div>}

        <button 
          className="btn submit-btn" 
          onClick={handleImport} 
          disabled={loading || !text.trim()}
          style={{ width: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
        >
          {loading ? <Loader className="spin" size={18} /> : <UploadCloud size={18} />}
          {loading ? 'Extracting people...' : 'Extract & Import'}
        </button>
      </div>
    </div>
  );
}
