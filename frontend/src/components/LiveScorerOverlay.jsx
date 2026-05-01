import React from 'react';

function LiveScorerOverlay({ matchState }) {
  if (!matchState) return null;

  return (
    <div className="hud-overlay">
      <div className="panel-header" style={{ padding: '10px 15px' }}>
        <h3 className="neon-text-cyan" style={{ margin: 0, fontSize: '16px' }}>HUD: MATCH CORE</h3>
      </div>
      <div style={{ padding: '15px', textAlign: 'center' }}>
        <h4 style={{ color: 'var(--text-secondary)', margin: '0 0 5px 0' }}>{matchState.team1} vs {matchState.team2}</h4>
        <div className="main-score neon-text-cyan" style={{ fontSize: '36px', margin: '5px 0' }}>{matchState.score}</div>
        <div className="match-info" style={{ fontSize: '14px' }}>Overs: {matchState.overs}</div>
        
        <div style={{ marginTop: '10px', display: 'flex', justifyContent: 'space-around', fontSize: '12px' }}>
          <div className="neon-text-cyan">Bat: {matchState.striker}</div>
          <div className="neon-text-violet">Bowl: {matchState.bowler}</div>
        </div>
      </div>
    </div>
  );
}

export default LiveScorerOverlay;
