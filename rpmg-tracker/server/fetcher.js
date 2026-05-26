const axios = require('axios');
const stations = require('./stations');
const { insertSnapshots } = require('./db');

// ── Facebook ─────────────────────────────────────────────────────────────────
async function fetchFacebook() {
  const token = process.env.FB_ACCESS_TOKEN;
  if (!token) { console.warn('⚠️  FB_ACCESS_TOKEN not set — skipping Facebook fetch'); return []; }

  const pages = stations.filter(s => s.fb_page_id);
  if (!pages.length) { console.warn('⚠️  No Facebook page IDs configured in stations.js'); return []; }

  const results = [];
  for (const station of pages) {
    try {
      const { data } = await axios.get(
        `https://graph.facebook.com/v19.0/${station.fb_page_id}`,
        { params: { fields: 'fan_count', access_token: token } }
      );
      results.push({ station_id: station.id, platform: 'fb', followers: data.fan_count || 0 });
      console.log(`  ✓ FB ${station.name}: ${data.fan_count}`);
    } catch (err) {
      console.error(`  ✗ FB ${station.name}:`, err.response?.data?.error?.message || err.message);
    }
  }
  return results;
}

// ── YouTube ───────────────────────────────────────────────────────────────────
async function fetchYouTube() {
  const apiKey = process.env.YT_API_KEY;
  if (!apiKey) { console.warn('⚠️  YT_API_KEY not set — skipping YouTube fetch'); return []; }

  const channels = stations.filter(s => s.yt_channel_id);
  if (!channels.length) { console.warn('⚠️  No YouTube channel IDs configured in stations.js'); return []; }

  // YouTube supports batch requests (up to 50 IDs at once)
  const ids = channels.map(s => s.yt_channel_id).join(',');
  const results = [];
  try {
    const { data } = await axios.get('https://www.googleapis.com/youtube/v3/channels', {
      params: { part: 'statistics', id: ids, key: apiKey }
    });
    for (const item of data.items || []) {
      const station = channels.find(s => s.yt_channel_id === item.id);
      if (!station) continue;
      const subs = parseInt(item.statistics.subscriberCount || 0);
      results.push({ station_id: station.id, platform: 'yt', followers: subs });
      console.log(`  ✓ YT ${station.name}: ${subs}`);
    }
  } catch (err) {
    console.error('  ✗ YouTube batch fetch:', err.response?.data?.error?.message || err.message);
  }
  return results;
}

// ── Main refresh ──────────────────────────────────────────────────────────────
async function refreshAll() {
  console.log(`\n🔄 Refreshing follower counts — ${new Date().toISOString()}`);
  const [fbRows, ytRows] = await Promise.all([fetchFacebook(), fetchYouTube()]);
  const all = [...fbRows, ...ytRows];
  if (all.length) {
    await insertSnapshots(all);
    console.log(`✅ Saved ${all.length} snapshots to database`);
  } else {
    console.log('ℹ️  No API data fetched (check your credentials and station IDs)');
  }
  return all;
}

module.exports = { refreshAll };
