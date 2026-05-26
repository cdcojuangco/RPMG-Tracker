// stations.js — Single source of truth for all RPMG pages
// fb_page_id  : numeric Facebook Page ID (find via Graph API Explorer: /me/accounts)
// yt_channel_id: YouTube Channel ID (starts with UC...)
// tk_handle   : TikTok username (manual only for now)

const stations = [
  // ── Radyo Pilipino National ─────────────────────────────
  {
    id: 'rp_nat',
    name: 'Radyo Pilipino',
    sub: 'National Brand Page',
    brand: 'radyo',
    region: 'National',
    fb_page_id: '',
    yt_channel_id: '',
    tk_handle: '',
  },
  // ── Radyo Pilipino AM Stations ──────────────────────────
  { id:'rp_dztc', name:'DZTC 828 kHz', sub:'Tarlac', brand:'radyo', region:'Tarlac', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dwpr', name:'DWPR 1296 kHz', sub:'Dagupan', brand:'radyo', region:'Dagupan', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dzlt', name:'DZLT 1188 kHz', sub:'Lucena', brand:'radyo', region:'Lucena', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dwrl', name:'DWRL 1080 kHz', sub:'Legazpi', brand:'radyo', region:'Legazpi', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dwrn', name:'DWRN 657 kHz', sub:'Naga', brand:'radyo', region:'Naga', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dzym', name:'DZYM 1539 kHz', sub:'Occidental Mindoro', brand:'radyo', region:'Occidental Mindoro', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dyrl', name:'DYRL 1035 kHz', sub:'Bacolod', brand:'radyo', region:'Bacolod', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dyrb', name:'DYRB 540 kHz', sub:'Cebu', brand:'radyo', region:'Cebu', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dyrm', name:'DYRM 1134 kHz', sub:'Dumaguete', brand:'radyo', region:'Dumaguete', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dxco', name:'DXCO 1044 kHz', sub:'Cagayan de Oro', brand:'radyo', region:'Cagayan de Oro', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dxoc', name:'DXOC 1494 kHz', sub:'Ozamiz', brand:'radyo', region:'Ozamiz', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dxgs', name:'DXGS 765 kHz', sub:'General Santos', brand:'radyo', region:'General Santos', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'rp_dxow', name:'DXOW 981 kHz', sub:'Davao', brand:'radyo', region:'Davao', fb_page_id:'', yt_channel_id:'', tk_handle:'' },

  // ── One FM National ─────────────────────────────────────
  { id:'of_nat', name:'One FM', sub:'National Brand Page', brand:'onefm', region:'National', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  // ── One FM Stations ─────────────────────────────────────
  { id:'of_dwbv', name:'DWBV 99.3 MHz', sub:'Baler', brand:'onefm', region:'Baler', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dwxt', name:'DWXT 96.1 MHz', sub:'Tarlac', brand:'onefm', region:'Tarlac', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dzlq', name:'DZLQ 98.3 MHz', sub:'Lucena', brand:'onefm', region:'Lucena', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dwgo', name:'DWGO 88.3 MHz', sub:'Legazpi', brand:'onefm', region:'Legazpi', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dzymfm', name:'DZYM 92.1 MHz', sub:'Occidental Mindoro', brand:'onefm', region:'Occidental Mindoro', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dyqs', name:'DYQS 95.1 MHz', sub:'Puerto Princesa', brand:'onefm', region:'Puerto Princesa', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dycj', name:'DYCJ 96.7 MHz', sub:'Tacloban', brand:'onefm', region:'Tacloban', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dxpq', name:'DXPQ 95.9 MHz', sub:'Butuan', brand:'onefm', region:'Butuan', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
  { id:'of_dxsp', name:'DXSP 96.1 MHz', sub:'Surigao', brand:'onefm', region:'Surigao', fb_page_id:'', yt_channel_id:'', tk_handle:'' },

  // ── RTV Tarlac ──────────────────────────────────────────
  { id:'rtv_tarlac', name:'RTV Tarlac', sub:'DWRP26 · Tarlac City', brand:'rtv', region:'Tarlac', fb_page_id:'', yt_channel_id:'', tk_handle:'' },

  // ── Radyo Pilipino Digital ──────────────────────────────
  { id:'rpd_main', name:'Radyo Pilipino Digital', sub:'Digital Brand Page', brand:'digital', region:'National', fb_page_id:'', yt_channel_id:'', tk_handle:'' },
];

module.exports = stations;
