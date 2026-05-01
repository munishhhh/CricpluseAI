import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IcoBolt, IcoTV, IcoTrophy, IcoDash } from './Icons';

const views = [
  { id: 'dashboard',   label: 'Dashboard',    Icon: IcoDash },
  { id: 'commentary',  label: 'Live Feed',     Icon: IcoTV   },
  { id: 'leaderboard', label: 'Leaderboard',  Icon: IcoTrophy },
];

function NavSidebar({ activeView, onViewChange, matchState, isPolling, onTogglePoll }) {
  const isLive = matchState?.status === 'live';

  return (
    <nav className="panel app-nav">
      {/* Logo zone */}
      <div className="panel-header" style={{ justifyContent: 'center', padding: '14px' }}>
        <span className="display cyan" style={{ fontSize: 15, letterSpacing: 4 }}>CRICPULSE</span>
      </div>

      {/* Navigation items */}
      <div className="panel-body" style={{ overflowX: 'hidden' }}>
        <div className="nav-section">
          <div className="nav-section-label">NAVIGATION</div>
          {views.map(({ id, label, Icon }) => (
            <div
              key={id}
              className={`nav-item ${activeView === id ? 'active' : ''}`}
              onClick={() => onViewChange(id)}
            >
              <Icon size={16} />
              {label}
            </div>
          ))}
        </div>

        {/* Live Engine Control */}
        <div className="nav-section" style={{ borderBottom: '1px solid var(--border)' }}>
          <div className="nav-section-label">LIVE ENGINE</div>
          <div style={{ padding: '5px 15px 15px' }}>
            <button 
              className={`poll-control-btn wide ${isPolling ? 'stop' : 'start'}`}
              onClick={onTogglePoll}
              style={{ width: '100%', padding: '12px', fontSize: '12px', fontWeight: '800' }}
            >
              {isPolling ? '■ STOP CORE FEED' : '▶ RESUME FEED'}
            </button>
            <div className="mono muted" style={{ fontSize: 9, marginTop: 8, textAlign: 'center', letterSpacing: 1 }}>
              {isPolling ? 'POLLING CRICBUZZ @ 60S' : 'API POLLING PAUSED'}
            </div>
          </div>
        </div>

        {/* Mini match card */}
        {matchState && (
          <div className="nav-match-status">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span className="mono" style={{ fontSize: 9, letterSpacing: 2, color: 'var(--text-muted)' }}>LIVE PREVIEW</span>
              <span className={`tag ${isLive ? 'live' : 'ended'}`}>{isLive ? '● LIVE' : 'ENDED'}</span>
            </div>
            <div className="match-mini-card">
              {matchState.teams?.map((t, i) => (
                <div className="mini-team-row" key={i}>
                  <span style={{ fontFamily: 'var(--display)', fontSize: 13, letterSpacing: 1 }}>{t.name}</span>
                  <div style={{ textAlign: 'right' }}>
                    {t.score && <div className="mini-score">{t.score}</div>}
                    {t.overs && <div className="mini-overs">{t.overs} ov</div>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  );
}

export default NavSidebar;
