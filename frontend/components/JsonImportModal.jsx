import React, { useState } from 'react';
import { X, FileJson, Loader, Upload } from 'lucide-react';
import './components.css';

export default function JsonImportModal({ onClose, onImportSuccess }) {
  const [jsonText, setJsonText] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleTextImport = () => {
    if (!jsonText.trim()) return;
    setLoading(true);
    setError('');

    try {
      const parsed = JSON.parse(jsonText.trim());
      const records = Array.isArray(parsed) ? parsed : [parsed];
      
      // Perform simple validation
      const validRecords = records.filter(r => r && typeof r === 'object' && r.name);
      if (validRecords.length === 0) {
        throw new Error('No valid connections found. Each record must contain at least a "name" field.');
      }
      
      onImportSuccess(validRecords);
      onClose();
    } catch (err) {
      setError(err.message || 'Invalid JSON syntax.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setError('');
    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target.result);
        const records = Array.isArray(parsed) ? parsed : [parsed];
        const validRecords = records.filter(r => r && typeof r === 'object' && r.name);
        if (validRecords.length === 0) {
          throw new Error('No valid connections found in JSON file.');
        }
        onImportSuccess(validRecords);
        onClose();
      } catch (err) {
        setError('Error parsing JSON file: ' + err.message);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content glass-panel" style={{ maxWidth: '500px' }} onClick={(e) => e.stopPropagation()}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ background: 'var(--primary)', padding: '6px', borderRadius: '8px' }}>
              <FileJson size={18} color="white" />
            </div>
            <h3 style={{ margin: 0, fontSize: '1.2rem' }}>Import JSON Backup</h3>
          </div>
          <button className="btn-icon" onClick={onClose}><X size={20} /></button>
        </div>

        <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginBottom: '1rem' }}>
          Restore connections from a previously exported JSON backup file or paste raw JSON below.
        </p>

        {/* File Upload Zone */}
        <div style={{
          border: '2px dashed rgba(255, 255, 255, 0.1)',
          borderRadius: '12px',
          padding: '24px',
          textAlign: 'center',
          background: 'rgba(0,0,0,0.15)',
          marginBottom: '1rem',
          cursor: 'pointer',
          position: 'relative',
          transition: 'all 0.2s'
        }}
        onMouseEnter={(e) => e.currentTarget.style.borderColor = 'var(--primary)'}
        onMouseLeave={(e) => e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'}
        >
          <input 
            type="file" 
            accept=".json" 
            onChange={handleFileUpload} 
            style={{
              position: 'absolute',
              top: 0, left: 0, width: '100%', height: '100%',
              opacity: 0, cursor: 'pointer'
            }}
          />
          <Upload size={28} color="var(--primary)" style={{ marginBottom: '8px' }} />
          <div style={{ fontSize: '0.9rem', fontWeight: '500', color: 'white' }}>Choose JSON File</div>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '4px' }}>drag and drop your file here</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '1rem' }}>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.05)' }} />
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase' }}>or paste raw json</span>
          <hr style={{ flex: 1, border: 'none', borderTop: '1px solid rgba(255,255,255,0.05)' }} />
        </div>

        <textarea
          className="input-field"
          style={{ width: '100%', minHeight: '120px', marginBottom: '1rem', fontFamily: 'monospace', fontSize: '0.8rem', resize: 'vertical' }}
          placeholder='[{"name": "Alice", "residence": "New York"}]'
          value={jsonText}
          onChange={(e) => setJsonText(e.target.value)}
        />

        {error && <div style={{ color: '#EF4444', marginBottom: '1rem', fontSize: '0.85rem' }}>{error}</div>}

        <button 
          className="btn submit-btn" 
          onClick={handleTextImport} 
          disabled={loading || !jsonText.trim()}
          style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
        >
          Import JSON Text
        </button>
      </div>
    </div>
  );
}
