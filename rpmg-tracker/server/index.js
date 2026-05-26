require('dotenv').config();
const express = require('express');
const cors = require('cors');
const cron = require('node-cron');
const path = require('path');

const { initDB, getLatestCounts, getPreviousCounts, setManualCount, getHistory } = require('./db');
const { refreshAll } = require('./fetcher');
const stations = require('./stations');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ── API Routes ────────────────────────────────────────────────────────────────

// GET /api/stations — return all station metadata + latest follower counts
app.get('/api/stations', async (req, res) => {
  try {
    const [latest, previous] = await Promise.all([getLatestCounts(), getPreviousCounts()]);

    const latestMap = {};
    for (const row of latest) {
      if (!latestMap[row.station_id]) latestMap[row.station_id] = {};
      latestMap[row.station_id][row.platform] = { count: row.followers, at: row.snapshot_at };
    }
    const prevMap = {};
    for (const row of previous) {
      if (!prevMap[row.station_id]) prevMap[row.station_id] = {};
      prevMap[row.station_id][row.platform] = row.followers;
    }

    const data = stations.map(s => ({
      ...s,
      fb:      latestMap[s.id]?.fb?.count  ?? null,
      yt:      latestMap[s.id]?.yt?.count  ?? null,
      tk:      latestMap[s.id]?.tk?.count  ?? null,
      prev_fb: prevMap[s.id]?.fb ?? null,
      prev_yt: prevMap[s.id]?.yt ?? null,
      prev_tk: prevMap[s.id]?.tk ?? null,
      last_updated: latestMap[s.id]?.fb?.at || latestMap[s.id]?.yt?.at || latestMap[s.id]?.tk?.at || null,
    }));

    res.json({ ok: true, data, refreshed_at: new Date().toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/refresh — manually trigger a full API fetch
app.post('/api/refresh', async (req, res) => {
  try {
    const results = await refreshAll();
    res.json({ ok: true, fetched: results.length, at: new Date().toISOString() });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// POST /api/manual — save a manual follower count (TikTok or fallback)
// Body: { station_id, platform, followers }
app.post('/api/manual', async (req, res) => {
  const { station_id, platform, followers } = req.body;
  if (!station_id || !platform || followers === undefined) {
    return res.status(400).json({ ok: false, error: 'station_id, platform, and followers are required' });
  }
  if (!['fb','yt','tk'].includes(platform)) {
    return res.status(400).json({ ok: false, error: 'platform must be fb, yt, or tk' });
  }
  try {
    await setManualCount(station_id, platform, parseInt(followers) || 0);
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ ok: false, error: err.message });
  }
});

// GET /api/history/:station_id/:platform?days=30
app.get('/api/history/:station_id/:platform', async (req, res) => {
  const { station_id, platform } = req.params;
  const days = parseInt(req.query.days) || 30;
  try {
    const rows = await getHistory(station_id, platform, days);
    res.json({ ok: true, data: rows });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// Catch-all → serve index.html (SPA)
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ── Cron ───────────────────────────────────────────────────────────────────────
const cronSchedule = process.env.REFRESH_CRON || '0 8 * * *';
cron.schedule(cronSchedule, async () => {
  console.log('⏰ Cron triggered refresh');
  await refreshAll();
});
console.log(`⏰ Auto-refresh scheduled: ${cronSchedule}`);

// ── Boot ───────────────────────────────────────────────────────────────────────
async function start() {
  await initDB();
  app.listen(PORT, () => {
    console.log(`🚀 RPMG Tracker running on http://localhost:${PORT}`);
  });
}

start().catch(err => { console.error('Fatal error:', err); process.exit(1); });
