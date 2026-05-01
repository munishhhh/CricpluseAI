/**
 * CricPulse AI — Backend
 * API: Crickbuzz Official APIs (RapidAPI)
 * KEY DESIGN: Polling only starts when user clicks "START LIVE" button.
 * Poll interval: 60s to protect free tier quota.
 */
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

const express   = require('express');
const http      = require('http');
const WebSocket = require('ws');
const cors      = require('cors');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const sqlite3   = require('sqlite3').verbose();

/* ════════ API KEYS (from .env) ════════ */
const RAPIDAPI_KEY  = process.env.RAPIDAPI_KEY  || '';
const RAPIDAPI_HOST = process.env.RAPIDAPI_HOST || 'crickbuzz-official-apis.p.rapidapi.com';
const CRICBUZZ_BASE = `https://${RAPIDAPI_HOST}`;
const GEMINI_KEY    = process.env.GEMINI_API_KEY || '';

const RAPID_HEADERS = {
  'x-rapidapi-key':  RAPIDAPI_KEY,
  'x-rapidapi-host': RAPIDAPI_HOST,
  'Content-Type':    'application/json',
};

const POLL_INTERVAL = 60000; // 60s — safe for free tier (~1 req/min)
const PORT          = process.env.PORT || 8000;

/* ════════ SERVER ════════ */
const app    = express();
const server = http.createServer(app);
const wss    = new WebSocket.Server({ server, path: '/ws/live-match' });

app.use(cors({ origin: '*' }));
app.use(express.json());

/* ════════ DATABASE ════════ */
const db = new sqlite3.Database(':memory:');
db.serialize(() => {
  db.run(`CREATE TABLE users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT, score INTEGER DEFAULT 0, correct INTEGER DEFAULT 0)`);
  db.run(`CREATE TABLE predictions (id INTEGER PRIMARY KEY AUTOINCREMENT, ball_id TEXT, prediction TEXT, result TEXT)`);
  const stmt = db.prepare('INSERT INTO users (name,score,correct) VALUES(?,?,?)');
  [['CyberCricket',2450,12],['NeonStriker',1980,9],['VoidRunner',1750,8],
   ['SixMachine',1600,7],['YorkerKing',1450,6],['SpinWizard',1300,5],
   ['BoundaryHawk',1150,4],['WicketKeeper',950,3],['LBWLord',800,2],['SquareLeg',500,1]
  ].forEach(u => stmt.run(u));
  stmt.finalize();
});

/* ════════ IPL 2025 POINTS TABLE ════════ */
const IPL_POINTS_TABLE = [
  { rank:1,  team:'PBKS', fullName:'Punjab Kings',                p:14, w:9, l:4,  nr:1, pts:19, nrr:'+0.372', qualified:true  },
  { rank:2,  team:'RCB',  fullName:'Royal Challengers Bengaluru', p:14, w:9, l:4,  nr:1, pts:19, nrr:'+0.301', qualified:true, champion:true },
  { rank:3,  team:'GT',   fullName:'Gujarat Titans',              p:14, w:9, l:5,  nr:0, pts:18, nrr:'+0.254', qualified:true  },
  { rank:4,  team:'MI',   fullName:'Mumbai Indians',              p:14, w:8, l:6,  nr:0, pts:16, nrr:'+1.142', qualified:true  },
  { rank:5,  team:'DC',   fullName:'Delhi Capitals',              p:14, w:7, l:6,  nr:1, pts:15, nrr:'+0.011', qualified:false },
  { rank:6,  team:'SRH',  fullName:'Sunrisers Hyderabad',         p:14, w:6, l:7,  nr:1, pts:13, nrr:'-0.241', qualified:false },
  { rank:7,  team:'LSG',  fullName:'Lucknow Super Giants',        p:14, w:6, l:8,  nr:0, pts:12, nrr:'-0.376', qualified:false },
  { rank:8,  team:'KKR',  fullName:'Kolkata Knight Riders',       p:14, w:5, l:7,  nr:2, pts:12, nrr:'-0.305', qualified:false },
  { rank:9,  team:'RR',   fullName:'Rajasthan Royals',            p:14, w:4, l:10, nr:0, pts:8,  nrr:'-0.549', qualified:false },
  { rank:10, team:'CSK',  fullName:'Chennai Super Kings',         p:14, w:4, l:10, nr:0, pts:8,  nrr:'-0.647', qualified:false },
];

/* ════════ STATE ════════ */
let matchCache     = null;
let pollTimer      = null;
let isPolling      = false;
let aiCommentLog   = [];  // rolling log of AI commentary lines
const genAI        = new GoogleGenerativeAI(GEMINI_KEY);
const geminiModel  = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

/* ════════ CRICBUZZ API ════════ */
async function cricGet(path) {
  const res = await fetch(`${CRICBUZZ_BASE}${path}`, {
    headers: RAPID_HEADERS,
    signal: AbortSignal.timeout(10000)
  });
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${path}`);
  return res.json();
}

/* ════════ EXTRACT MATCHES FROM LIVE LIST ════════ */
function extractLiveMatches(json) {
  const matches = [];
  for (const typeMatch of (json.typeMatches || [])) {
    for (const seriesMatch of (typeMatch.seriesMatches || [])) {
      const wrapper = seriesMatch.seriesAdWrapper;
      if (!wrapper) continue;
      for (const m of (wrapper.matches || [])) {
        if (m.matchInfo) {
          matches.push({
            id:         m.matchInfo.matchId,
            seriesName: wrapper.seriesName || '',
            format:     m.matchInfo.matchFormat || '',
            state:      m.matchInfo.state || '',
            status:     m.matchInfo.status || '',
            team1:      m.matchInfo.team1,
            team2:      m.matchInfo.team2,
            venue:      m.matchInfo.venueInfo,
            score:      m.matchScore || {},
          });
        }
      }
    }
  }
  return matches;
}

/* ════════ NORMALIZE MATCH (score comes directly from live list) ════════ */
function normalizeMatch(match) {
  try {
    const t1 = match.team1;
    const t2 = match.team2;
    const s1 = match.score?.team1Score?.inngs1;
    const s2 = match.score?.team2Score?.inngs1;

    const teams = [
      { name: t1?.teamSName || '', score: s1 ? `${s1.runs}/${s1.wickets}` : null, overs: s1?.overs ?? null },
      { name: t2?.teamSName || '', score: s2 ? `${s2.runs}/${s2.wickets}` : null, overs: s2?.overs ?? null },
    ];

    return {
      matchId:     match.id,
      status:      match.state?.toLowerCase().includes('progress') ? 'live' : match.state?.toLowerCase() || 'live',
      venue:       match.venue ? `${match.venue.ground}, ${match.venue.city}` : '',
      toss:        match.status || '',
      seriesName:  match.seriesName || '',
      teams,
      batters:     [],   // will be filled from commentary endpoint if available
      bowler:      null,
      commentary:  matchCache?.matchId === match.id ? (matchCache.commentary || []) : [],
      recentBalls: matchCache?.matchId === match.id ? (matchCache.recentBalls || []) : [],
      crr:         null,
      rrr:         null,
      result:      match.status || '',
    };
  } catch (e) {
    console.error('[normalize]', e.message);
    return null;
  }
}

/* ════════ SINGLE POLL CYCLE ════════ */
async function pollOnce() {
  console.log('[poll] Fetching live matches...');
  try {
    const json = await cricGet('/matches/live');
    const all  = extractLiveMatches(json);

    if (!all.length) {
      broadcast('error', 'No live matches right now.');
      return;
    }

    // Prefer IPL 2026 T20
    const match = all.find(m =>
      m.format === 'T20' &&
      (m.seriesName.toLowerCase().includes('ipl') || m.seriesName.toLowerCase().includes('indian premier'))
    ) || all.find(m => m.state?.toLowerCase().includes('progress'))
      || all[0];

    const normalized = normalizeMatch(match);
    if (normalized) {
      matchCache = normalized;
      broadcast('match_update', matchCache);
      console.log(`[poll] ✓ ${match.team1?.teamSName} vs ${match.team2?.teamSName} | ${match.state} | ${normalized.teams[0].score ?? 'yet to bat'}`);
      // Fire AI commentary asynchronously — don't block poll
      generateAICommentary(normalized).catch(e => console.error('[ai-commentary]', e.message));
    }
  } catch (err) {
    const is429 = err.message?.includes('429');
    console.error('[poll]', err.message);
    broadcast('api_interrupted', is429
      ? '⚠ Rate limited. Try again in a minute.'
      : `⚠ API error: ${err.message}`);
    if (is429) stopPoller(); // Stop auto-retry on rate limit — user must restart
  }
}

/* ════════ AI LIVE COMMENTATOR ════════ */
async function generateAICommentary(match) {
  const t1    = match.teams?.[0];
  const t2    = match.teams?.[1];
  const score1 = t1?.score ? `${t1.name}: ${t1.score} (${t1.overs} ov)` : `${t1?.name || 'Team 1'}: yet to bat`;
  const score2 = t2?.score ? `${t2.name}: ${t2.score} (${t2.overs} ov)` : `${t2?.name || 'Team 2'}: yet to bat`;

  const prompt = `You are "CricPulse AI" — a legendary, electrifying cricket commentator. 
You are live at a cyberpunk digital stadium. Your style: Sharp, witty, dramatic. 
Use cricket lingo, player psychology, match pressure analysis.
NEVER use generic phrases like "It's a great day for cricket". 
Be specific to what the scoreline implies — chase pressure, batting collapse, dominant bowling, etc.

LIVE MATCH: ${match.seriesName || 'IPL 2026'}
Venue: ${match.venue || 'N/A'}
Toss: ${match.toss || 'N/A'}
Score: ${score1} | ${score2}
Match status: ${match.result || match.toss || 'In Progress'}

Task: Write EXACTLY 3 commentary lines as if you're live on air RIGHT NOW.
Each line should be a separate paragraph.
Line 1: React dramatically to the current match situation/scoreline.
Line 2: Tactical insight — what must the batting/bowling team do?
Line 3: Bold prediction for the next 5 overs.

Do NOT use bullet points or numbering. Just 3 paragraphs separated by newlines.`;

  const result = await geminiModel.generateContent(prompt);
  const text   = result.response.text().trim();
  const lines  = text.split('\n').map(l => l.trim()).filter(Boolean);

  const entry = {
    id:        Date.now(),
    timestamp: new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
    score:     `${score1} | ${score2}`,
    lines,
  };

  // Keep last 20 AI commentary entries
  aiCommentLog.unshift(entry);
  if (aiCommentLog.length > 20) aiCommentLog = aiCommentLog.slice(0, 20);

  broadcast('ai_commentary', entry);
  console.log(`[ai-commentary] ✓ Generated ${lines.length} lines for ${t1?.name} vs ${t2?.name}`);
}

/* ════════ POLLER CONTROL ════════ */
function startPoller() {
  if (isPolling) return;
  isPolling = true;
  console.log('[poll] ▶ Started (60s interval)');
  broadcast('poll_status', 'started');
  pollOnce(); // immediate first fetch
  pollTimer = setInterval(pollOnce, POLL_INTERVAL);
}

function stopPoller() {
  clearInterval(pollTimer);
  pollTimer  = null;
  isPolling  = false;
  console.log('[poll] ■ Stopped');
  broadcast('poll_status', 'stopped');
}

/* ════════ BROADCAST ════════ */
function broadcast(type, payload) {
  const msg = JSON.stringify({ type, payload });
  wss.clients.forEach(c => c.readyState === WebSocket.OPEN && c.send(msg));
}

function broadcastLeaderboard() {
  db.all('SELECT name,score,correct FROM users ORDER BY score DESC LIMIT 10', [], (err, rows) => {
    if (!err) broadcast('leaderboard_update', rows);
  });
  broadcast('ipl_standings', IPL_POINTS_TABLE);
}

/* ════════ WEBSOCKET ════════ */
wss.on('connection', (ws) => {
  console.log('[ws] client connected');

  // Send current state immediately
  ws.send(JSON.stringify({ type: 'poll_status', payload: isPolling ? 'started' : 'stopped' }));
  if (matchCache)  ws.send(JSON.stringify({ type: 'match_update', payload: matchCache }));
  if (aiCommentLog.length) ws.send(JSON.stringify({ type: 'ai_commentary_history', payload: aiCommentLog }));
  broadcastLeaderboard();

  ws.on('message', (raw) => {
    try {
      const msg = JSON.parse(raw);
      if (msg.type === 'start_poll') startPoller();
      if (msg.type === 'stop_poll')  stopPoller();
    } catch { /* ignore */ }
  });

  ws.on('close', () => console.log('[ws] client disconnected'));
});

/* ════════ API: CHAT ════════ */
app.post('/api/chat', async (req, res) => {
  const { message, matchState } = req.body;
  const apiKey = req.headers['x-gemini-api-key'] || GEMINI_KEY;

  const s = matchState || matchCache;
  const scoreCtx = s?.teams?.map(t => `${t.name}: ${t.score || 'yet to bat'} (${t.overs || 0} ov)`).join(' | ') || 'N/A';
  const lastBall  = s?.commentary?.[0]?.text || 'N/A';
  const batters   = s?.batters?.map(b => `${b.name} ${b.runs}(${b.balls}) SR:${b.sr}`).join(', ') || 'N/A';
  const bowlerCtx = s?.bowler ? `${s.bowler.name} ${s.bowler.wickets}/${s.bowler.runs} (${s.bowler.overs} ov)` : 'N/A';

  const prompt = `You are CricPulse — an electrifying, witty IPL AI co-host live in a cyberpunk dashboard.

LIVE MATCH: ${s?.seriesName || 'IPL 2026'}
Scores: ${scoreCtx}
Last delivery: ${lastBall}
At crease: ${batters}
Bowling: ${bowlerCtx}
CRR: ${s?.crr || 'N/A'} | RRR: ${s?.rrr || 'N/A'}
Venue: ${s?.venue || 'N/A'}
Context: ${s?.toss || ''}

STYLE: Max 3-4 punchy sentences. Hype, cricket-savvy, confident predictions. Don't repeat score unless asked. React to last ball with energy. Use cricket lingo naturally.

User: "${message}"`;

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    res.json({ reply: result.response.text().trim() });
  } catch (err) {
    console.error('[chat]', err.message);
    if (err.message?.includes('API_KEY') || err.message?.includes('400')) return res.status(401).json({ error: 'Invalid Gemini API key.' });
    if (err.message?.includes('429')) return res.status(429).json({ error: 'Gemini rate limit. Try again shortly.' });
    res.status(500).json({ error: `AI error: ${err.message}` });
  }
});

/* ════════ API: PREDICT (manual) ════════ */
app.post('/api/predict', (req, res) => {
  const { prediction } = req.body;
  if (!prediction) return res.status(400).json({ error: 'prediction required' });
  const ballId = `b_${Date.now()}`;
  db.run('INSERT INTO predictions (ball_id,prediction) VALUES(?,?)', [ballId, prediction], (err) => {
    if (err) return res.status(500).json({ error: 'DB error' });
    res.json({ ok: true, locked: prediction });
  });
});

/* ════════ API: PREDICT-AI (Gemini match prediction) ════════ */
app.post('/api/predict-ai', async (req, res) => {
  const apiKey = req.headers['x-gemini-api-key'] || GEMINI_KEY;
  if (!apiKey) return res.status(401).json({ error: 'No Gemini API key. Set it in the AI Co-Host panel.' });

  const s = matchCache;
  if (!s) return res.status(404).json({ error: 'No live match data yet. Start the live feed first.' });

  const t1 = s.teams?.[0];
  const t2 = s.teams?.[1];
  const score1 = t1?.score ? `${t1.name}: ${t1.score} (${t1.overs} ov)` : `${t1?.name}: yet to bat`;
  const score2 = t2?.score ? `${t2.name}: ${t2.score} (${t2.overs} ov)` : `${t2?.name}: yet to bat`;

  const prompt = `You are CricPulse AI — a data-driven cricket prediction engine. Analyze the live match below and give a structured prediction.

LIVE MATCH: ${s.seriesName || 'IPL 2026'}
Venue: ${s.venue || 'N/A'}
Toss: ${s.toss || 'N/A'}
Score: ${score1} | ${score2}
Current status: ${s.result || 'In Progress'}
CRR: ${s.crr || 'N/A'} | RRR: ${s.rrr || 'N/A'}

Respond in this EXACT JSON format (no markdown, just raw JSON):
{
  "winner": "Team name",
  "winProbability": "XX%",
  "winMargin": "e.g. by 23 runs or by 4 wickets",
  "keyFactor": "One sentence on the deciding factor",
  "mvp": "Most likely Player of the Match and why (1 sentence)",
  "scoreProjection": "e.g. RR projected 168, DC chase target",
  "confidence": "High / Medium / Low",
  "analysis": "2-3 sentence dramatic analysis of the match situation"
}`;

  try {
    const model = new GoogleGenerativeAI(apiKey).getGenerativeModel({ model: 'gemini-2.0-flash' });
    const result = await model.generateContent(prompt);
    let text = result.response.text().trim();
    // Strip markdown code fences if present
    text = text.replace(/^```json\s*/i, '').replace(/^```\s*/i, '').replace(/\s*```$/,'').trim();
    const prediction = JSON.parse(text);
    res.json({ ok: true, prediction, generatedAt: new Date().toLocaleTimeString('en-IN') });
  } catch (err) {
    console.error('[predict-ai]', err.message);
    if (err.message?.includes('401') || err.message?.includes('API_KEY')) return res.status(401).json({ error: 'Invalid Gemini API key.' });
    if (err.message?.includes('429')) return res.status(429).json({ error: 'Gemini rate limit. Try in a moment.' });
    if (err instanceof SyntaxError) return res.status(500).json({ error: 'AI returned malformed response. Try again.' });
    res.status(500).json({ error: err.message });
  }
});

/* ════════ API: CONFIG (lets frontend know the default Gemini key) ════════ */
// Returns only whether a key exists, not the key itself — safer for sharing
app.get('/api/config', (_req, res) => {
  res.json({
    hasGeminiKey:  !!GEMINI_KEY,
    hasRapidKey:   !!RAPIDAPI_KEY,
    // Send masked key so frontend can pre-fill the field (first 8 chars only)
    geminiKeyHint: GEMINI_KEY ? GEMINI_KEY.slice(0, 8) + '...' : null,
  });
});

/* ════════ API: IPL STANDINGS ════════ */
app.get('/api/ipl-standings', (_req, res) => res.json({ data: IPL_POINTS_TABLE }));

/* ════════ START ════════ */
server.listen(PORT, () => {
  console.log(`\n🏑 CricPulse AI Backend — PORT ${PORT}`);
  console.log(`   API: Crickbuzz Official APIs (RapidAPI)`);
  console.log(`   RapidAPI Key: ${RAPIDAPI_KEY ? '✓ Loaded from .env' : '✗ MISSING — set RAPIDAPI_KEY in .env'}`);
  console.log(`   Gemini Key:   ${GEMINI_KEY   ? '✓ Loaded from .env' : '✗ MISSING — set GEMINI_API_KEY in .env'}`);
  console.log(`   Polling: MANUAL — user clicks START LIVE button`);
  console.log(`   Interval: ${POLL_INTERVAL / 1000}s when active\n`);
});
