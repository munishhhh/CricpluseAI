import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { IcoTV } from './Icons';

/* ─── Commentary Entry Card ─── */
function CommentaryEntry({ entry, isLatest }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: -20, scale: 0.97 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      transition={{ duration: 0.35 }}
      style={{
        padding: '14px 16px',
        borderLeft: `3px solid ${isLatest ? 'var(--cyan)' : 'var(--border)'}`,
        background: isLatest
          ? 'rgba(0, 234, 255, 0.04)'
          : 'rgba(255,255,255,0.01)',
        marginBottom: 8,
        transition: 'border-color 0.4s',
      }}
    >
      {/* Header row */}
      <div style={{
        display: 'flex', justifyContent: 'space-between',
        alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 6,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{
            fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: 2,
            color: 'var(--cyan)', background: 'rgba(0,234,255,0.1)',
            padding: '2px 8px', border: '1px solid rgba(0,234,255,0.3)',
          }}>
            🎙 CRICPULSE AI
          </span>
          {isLatest && (
            <span style={{
              fontFamily: 'var(--mono)', fontSize: 9, letterSpacing: 1,
              color: 'var(--green)', animation: 'pulse 1.5s infinite',
            }}>● LIVE NOW</span>
          )}
        </div>
        <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 }}>
          {entry.timestamp}
        </span>
      </div>

      {/* Score snapshot */}
      <div style={{
        fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--violet)',
        letterSpacing: 1, marginBottom: 10,
        borderBottom: '1px solid var(--border)', paddingBottom: 8,
      }}>
        {entry.score}
      </div>

      {/* Commentary lines */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
        {entry.lines.map((line, i) => (
          <motion.p
            key={i}
            initial={{ opacity: 0, x: -6 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.12 }}
            style={{
              fontFamily: i === 0 ? 'var(--display)' : 'var(--sans)',
              fontSize: i === 0 ? 15 : 13,
              fontWeight: i === 0 ? 600 : 400,
              color: i === 0 ? 'var(--text)' : 'var(--text-dim)',
              lineHeight: 1.6,
              letterSpacing: i === 0 ? '0.5px' : 0,
              paddingLeft: i > 0 ? 10 : 0,
              borderLeft: i > 0 ? '2px solid rgba(188,19,254,0.3)' : 'none',
            }}
          >
            {line}
          </motion.p>
        ))}
      </div>
    </motion.div>
  );
}

/* ─── Empty State ─── */
function EmptyFeed({ isPolling }) {
  return (
    <div style={{
      display: 'flex', flexDirection: 'column', alignItems: 'center',
      justifyContent: 'center', height: '100%', gap: 16, padding: 20,
    }}>
      <div style={{ fontSize: 32, opacity: 0.3 }}>🎙</div>
      <div style={{ fontFamily: 'var(--display)', fontSize: 14, letterSpacing: 2, color: 'var(--text-muted)', textAlign: 'center' }}>
        {isPolling ? 'GENERATING LIVE COMMENTARY...' : 'START LIVE TO ACTIVATE AI COMMENTATOR'}
      </div>
      <div style={{ fontFamily: 'var(--mono)', fontSize: 10, color: 'var(--text-muted)', letterSpacing: 1, textAlign: 'center', maxWidth: 260, lineHeight: 1.7 }}>
        {isPolling
          ? 'CricPulse AI will analyze the live score and generate commentary every 60 seconds'
          : 'Click "▶ START LIVE" in the sidebar to begin the AI live commentary feed'}
      </div>
    </div>
  );
}

/* ─── Main LiveFeed ─── */
function LiveFeed({ matchState, aiCommentary = [], isPolling }) {
  const scrollRef = useRef(null);

  // Auto-scroll to top on new commentary
  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = 0;
  }, [aiCommentary.length]);

  const t1 = matchState?.teams?.[0];
  const t2 = matchState?.teams?.[1];

  return (
    <motion.div
      className="panel"
      style={{ height: '100%', display: 'flex', flexDirection: 'column' }}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.22 }}
    >
      {/* Header */}
      <div className="panel-header">
        <span className="panel-title">
          <IcoTV size={14} />
          AI LIVE COMMENTATOR
        </span>
        <div style={{ display: 'flex', align: 'center', gap: 8 }}>
          {aiCommentary.length > 0 && (
            <span style={{ fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 }}>
              {aiCommentary.length} ENTRIES
            </span>
          )}
          {matchState?.status === 'live' && (
            <span className="tag live">● LIVE</span>
          )}
        </div>
      </div>

      {/* Live score bar */}
      {matchState && t1 && (
        <div style={{
          padding: '8px 16px',
          background: 'rgba(0,0,0,0.4)',
          borderBottom: '1px solid var(--border)',
          display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0,
        }}>
          <span style={{ fontFamily: 'var(--display)', fontSize: 12, color: 'var(--cyan)', letterSpacing: 2 }}>
            {t1.name} {t1.score || 'YTB'} {t1.overs ? `(${t1.overs})` : ''}
          </span>
          <span style={{ color: 'var(--border-hot)' }}>VS</span>
          <span style={{ fontFamily: 'var(--display)', fontSize: 12, color: 'var(--text-dim)', letterSpacing: 2 }}>
            {t2?.name || '---'} {t2?.score || 'YTB'} {t2?.overs ? `(${t2.overs})` : ''}
          </span>
          <span style={{ marginLeft: 'auto', fontFamily: 'var(--mono)', fontSize: 9, color: 'var(--text-muted)', letterSpacing: 1 }}>
            POWERED BY GEMINI 2.0 FLASH
          </span>
        </div>
      )}

      {/* Commentary feed */}
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', padding: '10px 12px', overflowX: 'hidden' }}
      >
        {aiCommentary.length === 0 ? (
          <EmptyFeed isPolling={isPolling} />
        ) : (
          <AnimatePresence mode="popLayout">
            {aiCommentary.map((entry, i) => (
              <CommentaryEntry key={entry.id} entry={entry} isLatest={i === 0} />
            ))}
          </AnimatePresence>
        )}
      </div>

      {/* Footer hint */}
      <div style={{
        padding: '6px 16px',
        borderTop: '1px solid var(--border)',
        fontFamily: 'var(--mono)', fontSize: 9,
        color: 'var(--text-muted)', letterSpacing: 1,
        background: 'rgba(0,0,0,0.3)', flexShrink: 0,
        display: 'flex', justifyContent: 'space-between',
      }}>
        <span>GEMINI 2.0 FLASH · CRICKET COMMENTATOR MODE</span>
        <span style={{ color: isPolling ? 'var(--green)' : 'var(--red)' }}>
          {isPolling ? '● ACTIVE' : '○ PAUSED'}
        </span>
      </div>
    </motion.div>
  );
}

export default LiveFeed;
