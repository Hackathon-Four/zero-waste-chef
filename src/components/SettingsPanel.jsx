import React, { useState } from 'react';
import { Key, Info, Check, AlertCircle, Eye, EyeOff, Sparkles, RefreshCw } from 'lucide-react';

export default function SettingsPanel({ apiKey, setApiKey, isMockMode, setIsMockMode, onClose }) {
  const [keyInput, setKeyInput] = useState(apiKey);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setApiKey(keyInput);
    localStorage.setItem('zero_waste_chef_gemini_key', keyInput);
    
    // Automatically turn off mock mode if a valid-looking key is entered
    if (keyInput.trim().length > 10) {
      setIsMockMode(false);
      localStorage.setItem('zero_waste_chef_mock_mode', 'false');
    }
    
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const toggleMock = (val) => {
    setIsMockMode(val);
    localStorage.setItem('zero_waste_chef_mock_mode', JSON.stringify(val));
  };

  return (
    <div className="glass-card" style={{ animation: 'slideIn 0.3s ease-out' }}>
      <h3 style={{
        fontFamily: 'var(--font-title)',
        fontSize: '18px',
        fontWeight: 700,
        marginBottom: '16px',
        display: 'flex',
        alignItems: 'center',
        gap: '8px'
      }}>
        <Sparkles size={20} className="text-ai" style={{ color: 'hsl(var(--accent-purple))' }} />
        AI Engine Settings
      </h3>

      <div className="form-group" style={{ marginBottom: '20px' }}>
        <span className="form-label">Operation Mode</span>
        <div style={{
          display: 'flex',
          gap: '10px',
          background: 'hsl(var(--surface-color))',
          padding: '4px',
          borderRadius: '12px',
          border: '1px solid hsl(var(--surface-border))'
        }}>
          <button
            type="button"
            onClick={() => toggleMock(true)}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              border: 'none',
              background: isMockMode ? 'hsl(var(--surface-el))' : 'transparent',
              color: isMockMode ? 'hsl(var(--primary))' : 'hsl(var(--text-secondary))',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <RefreshCw size={14} />
            Demo Mode (Mock)
          </button>
          <button
            type="button"
            onClick={() => toggleMock(false)}
            style={{
              flex: 1,
              padding: '10px',
              borderRadius: '10px',
              border: 'none',
              background: !isMockMode ? 'linear-gradient(135deg, rgba(var(--accent-purple-rgb), 0.15), rgba(var(--accent-cyan-rgb), 0.15))' : 'transparent',
              color: !isMockMode ? 'hsl(var(--text-primary))' : 'hsl(var(--text-secondary))',
              fontWeight: 600,
              fontSize: '13px',
              cursor: 'pointer',
              transition: 'all 0.2s',
              border: !isMockMode ? '1px solid rgba(var(--accent-purple-rgb), 0.3)' : '1px solid transparent',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '6px'
            }}
          >
            <Sparkles size={14} style={{ color: 'hsl(var(--accent-purple))' }} />
            Gemini Vision AI
          </button>
        </div>
      </div>

      <form onSubmit={handleSave}>
        <div className="form-group" style={{ position: 'relative' }}>
          <label className="form-label" htmlFor="apiKeyInput" style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Key size={14} /> Gemini API Key
          </label>
          <div style={{ position: 'relative' }}>
            <input
              type={showKey ? 'text' : 'password'}
              id="apiKeyInput"
              className="form-input"
              placeholder="AIzaSy..."
              value={keyInput}
              onChange={(e) => setKeyInput(e.target.value)}
              style={{ paddingRight: '45px' }}
            />
            <button
              type="button"
              onClick={() => setShowKey(!showKey)}
              style={{
                position: 'absolute',
                right: '12px',
                top: '50%',
                transform: 'translateY(-50%)',
                background: 'none',
                border: 'none',
                color: 'hsl(var(--text-secondary))',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center'
              }}
            >
              {showKey ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div style={{
          display: 'flex',
          gap: '8px',
          alignItems: 'flex-start',
          background: 'rgba(255, 255, 255, 0.03)',
          border: '1px solid hsl(var(--surface-border))',
          padding: '12px',
          borderRadius: '12px',
          marginBottom: '20px',
          fontSize: '12px',
          lineHeight: '1.5',
          color: 'hsl(var(--text-secondary))'
        }}>
          <Info size={16} style={{ flexShrink: 0, marginTop: '2px', color: 'hsl(var(--accent-cyan))' }} />
          <div>
            To use Live AI, you need a Gemini API Key. You can get one for free from the{' '}
            <a
              href="https://aistudio.google.com/"
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'hsl(var(--primary))', textDecoration: 'underline', fontWeight: 'bold' }}
            >
              Google AI Studio
            </a>
            . Your key is stored locally on this device only.
          </div>
        </div>

        {!isMockMode && !keyInput.trim() && (
          <div style={{
            display: 'flex',
            gap: '8px',
            alignItems: 'center',
            color: 'hsl(var(--danger))',
            fontSize: '12px',
            marginBottom: '16px',
            fontWeight: 500
          }}>
            <AlertCircle size={14} />
            Warning: Vision AI is enabled but API Key is empty!
          </div>
        )}

        <div style={{ display: 'flex', gap: '10px' }}>
          {onClose && (
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
              style={{ flex: 1, padding: '12px' }}
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            className="btn-primary"
            style={{
              flex: 2,
              padding: '12px',
              background: saved ? 'hsl(var(--success))' : 'linear-gradient(135deg, hsl(var(--primary)), #059669)',
              color: saved ? '#fff' : '#022c22',
              boxShadow: saved ? 'none' : 'var(--shadow-glow)'
            }}
          >
            {saved ? (
              <>
                <Check size={16} /> Saved!
              </>
            ) : (
              <>
                <Key size={16} /> Save Settings
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}
