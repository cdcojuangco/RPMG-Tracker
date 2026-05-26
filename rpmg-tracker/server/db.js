const { Pool } = require('pg');

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL && process.env.DATABASE_URL.includes('render.com')
    ? { rejectUnauthorized: false }
    : false,
});

async function initDB() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS follower_snapshots (
      id          SERIAL PRIMARY KEY,
      station_id  TEXT NOT NULL,
      platform    TEXT NOT NULL,       -- 'fb', 'yt', 'tk'
      followers   INTEGER NOT NULL DEFAULT 0,
      snapshot_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE INDEX IF NOT EXISTS idx_snapshots_station_platform
      ON follower_snapshots (station_id, platform, snapshot_at DESC);

    CREATE TABLE IF NOT EXISTS manual_overrides (
      station_id  TEXT NOT NULL,
      platform    TEXT NOT NULL,
      followers   INTEGER NOT NULL DEFAULT 0,
      updated_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      PRIMARY KEY (station_id, platform)
    );
  `);
  console.log('✅ Database ready');
}

// Get latest snapshot for every station × platform
async function getLatestCounts() {
  const result = await pool.query(`
    SELECT DISTINCT ON (station_id, platform)
      station_id, platform, followers, snapshot_at
    FROM follower_snapshots
    ORDER BY station_id, platform, snapshot_at DESC
  `);
  return result.rows;
}

// Get the snapshot just before the latest (for delta calculation)
async function getPreviousCounts() {
  const result = await pool.query(`
    SELECT station_id, platform, followers, snapshot_at FROM (
      SELECT station_id, platform, followers, snapshot_at,
        ROW_NUMBER() OVER (PARTITION BY station_id, platform ORDER BY snapshot_at DESC) AS rn
      FROM follower_snapshots
    ) ranked WHERE rn = 2
  `);
  return result.rows;
}

// Insert a batch of snapshots
async function insertSnapshots(rows) {
  if (!rows.length) return;
  const values = rows.map((r, i) =>
    `($${i*3+1}, $${i*3+2}, $${i*3+3})`
  ).join(', ');
  const flat = rows.flatMap(r => [r.station_id, r.platform, r.followers]);
  await pool.query(
    `INSERT INTO follower_snapshots (station_id, platform, followers) VALUES ${values}`,
    flat
  );
}

// Manual override (for TikTok or pages without API)
async function setManualCount(station_id, platform, followers) {
  await pool.query(`
    INSERT INTO manual_overrides (station_id, platform, followers, updated_at)
    VALUES ($1, $2, $3, NOW())
    ON CONFLICT (station_id, platform) DO UPDATE
      SET followers = $3, updated_at = NOW()
  `, [station_id, platform, followers]);

  // Also record as a snapshot for history
  await pool.query(`
    INSERT INTO follower_snapshots (station_id, platform, followers)
    VALUES ($1, $2, $3)
  `, [station_id, platform, followers]);
}

async function getHistory(station_id, platform, days = 30) {
  const result = await pool.query(`
    SELECT DATE_TRUNC('day', snapshot_at) AS day, MAX(followers) AS followers
    FROM follower_snapshots
    WHERE station_id = $1 AND platform = $2
      AND snapshot_at >= NOW() - INTERVAL '${days} days'
    GROUP BY 1
    ORDER BY 1 ASC
  `, [station_id, platform]);
  return result.rows;
}

module.exports = { initDB, getLatestCounts, getPreviousCounts, insertSnapshots, setManualCount, getHistory, pool };
