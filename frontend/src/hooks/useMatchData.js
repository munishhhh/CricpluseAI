import { useState, useEffect, useRef, useCallback } from 'react';

const WS_URL = 'ws://localhost:8000/ws/live-match';

export function useMatchData() {
  const [matchState,    setMatchState]    = useState(null);
  const [leaderboard,   setLeaderboard]   = useState([]);
  const [iplStandings,  setIplStandings]  = useState([]);
  const [aiCommentary,  setAiCommentary]  = useState([]); // rolling AI commentary log
  const [wsConnected,   setWsConnected]   = useState(false);
  const [isPolling,     setIsPolling]     = useState(false);
  const [apiError,      setApiError]      = useState(null);
  const wsRef = useRef(null);

  const connect = useCallback(() => {
    if (wsRef.current && wsRef.current.readyState < 2) return;
    const ws = new WebSocket(WS_URL);
    wsRef.current = ws;

    ws.onopen  = () => { setWsConnected(true); setApiError(null); };
    ws.onmessage = (evt) => {
      try {
        const msg = JSON.parse(evt.data);
        if (msg.type === 'match_update')          setMatchState(msg.payload);
        if (msg.type === 'leaderboard_update')    setLeaderboard(msg.payload);
        if (msg.type === 'ipl_standings')         setIplStandings(msg.payload);
        if (msg.type === 'poll_status')           setIsPolling(msg.payload === 'started');
        if (msg.type === 'error')                 setApiError(msg.payload);
        if (msg.type === 'api_interrupted')       setApiError(msg.payload);
        if (msg.type === 'ai_commentary')         setAiCommentary(prev => [msg.payload, ...prev].slice(0, 20));
        if (msg.type === 'ai_commentary_history') setAiCommentary(msg.payload);
      } catch { /* ignore */ }
    };
    ws.onclose = () => { setWsConnected(false); setTimeout(connect, 4000); };
    ws.onerror = () => ws.close();
  }, []);

  useEffect(() => {
    connect();
    return () => wsRef.current?.close();
  }, [connect]);

  const startPolling = useCallback(() => {
    setApiError(null);
    wsRef.current?.send(JSON.stringify({ type: 'start_poll' }));
  }, []);

  const stopPolling = useCallback(() => {
    wsRef.current?.send(JSON.stringify({ type: 'stop_poll' }));
  }, []);

  return {
    matchState, leaderboard, iplStandings,
    aiCommentary, wsConnected, isPolling, apiError,
    startPolling, stopPolling
  };
}
