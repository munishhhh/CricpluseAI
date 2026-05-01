import React, { useState, useRef, useEffect } from 'react';
import { IcoMsg, IcoSend, IcoTrash, IcoKey } from './Icons';

const WELCOME = {
  role: 'ai',
  content: "🏏 LIVE! I'm wired into the match right now. Ask me anything — what just happened, who's winning, predictions, or tactics!"
};

function AICoHost({ matchState }) {
  const [messages,      setMessages]      = useState([WELCOME]);
  const [input,         setInput]         = useState('');
  const [loading,       setLoading]       = useState(false);
  const [showKeyInput,  setShowKeyInput]  = useState(false);
  const [geminiKey,     setGeminiKey]     = useState('');
  const [keySource,     setKeySource]     = useState('loading'); // 'env' | 'user' | 'missing'
  const bottomRef = useRef(null);

  /* On mount: fetch default key status from backend .env */
  useEffect(() => {
    const stored = localStorage.getItem('gemini_api_key');
    if (stored) {
      setGeminiKey(stored);
      setKeySource('user');
      return;
    }
    fetch('/api/config')
      .then(r => r.json())
      .then(cfg => {
        if (cfg.hasGeminiKey) {
          // Use backend env key — pass empty string; backend falls back to .env key
          setGeminiKey('');
          setKeySource('env');
        } else {
          setKeySource('missing');
          setShowKeyInput(true); // force open if no key anywhere
        }
      })
      .catch(() => setKeySource('missing'));
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const speak = (text) => {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text.slice(0, 180));
      u.rate = 1.1; u.pitch = 1.05;
      window.speechSynthesis.speak(u);
    }
  };

  const handleKeyChange = (val) => {
    setGeminiKey(val);
    if (val) {
      localStorage.setItem('gemini_api_key', val);
      setKeySource('user');
    } else {
      localStorage.removeItem('gemini_api_key');
      setKeySource('env');
    }
  };

  const resetToEnvKey = () => {
    localStorage.removeItem('gemini_api_key');
    setGeminiKey('');
    setKeySource('env');
  };

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);

    const headers = { 'Content-Type': 'application/json' };
    // Only send key header if user has overridden — otherwise backend uses .env
    if (geminiKey) headers['x-gemini-api-key'] = geminiKey;

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers,
        body: JSON.stringify({ message: msg, matchState })
      });
      const data = await res.json();
      const reply = res.ok ? data.reply : (data.error || 'Error occurred.');
      setMessages(prev => [...prev, { role: 'ai', content: reply }]);
      if (res.ok) speak(reply);
    } catch {
      setMessages(prev => [...prev, { role: 'ai', content: 'Backend unreachable — is the server running?' }]);
    } finally {
      setLoading(false);
    }
  };

  /* Key source badge */
  const KeyBadge = () => {
    const badges = {
      env:     { color: 'var(--green)',  label: '● ENV KEY ACTIVE' },
      user:    { color: 'var(--cyan)',   label: '● CUSTOM KEY ACTIVE' },
      missing: { color: 'var(--red)',    label: '✗ NO KEY SET' },
      loading: { color: 'var(--text-muted)', label: '○ LOADING...' },
    };
    const b = badges[keySource] || badges.loading;
    return (
      <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: b.color, letterSpacing: 1 }}>
        {b.label}
      </span>
    );
  };

  return (
    <div className="panel app-cohost" style={{ height: '100%' }}>
      <div className="panel-header">
        <span className="panel-title"><IcoMsg size={14} /> AI CO-HOST</span>
        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <KeyBadge />
          <button className="icon-btn" title="Change Gemini API Key" onClick={() => setShowKeyInput(v => !v)}>
            <IcoKey size={13} />
          </button>
          <button className="icon-btn clear" title="Clear chat" onClick={() => setMessages([WELCOME])}>
            <IcoTrash size={13} />
          </button>
        </div>
      </div>

      {/* Key Override Panel */}
      {showKeyInput && (
        <div className="key-setup">
          <div className="key-label">
            <span>GEMINI API KEY</span>
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer"
              style={{ color: 'var(--cyan)', fontSize: 9, textDecoration: 'none' }}>
              GET KEY →
            </a>
          </div>
          <input
            type="password"
            className="key-input"
            placeholder={keySource === 'env' ? 'Using server .env key — type to override' : 'AIza...'}
            value={geminiKey}
            onChange={e => handleKeyChange(e.target.value)}
            autoComplete="off"
          />
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6 }}>
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 }}>
              {keySource === 'env' && 'Default key from server .env is active'}
              {keySource === 'user' && 'Custom key saved in browser'}
              {keySource === 'missing' && '⚠ No key found — AI will not work'}
            </span>
            {keySource === 'user' && (
              <button
                onClick={resetToEnvKey}
                style={{
                  fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--orange)',
                  background: 'none', border: 'none', cursor: 'pointer', letterSpacing: 1
                }}
              >
                RESET TO ENV KEY
              </button>
            )}
          </div>
        </div>
      )}

      <div className="chat-messages">
        {messages.map((m, i) => (
          <div key={i} className={`chat-msg ${m.role}`}>
            <div className="msg-role">{m.role === 'user' ? 'YOU' : 'CRICPULSE AI'}</div>
            {m.content}
          </div>
        ))}
        {loading && (
          <div className="chat-typing">
            <div className="typing-dot" /><div className="typing-dot" /><div className="typing-dot" />
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      <div className="chat-input-bar">
        <input
          className="chat-input"
          placeholder="Ask about the match..."
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && send()}
          disabled={loading}
        />
        <button className="icon-btn send" onClick={send} disabled={loading} title="Send">
          <IcoSend size={15} />
        </button>
      </div>
    </div>
  );
}

export default AICoHost;
