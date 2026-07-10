import React from 'react';
import { Share2 } from 'lucide-react';

export default function ExportButton({ people }) {
  const handleExport = () => {
    const htmlContent = `
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>My Connections</title>
    <style>
        :root {
            --bg: #0f172a;
            --card: #1e293b;
            --text: #f8fafc;
            --muted: #94a3b8;
            --primary: #818cf8;
            --accent: #fbbf24;
            --friend: #f87171;
        }
        body {
            font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
            background-color: var(--bg);
            color: var(--text);
            margin: 0;
            padding: 20px;
            line-height: 1.5;
        }
        h1 { font-size: 24px; margin-bottom: 8px; color: var(--primary); }
        .summary { color: var(--muted); font-size: 14px; margin-bottom: 24px; }
        .card {
            background: var(--card);
            border-radius: 12px;
            padding: 16px;
            margin-bottom: 16px;
            border: 1px solid rgba(255,255,255,0.05);
        }
        .header { display: flex; justify-content: space-between; align-items: start; margin-bottom: 12px; }
        .name { font-size: 18px; font-weight: bold; margin: 0; }
        .age { color: var(--muted); font-weight: normal; margin-left: 8px; }
        .career { color: var(--primary); font-size: 14px; font-weight: 500; margin-top: 2px; }
        .location { font-size: 13px; color: var(--muted); margin-top: 4px; display: flex; align-items: center; gap: 4px; }
        
        .badges { display: flex; gap: 6px; margin-top: 8px; }
        .badge { font-size: 10px; padding: 2px 8px; border-radius: 12px; text-transform: uppercase; font-weight: bold; }
        .badge-career { background: rgba(251, 191, 36, 0.1); color: var(--accent); border: 1px solid var(--accent); }
        .badge-friend { background: rgba(248, 113, 113, 0.1); color: var(--friend); border: 1px solid var(--friend); }
        
        .section { margin-top: 12px; }
        .section-label { font-size: 10px; color: var(--muted); text-transform: uppercase; letter-spacing: 0.05em; margin-bottom: 4px; }
        .section-content { font-size: 14px; }
        
        .contact-box {
            display: flex;
            gap: 8px;
            background: rgba(0,0,0,0.2);
            padding: 8px;
            border-radius: 8px;
            margin-top: 12px;
            align-items: center;
        }
        .contact-method { font-size: 11px; font-weight: bold; color: var(--primary); text-transform: uppercase; }
        .contact-handle { font-size: 14px; font-family: monospace; }
        
        .hobbies { color: var(--accent); font-style: italic; font-size: 13px; }
        
        @media print {
            body { background: white; color: black; }
            .card { border: 1px solid #ddd; break-inside: avoid; }
        }
    </style>
</head>
<body>
    <h1>WorldWide Connections</h1>
    <div class="summary">Exported on ${new Date().toLocaleDateString()} &bull; ${people.length} People</div>
    
    ${people.map(p => `
    <div class="card">
        <div class="header">
            <div>
                <h2 class="name">${p.name || 'Anonymous'}${p.age ? `<span class="age">${p.age}</span>` : ''}</h2>
                <div class="career">${p.career || 'No Profession'}</div>
                <div class="location">
                    <span>📍 ${p.residence || p.origin || 'Unknown'}</span>
                    ${p.continent ? `<span>&bull; ${p.continent}</span>` : ''}
                </div>
            </div>
            <div class="badges">
                ${p.isCareerCollaborator ? '<span class="badge badge-career">Career</span>' : ''}
                ${p.isLifelongFriend ? '<span class="badge badge-friend">Friend</span>' : ''}
            </div>
        </div>

        ${(p.contactMethod || p.contactHandle) ? `
        <div class="contact-box">
            <div class="contact-method">${p.contactMethod || 'Contact'}:</div>
            <div class="contact-handle">${p.contactHandle || 'N/A'}</div>
        </div>
        ` : ''}

        ${p.superpower ? `
        <div class="section">
            <div class="section-label">Superpower</div>
            <div class="section-content">${p.superpower}</div>
        </div>
        ` : ''}

        ${p.coreMemory ? `
        <div class="section">
            <div class="section-label">Core Memory</div>
            <div class="section-content" style="font-style: italic; border-left: 2px solid var(--primary); padding-left: 10px;">"${p.coreMemory}"</div>
        </div>
        ` : ''}

        ${p.hobbies ? `
        <div class="section">
            <div class="section-label">Hobbies</div>
            <div class="section-content hobbies">${p.hobbies}</div>
        </div>
        ` : ''}

        ${p.notes ? `
        <div class="section">
            <div class="section-label">Notes</div>
            <div class="section-content" style="font-size: 12px; color: var(--muted);">${p.notes}</div>
        </div>
        ` : ''}
    </div>
    `).join('')}
</body>
</html>
    `;

    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Connections_Export_${new Date().toISOString().split('T')[0]}.html`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <button 
      onClick={handleExport}
      className="btn"
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        padding: '8px 16px',
        borderRadius: '12px',
        background: 'rgba(129, 140, 248, 0.1)',
        color: '#818CF8',
        border: '1px solid rgba(129, 140, 248, 0.2)',
        cursor: 'pointer',
        fontSize: '0.85rem',
        fontWeight: '600',
        transition: 'all 0.2s',
        marginTop: '0.5rem',
        width: '100%',
        justifyContent: 'center'
      }}
      onMouseEnter={(e) => e.currentTarget.style.background = 'rgba(129, 140, 248, 0.2)'}
      onMouseLeave={(e) => e.currentTarget.style.background = 'rgba(129, 140, 248, 0.1)'}
    >
      <Share2 size={16} />
      Export Phone-Friendly List
    </button>
  );
}
