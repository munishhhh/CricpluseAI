import React from 'react';
import { IcoWifi, IcoClock } from './Icons';

function AppHeader({ matchState, wsConnected, lastUpdate, isPolling, onTogglePoll }) {
  const t1 = matchState?.teams?.[0];
  const t2 = matchState?.teams?.[1];
  const time = lastUpdate ? new Date(lastUpdate).toLocaleTimeString() : '--:--';

  return (
    <header className="app-header">
      {/* Brand */}
      <div className="header-brand">
        <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/>
        </svg>
        CRICPULSE AI
      </div>

      {/* Floating HUD */}
      {matchState && t1 && (
        <div style={{ display: 'flex', alignItems: 'center', gap: 15 }}>
          <div className="header-live-score">
            <div style={{ textAlign: 'center' }}>
              <div className="hud-team">{t1.name}</div>
              {t1.score && <div className="hud-score">{t1.score}</div>}
              {t1.overs && <div className="hud-overs">{t1.overs} ov</div>}
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4 }}>
              <span className="hud-sep">VS</span>
              {matchState.crr != null && (
                <span className="hud-crr cyan mono" style={{ fontSize: 10 }}>CRR {matchState.crr}</span>
              )}
            </div>

            <div style={{ textAlign: 'center' }}>
              <div className="hud-team">{t2?.name || '---'}</div>
              {t2?.score && <div className="hud-score">{t2.score}</div>}
              {t2?.overs && <div className="hud-overs">{t2.overs} ov</div>}
            </div>
          </div>

          {/* New Control Button */}
          <button 
            className={`poll-control-btn ${isPolling ? 'stop' : 'start'}`}
            onClick={onTogglePoll}
            title={isPolling ? "Stop Live Data" : "Start Live Data"}
          >
            {isPolling ? 'STOP LIVE' : 'START LIVE'}
          </button>
        </div>
      )}

      {/* Right meta */}
      <div className="header-meta">
        <div className="status-pill">
          <IcoClock size={11} />
          <span>{time}</span>
        </div>
        <div className="status-pill">
          <div className={`dot ${wsConnected ? 'live' : ''}`} />
          <span>{wsConnected ? 'CORE' : 'OFFLINE'}</span>
        </div>
      </div>
    </header>
  );
}

export default AppHeader;
