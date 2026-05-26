# 📻 RPMG Follower Tracker

All-platform social media follower tracker for **Radyo Pilipino Media Group** — Facebook, YouTube, and TikTok across all 26 pages.

---

## 🚀 Deploying to Render — Step by Step

### Step 1 — Push to GitHub

1. Create a new **private** repository on [github.com](https://github.com) named `rpmg-tracker`
2. Open your terminal and run:
   ```bash
   cd rpmg-tracker
   git init
   git add .
   git commit -m "Initial commit"
   git branch -M main
   git remote add origin https://github.com/YOUR_USERNAME/rpmg-tracker.git
   git push -u origin main
   ```

---

### Step 2 — Create a Render account
Sign up at [render.com](https://render.com) (free tier works to start).

---

### Step 3 — Add a PostgreSQL database on Render

1. In your Render dashboard → **New → PostgreSQL**
2. Name it `rpmg-tracker-db`
3. Choose the **Free** plan
4. Click **Create Database**
5. Copy the **Internal Database URL** — you'll need it shortly

---

### Step 4 — Deploy the web service

1. In your Render dashboard → **New → Web Service**
2. Connect your GitHub account and select `rpmg-tracker`
3. Fill in the settings:
   - **Name:** `rpmg-tracker`
   - **Region:** Singapore (closest to PH)
   - **Runtime:** Node
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
   - **Plan:** Free (or Starter for always-on)

---

### Step 5 — Add environment variables

In your Render web service → **Environment** tab, add these:

| Key | Value |
|-----|-------|
| `DATABASE_URL` | *(paste Internal Database URL from Step 3)* |
| `FB_ACCESS_TOKEN` | *(your Facebook Page Access Token)* |
| `YT_API_KEY` | *(your YouTube Data API v3 key)* |
| `REFRESH_CRON` | `0 8 * * *` *(daily at 8 AM — edit as needed)* |
| `NODE_ENV` | `production` |

Click **Save Changes** → Render will redeploy automatically.

---

### Step 6 — Fill in station IDs

After getting your API credentials, open `server/stations.js` and fill in the IDs for each station:

```js
{ id:'rp_nat', name:'Radyo Pilipino', fb_page_id:'123456789', yt_channel_id:'UCxxxxxxxx', ... }
```

**How to find your Facebook Page ID:**
- Go to Graph API Explorer: https://developers.facebook.com/tools/explorer
- With your access token, call: `GET /me/accounts`
- This lists all pages you manage with their numeric IDs

**How to find your YouTube Channel ID:**
- Go to your YouTube channel
- Click **Customize channel** → copy the Channel ID from the URL or About section

Commit and push the updated file — Render redeploys automatically.

---

## 🔑 Getting API Credentials

### Facebook Page Access Token
1. Go to [developers.facebook.com](https://developers.facebook.com) → **My Apps → Create App**
2. Choose **Business** type
3. Add **Pages API** product
4. Go to **Graph API Explorer**
5. Select your app → Generate User Token with these permissions:
   - `pages_read_engagement`
   - `pages_show_list`
6. Click **Generate Access Token** and copy it

> ⚠️ User tokens expire in ~60 days. For production, convert to a **long-lived Page Access Token** — see Meta docs.

### YouTube API Key
1. Go to [console.cloud.google.com](https://console.cloud.google.com)
2. Create a new project (e.g. `rpmg-tracker`)
3. **APIs & Services → Enable APIs → YouTube Data API v3**
4. **APIs & Services → Credentials → Create Credentials → API Key**
5. Copy the key and (optionally) restrict it to YouTube Data API only

---

## 🖥️ Running Locally

```bash
# 1. Install dependencies
npm install

# 2. Copy and fill in your env file
cp .env.example .env
# Edit .env with your credentials

# 3. Run (requires a local PostgreSQL or Render DB URL)
npm run dev
```

Open http://localhost:3000

---

## 📁 Project Structure

```
rpmg-tracker/
├── server/
│   ├── index.js       — Express server + API routes + cron
│   ├── db.js          — PostgreSQL queries
│   ├── fetcher.js     — Facebook + YouTube API calls
│   └── stations.js    — All station metadata (edit this!)
├── public/
│   ├── index.html     — Frontend UI
│   ├── css/style.css  — Styles
│   └── js/app.js      — Frontend logic
├── .env.example       — Environment variable template
├── .gitignore
└── package.json
```

---

## 📋 API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/api/stations` | All stations with latest follower counts |
| `POST` | `/api/refresh` | Trigger a manual API fetch now |
| `POST` | `/api/manual` | Save a manual count (body: `{station_id, platform, followers}`) |
| `GET` | `/api/history/:id/:platform` | Historical data for a station (query: `?days=30`) |

---

## 📝 Notes

- **TikTok** counts must be entered manually (Edit button) — TikTok's API requires business verification.
- **Facebook tokens** expire. Set a calendar reminder to refresh the token every 60 days, or implement the long-lived token flow.
- **Free Render tier** spins down after inactivity — upgrade to Starter ($7/mo) for always-on hosting.
- All historical data is stored in PostgreSQL, so growth charts can be added later.
