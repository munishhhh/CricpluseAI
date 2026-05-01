import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';

import { useMatchData }  from './hooks/useMatchData';
import AppHeader         from './components/AppHeader';
import NavSidebar        from './components/NavSidebar';
import Dashboard         from './components/Dashboard';
import LiveFeed          from './components/LiveFeed';
import Leaderboard       from './components/Leaderboard';
import AICoHost          from './components/AICoHost';
import './index.css';

/* ─── Connecting Screen ─── */
function ConnectingScreen() {
  return (
    <div className="loading-shell">
      <div className="loader-ring" />
      <div className="loading-title">CRICPULSE AI</div>
      <div className="loading-sub">CONNECTING TO CORE SERVER...</div>
    </div>
  );
}

/* ─── Start Screen (shown after WS connects, before user starts polling) ─── */
function StartScreen({ onStart, wsConnected }) {
  return (
    <div className="loading-shell">
      <div style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 28 }}>
        {/* Logo */}
        <div>
          <div className="loading-title" style={{ fontSize: 36 }}>🏏 CRICPULSE AI</div>
          <div className="loading-sub" style={{ marginTop: 8 }}>IPL 2026 · LIVE INTELLIGENCE PLATFORM</div>
        </div>

        {/* Status */}
        <div style={{
          background: 'rgba(0,234,255,0.06)', border: '1px solid var(--border-hot)',
          padding: '12px 28px', fontFamily: 'var(--mono)', fontSize: 11, letterSpacing: 2,
          color: 'var(--cyan)'
        }}>
          {wsConnected ? '● BACKEND CONNECTED' : '○ CONNECTING...'}
        </div>

        {/* Warning */}
        <div style={{
          background: 'rgba(188,19,254,0.06)', border: '1px solid rgba(188,19,254,0.3)',
          padding: '12px 24px', maxWidth: 380, fontFamily: 'var(--mono)', fontSize: 10,
          letterSpacing: 1, color: 'var(--violet)', lineHeight: 1.8
        }}>
          ⚠ RATE LIMIT NOTICE<br />
          Data refreshes every 60 seconds to preserve your<br />
          free-tier API quota. Click START to begin live feed.
        </div>

        {/* START Button */}
        <motion.button
          onClick={onStart}
          disabled={!wsConnected}
          whileHover={{ scale: 1.04 }}
          whileTap={{ scale: 0.97 }}
          style={{
            background: 'linear-gradient(135deg, var(--cyan), var(--violet))',
            border: 'none', padding: '18px 56px',
            fontFamily: 'var(--display)', fontSize: 20, letterSpacing: 4,
            color: '#000', cursor: wsConnected ? 'pointer' : 'not-allowed',
            opacity: wsConnected ? 1 : 0.4,
            textTransform: 'uppercase', fontWeight: 800,
          }}
        >
          ▶ START LIVE
        </motion.button>

        <div className="mono muted" style={{ fontSize: 10, letterSpacing: 1 }}>
          Powered by Cricbuzz Official APIs + Gemini 2.0 Flash
        </div>
      </div>
    </div>
  );
}

/* ─── Awaiting Data (after start, waiting for first fetch) ─── */
function AwaitingData({ apiError }) {
  return (
    <div className="panel" style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 20 }}>
      <div className="loader-ring" style={{ width: 60, height: 60 }} />
      <div style={{ textAlign: 'center' }}>
        <div className="display cyan" style={{ fontSize: 18, letterSpacing: 3, marginBottom: 8 }}>
          FETCHING LIVE MATCH DATA
        </div>
        {apiError ? (
          <div style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--orange)', maxWidth: 340, lineHeight: 1.6 }}>
            {apiError}
          </div>
        ) : (
          <div className="mono muted" style={{ fontSize: 11, letterSpacing: 1 }}>
            Polling Cricbuzz API... please wait
          </div>
        )}
      </div>
    </div>
  );
}

/* ─── Main App ─── */
export default function App() {
  const [activeView,     setActiveView]     = useState('dashboard');
  const [lastPrediction, setLastPrediction] = useState(null);

  const {
    matchState, leaderboard, iplStandings,
    aiCommentary, wsConnected, isPolling, apiError,
    startPolling, stopPolling
  } = useMatchData();

  const handlePredict = async (type) => {
    setLastPrediction(type);
    try {
      await fetch('/api/predict', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prediction: type })
      });
    } catch { /* offline */ }
  };

  const renderCenter = () => {
    if (!matchState) return <AwaitingData key="await" apiError={apiError} />;
    switch (activeView) {
      case 'commentary':  return <LiveFeed    key="c" matchState={matchState} aiCommentary={aiCommentary} isPolling={isPolling} />;
      case 'leaderboard': return <Leaderboard key="l" leaderboard={leaderboard} iplStandings={iplStandings} />;
      default:            return <Dashboard   key="d" matchState={matchState} onPredict={handlePredict} lastPrediction={lastPrediction} />;
    }
  };

  // 1. WS not connected yet
  if (!wsConnected && !matchState) return <ConnectingScreen />;

  // 2. Connected but user hasn't clicked START
  if (!isPolling && !matchState) return <StartScreen onStart={startPolling} wsConnected={wsConnected} />;

  // 3. Full dashboard
  return (
    <div className="app-shell">
      <AppHeader 
        matchState={matchState} 
        wsConnected={wsConnected} 
        lastUpdate={matchState ? Date.now() : null}
        isPolling={isPolling}
        onTogglePoll={isPolling ? stopPolling : startPolling}
      />
      <NavSidebar 
        activeView={activeView} 
        onViewChange={matchState ? setActiveView : () => {}} 
        matchState={matchState} 
        isPolling={isPolling}
        onTogglePoll={isPolling ? stopPolling : startPolling}
      />

      <main className="panel app-center" style={{ overflow: 'hidden' }}>
        <AnimatePresence mode="wait">
          {renderCenter()}
        </AnimatePresence>
      </main>

      <AICoHost matchState={matchState} />

      <footer className="app-footer">
        <div className="footer-brand">by: <span>Munish [From Brothers Regedit]</span></div>
        <div className="footer-meta">
          {apiError && <span style={{ color: 'var(--orange)' }}>⚠ {apiError}</span>}
          <span
            onClick={isPolling ? stopPolling : startPolling}
            title={isPolling ? 'Click to stop polling' : 'Click to start polling'}
            style={{ color: isPolling ? 'var(--green)' : 'var(--red)', cursor: 'pointer' }}
          >
            {isPolling ? '● LIVE' : '○ PAUSED — CLICK TO RESUME'}
          </span>
          <span className="muted">60s REFRESH</span>
          <span className="muted">CRICPULSE AI v2.0</span>
        </div>
      </footer>
    </div>
  );
}
