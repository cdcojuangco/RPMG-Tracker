// ── State ─────────────────────────────────────────────────────────────────────
let allStations = [];
let brandFilter = 'all';
let platFilter  = 'all';
let sortKey     = 'total';
let sortDir     = 'desc';
let editingId   = null;

// ── Boot ──────────────────────────────────────────────────────────────────────
document.getElementById('footerYear').textContent = new Date().getFullYear();

async function init() {
  await loadStations();
}

async function loadStations() {
  try {
    const res = await fetch('/api/stations');
    const json = await res.json();
    if (!json.ok) throw new Error(json.error);
    allStations = json.data;
    updateLastRefresh(json.refreshed_at);
    renderSummary();
    render();
  } catch (err) {
    console.error('Failed to load stations:', err);
  }
}

function updateLastRefresh(ts) {
  if (!ts) return;
  const d = new Date(ts);
  document.getElementById('lastRefresh').textContent =
    'Last updated ' + d.toLocaleString('en-PH', { month:'short', day:'numeric', hour:'2-digit', minute:'2-digit' });
}

// ── Refresh ───────────────────────────────────────────────────────────────────
async function triggerRefresh() {
  const btn = document.getElementById('refreshBtn');
  const icon = document.getElementById('refreshIcon');
  btn.disabled = true;
  icon.textContent = '⟳';
  icon.style.animation = 'spin 1s linear infinite';
  try {
    await fetch('/api/refresh', { method: 'POST' });
    await loadStations();
  } catch(e) { alert('Refresh failed: ' + e.message); }
  btn.disabled = false;
  icon.style.animation = '';
  icon.textContent = '↻';
}

// ── Helpers ───────────────────────────────────────────────────────────────────
function fmt(n) {
  if (n === null || n === undefined) return '—';
  if (n >= 1_000_000) return (n/1_000_000).toFixed(1) + 'M';
  if (n >= 1_000)     return (n/1_000).toFixed(1) + 'K';
  return n.toLocaleString();
}

function delta(curr, prev) {
  if (curr === null || prev === null || prev === undefined) return '';
  const d = (curr||0) - (prev||0);
  if (d === 0) return '';
  const cls = d > 0 ? 'delta-pos' : 'delta-neg';
  return `<span class="${cls}">${d>0?'+':''}${fmt(Math.abs(d))}</span>`;
}

function total(s) { return (s.fb||0) + (s.yt||0) + (s.tk||0); }
function prevTotal(s) { return (s.prev_fb||0) + (s.prev_yt||0) + (s.prev_tk||0); }

// ── Filters ───────────────────────────────────────────────────────────────────
function setBrand(btn, val) {
  brandFilter = val;
  document.querySelectorAll('[data-brand]').forEach(b => b.classList.toggle('active', b.dataset.brand === val));
  render(); renderSummary();
}

function setPlat(btn, val) {
  platFilter = val;
  document.querySelectorAll('[data-plat]').forEach(b => b.classList.toggle('active', b.dataset.plat === val));
  render(); renderSummary();
}

function getFiltered() {
  const q = document.getElementById('searchInput').value.toLowerCase();
  return allStations.filter(s => {
    if (brandFilter !== 'all' && s.brand !== brandFilter) return false;
    if (q && !s.name.toLowerCase().includes(q) && !s.sub.toLowerCase().includes(q) && !s.region.toLowerCase().includes(q)) return false;
    return true;
  });
}

// ── Sort ──────────────────────────────────────────────────────────────────────
function sortBy(key) {
  if (sortKey === key) sortDir = sortDir === 'desc' ? 'asc' : 'desc';
  else { sortKey = key; sortDir = 'desc'; }
  document.querySelectorAll('.sort-icon').forEach(el => { el.textContent = '↕'; el.classList.remove('active'); });
  const el = document.getElementById('si-' + key);
  if (el) { el.textContent = sortDir === 'desc' ? '↓' : '↑'; el.classList.add('active'); }
  render();
}

function getSorted(rows) {
  return [...rows].sort((a, b) => {
    let av, bv;
    if (sortKey === 'name') return sortDir === 'desc' ? b.name.localeCompare(a.name) : a.name.localeCompare(b.name);
    if (sortKey === 'fb') { av = a.fb||0; bv = b.fb||0; }
    else if (sortKey === 'yt') { av = a.yt||0; bv = b.yt||0; }
    else if (sortKey === 'tk') { av = a.tk||0; bv = b.tk||0; }
    else { av = total(a); bv = total(b); }
    return sortDir === 'desc' ? bv - av : av - bv;
  });
}

// ── Summary cards ─────────────────────────────────────────────────────────────
function renderSummary() {
  const f = getFiltered();
  const plats = platFilter === 'all' ? ['fb','yt','tk'] : [platFilter];
  const totFb = f.reduce((s,r)=>s+(r.fb||0),0);
  const totYt = f.reduce((s,r)=>s+(r.yt||0),0);
  const totTk = f.reduce((s,r)=>s+(r.tk||0),0);
  const grand  = plats.reduce((s,p) => s + (p==='fb'?totFb:p==='yt'?totYt:totTk), 0);
  const prevFb = f.reduce((s,r)=>s+(r.prev_fb||0),0);
  const prevYt = f.reduce((s,r)=>s+(r.prev_yt||0),0);
  const prevTk = f.reduce((s,r)=>s+(r.prev_tk||0),0);
  const prevGrand = plats.reduce((s,p) => s + (p==='fb'?prevFb:p==='yt'?prevYt:prevTk), 0);
  const dg = grand - prevGrand;

  const cards = [
    { label: 'Total', value: grand, prev: prevGrand },
    { label: 'Facebook', value: totFb, prev: prevFb, hide: platFilter !== 'all' && platFilter !== 'fb' },
    { label: 'YouTube', value: totYt, prev: prevYt, hide: platFilter !== 'all' && platFilter !== 'yt' },
    { label: 'TikTok', value: totTk, prev: prevTk, hide: platFilter !== 'all' && platFilter !== 'tk' },
    { label: 'Pages', value: f.length, prev: null, noFmt: true },
  ];

  document.getElementById('summarySection').innerHTML = cards
    .filter(c => !c.hide)
    .map(c => `
      <div class="card">
        <div class="card-label">${c.label}</div>
        <div class="card-value">${c.noFmt ? c.value : fmt(c.value)}</div>
        <div class="card-delta">${c.prev !== null ? delta(c.value, c.prev) : ''}</div>
      </div>
    `).join('');
}

// ── Table ─────────────────────────────────────────────────────────────────────
const brandGroups = { radyo:'Radyo Pilipino — AM Stations', onefm:'One FM — FM Stations', rtv:'RTV Tarlac — TV', digital:'Radyo Pilipino Digital' };
const badgeClass  = { radyo:'badge-radyo', onefm:'badge-onefm', rtv:'badge-rtv', digital:'badge-digital' };
const badgeLabel  = { radyo:'AM', onefm:'FM', rtv:'TV', digital:'Digital' };
const showPlat    = p => platFilter === 'all' || platFilter === p;

function render() {
  const filtered = getFiltered();
  const sorted   = getSorted(filtered);
  const tbody    = document.getElementById('tableBody');
  let html       = '';
  let lastBrand  = null;

  sorted.forEach(s => {
    if (brandFilter === 'all' && s.brand !== lastBrand) {
      lastBrand = s.brand;
      html += `<tr class="section-row"><td colspan="8">${brandGroups[s.brand]||s.brand}</td></tr>`;
    }

    const mkCount = (plat) => {
      const v = s[plat];
      const pv = s['prev_'+plat];
      return `<td class="num-col">
        <div class="count-wrap">
          <div class="count-val">${fmt(v)}</div>
          <div class="count-delta">${delta(v,pv)}</div>
        </div>
      </td>`;
    };

    html += `<tr>
      <td>
        <div class="station-name">${s.name}</div>
        <div class="station-sub">${s.sub}</div>
      </td>
      <td><span class="badge ${badgeClass[s.brand]||''}">${badgeLabel[s.brand]||s.brand}</span></td>
      <td class="region-text">${s.region}</td>
      ${showPlat('fb') ? mkCount('fb') : ''}
      ${showPlat('yt') ? mkCount('yt') : ''}
      ${showPlat('tk') ? mkCount('tk') : ''}
      <td class="num-col">
        <div class="count-val">${fmt(total(s))}</div>
        <div class="count-delta">${delta(total(s), prevTotal(s))}</div>
      </td>
      <td style="text-align:center">
        <button class="edit-link" onclick="openModal('${s.id}')">Edit</button>
      </td>
    </tr>`;
  });

  // Totals row
  const totFb = filtered.reduce((a,r)=>a+(r.fb||0),0);
  const totYt = filtered.reduce((a,r)=>a+(r.yt||0),0);
  const totTk = filtered.reduce((a,r)=>a+(r.tk||0),0);
  const grand = totFb+totYt+totTk;
  html += `<tr class="total-row">
    <td colspan="3">All pages total</td>
    ${showPlat('fb') ? `<td class="num-col">${fmt(totFb)}</td>` : ''}
    ${showPlat('yt') ? `<td class="num-col">${fmt(totYt)}</td>` : ''}
    ${showPlat('tk') ? `<td class="num-col">${fmt(totTk)}</td>` : ''}
    <td class="num-col">${fmt(grand)}</td>
    <td></td>
  </tr>`;

  tbody.innerHTML = html;
}

// ── Modal ─────────────────────────────────────────────────────────────────────
function openModal(id) {
  editingId = id;
  const s = allStations.find(x => x.id === id);
  if (!s) return;
  document.getElementById('modalTitle').textContent = s.name;
  document.getElementById('mFb').value = s.fb ?? '';
  document.getElementById('mYt').value = s.yt ?? '';
  document.getElementById('mTk').value = s.tk ?? '';
  document.getElementById('modalOverlay').classList.add('open');
  document.getElementById('mFb').focus();
}

function closeModal() {
  document.getElementById('modalOverlay').classList.remove('open');
  editingId = null;
}

async function saveModal() {
  if (!editingId) return;
  const fb = document.getElementById('mFb').value;
  const yt = document.getElementById('mYt').value;
  const tk = document.getElementById('mTk').value;
  const saves = [];
  if (fb !== '') saves.push(fetch('/api/manual', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ station_id: editingId, platform:'fb', followers: parseInt(fb)||0 }) }));
  if (yt !== '') saves.push(fetch('/api/manual', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ station_id: editingId, platform:'yt', followers: parseInt(yt)||0 }) }));
  if (tk !== '') saves.push(fetch('/api/manual', { method:'POST', headers:{'Content-Type':'application/json'}, body: JSON.stringify({ station_id: editingId, platform:'tk', followers: parseInt(tk)||0 }) }));
  await Promise.all(saves);
  closeModal();
  await loadStations();
}

// ── Export ────────────────────────────────────────────────────────────────────
function exportCSV() {
  const filtered = getFiltered();
  const headers = ['Station','Sub','Brand','Region','Facebook','YouTube','TikTok','Total'];
  const rows = filtered.map(s => [
    `"${s.name}"`, `"${s.sub}"`, s.brand, `"${s.region}"`,
    s.fb??'', s.yt??'', s.tk??'', total(s)
  ].join(','));
  const blob = new Blob([[headers.join(','), ...rows].join('\n')], { type: 'text/csv' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = `rpmg_followers_${new Date().toISOString().slice(0,10)}.csv`;
  a.click();
}

// ── Keyboard shortcuts ────────────────────────────────────────────────────────
document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

// ── Init ──────────────────────────────────────────────────────────────────────
init();
