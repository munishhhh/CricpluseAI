import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { IcoTrophy } from './Icons';

const motionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.22 }
};

/* ─── Team color accents ─── */
const TEAM_COLORS = {
  PBKS: '#d4001a', RCB: '#cc0000', GT: '#1b4f72', MI:  '#0044ff',
  DC:   '#0052cc', SRH: '#f26522', LSG: '#00b4d8', KKR: '#3a1078',
  RR:   '#e91e8c', CSK: '#fdb913',
};

/* ─── PREDICTION LEADERBOARD ─── */
function PredictionLeaderboard({ leaderboard }) {
  const rankLabel = (i) => i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`;
  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'grid', gridTemplateColumns: '36px 1fr 60px 70px',
        padding: '8px 15px', borderBottom: '1px solid var(--border)',
        background: 'rgba(0,0,0,0.3)'
      }}>
        {['#', 'PLAYER', 'HIT ✓', 'PTS'].map(h => (
          <span key={h} className="mono muted" style={{ fontSize: 9, letterSpacing: 2 }}>{h}</span>
        ))}
      </div>

      {leaderboard.length === 0 ? (
        <div className="empty-state" style={{ paddingTop: 40 }}>
          <IcoTrophy size={28} style={{ opacity: 0.3 }} />
          <span>No rankings — start predicting!</span>
        </div>
      ) : leaderboard.map((u, i) => (
        <motion.div
          key={u.name}
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: i * 0.04 }}
          style={{
            display: 'grid', gridTemplateColumns: '36px 1fr 60px 70px',
            padding: '10px 15px', borderBottom: '1px solid rgba(255,255,255,0.04)',
            background: i === 0 ? 'rgba(0,234,255,0.04)' : 'transparent',
            alignItems: 'center',
          }}
        >
          <span style={{ fontFamily: 'var(--mono)', fontSize: i < 3 ? 16 : 12, color: 'var(--text-muted)' }}>
            {rankLabel(i)}
          </span>
          <span style={{ fontFamily: 'var(--display)', fontSize: 14, letterSpacing: 1 }}>{u.name}</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--green)' }}>
            {u.correct ?? 0}
          </span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--violet)', fontWeight: 700, textAlign: 'right' }}>
            {u.score}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── IPL 2025 POINTS TABLE ─── */
function IPLStandings({ iplStandings }) {
  return (
    <div>
      {/* Header */}
      <div style={{
        display: 'grid', gridTemplateColumns: '30px 1fr 32px 28px 28px 28px 40px 64px',
        padding: '8px 12px', borderBottom: '1px solid var(--border)',
        background: 'rgba(0,0,0,0.4)', gap: 4
      }}>
        {['#', 'TEAM', 'P', 'W', 'L', 'NR', 'PTS', 'NRR'].map(h => (
          <span key={h} className="mono muted" style={{ fontSize: 9, letterSpacing: 1.5, textAlign: h === 'TEAM' ? 'left' : 'center' }}>{h}</span>
        ))}
      </div>

      {iplStandings.length === 0 ? (
        <div className="empty-state" style={{ paddingTop: 40 }}>
          <IcoTrophy size={28} style={{ opacity: 0.3 }} />
          <span>Loading standings...</span>
        </div>
      ) : iplStandings.map((t, i) => {
        const color = TEAM_COLORS[t.team] || 'var(--border-hot)';
        return (
          <motion.div
            key={t.team}
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.04 }}
            style={{
              display: 'grid',
              gridTemplateColumns: '30px 1fr 32px 28px 28px 28px 40px 64px',
              padding: '9px 12px',
              borderBottom: '1px solid rgba(255,255,255,0.04)',
              borderLeft: `3px solid ${t.qualified ? color : 'transparent'}`,
              background: t.champion ? 'rgba(255,215,0,0.04)' : t.qualified ? `${color}10` : 'transparent',
              alignItems: 'center',
              gap: 4,
            }}
          >
            <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.rank}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{
                fontFamily: 'var(--display)', fontWeight: 700, fontSize: 14,
                color: t.qualified ? color : 'var(--text)',
                letterSpacing: 1,
              }}>
                {t.team}
              </span>
              {t.champion && <span style={{ fontSize: 10, color: '#ffd700', fontFamily: 'var(--mono)' }}>🏆</span>}
              {t.qualified && !t.champion && (
                <span style={{ fontSize: 9, color: color, fontFamily: 'var(--mono)', border: `1px solid ${color}`, padding: '1px 4px', opacity: 0.8 }}>Q</span>
              )}
            </div>
            {[t.p, t.w, t.l, t.nr].map((v, j) => (
              <span key={j} className="mono" style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>{v}</span>
            ))}
            <span style={{ fontFamily: 'var(--display)', fontSize: 15, fontWeight: 700, color: 'var(--cyan)', textAlign: 'center' }}>{t.pts}</span>
            <span className="mono" style={{
              fontSize: 11, textAlign: 'right',
              color: t.nrr?.startsWith('+') ? 'var(--green)' : 'var(--red)'
            }}>{t.nrr}</span>
          </motion.div>
        );
      })}

      <div style={{ padding: '10px 15px', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
        <span className="mono muted" style={{ fontSize: 9, letterSpacing: 1 }}>
          IPL 2025 FINAL STANDINGS — 🏆 RCB CHAMPIONS
        </span>
      </div>
    </div>
  );
}

/* ─── MAIN LEADERBOARD WITH TABS ─── */
function Leaderboard({ leaderboard, iplStandings }) {
  const [tab, setTab] = useState('ipl');

  return (
    <motion.div className="panel" style={{ height: '100%' }} {...motionProps}>
      <div className="panel-header">
        <span className="panel-title"><IcoTrophy size={14} /> LEADERBOARD</span>
        {/* Tab switcher */}
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border)' }}>
          {[['ipl', '🏏 IPL TABLE'], ['predict', '⚡ PREDICT']].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                background:    tab === id ? 'rgba(0,234,255,0.12)' : 'transparent',
                border:        'none',
                borderRight:   id === 'ipl' ? '1px solid var(--border)' : 'none',
                color:         tab === id ? 'var(--cyan)' : 'var(--text-muted)',
                padding:       '5px 12px',
                fontFamily:    'var(--mono)',
                fontSize:      10,
                letterSpacing: 1,
                cursor:        'pointer',
                transition:    'all 0.2s',
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      <div className="panel-body">
        {tab === 'ipl'
          ? <IPLStandings    iplStandings={iplStandings} />
          : <PredictionLeaderboard leaderboard={leaderboard} />
        }
      </div>
    </motion.div>
  );
}

export default Leaderboard;
