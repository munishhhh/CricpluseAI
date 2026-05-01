import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IcoTrophy, IcoBolt } from './Icons';

const motionProps = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit:    { opacity: 0, y: -8 },
  transition: { duration: 0.22 }
};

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
          <span style={{ fontFamily: 'var(--mono)', fontSize: 12, color: 'var(--green)' }}>{u.correct ?? 0}</span>
          <span style={{ fontFamily: 'var(--mono)', fontSize: 13, color: 'var(--violet)', fontWeight: 700, textAlign: 'right' }}>
            {u.score}
          </span>
        </motion.div>
      ))}
    </div>
  );
}

/* ─── IPL 2025 STANDINGS ─── */
function IPLStandings({ iplStandings }) {
  return (
    <div>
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
              display: 'grid', gridTemplateColumns: '30px 1fr 32px 28px 28px 28px 40px 64px',
              padding: '9px 12px', borderBottom: '1px solid rgba(255,255,255,0.04)',
              borderLeft: `3px solid ${t.qualified ? color : 'transparent'}`,
              background: t.champion ? 'rgba(255,215,0,0.04)' : t.qualified ? `${color}10` : 'transparent',
              alignItems: 'center', gap: 4,
            }}
          >
            <span className="mono" style={{ fontSize: 11, color: 'var(--text-muted)' }}>{t.rank}</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span style={{ fontFamily: 'var(--display)', fontWeight: 700, fontSize: 14, color: t.qualified ? color : 'var(--text)', letterSpacing: 1 }}>
                {t.team}
              </span>
              {t.champion && <span style={{ fontSize: 10, color: '#ffd700' }}>🏆</span>}
              {t.qualified && !t.champion && (
                <span style={{ fontSize: 9, color, fontFamily: 'var(--mono)', border: `1px solid ${color}`, padding: '1px 4px', opacity: 0.8 }}>Q</span>
              )}
            </div>
            {[t.p, t.w, t.l, t.nr].map((v, j) => (
              <span key={j} className="mono" style={{ fontSize: 12, color: 'var(--text-dim)', textAlign: 'center' }}>{v}</span>
            ))}
            <span style={{ fontFamily: 'var(--display)', fontSize: 15, fontWeight: 700, color: 'var(--cyan)', textAlign: 'center' }}>{t.pts}</span>
            <span className="mono" style={{ fontSize: 11, textAlign: 'right', color: t.nrr?.startsWith('+') ? 'var(--green)' : 'var(--red)' }}>{t.nrr}</span>
          </motion.div>
        );
      })}
      <div style={{ padding: '10px 15px', borderTop: '1px solid var(--border)', background: 'rgba(0,0,0,0.2)' }}>
        <span className="mono muted" style={{ fontSize: 9, letterSpacing: 1 }}>IPL 2025 FINAL STANDINGS — 🏆 RCB CHAMPIONS</span>
      </div>
    </div>
  );
}

/* ─── AI PREDICT RESULT CARD ─── */
function AIPredictCard({ result, error, loading }) {
  if (loading) return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: 200, gap: 12 }}>
      <div className="loader-ring" style={{ width: 48, height: 48 }} />
      <div className="mono muted" style={{ fontSize: 11, letterSpacing: 1 }}>GEMINI IS ANALYZING...</div>
    </div>
  );

  if (error) return (
    <div style={{ padding: 20, textAlign: 'center' }}>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 11, color: 'var(--red)', lineHeight: 1.7 }}>⚠ {error}</div>
    </div>
  );

  if (!result) return null;

  const p = result.prediction;
  const confColor = p.confidence === 'High' ? 'var(--green)' : p.confidence === 'Medium' ? 'var(--orange)' : 'var(--red)';

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      style={{ padding: '12px 14px', display: 'flex', flexDirection: 'column', gap: 10 }}
    >
      {/* Winner Banner */}
      <div style={{
        background: 'linear-gradient(135deg, rgba(0,234,255,0.08), rgba(188,19,254,0.08))',
        border: '1px solid var(--border-hot)', padding: '12px 16px',
        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
      }}>
        <div>
          <div className="mono muted" style={{ fontSize: 9, letterSpacing: 2, marginBottom: 4 }}>PREDICTED WINNER</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 22, fontWeight: 700, color: 'var(--cyan)', letterSpacing: 2 }}>
            🏆 {p.winner}
          </div>
          <div className="mono" style={{ fontSize: 11, color: 'var(--text-dim)', marginTop: 3 }}>{p.winMargin}</div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div className="mono muted" style={{ fontSize: 9, letterSpacing: 1 }}>WIN PROB</div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 28, fontWeight: 700, color: 'var(--violet)' }}>{p.winProbability}</div>
          <div style={{ fontFamily: 'var(--mono)', fontSize: 9, color: confColor, letterSpacing: 1 }}>
            ● {p.confidence?.toUpperCase()} CONFIDENCE
          </div>
        </div>
      </div>

      {/* Stats grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        {[
          { label: 'SCORE PROJECTION', value: p.scoreProjection, color: 'var(--cyan)' },
          { label: 'KEY FACTOR',       value: p.keyFactor,       color: 'var(--orange)' },
        ].map(({ label, value, color }) => (
          <div key={label} style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid var(--border)', padding: '10px 12px' }}>
            <div className="mono muted" style={{ fontSize: 9, letterSpacing: 1, marginBottom: 5 }}>{label}</div>
            <div style={{ fontFamily: 'var(--sans)', fontSize: 12, color, lineHeight: 1.4 }}>{value}</div>
          </div>
        ))}
      </div>

      {/* MVP */}
      <div style={{ background: 'rgba(188,19,254,0.06)', border: '1px solid rgba(188,19,254,0.3)', padding: '10px 12px' }}>
        <div className="mono muted" style={{ fontSize: 9, letterSpacing: 2, marginBottom: 5 }}>⭐ PREDICTED MVP</div>
        <div style={{ fontFamily: 'var(--sans)', fontSize: 12, color: 'var(--text)', lineHeight: 1.5 }}>{p.mvp}</div>
      </div>

      {/* Analysis */}
      <div style={{ padding: '10px 12px', borderLeft: '2px solid var(--cyan)', background: 'rgba(0,234,255,0.03)' }}>
        <div className="mono muted" style={{ fontSize: 9, letterSpacing: 2, marginBottom: 6 }}>🎙 AI ANALYSIS</div>
        <div style={{ fontFamily: 'var(--sans)', fontSize: 12, color: 'var(--text-dim)', lineHeight: 1.6 }}>{p.analysis}</div>
      </div>

      <div className="mono muted" style={{ fontSize: 9, letterSpacing: 1, textAlign: 'right' }}>
        GENERATED AT {result.generatedAt} · GEMINI 2.0 FLASH
      </div>
    </motion.div>
  );
}

/* ─── AI PREDICT TAB ─── */
function AIPredictTab() {
  const [loading,    setLoading]    = useState(false);
  const [result,     setResult]     = useState(null);
  const [error,      setError]      = useState(null);

  const runPrediction = async () => {
    setLoading(true);
    setError(null);
    setResult(null);
    const geminiKey = localStorage.getItem('gemini_api_key') || '';
    const headers   = { 'Content-Type': 'application/json' };
    if (geminiKey) headers['x-gemini-api-key'] = geminiKey;
    try {
      const res  = await fetch('/api/predict-ai', { method: 'POST', headers });
      const data = await res.json();
      if (!res.ok) setError(data.error || 'Prediction failed.');
      else         setResult(data);
    } catch {
      setError('Backend unreachable — is the server running?');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      {/* CTA */}
      <div style={{
        padding: '16px 14px', borderBottom: '1px solid var(--border)',
        background: 'rgba(0,0,0,0.3)', display: 'flex', alignItems: 'center',
        justifyContent: 'space-between', flexShrink: 0, gap: 10,
      }}>
        <div>
          <div style={{ fontFamily: 'var(--display)', fontSize: 14, letterSpacing: 2, color: 'var(--cyan)', marginBottom: 3 }}>
            ⚡ AI MATCH PREDICTOR
          </div>
          <div className="mono muted" style={{ fontSize: 9, letterSpacing: 1 }}>
            Gemini 2.0 Flash analyzes live scores & predicts the outcome
          </div>
        </div>
        <motion.button
          onClick={runPrediction}
          disabled={loading}
          whileHover={{ scale: loading ? 1 : 1.04 }}
          whileTap={{ scale: 0.96 }}
          style={{
            background: loading ? 'rgba(188,19,254,0.05)' : 'linear-gradient(135deg, rgba(0,234,255,0.15), rgba(188,19,254,0.15))',
            border: `1px solid ${loading ? 'var(--border)' : 'var(--border-hot)'}`,
            color: loading ? 'var(--text-muted)' : 'var(--cyan)',
            padding: '10px 20px', fontFamily: 'var(--display)',
            fontSize: 13, letterSpacing: 2, cursor: loading ? 'not-allowed' : 'pointer',
            flexShrink: 0, whiteSpace: 'nowrap',
          }}
        >
          {loading ? '⏳ PREDICTING...' : '🔮 PREDICT BY AI'}
        </motion.button>
      </div>

      {/* Result or empty */}
      <div style={{ flex: 1, overflowY: 'auto' }}>
        {!result && !error && !loading && (
          <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center',
            justifyContent: 'center', height: '100%', gap: 14, padding: 24,
          }}>
            <div style={{ fontSize: 40, opacity: 0.25 }}>🔮</div>
            <div style={{ fontFamily: 'var(--display)', fontSize: 13, letterSpacing: 2, color: 'var(--text-muted)', textAlign: 'center' }}>
              CLICK PREDICT BY AI
            </div>
            <div className="mono muted" style={{ fontSize: 10, textAlign: 'center', maxWidth: 260, lineHeight: 1.7, letterSpacing: 1 }}>
              Gemini will analyze the live match situation and give you a winner prediction, win probability, MVP pick, and tactical analysis
            </div>
          </div>
        )}
        <AIPredictCard result={result} error={error} loading={loading} />
      </div>
    </div>
  );
}

/* ─── MAIN LEADERBOARD WITH TABS ─── */
function Leaderboard({ leaderboard, iplStandings }) {
  const [tab, setTab] = useState('ipl');

  const tabs = [
    ['ipl',     '🏏 IPL TABLE'],
    ['predict', '⚡ PREDICT'],
    ['ai',      '🔮 AI PREDICT'],
  ];

  return (
    <motion.div className="panel" style={{ height: '100%', display: 'flex', flexDirection: 'column' }} {...motionProps}>
      <div className="panel-header" style={{ flexShrink: 0 }}>
        <span className="panel-title"><IcoTrophy size={14} /> LEADERBOARD</span>
        <div style={{ display: 'flex', gap: 0, border: '1px solid var(--border)' }}>
          {tabs.map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id)}
              style={{
                background:    tab === id ? 'rgba(0,234,255,0.12)' : 'transparent',
                border:        'none',
                borderRight:   id !== 'ai' ? '1px solid var(--border)' : 'none',
                color:         tab === id ? 'var(--cyan)' : 'var(--text-muted)',
                padding:       '5px 10px',
                fontFamily:    'var(--mono)',
                fontSize:      9,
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
        <AnimatePresence mode="wait">
          {tab === 'ipl'     && <IPLStandings         key="ipl"  iplStandings={iplStandings} />}
          {tab === 'predict' && <PredictionLeaderboard key="pred" leaderboard={leaderboard} />}
          {tab === 'ai'      && <AIPredictTab          key="ai" />}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

export default Leaderboard;
