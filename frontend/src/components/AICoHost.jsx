import React, { useState, useRef, useEffect } from 'react';
import { IcoMsg, IcoSend, IcoTrash, IcoKey } from './Icons';

const GEMINI_KEY = 'AIzaSyCxJ42iWzsWPszQF4dF0clLhr3e1GkRFCA';

const WELCOME = {
  role: 'ai',
  content: "🏏 LIVE! I'm wired into the match right now. Ask me anything — what just happened, who's winning, predictions, or tactics!"
};

function AICoHost({ matchState }) {
  const [messages, setMessages]         = useState([WELCOME]);
  const [input, setInput]               = useState('');
  const [loading, setLoading]           = useState(false);
  const [showKeyInput, setShowKeyInput] = useState(false);
  const [geminiKey, setGeminiKey]       = useState(
    localStorage.getItem('gemini_api_key') || GEMINI_KEY
  );
  const bottomRef = useRef(null);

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

  const send = async () => {
    const msg = input.trim();
    if (!msg || loading) return;
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-gemini-api-key': geminiKey
        },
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

  return (
    <div className="panel app-cohost" style={{ height: '100%' }}>
      <div className="panel-header">
        <span className="panel-title"><IcoMsg size={14} /> AI CO-HOST</span>
        <div style={{ display: 'flex', gap: 4 }}>
          <button className="icon-btn" title="API Key" onClick={() => setShowKeyInput(v => !v)}>
            <IcoKey size={13} />
          </button>
          <button className="icon-btn clear" title="Clear" onClick={() => setMessages([WELCOME])}>
            <IcoTrash size={13} />
          </button>
        </div>
      </div>

      {showKeyInput && (
        <div className="key-setup">
          <div className="key-label">
            <span>GEMINI API KEY</span>
            <a href="https://aistudio.google.com/app/apikey" target="_blank" rel="noreferrer" style={{ color: 'var(--cyan)', fontSize: 9, textDecoration: 'none' }}>GET KEY →</a>
          </div>
          <input
            type="password"
            className="key-input"
            placeholder="AIza..."
            value={geminiKey}
            onChange={e => { setGeminiKey(e.target.value); localStorage.setItem('gemini_api_key', e.target.value); }}
            autoComplete="off"
          />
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
