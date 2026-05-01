import React from 'react';
import { motion } from 'framer-motion';
import { IcoDash, IcoBolt } from './Icons';

const motionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.22 }
};

const PREDICTIONS = [
  { id: 'dot',      emoji: '⬛', label: 'Dot Ball', hint: '0 runs' },
  { id: '1-3',      emoji: '🏃', label: '1 – 3',    hint: 'Single/Double' },
  { id: 'boundary', emoji: '🟠', label: 'Boundary',  hint: '4 runs' },
  { id: 'six',      emoji: '🟦', label: 'SIX!',      hint: '6 runs' },
  { id: 'wicket',   emoji: '💀', label: 'Wicket',    hint: 'Out!' },
];

function Dashboard({ matchState, onPredict, lastPrediction }) {
  const t1 = matchState?.teams?.[0];
  const t2 = matchState?.teams?.[1];
  const batters = matchState?.batters || [];
  const bowler  = matchState?.bowler  || null;

  return (
    <motion.div className="panel" style={{ height: '100%' }} {...motionProps}>
      <div className="panel-header">
        <span className="panel-title"><IcoDash size={14} /> MATCH DASHBOARD</span>
        {matchState?.toss && <span className="mono muted" style={{ fontSize: 10 }}>{matchState.toss}</span>}
      </div>

      <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: 0 }}>

        {/* Score Cards */}
        {(t1 || t2) && (
          <div className="scorecard-grid">
            {[t1, t2].filter(Boolean).map((t, i) => (
              <div className="stat-block" key={i}>
                <div className="stat-label">{t.name}</div>
                <div className="stat-value">{t.score || '—'}</div>
                {t.overs && <div className="stat-sub">{t.overs} overs</div>}
              </div>
            ))}
            {matchState?.rrr && (
              <div className="stat-block">
                <div className="stat-label">REQ. RUN RATE</div>
                <div className="stat-value" style={{ color: 'var(--orange)' }}>{matchState.rrr}</div>
                <div className="stat-sub">runs/over</div>
              </div>
            )}
            {matchState?.crr && (
              <div className="stat-block">
                <div className="stat-label">CURR. RUN RATE</div>
                <div className="stat-value" style={{ color: 'var(--green)' }}>{matchState.crr}</div>
                <div className="stat-sub">runs/over</div>
              </div>
            )}
          </div>
        )}

        <hr className="divider" />

        {/* Batters */}
        {batters.length > 0 && (
          <div>
            <div className="panel-header" style={{ padding: '6px 14px', background: 'transparent' }}>
              <span className="mono muted" style={{ fontSize: 10, letterSpacing: 2 }}>AT THE CREASE</span>
            </div>
            {batters.map((b, i) => (
              <div className="batter-row" key={i}>
                <div>
                  <span className="batter-name cyan">{b.name}</span>
                  {b.onStrike && <span className="batter-strike"> *</span>}
                </div>
                <span className="batter-stats">{b.runs}({b.balls}) SR:{b.sr}</span>
              </div>
            ))}
            {bowler && (
              <div className="batter-row" style={{ borderTop: '1px solid var(--border)', background: 'rgba(188,19,254,0.03)' }}>
                <div>
                  <span className="mono muted" style={{ fontSize: 10 }}>BOWLING: </span>
                  <span className="batter-name violet">{bowler.name}</span>
                </div>
                <span className="batter-stats">{bowler.wickets}/{bowler.runs} ({bowler.overs})</span>
              </div>
            )}
          </div>
        )}

        <hr className="divider" />

        {/* Predict & Win */}
        <div>
          <div className="panel-header" style={{ padding: '8px 14px', background: 'transparent' }}>
            <span className="panel-title" style={{ color: 'var(--violet)' }}><IcoBolt size={14} /> PREDICT NEXT BALL</span>
            {lastPrediction && (
              <span className="mono" style={{ fontSize: 10, color: 'var(--text-muted)' }}>
                Last: <span style={{ color: 'var(--cyan)' }}>{lastPrediction}</span>
              </span>
            )}
          </div>
          <div className="predict-grid">
            {PREDICTIONS.map(({ id, emoji, label, hint }) => (
              <button
                key={id}
                className={`predict-btn ${id} ${lastPrediction === id ? 'selected' : ''}`}
                onClick={() => onPredict(id)}
                title={hint}
              >
                <span className="predict-icon">{emoji}</span>
                <span className="predict-label">{label}</span>
              </button>
            ))}
          </div>
        </div>

      </div>
    </motion.div>
  );
}

export default Dashboard;
