/*
 * A.M.Y. Dashboard  –  v3.8.1
 * Copyright (c) 2026 ESPerimente. Alle Rechte vorbehalten.
 * Nutzung gemäß LICENSE erlaubt – Veränderung und Weiterverbreitung nicht.
 * https://github.com/ESPerimente/amy-dashboard
 *
 * Vollbild-Dashboard für Home Assistant: 3D-Gehirn (Neuronen = Geräte),
 * Assist-Pipeline, Chat, Kameras, Netzwerk, Energie, Server, Klima,
 * Kalender & Müllabfuhr, automatische Tablet-Ansicht. Visueller Editor.
 * Keine Abhängigkeiten.
 */
const AMY_VERSION = '3.8.1';

const TAB_DEFS = {
  brain:   { name: 'Gehirn',   icon: 'mdi:brain' },
  chat:    { name: 'Chat',     icon: 'mdi:message-text-outline' },
  cameras: { name: 'Kameras',  icon: 'mdi:cctv' },
  net:     { name: 'Netzwerk', icon: 'mdi:zigbee' },
  energy:  { name: 'Energie',  icon: 'mdi:transmission-tower' },
  climate: { name: 'Klima',    icon: 'mdi:thermometer' },
  calendar:{ name: 'Kalender', icon: 'mdi:calendar-month' },
  server:  { name: 'Server',   icon: 'mdi:server' },
  house:   { name: 'Haus',     icon: 'mdi:home-outline' },
  timer:   { name: 'Timer',    icon: 'mdi:timer-outline' },
};
const INFO_TYPES = { brain: 'Gehirn', lights: 'Lichter an', battery: 'Akku (niedrigster)', climate: 'Klima (Ø innen)', calendar: 'Termine & Müll', timer: 'Nächster Timer', weather: 'Wetter', connection: 'Verbindung', power: 'Leistung gesamt' };
const BRAIN_DOMAINS = ['light', 'switch', 'input_boolean', 'fan', 'climate', 'cover', 'lock', 'media_player', 'camera', 'binary_sensor', 'sensor', 'person', 'device_tracker', 'automation', 'timer', 'vacuum', 'remote'];
const ACTIVE = ['on', 'open', 'playing', 'home', 'heat', 'cool', 'heat_cool', 'unlocked', 'active', 'recording', 'streaming', 'cleaning'];
const TOGGLE = ['light', 'switch', 'input_boolean', 'fan', 'automation'];
const HI_DOMAINS = ['light', 'switch', 'fan', 'media_player', 'climate', 'cover', 'input_boolean', 'lock', 'vacuum', 'binary_sensor'];
const HI_BIN = ['motion', 'door', 'window', 'occupancy', 'presence', 'opening', 'garage_door', 'moisture', 'smoke'];
function lit(id, st) {
  if (!st) return false;
  const d = id.split('.')[0];
  if (!HI_DOMAINS.includes(d)) return false;
  if (d === 'binary_sensor' && !HI_BIN.includes(st.attributes.device_class)) return false;
  return ACTIVE.includes(st.state);
}
function camName(st, id) {
  return String((st && st.attributes.friendly_name) || id).replace(/[\s_-]*(sd|hd)[\s_-]*stream$/i, '').replace(/[\s_-]*(live[\s_-]*view|kamera|camera)$/i, '').trim() || id;
}
const WEATHER_DE = { sunny: 'sonnig', 'clear-night': 'klar', cloudy: 'bewölkt', partlycloudy: 'teils bewölkt', rainy: 'Regen', pouring: 'Starkregen', snowy: 'Schnee', 'snowy-rainy': 'Schneeregen', fog: 'Nebel', windy: 'windig', 'windy-variant': 'windig', hail: 'Hagel', lightning: 'Gewitter', 'lightning-rainy': 'Gewitter', exceptional: 'Unwetter' };
const STATE_DE = { on: 'an', off: 'aus', open: 'offen', closed: 'zu', home: 'zuhause', not_home: 'weg', playing: 'spielt', paused: 'pausiert', idle: 'bereit', unavailable: 'nicht verfügbar', unknown: 'unbekannt', locked: 'verriegelt', unlocked: 'offen', active: 'läuft', standby: 'Standby' };
const DAYS = ['SO', 'MO', 'DI', 'MI', 'DO', 'FR', 'SA'];
const MOOD_TXT = { idle: 'BEREIT', listen: 'ICH HÖRE', think: 'DENKE', speak: 'SPRECHE' };
const SILENT = 'data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA=';

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = (v) => { const n = parseFloat(v); return Number.isNaN(n) ? null : n; };
const BAD = (s) => !s || s.state === 'unavailable' || s.state === 'unknown';
const pad = (n) => String(n).padStart(2, '0');
const de = (s) => STATE_DE[s] || s;
const asList = (v) => (Array.isArray(v) ? v : v ? [v] : []);
const ent = (v) => (typeof v === 'string' ? { entity: v } : v || {});

/* Mini-Markdown für Assistenten-Antworten: **fett**, *kursiv*, `code`, Listen, Absätze; Emoji-Themen auf eigene Zeile */
function md(txt) {
  let h = esc(String(txt ?? '').replace(/\r/g, '').trim());
  h = h.replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/__(.+?)__/g, '<b>$1</b>')
    .replace(/(^|[\s(])\*(?!\s)([^*\n]+?)\*(?=[\s.,!?)]|$)/g, '$1<i>$2</i>')
    .replace(/`([^`\n]+)`/g, '<code>$1</code>')
    .replace(/^#{1,4}\s*(.+)$/gm, '<b>$1</b>');
  try { h = h.replace(/([.!?:)])\s+(?=\p{Extended_Pictographic})/gu, '$1\n'); } catch (e) { /* alter Browser */ }
  return h.split('\n').map((l) => l.trim()).filter((l, i, a) => l || (i && a[i - 1]))
    .map((l) => (/^([-•*]|\d+\.)\s+/.test(l) ? '<span class="mli">' + l.replace(/^([-•*])\s+/, '') + '</span>' : l ? '<span class="mdl">' + l + '</span>' : ''))
    .join('');
}
/* Antworten glätten: Emojis, Überschriften, Aufzählungen und Markdown raus, Fließtext daraus machen */
function plainReply(txt) {
  let t = String(txt ?? '').replace(/\r/g, '');
  try { t = t.replace(/\p{Extended_Pictographic}|[\uFE0E\uFE0F\u200D]/gu, ''); } catch (e) { /* alter Browser */ }
  const lines = t.split('\n').map((x) => x.replace(/[ \t]+/g, ' ').trim()).filter(Boolean);
  const out = [];
  lines.forEach((raw) => {
    const isHead = /^#{1,6}\s/.test(raw) || /^(\*\*|__)[^*_]{1,40}(\*\*|__):?$/.test(raw);
    const isBullet = /^([-•*·●○▪]|\d+[.)])\s+/.test(raw);
    let l = raw.replace(/^#{1,6}\s*/, '').replace(/\*\*|__/g, '').replace(/`/g, '').replace(/(^|\s)\*(?=\S)([^*\n]+?)\*(?=[\s.,!?)]|$)/g, '$1$2')
      .replace(/^([-•*·●○▪]|\d+[.)])\s+/, '').trim();
    if (!l) return;
    const short = lines.length >= 3 && !isBullet && l.length <= 24 && !/[.!?:,;]/.test(l) && l.split(' ').length <= 2;
    if (isHead || short) return; /* reine Überschrift */
    if (lines.length > 1 && !/[.!?…:]$/.test(l)) l += '.';
    out.push(l);
  });
  const r = out.join(' ').replace(/ {2,}/g, ' ').replace(/\s+\./g, '.').replace(/\.{2,}/g, '.').trim();
  return r || String(txt ?? '').trim();
}
const STYLE_HINT = 'Antworte wie ein vertrauter Mitbewohner im Gespräch: höchstens drei kurze Sätze, keine Emojis, keine Listen, keine Überschriften, Zahlen gerundet, nur das Wichtige.';
const HINT_RX = /\?\s*$|^(wie|was|wer|wo|wann|welche[rsmn]?|warum|wieso|weshalb|wieviel|woher|wohin|status|gibt es|ist|sind|hat|haben|kann|k[öo]nnte|erz[äa]hl|sag|zeig|fass|berichte|check|pr[üu]f)\b/i;
const WASTE_RX = /m(ü|ue)ll|abfall|abfuhr|tonne|waste|entsorg|wertstoff|gelbe?r? sack|altpapier|biom(ü|ue)ll/i;
const WASTE_TYPES = [
  { k: 'bio', n: 'Bio', c: '#C8975A', rx: /bio|kompost|gr(ü|ue)n/i },
  { k: 'gelb', n: 'Gelb', c: '#F2C94C', rx: /gelb|wertstoff|verpack|leichtverp|lvp/i },
  { k: 'papier', n: 'Papier', c: '#4A90E2', rx: /papier|pappe|karton|blau/i },
  { k: 'glas', n: 'Glas', c: '#3FBF7F', rx: /glas/i },
  { k: 'sonder', n: 'Sonder', c: '#FF6B6B', rx: /sonder|schadstoff|sperr/i },
  { k: 'rest', n: 'Rest', c: '#8A9AA5', rx: /rest|haus(m(ü|ue)ll)?|schwarz|grau/i },
];
const wasteType = (txt) => WASTE_TYPES.find((w) => w.rx.test(txt)) || WASTE_TYPES[WASTE_TYPES.length - 1];
const dayKey = (d) => d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate());
const dayDiff = (d) => { const a = new Date(); a.setHours(0, 0, 0, 0); const b = new Date(d); b.setHours(0, 0, 0, 0); return Math.round((b - a) / 86400000); };
const relDay = (n) => (n === 0 ? 'heute' : n === 1 ? 'morgen' : n === 2 ? 'übermorgen' : 'in ' + n + ' T.');
const avg = (a) => { const v = a.filter((x) => x !== null && !Number.isNaN(x)); return v.length ? v.reduce((p, c) => p + c, 0) / v.length : null; };
const tCol = (t) => (t === null ? '#5C7B88' : t < 17 ? '#5AA9FF' : t < 19.5 ? '#34E7FF' : t < 23.5 ? '#7CFFB2' : t < 26 ? '#FFC857' : '#FF8A5B');
const hCol = (h) => (h === null ? '#5C7B88' : h > 65 ? '#FF6B6B' : h > 60 || h < 35 ? '#FFC857' : '#34E7FF');
const HVAC_DE = { off: 'Aus', heat: 'Heizen', cool: 'Kühlen', auto: 'Auto', heat_cool: 'Auto', dry: 'Trocknen', fan_only: 'Lüften' };
const ACTION_DE = { heating: 'heizt', cooling: 'kühlt', idle: 'Ruhe', off: 'aus', drying: 'trocknet', fan: 'lüftet', preheating: 'heizt vor' };
const CLIM_EXCL = ['cpu', 'processor', 'prozessor', 'chip', 'core_', '_core', 'coordinator', 'koordinator', 'slzb', 'smlight', 'device_temperature', 'geratetemperatur', 'gerätetemperatur', 'battery', 'akku', 'system', 'board', 'nvme', 'disk', 'ssd', 'gpu', 'esp_temp', 'internal', 'wlan', 'wifi', 'router', 'printer', 'drucker', 'nozzle', 'bed_temp', 'ambient_temp_esp', 'airfryer', 'fritteuse', 'oven', 'ofen', 'fridge', 'kuhlschrank', 'gefrier', 'freezer', 'water_temp', 'wasser', 'forecast', 'weather', 'wetter', 'outdoor', 'aussen', 'außen', 'outside'];
function ago(date) {
  const s = Math.max(0, Math.round((Date.now() - new Date(date)) / 1000));
  if (s < 60) return 'vor ' + s + ' s';
  if (s < 3600) return 'vor ' + Math.floor(s / 60) + ' min';
  if (s < 86400) return 'vor ' + Math.floor(s / 3600) + ' h';
  return 'vor ' + Math.floor(s / 86400) + ' d';
}
function fmtDur(sec) {
  sec = Math.max(0, Math.round(sec));
  const h = Math.floor(sec / 3600), m = Math.floor((sec % 3600) / 60), s = sec % 60;
  return (h ? h + ':' : '') + pad(m) + ':' + pad(s);
}
function parseDur(str) {
  const p = String(str || '0').split(':').map(Number);
  while (p.length < 3) p.unshift(0);
  return (p[0] || 0) * 3600 + (p[1] || 0) * 60 + (p[2] || 0);
}
function toWatt(st) {
  if (BAD(st)) return null;
  const n = num(st.state);
  if (n === null) return null;
  return String(st.attributes.unit_of_measurement || 'W').toLowerCase() === 'kw' ? n * 1000 : n;
}
function fmtPower(w) {
  if (w === null || w === undefined) return '–';
  if (Math.abs(w) >= 1000) return (w / 1000).toFixed(2) + ' kW';
  return (Math.abs(w) < 10 ? w.toFixed(1) : Math.round(w)) + ' W';
}
function timerRemain(st) {
  if (!st) return null;
  if (st.state === 'active' && st.attributes.finishes_at) return (Date.parse(st.attributes.finishes_at) - Date.now()) / 1000;
  if (st.state === 'paused') return parseDur(st.attributes.remaining);
  return null;
}
function isPower(s) {
  if (!s.entity_id.startsWith('sensor.')) return false;
  const u = String(s.attributes.unit_of_measurement || '');
  return s.attributes.device_class === 'power' || u === 'W' || u === 'kW';
}
function cleanName(n) {
  return String(n).replace(/\s*(leistungsaufnahme|leistung|power|verbrauch|watt)\s*$/i, '').trim() || n;
}
function batteries(S) {
  return Object.values(S).filter((s) => s.entity_id.startsWith('sensor.') && s.attributes.device_class === 'battery' && num(s.state) !== null)
    .sort((a, b) => num(a.state) - num(b.state));
}

/* Farben des Gehirns: hinten violett, vorne cyan */
const C_BACK = [155, 123, 255], C_FRONT = [52, 231, 255];
const C_WHITE = [235, 250, 255], C_AMBER = [255, 200, 87], C_RED = [255, 107, 107], C_GREEN = [124, 255, 178];
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const GRAD_STEPS = 9;

const CSS = `
:host{display:block}
ha-card{background:radial-gradient(rgba(52,231,255,.07) 1px,transparent 1.4px) 0 0/22px 22px,linear-gradient(315deg,#0B0A1E,#04131C);border:1px solid rgba(52,231,255,.40);border-radius:18px;color:#CFEFFF;overflow:hidden;font-family:var(--paper-font-body1_-_font-family,Roboto,sans-serif)}
ha-card{position:relative}
ha-card.fs{display:flex;flex-direction:column;border-radius:0;border:0;height:calc(100vh - var(--header-height,56px));height:calc(100dvh - var(--header-height,56px))}
ha-card.fs.nohead{height:100vh;height:100dvh}
*{box-sizing:border-box}
button{font:inherit;color:inherit;cursor:pointer;background:none;border:0}
.mono{font-family:'Roboto Mono',ui-monospace,monospace}
/* Kopf klein */
.head{display:flex;align-items:center;gap:12px;padding:12px 14px 6px;flex:none}
.ht{flex:1;min-width:0;display:flex;flex-direction:column}
.ht b{color:#34E7FF;font-size:16px;letter-spacing:2px}
.ht span{color:#7FA9B8;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.clock{color:#7FA9B8;font-size:13px}
.orb{width:44px;height:44px;border-radius:50%;position:relative;flex:none}
.orb i{position:absolute;inset:3px;border-radius:50%;border:2px solid #34E7FF;border-top-color:transparent;box-shadow:0 0 14px #34E7FF88,inset 0 0 12px #34E7FF44;animation:spin 6s linear infinite}
.orb:after{content:'';position:absolute;inset:14px;border-radius:50%;background:#34E7FF;box-shadow:0 0 16px #34E7FF;animation:pulse 3s ease-in-out infinite}
.orb.listen:after{background:#7CFFB2;box-shadow:0 0 18px #7CFFB2;animation-duration:.8s}
.orb.think i{animation-duration:1s}
.orb.speak:after{background:#FFC857;box-shadow:0 0 18px #FFC857;animation-duration:.5s}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{50%{transform:scale(.7);opacity:.6}}
/* Kopf Vollbild (App-Stil) */
.fhead{display:flex;justify-content:space-between;align-items:flex-start;padding:14px 18px 4px;flex:none}
.ftitle{font-size:34px;font-weight:700;color:#34E7FF;letter-spacing:1px;line-height:1;text-shadow:0 0 18px rgba(52,231,255,.45)}
.fsub{font-size:10px;letter-spacing:1.4px;color:#9FB8C4;margin-top:6px}
.fr{text-align:right}
.fclock{font-size:46px;font-weight:200;color:#fff;line-height:1;font-variant-numeric:tabular-nums}
.fdate{font-size:12px;letter-spacing:1.5px;color:#9FB8C4;margin-top:4px}
.fchips{display:flex;gap:6px;padding:4px 18px 6px;flex-wrap:nowrap;overflow:hidden;flex:none}
.fc{flex:none;font-size:10.5px;letter-spacing:1.2px;padding:4px 9px;border-radius:10px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:rgba(124,255,178,.12);color:#7CFFB2}
.fc.bad{background:rgba(255,107,107,.14);color:#FF6B6B}
.fc.ai{background:rgba(155,123,255,.16);color:#B9A6FF;min-width:0;flex:0 1 auto}
/* Navigation */
.tabs{display:flex;gap:6px;overflow-x:auto;padding:6px 12px;scrollbar-width:none;flex:none}
.tabs::-webkit-scrollbar{display:none}
.tab{flex:none;display:flex;align-items:center;gap:6px;padding:7px 12px;border-radius:14px;border:1px solid rgba(52,231,255,.25);color:#7FA9B8;font-size:13px}
.tab ha-icon{--mdc-icon-size:18px}
.tab.act{color:#04131C;background:#34E7FF;border-color:#34E7FF;font-weight:600}
.fs .tabs{order:3;gap:0;justify-content:space-around;align-items:flex-end;border-top:1px solid rgba(52,231,255,.18);padding:6px 2px calc(6px + env(safe-area-inset-bottom));background:rgba(2,8,14,.85);overflow:visible}
.fs .tab{flex:1 1 0;min-width:0;flex-direction:column;gap:3px;padding:4px 2px;border:0;border-radius:12px;font-size:10px;letter-spacing:.5px;text-transform:uppercase}
.fs .tab span{max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.fs .tab ha-icon{--mdc-icon-size:22px;width:44px;height:44px;border-radius:50%;border:1px solid rgba(52,231,255,.25);display:flex;align-items:center;justify-content:center}
.fs .tab.act{background:none;color:#34E7FF;font-weight:600}
.fs .tab.act ha-icon{border-color:#34E7FF;box-shadow:0 0 12px rgba(52,231,255,.45);background:rgba(52,231,255,.1)}
.micfab{flex:none;width:76px;height:76px;margin:-26px 4px 0;border-radius:50%;background:radial-gradient(circle at 50% 40%,#fff,#9FF4FF 55%,#34E7FF);color:#04131C;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 6px rgba(2,8,14,.9),0 0 0 8px rgba(52,231,255,.35),0 0 26px rgba(52,231,255,.55)}
.micfab ha-icon{--mdc-icon-size:34px}
.micfab.on{background:radial-gradient(circle at 50% 40%,#fff,#7CFFB2);animation:pulse 1s infinite}
.body{padding:8px 12px 14px;min-height:340px}
.fs .body{flex:1;min-height:0;overflow-y:auto;padding:2px 14px 12px}
.pane[hidden]{display:none!important}
.hint{color:#7FA9B8;font-size:12.5px;padding:8px 2px}
.sub{color:#34E7FF;font-size:11px;letter-spacing:2px;text-transform:uppercase;margin:14px 2px 6px}
.chips{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0}
.chip{padding:5px 11px;border-radius:12px;border:1px solid rgba(52,231,255,.3);font-size:12.5px;color:#9FD9E6}
.chip.act{background:rgba(52,231,255,.18);color:#fff}
.core{cursor:pointer}
.box{border-radius:16px;background:rgba(10,24,34,.72);border:1px solid rgba(52,231,255,.14);padding:9px 14px;margin-top:7px;flex:none}
/* Gehirn */
.bwrap{position:relative;height:300px}
.fs .brainpane{display:flex;flex-direction:column;min-height:100%}
.fs .bwrap{flex:1 1 0;min-height:190px;height:auto}
.bwrap canvas{position:absolute;inset:0;width:100%;height:100%;display:block;touch-action:pan-y}
.bpop{position:absolute;left:8px;right:8px;bottom:6px;padding:9px 12px;border-radius:14px;background:rgba(4,19,28,.92);border:1px solid rgba(52,231,255,.45);display:flex;align-items:center;gap:8px;font-size:13px}
.bpop[hidden]{display:none}
.bpop .bt{flex:1;min-width:0}
.bpop .bt b{display:block;font-weight:500;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.bpop .bt span{color:#FFC857}
.bpop button{padding:6px 10px;border-radius:10px;border:1px solid rgba(52,231,255,.4);color:#34E7FF;font-size:12px}
.core{display:grid;grid-template-columns:1fr auto;gap:2px 10px;align-items:center}
.core h4{margin:0;font-size:16px;letter-spacing:.5px;color:#fff;font-weight:700}
.core .nums{grid-column:1/-1;display:flex;align-items:baseline;gap:4px 12px;flex-wrap:wrap;font-size:11px;color:#9FB8C4}
.core .nums b{color:#34E7FF;font-size:17px;font-weight:600;margin-right:3px}
.core .nums b.v{color:#B9A6FF}
.core .nums .act2{margin-left:auto}
.mood{justify-self:end;font-size:11px;letter-spacing:1.3px;padding:4px 10px;border-radius:10px;background:rgba(255,255,255,.07);color:#CFEFFF;white-space:nowrap}
.mood:before{content:'●';margin-right:5px;color:#7FA9B8}
.mood.listen:before{color:#7CFFB2}.mood.think:before{color:#B9A6FF}.mood.speak:before{color:#FFC857}
.core .nums .act2 b{color:#fff;font-size:16px;margin:0 0 0 6px}
.cbar{grid-column:1/-1;height:4px;border-radius:2px;background:rgba(255,255,255,.07);margin-top:6px;overflow:hidden}
.cbar i{display:block;height:100%;background:linear-gradient(90deg,#34E7FF,#9B7BFF);transition:width .8s}
.trace{margin:7px 2px 0;flex:none}
.trace h5{margin:0 0 3px;font-size:12px;font-weight:500;color:#9B7BFF;letter-spacing:.5px}
.trace #tr{height:38px;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}
.trace #tr::-webkit-scrollbar{display:none}
.trace #tr div{height:19px;line-height:19px!important;font-size:12.5px;color:#9FB8C4;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.55}
.trace #tr div:nth-child(n+3){opacity:.6}
.trace time{color:#5C7B88;margin-right:8px}
.dlg{display:grid;grid-template-columns:auto 1fr;align-content:start;gap:6px 14px;font-size:14px;width:100%;text-align:left;height:104px;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain;cursor:pointer}
.dlg::-webkit-scrollbar{display:none}
.dlg{height:auto!important;overflow:hidden!important;cursor:pointer}
.dlg small{font-size:12px;letter-spacing:1px;color:#9FB8C4;padding-top:2px}
.dlg small.a{color:#34E7FF}
.dlg span{color:#CFEFFF;line-height:1.35}
.dlg span.u{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.dlg span.a{color:#fff;font-weight:500;display:block;height:2.7em;overflow-y:auto;scrollbar-width:none;overscroll-behavior:contain}
.dlg span.a::-webkit-scrollbar{display:none}
.dlg span.a .mdl,.dlg span.a .mli{display:inline;margin:0;padding:0}
.dlg span.a .mdl+.mdl,.dlg span.a .mli{margin-left:.3em}
.dlg span.a .mli::before{display:none}
.dlg .mdl,.dlg .mli,.m .mdl,.m .mli,.amd .mdl,.amd .mli{display:block;color:inherit;font-weight:inherit}
.dlg .mdl+.ln,.dlg .mli,.m .mdl+.ln,.m .mli,.amd .mdl+.ln,.amd .mli{margin-top:3px}
.dlg .mli,.m .mli,.amd .mli{padding-left:14px;position:relative}
.dlg .mli::before,.m .mli::before,.amd .mli::before{content:'';position:absolute;left:3px;top:.55em;width:5px;height:5px;border-radius:50%;background:#34E7FF}
.dlg b,.m b,.amd b{color:#34E7FF;font-weight:700}
.dlg code,.m code,.amd code{font-family:ui-monospace,monospace;font-size:.92em;background:rgba(52,231,255,.1);padding:0 4px;border-radius:4px}
.amd{font-size:15px;line-height:1.45;color:#E6F7FF;padding:4px 2px 10px}
.amd .q{font-size:12.5px;color:#9FB8C4;margin-bottom:10px;letter-spacing:.3px}
.amd .q small{color:#7FA9B8;letter-spacing:1.5px;margin-right:8px}
.infos{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:6px;margin-top:7px;flex:none}
.inf{text-align:left;padding:5px 9px;border-radius:12px;border:1px solid rgba(52,231,255,.18);background:rgba(10,24,34,.6);min-width:0}
.inf small{display:block;color:#7FA9B8;font-size:9.5px;letter-spacing:1.3px;text-transform:uppercase;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.inf b{display:block;font-weight:500;font-size:13.5px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.inf.warn b{color:#FF6B6B}
/* Chat */
.msgs{display:flex;flex-direction:column;gap:8px;height:270px;overflow-y:auto;padding:4px 2px}
.fs .chatpane{display:flex;flex-direction:column;height:100%}
.fs .msgs{flex:1;height:auto;min-height:0}
.m{max-width:86%;padding:8px 12px;border-radius:14px;font-size:14px;line-height:1.35;white-space:pre-wrap;word-break:break-word}
.m.a{align-self:flex-start;background:rgba(52,231,255,.10);border:1px solid rgba(52,231,255,.25)}
.m.u{align-self:flex-end;background:#34E7FF;color:#04131C}
.m.p{opacity:.6}
.m small{display:block;font-size:10px;opacity:.55;text-align:right;margin-top:3px}
.day{align-self:center;font-size:10px;letter-spacing:2px;color:#7FA9B8;padding:2px 10px;border-radius:8px;background:rgba(255,255,255,.05);margin:4px 0}
.chead{display:flex;justify-content:space-between;align-items:center;margin:4px 2px 6px;flex:none}
.inrow{display:flex;gap:6px;margin-top:8px;flex:none}
.inrow input{flex:1;min-width:0;background:rgba(255,255,255,.06);border:1px solid rgba(52,231,255,.3);border-radius:14px;color:#fff;padding:10px 12px;font-size:15px;outline:none}
.ic{width:44px;height:44px;border-radius:50%;border:1px solid rgba(52,231,255,.4);display:flex;align-items:center;justify-content:center;color:#34E7FF;flex:none}
.ic.on{background:#7CFFB2;color:#04131C;border-color:#7CFFB2;animation:pulse 1s infinite}
.ic.dim{opacity:.4}
/* Haus / Energiebild */
.hwrap{display:flex;justify-content:center}
.hwrap[hidden]{display:none}
.house{position:relative;display:inline-block;border-radius:14px;overflow:hidden;border:1px solid rgba(52,231,255,.2);max-width:100%}
.house img{display:block;max-width:100%;max-height:62vh}
.pin{position:absolute;transform:translate(-50%,-50%);height:30px;padding:0 9px;border-radius:15px;background:rgba(4,19,28,.85);border:1px solid rgba(52,231,255,.55);display:flex;align-items:center;gap:4px;color:#CFEFFF;font-size:11.5px;font-weight:600;white-space:nowrap;box-shadow:0 0 10px rgba(52,231,255,.25)}
.pin ha-icon{--mdc-icon-size:16px;color:#34E7FF}
.pin.on{border-color:#FFC857;color:#FFC857;box-shadow:0 0 12px rgba(255,200,87,.45)}
.pin.on ha-icon{color:#FFC857}
.pin.bad{opacity:.45;border-style:dashed}
.pin em{font-style:normal}
/* Energie */
.ehead{display:flex;justify-content:space-between;align-items:center;margin:6px 2px 10px}
.et{font-size:12px;letter-spacing:3px;color:#34E7FF;font-weight:600}
.ev{font-size:22px;font-weight:600;color:#34E7FF;padding:4px 12px;border-radius:12px;border:1px solid rgba(52,231,255,.5);box-shadow:0 0 12px rgba(52,231,255,.25)}
.elist{display:grid;grid-template-columns:1fr 1fr;gap:2px 16px}
.ei{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:8px;align-items:center;font-size:13.5px;padding:4px 0;text-align:left}
.ei ha-icon{--mdc-icon-size:19px;color:#FFC857}
.ei span{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.ei b{color:#34E7FF;font-weight:600}
.ei b.hi{color:#FFB547}
.ei.idle ha-icon,.ei.idle span,.ei.idle b{color:#5C7B88}
.ei.bad b{color:#FF6B6B}
.bh{display:flex;justify-content:space-between;font-size:10.5px;letter-spacing:2.5px;color:#34E7FF;margin-bottom:6px}
.bh .ok{color:#7CFFB2}.bh .low{color:#FF6B6B}
.estats{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-top:8px}
.st{border-radius:14px;border:1px solid rgba(52,231,255,.2);background:rgba(10,24,34,.6);padding:9px 12px;text-align:left;min-width:0}
.st small{display:block;font-size:9.5px;letter-spacing:2px;color:#7FA9B8;text-transform:uppercase}
.st b{display:block;font-size:20px;color:#fff;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 8px;margin:8px 0;font-size:13.5px}
.row>span:first-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.row .v{color:#fff}
.bar{grid-column:1/-1;height:6px;border-radius:3px;background:rgba(255,255,255,.08);overflow:hidden}
.bar i{display:block;height:100%;width:0;border-radius:3px;background:linear-gradient(90deg,#34E7FF,#7CFFB2);transition:width .6s}
.bar.low i{background:#FF6B6B}.bar.mid i{background:#FFC857}
/* Kameras */
.cam{position:relative;width:100%;aspect-ratio:16/9;border-radius:14px;background:#02090d;border:1px solid rgba(52,231,255,.2);overflow:hidden;display:flex;align-items:center;justify-content:center}
.cam img{width:100%;height:100%;object-fit:cover}
.cam img[hidden]{display:none}
.camtxt{position:absolute;color:#7FA9B8;font-size:13px;text-align:center;padding:10px}
.door{display:flex;align-items:center;gap:10px;margin-top:10px;padding:10px 12px;border-radius:14px;border:1px solid rgba(52,231,255,.25);font-size:14px}
.door.open{border-color:#FFC857;color:#FFC857}
.door small{display:block;color:#7FA9B8}
.log{font-size:13px}
.log div{display:flex;gap:8px;padding:4px 0;border-bottom:1px solid rgba(255,255,255,.06)}
.log time{color:#34E7FF;flex:none}
.log span{color:#9FD9E6}
/* Licht-Übersicht */
.sheet{position:absolute;inset:0;z-index:5;background:linear-gradient(315deg,rgba(11,10,30,.97),rgba(4,19,28,.97));display:flex;flex-direction:column;animation:sin .25s ease-out}
@keyframes sin{from{opacity:0;transform:translateY(20px)}}
.shead{display:flex;justify-content:space-between;align-items:center;padding:16px 16px 8px;flex:none}
.sbtns{display:flex;gap:8px}
.sb{padding:7px 12px;border-radius:12px;border:1px solid rgba(52,231,255,.4);color:#34E7FF;font-size:12.5px}
.sb.x{width:36px;padding:7px 0}
.sbody{flex:1;min-height:0;overflow-y:auto;padding:0 16px 20px}
.scenes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}
.scn{display:flex;flex-direction:column;align-items:center;gap:5px;padding:10px 4px;border-radius:14px;border:1px solid rgba(155,123,255,.35);background:rgba(155,123,255,.08);font-size:11.5px;color:#CFEFFF;min-width:0;transition:.2s}
.scn span{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.scn ha-icon{color:#B9A6FF}
.scn.hit{background:rgba(155,123,255,.4);box-shadow:0 0 16px rgba(155,123,255,.6)}
.lrow{display:grid;grid-template-columns:44px minmax(0,1fr) 52px;gap:10px;align-items:center;padding:8px 0;border-bottom:1px solid rgba(255,255,255,.05)}
.lic{width:44px;height:44px;border-radius:50%;border:1px solid rgba(52,231,255,.25);display:flex;align-items:center;justify-content:center;color:#5C7B88;transition:.3s}
.lrow.on .lic{border-color:transparent;background:rgba(255,255,255,.06)}
.ln b{display:block;font-weight:500;font-size:14px;color:#fff;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ln small{display:block;font-size:11.5px;color:#7FA9B8}
.lrow.bad .ln b{color:#FF6B6B}
.ln input{width:100%;margin:6px 0 0;accent-color:var(--c,#34E7FF);height:18px}
.ln input[hidden]{display:none}
.sw{width:48px;height:26px;border-radius:13px;background:rgba(255,255,255,.1);position:relative;transition:.25s}
.sw i{position:absolute;top:3px;left:3px;width:20px;height:20px;border-radius:50%;background:#7FA9B8;transition:.25s}
.lrow.on .sw{background:rgba(255,200,87,.35)}
.lrow.on .sw i{left:25px;background:#FFC857;box-shadow:0 0 10px #FFC857}
.inf.link{border-color:rgba(255,200,87,.35)}
.inf.link small:after{content:' ›';color:#FFC857}
/* eingebettete HA-Karten (Live-Kamera, Alarmo, eigene Karten) */
.hui,.xcards{--ha-card-background:rgba(10,24,34,.72);--card-background-color:#0a1822;--primary-background-color:#04131C;--secondary-background-color:#0a1822;--primary-text-color:#CFEFFF;--secondary-text-color:#7FA9B8;--ha-card-border-color:rgba(52,231,255,.18);--ha-card-border-width:1px;--ha-card-border-radius:16px;--primary-color:#34E7FF;--accent-color:#34E7FF;--divider-color:rgba(52,231,255,.15);--state-icon-color:#34E7FF;--mdc-theme-primary:#34E7FF;--ha-card-box-shadow:none}
.xcards>*{display:block;margin-top:8px}
.live{position:relative;border-radius:16px;overflow:hidden;min-height:120px;background:#02090d;border:1px solid rgba(52,231,255,.2)}
.live .camtxt{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
.live img.mjpeg{display:block;width:100%}
.thumbs{display:flex;gap:8px;overflow-x:auto;margin-top:8px;scrollbar-width:none}
.thumbs[hidden]{display:none}
.thumb{flex:0 0 31%;min-width:96px;border-radius:12px;overflow:hidden;border:1px solid rgba(52,231,255,.2);background:#02090d;position:relative;padding:0}
.thumb img{display:block;width:100%;aspect-ratio:16/9;object-fit:cover;opacity:.8}
.thumb span{position:absolute;left:0;right:0;bottom:0;padding:3px 7px;font-size:11px;text-align:left;background:linear-gradient(transparent,rgba(0,0,0,.85));white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.thumb.act{border-color:#34E7FF;box-shadow:0 0 10px rgba(52,231,255,.4)}
.thumb.act img{opacity:1}
.thumb.off img{opacity:.2}
#al>*{display:block;margin-top:8px}
/* Netzwerk / Zigbee */
.zmap{position:relative;height:270px}
.zmap canvas{position:absolute;inset:0;width:100%;height:100%}
.more{display:block;width:100%;margin-top:8px;padding:8px;border-radius:12px;border:1px solid rgba(52,231,255,.25);color:#34E7FF;font-size:12.5px}
.zleg{display:flex;gap:12px;flex-wrap:wrap;font-size:10.5px;color:#9FB8C4;margin-top:4px}
.zleg i{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:5px}
.nrow{display:grid;grid-template-columns:22px minmax(0,1fr) auto;gap:2px 9px;align-items:center;padding:6px 0;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
.nrow ha-icon{--mdc-icon-size:19px;color:#34E7FF}
.nrow .nn b{display:block;font-weight:500;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.nrow .nn small{display:block;font-size:11px;color:#7FA9B8}
.nrow .nv{font-size:12.5px;font-weight:600;white-space:nowrap}
.nrow .bar{grid-column:2/-1;height:3px}
.nrow.off ha-icon,.nrow.off .nn b{color:#FF6B6B}
/* Kalender */
.cban{display:flex;align-items:center;gap:8px;margin:6px 0 8px;padding:9px 12px;border-radius:12px;border:1px solid var(--bc);background:color-mix(in srgb,var(--bc) 16%,transparent);color:#fff;font-size:13.5px;font-weight:500;animation:pulse2 2.4s ease-in-out infinite}
.cban ha-icon{color:var(--bc);--mdc-icon-size:20px}
@keyframes pulse2{50%{box-shadow:0 0 14px color-mix(in srgb,var(--bc) 55%,transparent)}}
.bins{display:grid;grid-template-columns:repeat(auto-fit,minmax(64px,1fr));gap:6px;margin:6px 0 4px}
.bins[hidden]{display:none}
.bin{text-align:center;font-size:11px;letter-spacing:1px;color:#9FB8C4;text-transform:uppercase}
.bin div{width:58px;height:58px;margin:0 auto 4px;border-radius:50%;border:4px solid var(--bc);display:flex;flex-direction:column;align-items:center;justify-content:center;box-shadow:0 0 10px color-mix(in srgb,var(--bc) 35%,transparent)}
.bin b{font-size:18px;color:#fff;font-weight:600;line-height:1;text-transform:none;letter-spacing:0}
.bin small{font-size:9px;color:#9FB8C4;letter-spacing:.5px}
.bin.soon b{font-size:12.5px}
.bin.soon div{animation:pulse3 1.6s ease-in-out infinite}
@keyframes pulse3{50%{box-shadow:0 0 22px var(--bc)}}
.wk{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:4px;margin:10px 0 4px}
.wd{display:flex;flex-direction:column;align-items:center;gap:1px;padding:5px 0 6px;border-radius:12px;border:1px solid rgba(52,231,255,.12);color:#9FB8C4}
.wd small{font-size:9.5px;letter-spacing:1px}
.wd b{font-size:16px;color:#fff;font-weight:500}
.wd i{display:flex;gap:2px;height:7px;align-items:center}
.wd em{width:5px;height:5px;border-radius:50%}
.wd u{width:9px;height:5px;border-radius:2px;text-decoration:none}
.wd.td{border-color:#34E7FF;color:#34E7FF;box-shadow:0 0 8px rgba(52,231,255,.3)}
.cday{font-size:10.5px;letter-spacing:2.5px;color:#34E7FF;margin:12px 0 2px;scroll-margin-top:8px}
.cev{display:grid;grid-template-columns:50px minmax(0,1fr);gap:10px;padding:7px 0 7px 10px;border-left:3px solid var(--ec);margin:4px 0;border-radius:0;background:rgba(255,255,255,.02)}
.cev time{font-size:13px;color:#CFEFFF;font-variant-numeric:tabular-nums;padding-top:1px}
.cev b{display:flex;align-items:center;gap:5px;font-weight:500;font-size:14px;color:#fff}
.cev b ha-icon{--mdc-icon-size:15px;color:var(--ec)}
.cev small{display:block;font-size:11.5px;color:#7FA9B8;margin-top:1px}
.cev .bar{margin-top:5px;height:3px}
.cev .bar i{background:var(--ec)}
.cev.run{background:color-mix(in srgb,var(--ec) 10%,transparent)}
.cadd input,.cadd select{width:100%;box-sizing:border-box;margin-top:6px;padding:9px 10px;border-radius:10px;border:1px solid rgba(52,231,255,.25);background:rgba(2,8,14,.6);color:#fff;font:inherit;font-size:14px;color-scheme:dark}
.crow{display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px}
.crow:last-of-type{grid-template-columns:1fr auto}
.cbtn{margin-top:6px;padding:9px 14px;border-radius:10px;background:#34E7FF;color:#04131C;font-weight:600;letter-spacing:1px;font-size:12px}
.cerr{color:#FF6B6B;font-size:12.5px;margin-top:4px;min-height:0}
/* Klima */
.thc{position:relative;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:6px 10px;align-items:center;padding:10px 0 12px;border-bottom:1px solid rgba(255,255,255,.06);cursor:pointer}
.thc:last-child{border-bottom:0}
.thl b{display:block;color:#fff;font-weight:600;font-size:14.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.thl small{display:block;font-size:11.5px;color:#7FA9B8;margin-top:2px}
.thv{display:flex;align-items:center;gap:8px}
.tb{width:38px;height:38px;border-radius:50%;border:1px solid rgba(52,231,255,.35);color:#34E7FF;display:flex;align-items:center;justify-content:center;background:rgba(52,231,255,.06)}
.tb:active{background:rgba(52,231,255,.3)}
.tb[disabled]{opacity:.3}
.tset{min-width:62px;text-align:center}
.tset b{font-size:27px;font-weight:300;line-height:1}
.tset small{font-size:13px;color:#9FB8C4}
.thm{grid-column:1/-1;display:flex;gap:6px;flex-wrap:wrap}
.mch{padding:4px 11px;border-radius:11px;border:1px solid rgba(52,231,255,.2);color:#7FA9B8;font-size:11.5px;letter-spacing:.5px}
.mch.act{color:#04131C;background:#34E7FF;border-color:#34E7FF;font-weight:600}
.thc.heat .mch.act{background:#FF8A5B;border-color:#FF8A5B}
.tbar{grid-column:1/-1;position:relative;height:4px;border-radius:3px;background:rgba(255,255,255,.07)}
.tbar i{position:absolute;left:0;top:0;bottom:0;border-radius:3px;transition:width .8s}
.tbar em{position:absolute;top:-4px;width:3px;height:12px;margin-left:-1px;border-radius:2px;background:#fff;box-shadow:0 0 6px #fff;transition:left .4s}
.thc.heat .thl b::after{content:'';display:inline-block;width:8px;height:8px;margin-left:8px;border-radius:50%;background:#FF8A5B;box-shadow:0 0 10px #FF8A5B;animation:pulse 1.4s ease-in-out infinite;vertical-align:middle}
.thc.off .tset b{opacity:.5}
.krow{display:grid;grid-template-columns:22px minmax(0,1fr) auto auto;gap:2px 10px;align-items:center;padding:7px 0;border-bottom:1px solid rgba(255,255,255,.05);cursor:pointer}
.krow>ha-icon{--mdc-icon-size:19px}
.krow .nn b{display:block;font-weight:500;font-size:13.5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:#fff}
.krow .nn small{display:block;font-size:11px;color:#7FA9B8}
.krow .kt{font-size:16px;font-weight:600;white-space:nowrap}
.krow .kh{font-size:12.5px;font-weight:600;white-space:nowrap;min-width:52px;text-align:right}
.krow .kh ha-icon{--mdc-icon-size:12px;margin-right:2px}
.krow .bar{grid-column:2/-1;height:3px}
/* Server */
.gauges{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:6px;margin:6px 0 2px}
.gauge{position:relative;text-align:center;min-width:0}
.gauge svg{width:100%;max-width:92px;display:block;margin:0 auto;transform:rotate(-90deg);overflow:visible}
.gauge .go{fill:none;stroke:var(--gc);stroke-width:1;stroke-dasharray:3 6;opacity:.45;transform-origin:42px 42px;animation:spin 14s linear infinite}
.gauge .gb{fill:none;stroke:rgba(255,255,255,.07);stroke-width:7}
.gauge .gv{fill:none;stroke:var(--gc);stroke-width:7;stroke-linecap:round;transition:stroke-dasharray .9s ease;filter:drop-shadow(0 0 5px var(--gc))}
.gauge .gt{position:absolute;left:0;right:0;top:0;aspect-ratio:1;max-width:92px;margin:0 auto;display:flex;flex-direction:column;align-items:center;justify-content:center}
.gauge .gt ha-icon{--mdc-icon-size:15px;color:var(--gc);opacity:.8}
.gauge .gt b{font-size:17px;color:#fff;font-weight:600;line-height:1}
.gauge .gt small{font-size:10px;color:#9FB8C4;margin-left:1px}
.gauge>span{display:block;font-size:10px;letter-spacing:1.2px;color:#7FA9B8;text-transform:uppercase;margin-top:4px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.spark{height:90px}
.spark svg{width:100%;height:100%;display:block}
.spark .gl{stroke:rgba(255,255,255,.06);stroke-dasharray:4 4}
.kv .kvr{display:flex;justify-content:space-between;gap:12px;padding:5px 0;border-bottom:1px solid rgba(255,255,255,.05);font-size:13px}
.kv .kvr span{color:#9FB8C4;white-space:nowrap}
.kv .kvr b{color:#fff;font-weight:500;text-align:right;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
/* ===== Tablet / Querformat ===== */
ha-card.fs.wide{display:grid;grid-template-columns:104px minmax(0,1fr);grid-template-rows:auto auto minmax(0,1fr)}
.wide .fhead{grid-column:2;grid-row:1;padding:14px 24px 2px}
.wide .fchips{grid-column:2;grid-row:2;padding:2px 24px 8px}
.wide .tabs{grid-column:1;grid-row:1 / -1;order:0;flex-direction:column;justify-content:flex-start;align-items:stretch;gap:6px;border-top:0;border-right:1px solid rgba(52,231,255,.18);padding:18px 6px;overflow-y:auto;background:rgba(2,8,14,.85)}
.wide .tab{flex:0 0 auto;padding:8px 2px}
.wide .tab ha-icon{width:50px;height:50px;--mdc-icon-size:24px}
.wide .body{grid-column:2;grid-row:3;padding:4px 24px 18px}
.wide .ftitle{font-size:40px}
.wide .fclock{font-size:52px}
/* Gehirn: groß links, Infos rechts */
.wide .brainpane{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(330px,1fr);grid-template-rows:repeat(6,auto) 1fr;column-gap:22px;height:100%;min-height:0}
.wide .brainpane>*{grid-column:2}
.wide .brainpane>.bwrap{grid-column:1;grid-row:1 / -1;height:100%;min-height:300px}
.wide .brainpane>.box.core{margin-top:0}
.wide .brainpane>.xcards{grid-column:1 / -1}
.wide .dlg{height:132px}
/* Chat mittig */
.wide .chatpane{max-width:900px;margin:0 auto}
/* Kameras: Live links, Alarm und Protokoll rechts */
.wide .campane{display:grid;grid-template-columns:minmax(0,1.6fr) minmax(300px,1fr);column-gap:20px;align-items:start}
.wide .thumb{flex:0 0 23%}
/* Netz, Energie, Server: zweispaltig */
.wide .cols{columns:2;column-gap:18px}
.wide .cols>*{break-inside:avoid}
.wide .cols>.box,.wide .cols>.hwrap{display:block}
.wide .cols>.box:first-child,.wide .cols>.box{margin-top:0;margin-bottom:12px}
.wide .cols>.gauges,.wide .cols>.ehead,.wide .cols>.hwrap,.wide .cols>.estats,.wide .cols>.hint{column-span:all}
.wide .gauges{grid-template-columns:repeat(4,minmax(0,170px));justify-content:space-around;margin-bottom:14px}
.wide .gauge svg,.wide .gauge .gt{max-width:130px}
.wide .gauge .gt b{font-size:24px}
.wide .estats{grid-template-columns:repeat(4,1fr);margin-bottom:12px}
.wide .zmap{height:320px}
.wide .scenes{grid-template-columns:repeat(5,minmax(0,1fr))}
.wide .sheet #ll{display:grid;grid-template-columns:1fr 1fr;column-gap:28px}
.wide .sheet .sbody{padding:0 28px 24px}
/* ===== Handy quer (wenig Höhe) ===== */
.wide.short{grid-template-columns:76px minmax(0,1fr)}
.wide.short .fhead{padding:6px 16px 0}
.wide.short .ftitle{font-size:22px}
.wide.short .fsub{display:none}
.wide.short .fclock{font-size:26px}
.wide.short .fdate{font-size:10px;margin-top:1px}
.wide.short .fchips{padding:0 16px 4px}
.wide.short .fc{font-size:9.5px;padding:2px 8px}
.wide.short .tabs{padding:6px 4px;gap:2px}
.wide.short .tab{padding:3px 0;font-size:8.5px}
.wide.short .tab ha-icon{width:38px;height:38px;--mdc-icon-size:19px}
.wide.short .tab span{display:none}
.wide.short .tabs{justify-content:space-evenly}
.wide.short .body{padding:2px 14px 8px}
.wide.short .brainpane{grid-template-columns:minmax(0,1fr) minmax(300px,1.1fr);column-gap:14px}
.wide.short .brainpane>.bwrap{min-height:180px}
.wide.short .box{padding:6px 12px;margin-top:5px}
.wide.short .core h4{font-size:13px}
.wide.short .core .nums b{font-size:14px}
.wide.short .cbar{margin-top:3px}
.wide.short .trace{display:none}
.wide.short .dlg{height:70px;font-size:12.5px}
.wide.short .infos{gap:4px;margin-top:5px}
.wide.short .inf{padding:3px 8px}
.wide.short .inf b{font-size:12px}
.wide.short .inrow{margin-top:5px}
.wide.short .inrow input{padding:7px 10px;font-size:13px}
.wide.short .ic{width:36px;height:36px}
.wide.short .gauges{grid-template-columns:repeat(4,minmax(0,120px))}
.wide.short .gauge svg,.wide.short .gauge .gt{max-width:96px}
.wide.short .zmap{height:240px}
/* Netz */
.sum{font-size:14px;color:#9FD9E6}
.devs{display:grid;grid-template-columns:1fr 1fr;gap:6px}
.dev{display:flex;align-items:center;gap:7px;padding:7px 9px;border-radius:12px;border:1px solid rgba(52,231,255,.2);font-size:12.5px;min-width:0}
.dev b{font-weight:400;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;display:block}
.dev small{color:#7FA9B8;display:block}
.dot{width:9px;height:9px;border-radius:50%;background:#7CFFB2;box-shadow:0 0 8px #7CFFB2;flex:none}
.dev.off .dot{background:#FF6B6B;box-shadow:0 0 8px #FF6B6B}
/* Timer */
.trow{padding:10px 12px;margin:6px 0;border-radius:14px;border:1px solid rgba(52,231,255,.25);display:grid;grid-template-columns:minmax(0,1fr) auto auto;gap:4px 8px;align-items:center}
.trow.sel{border-color:#34E7FF;box-shadow:0 0 12px rgba(52,231,255,.3)}
.trow.run .tt{color:#7CFFB2}
.tt{font-size:22px;font-variant-numeric:tabular-nums}
.tn{font-size:13px;color:#9FD9E6;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.sm{width:34px;height:34px;border-radius:50%;border:1px solid rgba(52,231,255,.35);display:flex;align-items:center;justify-content:center;color:#34E7FF}
.pre{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
.pre button{padding:9px 16px;border-radius:14px;border:1px solid rgba(52,231,255,.4);color:#34E7FF}
`;

/* ===================================================== Animierte Netzkarte */
class MeshView {
  constructor(canvas, opts = {}) {
    this.cv = canvas;
    this.ctx = canvas.getContext ? canvas.getContext('2d') : null;
    this.opts = opts;
    this.nodes = [];
    this.links = [];
    this.packets = [];
    this.raf = 0;
    this.last = 0;
    this.t = 0;
    this.W = 0; this.H = 0;
  }
  /* nodes: {id, a (Winkel), r (0..1), col, size, label, ok, center}; links: {a, b, col, ok, rate} */
  set(nodes, links) {
    this.nodes = nodes;
    this.byId = new Map(nodes.map((n) => [n.id, n]));
    this.links = links.filter((l) => this.byId.has(l.a) && this.byId.has(l.b)).map((l) => ({ ...l, next: Math.random() * 2 }));
    this.packets = [];
  }
  resize() {
    if (!this.ctx) return;
    const r = this.cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.W = r.width; this.H = r.height;
    this.cv.width = Math.round(this.W * dpr); this.cv.height = Math.round(this.H * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  start() {
    this.stop();
    this.resize();
    const loop = (ts) => {
      this.raf = requestAnimationFrame(loop);
      if (document.hidden || ts - this.last < 33) return;
      const dt = Math.min(0.1, (ts - (this.last || ts)) / 1000);
      this.last = ts;
      this.draw(dt);
    };
    this.raf = requestAnimationFrame(loop);
  }
  stop() { cancelAnimationFrame(this.raf); this.raf = 0; this.last = 0; }
  pos(n) {
    const R = Math.min(this.W, this.H) / 2 - 18;
    const wob = n.center ? 0 : Math.sin(this.t * 0.6 + n.a * 3) * 2;
    return { x: this.W / 2 + Math.cos(n.a + this.t * (this.opts.spin || 0)) * (n.r * R + wob), y: this.H / 2 + Math.sin(n.a + this.t * (this.opts.spin || 0)) * (n.r * R + wob) };
  }
  draw(dt) {
    const ctx = this.ctx;
    if (!ctx || !this.W) return;
    this.t += dt;
    const W = this.W, H = this.H, cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2 - 18;
    ctx.clearRect(0, 0, W, H);
    /* Ringe */
    ctx.lineWidth = 1;
    (this.opts.rings || [0.5, 0.92]).forEach((f) => { ctx.strokeStyle = 'rgba(52,231,255,.08)'; ctx.beginPath(); ctx.arc(cx, cy, R * f, 0, 6.283); ctx.stroke(); });
    /* Radar-Wischer */
    if (this.opts.sweep) {
      const a = (this.t * 0.9) % 6.283;
      const g = ctx.createConicGradient ? ctx.createConicGradient(a - 0.9, cx, cy) : null;
      if (g) {
        g.addColorStop(0, 'rgba(52,231,255,0)'); g.addColorStop(0.14, 'rgba(52,231,255,.16)'); g.addColorStop(0.145, 'rgba(52,231,255,0)'); g.addColorStop(1, 'rgba(52,231,255,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 6.283); ctx.fill();
      }
    }
    /* Funkwellen vom Zentrum */
    const wave = (this.t % 2.6) / 2.6;
    ctx.strokeStyle = `rgba(52,231,255,${(0.35 * (1 - wave)).toFixed(3)})`;
    ctx.beginPath(); ctx.arc(cx, cy, 10 + wave * R, 0, 6.283); ctx.stroke();
    const P = new Map(this.nodes.map((n) => [n.id, this.pos(n)]));
    /* Verbindungen + neue Datenpakete */
    this.links.forEach((l) => {
      const a = P.get(l.a), b = P.get(l.b);
      ctx.strokeStyle = l.col; ctx.globalAlpha = l.ok ? 0.32 : 0.25;
      ctx.setLineDash(l.ok ? [] : [3, 4]);
      ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
      if (l.ok) {
        l.next -= dt;
        if (l.next <= 0 && this.packets.length < 120) {
          const up = Math.random() < 0.5;
          this.packets.push({ a: up ? l.a : l.b, b: up ? l.b : l.a, t: 0, sp: 0.5 + Math.random() * 0.6, col: l.col });
          l.next = (l.rate || 2.5) * (0.6 + Math.random());
        }
      }
    });
    ctx.setLineDash([]); ctx.globalAlpha = 1;
    /* Pakete */
    for (let k = this.packets.length - 1; k >= 0; k--) {
      const p = this.packets[k];
      p.t += dt * p.sp;
      if (p.t >= 1) { this.packets.splice(k, 1); const n = this.byId.get(p.b); if (n) n.flash = 1; continue; }
      const a = P.get(p.a), b = P.get(p.b);
      if (!a || !b) continue;
      const x = a.x + (b.x - a.x) * p.t, y = a.y + (b.y - a.y) * p.t;
      ctx.fillStyle = p.col; ctx.shadowColor = p.col; ctx.shadowBlur = 8;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, 6.283); ctx.fill();
    }
    ctx.shadowBlur = 0;
    /* Knoten */
    this.nodes.forEach((n) => {
      const p = P.get(n.id);
      n.flash = Math.max(0, (n.flash || 0) - dt * 2.5);
      const br = 1 + 0.12 * Math.sin(this.t * 2 + n.a * 5) + 0.35 * n.flash;
      ctx.fillStyle = n.col; ctx.shadowColor = n.col; ctx.shadowBlur = n.center ? 22 : 8 + 10 * n.flash;
      ctx.beginPath(); ctx.arc(p.x, p.y, n.size * br, 0, 6.283); ctx.fill();
      ctx.shadowBlur = 0;
      if (!n.ok) { ctx.strokeStyle = '#FF6B6B'; ctx.beginPath(); ctx.arc(p.x, p.y, n.size + 4 + 2 * Math.sin(this.t * 4), 0, 6.283); ctx.stroke(); }
      if (n.label) {
        ctx.fillStyle = 'rgba(207,239,255,.78)'; ctx.font = '10px Roboto, sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(String(n.label).slice(0, 16), p.x, p.y + n.size + 12);
      }
    });
  }
}

class AmyDashboardCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._hass = null;
    this._cfg = null;
    this._panes = [];
    this._active = 0;
    this._msgs = [];
    this._traceLog = [];
    this._signals = [];
    this._listeners = new Set();
    this._conv = null;
    this._rec = null;
    this._mood = 'idle';
    this._orbTimer = null;
    this._pl = null;
    this._huiEls = new Set();
    this._hassListeners = new Set();
  }

  static getConfigElement() { return document.createElement('amy-dashboard-card-editor'); }
  static getStubConfig() { return { title: 'A.M.Y.', fullscreen: true, tabs: ['brain', 'chat', 'cameras', 'net', 'energy', 'server'] }; }
  getCardSize() { return 12; }

  setConfig(config) {
    if (!config) throw new Error('Konfiguration fehlt');
    const defaults = ['brain', 'chat', 'cameras', 'net', 'energy', 'server'];
    const raw = Array.isArray(config.tabs) && config.tabs.length ? config.tabs : defaults;
    const tabs = raw.map((t) => (typeof t === 'string' ? { type: t } : t)).filter((t) => t && TAB_DEFS[t.type]);
    if (!tabs.length) throw new Error('Keine gültige Kachel in "tabs". Erlaubt: ' + Object.keys(TAB_DEFS).join(', '));
    this._cfg = { title: 'A.M.Y.', subtitle: 'ALWAYS MINDING YOUR HOME', language: 'de', speak_on: 'device', fullscreen: false, ...config, tabs };
    this._build();
  }
  _opt(type, t) { const base = this._cfg[type]; return { ...(base && typeof base === 'object' && !Array.isArray(base) ? base : {}), ...t }; }

  set hass(hass) {
    this._hass = hass;
    this._huiEls.forEach((e) => { e.hass = hass; });
    if (!this._cfg || !this._panes.length) return;
    this._loadPipeline();
    this._loadChat();
    if (!this._firstUpdate) { this._firstUpdate = true; this._updateAll(); return; }
    if (this._pending) return;
    this._pending = setTimeout(() => { this._pending = null; this._updateAll(); }, 400);
  }

  _applyLayout() {
    const card = this.shadowRoot.querySelector('ha-card');
    if (!card || !this._cfg) return;
    const mode = this._cfg.layout || 'auto';
    const w = this.getBoundingClientRect().width || window.innerWidth;
    const h = window.innerHeight || 800;
    /* breit genug ODER Handy quer gedreht */
    const wide = (mode === 'tablet' && w >= 600) || (mode === 'auto' && (w >= (this._cfg.tablet_min_width || 900) || (w > h && w >= 560)));
    const short = wide && h < 600;
    if (card.classList.contains('wide') !== wide) card.classList.toggle('wide', wide);
    if (card.classList.contains('short') !== short) card.classList.toggle('short', short);
  }

  connectedCallback() {
    if (window.ResizeObserver && !this._ro) { this._ro = new ResizeObserver(() => this._applyLayout()); this._ro.observe(this); }
    if (!this._onRot) { this._onRot = () => setTimeout(() => this._applyLayout(), 120); window.addEventListener('resize', this._onRot); window.addEventListener('orientationchange', this._onRot); }
    this._applyLayout();
    const p = this._panes[this._active];
    if (p && p.show) p.show();
    clearInterval(this._clockTimer);
    this._clockTimer = setInterval(() => this._tickClock(), 1000);
    this._tickClock();
  }
  disconnectedCallback() {
    if (this._ro) { this._ro.disconnect(); this._ro = null; }
    if (this._onRot) { window.removeEventListener('resize', this._onRot); window.removeEventListener('orientationchange', this._onRot); this._onRot = null; }
    this._panes.forEach((p) => p.hide && p.hide());
    clearInterval(this._clockTimer);
    if (this._rec) { try { this._rec.abort(); } catch (e) { /* egal */ } }
  }

  _tickClock() {
    const r = this.shadowRoot, d = new Date();
    const hm = pad(d.getHours()) + ':' + pad(d.getMinutes());
    const c1 = r.getElementById('clock'); if (c1) c1.textContent = hm;
    const c2 = r.getElementById('fclock'); if (c2) c2.textContent = hm;
    const c3 = r.getElementById('fdate'); if (c3) c3.textContent = `${DAYS[d.getDay()]} ${pad(d.getDate())}.${pad(d.getMonth() + 1)}.   :${pad(d.getSeconds())}`;
  }

  _updateAll() {
    this._updateChips();
    this._hassListeners.forEach((f) => { try { f(); } catch (e) { /* egal */ } });
    const p = this._panes[this._active];
    if (p && p.update) p.update();
  }

  _updateChips() {
    const r = this.shadowRoot;
    const ha = r.getElementById('chipHa');
    if (ha && this._hass) {
      const ok = this._hass.connected !== false;
      ha.className = 'fc' + (ok ? '' : ' bad');
      ha.textContent = ok ? '● HAUS ONLINE' : '● HAUS OFFLINE';
    }
    const ai = r.getElementById('chipAi');
    if (ai) ai.textContent = '● KI ASSIST · ' + (this._pl ? this._pl.name : '…');
  }

  _loadPipeline() {
    if (this._plTried || !this._hass || !this._hass.callWS) return;
    this._plTried = true;
    this._hass.callWS({ type: 'assist_pipeline/pipeline/list' }).then((r) => {
      const id = this._cfg.pipeline_id || r.preferred_pipeline;
      const p = (r.pipelines || []).find((x) => x.id === id);
      if (p) this._pl = p;
      this._updateChips();
    }).catch(() => {});
  }

  /* Chat-Verlauf: im Home-Assistant-Benutzerprofil gespeichert (geräteübergreifend), Rückfall localStorage */
  _chatKey() { return this._cfg.chat_key || 'amy_chat'; }
  async _loadChat() {
    if (this._chatLoaded || !this._hass) return;
    this._chatLoaded = true;
    let data = null;
    try { const r = await this._hass.callWS({ type: 'frontend/get_user_data', key: this._chatKey() }); data = r && r.value; } catch (e) { /* egal */ }
    if (!data) { try { data = JSON.parse(localStorage.getItem(this._chatKey()) || 'null'); } catch (e) { /* egal */ } }
    if (data && Array.isArray(data.msgs) && data.msgs.length) {
      const known = new Set(this._msgs.map((x) => x.ts + x.t));
      this._msgs = [...data.msgs.filter((x) => !known.has(x.ts + x.t)), ...this._msgs].slice(-this._chatMax());
      if (data.conv && data.convTs && Date.now() - data.convTs < 240000) this._conv = data.conv;
      this._notify();
    }
  }
  _chatMax() { return this._cfg.chat_history || 200; }
  _saveChat() {
    clearTimeout(this._saveTimer);
    this._saveTimer = setTimeout(() => {
      const value = { msgs: this._msgs.filter((x) => !x.pending).slice(-this._chatMax()), conv: this._conv, convTs: Date.now() };
      try { localStorage.setItem(this._chatKey(), JSON.stringify(value)); } catch (e) { /* egal */ }
      if (this._hass && this._hass.callWS) this._hass.callWS({ type: 'frontend/set_user_data', key: this._chatKey(), value }).catch(() => {});
    }, 300);
  }
  _clearChat() {
    this._msgs = [];
    this._conv = null;
    this._saveChat();
    this._notify();
  }

  _setOrb(state, text) {
    this._mood = state;
    const orb = this.shadowRoot.getElementById('orb');
    const st = this.shadowRoot.getElementById('status');
    if (orb) orb.className = 'orb ' + state;
    if (st && text) st.textContent = text;
    this._notify();
  }

  _trace(text, merge) {
    if (merge) {
      const i = String(text).lastIndexOf(' › '), key = i > 0 ? String(text).slice(0, i).toUpperCase() : null, val = i > 0 ? String(text).slice(i + 3).toUpperCase() : '';
      const k = key ? this._traceLog.slice(0, 6).findIndex((x) => x.key === key && Date.now() - x.t < 60000) : -1;
      if (k >= 0) {
        const e = this._traceLog.splice(k, 1)[0];
        if (!e.vals.includes(val)) e.vals.push(val);
        e.n++; e.t = new Date();
        e.text = key + ' › ' + e.vals.slice(-3).join('/') + ' (' + e.n + '×)';
        this._traceLog.unshift(e);
        this._notify();
        return;
      }
      if (key) {
        this._traceLog.unshift({ t: new Date(), text: String(text).toUpperCase(), key, vals: [val], n: 1 });
        this._traceLog.length = Math.min(this._traceLog.length, 20);
        this._notify();
        return;
      }
    }
    const l = this._traceLog[0];
    if (l && l.text === String(text).toUpperCase() && Date.now() - l.t < 3000) return;
    this._traceLog.unshift({ t: new Date(), text: String(text).toUpperCase() });
    this._traceLog.length = Math.min(this._traceLog.length, 20);
    this._notify();
  }

  _build() {
    this._panes.forEach((p) => p.hide && p.hide());
    this._panes = [];
    this._listeners.clear();
    this._huiEls.clear();
    this._hassListeners.clear();
    this._trLast = null;
    this._dlgLast = null;
    const c = this._cfg;
    const head = c.fullscreen
      ? `<div class="fhead"><div><div class="ftitle">${esc(c.title)}</div><div class="fsub mono">${esc(c.subtitle)} · ${AMY_VERSION}</div></div>
           <div class="fr"><div class="fclock" id="fclock"></div><div class="fdate mono" id="fdate"></div></div></div>
         <div class="fchips mono"><span class="fc" id="chipHa">● HAUS ONLINE</span><span class="fc ai" id="chipAi">● KI ASSIST · …</span></div>`
      : `<div class="head"><div class="orb" id="orb"><i></i></div>
           <div class="ht"><b>${esc(c.title)}</b><span id="status">Alle Systeme online.</span></div>
           <div class="clock" id="clock"></div></div>`;
    this.shadowRoot.innerHTML = `<style>${CSS}</style>
      <ha-card class="${c.fullscreen ? 'fs' : ''} ${c.hide_header ? 'nohead' : ''}" ${c.height ? `style="height:${esc(c.height)}"` : ''}>
        ${head}
        <div class="tabs" id="tabs"></div>
        <div class="body" id="body"></div>
      </ha-card>`;
    const tabsEl = this.shadowRoot.getElementById('tabs');
    const body = this.shadowRoot.getElementById('body');
    const btns = [];
    c.tabs.forEach((t, i) => {
      const def = TAB_DEFS[t.type];
      const btn = document.createElement('button');
      btn.className = 'tab';
      btn.innerHTML = `<ha-icon icon="${esc(t.icon || def.icon)}"></ha-icon><span>${esc(t.name || def.name)}</span>`;
      btn.onclick = () => this._select(i);
      btns.push(btn);
      const pane = document.createElement('section');
      pane.className = 'pane';
      pane.hidden = true;
      body.appendChild(pane);
      const impl = this['_tab_' + t.type](pane, this._opt(t.type, t)) || {};
      impl.btn = btn;
      impl.pane = pane;
      impl.type = t.type;
      const extra = asList(this._opt(t.type, t).cards);
      if (extra.length) {
        const wrap = document.createElement('div');
        wrap.className = 'xcards';
        pane.appendChild(wrap);
        extra.forEach((cc) => {
          const slot = document.createElement('div');
          wrap.appendChild(slot);
          this._hui(cc).then((el) => { if (el) slot.appendChild(el); });
        });
      }
      this._panes[i] = impl;
    });
    if (c.fullscreen && c.mic_button === true) {
      const fab = document.createElement('button');
      fab.className = 'micfab';
      fab.title = 'Sprechen';
      fab.innerHTML = '<ha-icon icon="mdi:microphone"></ha-icon>';
      fab.onclick = () => { this._unlockAudio(); this._listen(null, fab); };
      btns.splice(Math.ceil(btns.length / 2), 0, fab);
    }
    btns.forEach((b) => tabsEl.appendChild(b));
    if (c.tabs.length < 2 && !c.fullscreen) tabsEl.hidden = true;
    const start = Math.max(0, c.tabs.findIndex((t) => t.type === c.default_tab));
    this._active = -1;
    this._select(start);
    this._tickClock();
    this._applyLayout();
  }

  _select(i) {
    if (i === this._active) return;
    const old = this._panes[this._active];
    if (old) { old.pane.hidden = true; old.btn.classList.remove('act'); if (old.hide) old.hide(); }
    this._active = i;
    const p = this._panes[i];
    p.pane.hidden = false;
    p.btn.classList.add('act');
    if (p.show) p.show();
    if (p.update) p.update();
  }
  _selectType(type) {
    const i = this._panes.findIndex((p) => p.type === type);
    if (i >= 0) this._select(i);
    return i >= 0 ? this._panes[i] : null;
  }

  async _hui(conf) {
    try {
      if (!this._helpers) this._helpers = window.loadCardHelpers ? await window.loadCardHelpers() : null;
      if (!this._helpers) return null;
      const el = this._helpers.createCardElement(conf);
      if (this._hass) el.hass = this._hass;
      this._huiEls.add(el);
      return el;
    } catch (e) { return null; }
  }
  _drop(el) { if (el) { this._huiEls.delete(el); el.remove(); } }

  _moreInfo(entity) {
    if (!entity) return;
    this.dispatchEvent(new CustomEvent('hass-more-info', { bubbles: true, composed: true, detail: { entityId: entity } }));
  }
  _act(entity, tap) {
    if (!entity || !this._hass) return;
    if (tap !== 'more-info' && TOGGLE.includes(entity.split('.')[0])) this._hass.callService('homeassistant', 'toggle', { entity_id: entity });
    else this._moreInfo(entity);
  }

  /* ------------------------------------------- Sprechen, Denken, Hören */
  _notify() { this._listeners.forEach((f) => { try { f(); } catch (e) { /* egal */ } }); }

  _unlockAudio() {
    if (!this._audio) this._audio = new Audio();
    if (this._audioReady) return;
    try {
      this._audio.src = SILENT;
      const p = this._audio.play();
      if (p && p.then) p.then(() => { this._audioReady = true; }).catch(() => {});
    } catch (e) { /* egal */ }
  }

  _absUrl(u) {
    if (/^https?:/i.test(u)) return u;
    if (this._hass && this._hass.hassUrl) return this._hass.hassUrl(u);
    return new URL(u, location.origin).href;
  }

  _play(url, text) {
    const c = this._cfg;
    const mode = c.speak_on || 'device';
    if (mode === 'off' || c.speak_replies === false) return;
    if (mode === 'device' || mode === 'both') {
      if (url) {
        if (!this._audio) this._audio = new Audio();
        this._audio.src = url;
        this._audio.play().catch(() => this._say(text));
      } else this._say(text);
    }
    if ((mode === 'speaker' || mode === 'both') && c.speaker && url) {
      this._hass.callService('media_player', 'play_media', { entity_id: c.speaker, media_content_id: this._absUrl(url), media_content_type: 'music' });
    }
  }
  _say(text) {
    if (!window.speechSynthesis || !text) return;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = this._cfg.stt_lang || 'de-DE';
    speechSynthesis.cancel();
    speechSynthesis.speak(u);
  }

  _runPipeline(text, wantTts, onReply) {
    const conn = this._hass.connection;
    return new Promise((resolve, reject) => {
      let reply = '', url = null, unsub = null, done = false, err = null;
      const finish = () => {
        if (done) return;
        done = true;
        clearTimeout(tmo);
        if (unsub) { try { unsub(); } catch (e) { /* egal */ } }
        if (!reply && err) reject(new Error(err)); else resolve({ reply, url });
      };
      const tmo = setTimeout(finish, 90000);
      const msg = { type: 'assist_pipeline/run', start_stage: 'intent', end_stage: wantTts ? 'tts' : 'intent', input: { text } };
      if (this._cfg.pipeline_id) msg.pipeline = this._cfg.pipeline_id;
      if (this._conv) msg.conversation_id = this._conv;
      conn.subscribeMessage((ev) => {
        const d = ev.data || {};
        if (ev.type === 'intent-start') this._trace('Absicht › ' + (d.engine || 'Agent').replace('conversation.', ''));
        else if (ev.type === 'intent-end') {
          const o = d.intent_output || {};
          reply = (o.response && o.response.speech && o.response.speech.plain && o.response.speech.plain.speech) || '';
          if (o.conversation_id) this._conv = o.conversation_id;
          this._trace('Antwort › ' + ((o.response && o.response.response_type) || 'fertig'));
          if (onReply) onReply(reply);
          if (!wantTts) finish();
        } else if (ev.type === 'tts-start') this._trace('Stimme › erzeuge');
        else if (ev.type === 'tts-end') { url = d.tts_output && d.tts_output.url; finish(); }
        else if (ev.type === 'error') { err = d.message || d.code || 'Fehler'; this._trace('Fehler › ' + err); finish(); }
        else if (ev.type === 'run-end') finish();
      }, msg).then((u) => { unsub = u; if (done) { try { u(); } catch (e) { /* egal */ } } }).catch((e) => { err = e && e.message ? e.message : String(e); finish(); });
    });
  }

  /* Stilhinweis nur an Fragen, nie an Befehle ("Licht aus"), damit die lokale Erkennung heil bleibt */
  _withHint(text) {
    const h = this._cfg.style_hint;
    if (h === false || h === 'off') return text;
    if (!HINT_RX.test(text)) return text;
    return text + '\n\n(' + (typeof h === 'string' && h.trim() ? h.trim() : STYLE_HINT) + ')';
  }

  async _ask(text) {
    text = (text || '').trim();
    if (!text || !this._hass) return;
    const c = this._cfg;
    const now = Date.now();
    this._msgs.push({ r: 'u', t: text, ts: now }, { r: 'a', t: '…', pending: true, ts: now });
    if (this._msgs.length > this._chatMax()) this._msgs.splice(0, this._msgs.length - this._chatMax());
    const last = this._msgs[this._msgs.length - 1];
    this._trace('Frage › ' + text);
    this._setOrb('think', 'Denke nach …');
    const wantTts = c.speak_on !== 'off' && c.speak_replies !== false;
    const show = (reply) => { last.t = (c.clean_replies === false ? reply : plainReply(reply)) || '(keine Antwort)'; delete last.pending; this._setOrb('speak', 'Antwort …'); };
    let res = null;
    if (c.use_pipeline !== false && this._hass.connection && this._hass.connection.subscribeMessage) {
      try { res = await this._runPipeline(this._withHint(text), wantTts, show); } catch (e) { this._trace('Pipeline › ' + e.message); }
    }
    if (!res) {
      try {
        const body = { text: this._withHint(text), language: c.language };
        if (c.agent_id) body.agent_id = c.agent_id;
        if (this._conv) body.conversation_id = this._conv;
        const r = await this._hass.callApi('POST', 'conversation/process', body);
        this._conv = (r && r.conversation_id) || this._conv;
        res = { reply: (r && r.response && r.response.speech && r.response.speech.plain && r.response.speech.plain.speech) || '', url: null };
      } catch (e) {
        res = { reply: 'Fehler: ' + (e && e.message ? e.message : e), url: null };
      }
    }
    show(res.reply);
    last.ts = Date.now();
    this._saveChat();
    clearTimeout(this._orbTimer);
    this._orbTimer = setTimeout(() => this._setOrb('idle', 'Alle Systeme online.'), Math.min(10000, 1800 + (res.reply || '').length * 60));
    if (wantTts) this._play(res.url, c.clean_replies === false ? res.reply : plainReply(res.reply));
  }

  _listen(input, mic) {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SR) {
      this._trace('Mikrofon › hier nicht verfügbar – Tastatur-Mikrofon nutzen');
      const p = this._selectType('brain') || this._selectType('chat');
      const i = p && p.pane.querySelector('form.inrow input');
      if (i) i.focus();
      return;
    }
    if (this._rec) { this._rec.stop(); return; }
    const r = new SR();
    r.lang = this._cfg.stt_lang || 'de-DE';
    r.interimResults = true;
    r.continuous = false;
    this._rec = r;
    let fin = '', cur = '', err = false;
    mic.classList.add('on');
    this._setOrb('listen', 'Ich höre …');
    r.onresult = (e) => {
      let s = '';
      for (const x of e.results) { s += x[0].transcript; if (x.isFinal) fin = s; }
      cur = s;
      if (input) input.value = s;
    };
    r.onerror = (e) => { err = true; this._trace('Mikrofon › ' + e.error); this._setOrb('idle', 'Mikrofon: ' + e.error); };
    r.onend = () => {
      this._rec = null;
      mic.classList.remove('on');
      const txt = fin || cur;
      if (input) input.value = '';
      if (txt) this._ask(txt); else if (!err) this._setOrb('idle', 'Alle Systeme online.');
    };
    try { r.start(); } catch (e) { this._rec = null; mic.classList.remove('on'); }
  }

  _inputRow(t) {
    const hasSR = !!(window.SpeechRecognition || window.webkitSpeechRecognition);
    return `<form class="inrow" autocomplete="off">
        <input type="text" placeholder="${esc(t.placeholder || this._cfg.placeholder || 'Frag A.M.Y. etwas …')}">
        <button type="button" class="ic mic ${hasSR ? '' : 'dim'}" title="Sprechen"><ha-icon icon="mdi:microphone"></ha-icon></button>
        <button type="submit" class="ic" title="Senden"><ha-icon icon="mdi:send"></ha-icon></button>
      </form>`;
  }
  _wireInput(pane) {
    const f = pane.querySelector('form.inrow');
    if (!f) return;
    const i = f.querySelector('input');
    const mic = f.querySelector('.mic');
    f.onsubmit = (e) => { e.preventDefault(); this._unlockAudio(); const v = i.value; i.value = ''; i.blur(); this._ask(v); };
    mic.onclick = () => { this._unlockAudio(); this._listen(i, mic); };
  }

  /* ------------------------------------------------- Overlays (Infofelder) */
  _sheet(title, btns) {
    const card = this.shadowRoot.querySelector('ha-card');
    const old = this.shadowRoot.getElementById('lsheet');
    if (old && old._close) old._close(); else if (old) old.remove();
    const sh = document.createElement('div');
    sh.id = 'lsheet';
    sh.className = 'sheet';
    sh.innerHTML = `<div class="shead"><span class="et">▸ ${esc(title)}</span><span class="sbtns">${btns || ''}<button class="sb x" data-a="close">✕</button></span></div><div class="sbody"></div>`;
    card.appendChild(sh);
    const cleanup = [];
    sh._close = () => { cleanup.forEach((f) => { try { f(); } catch (e) { /* egal */ } }); sh.remove(); };
    sh.addEventListener('click', (e) => { if (e.target.closest('[data-a=close]')) sh._close(); });
    return { sh, body: sh.querySelector('.sbody'), onClose: (f) => cleanup.push(f) };
  }

  _openPanel(kind) {
    if (!this._hass) return;
    if (kind === 'lights') { this._openLights(); return; }
    /* Bereich vorhanden? Dann dorthin wechseln */
    if ((kind === 'energy' || kind === 'net' || kind === 'climate' || kind === 'calendar') && this._panes.some((p) => p.type === kind)) { this._selectType(kind); return; }
    const titles = { calendar: 'KALENDER', climate: 'KLIMA', timer: 'TIMER', energy: 'ENERGIE', net: 'NETZWERK', brain: 'GEHIRN' };
    const { body, onClose } = this._sheet(titles[kind] || kind.toUpperCase());
    if (kind === 'brain') { this._brainSheet(body, onClose); return; }
    const pane = document.createElement('section');
    body.appendChild(pane);
    const impl = this['_tab_' + kind] ? this['_tab_' + kind](pane, this._opt(kind, { type: kind })) || {} : {};
    const upd = () => impl.update && impl.update();
    this._hassListeners.add(upd);
    if (impl.show) impl.show();
    upd();
    const tick = setInterval(upd, 1000);
    onClose(() => { clearInterval(tick); this._hassListeners.delete(upd); if (impl.hide) impl.hide(); });
  }

  _brainSheet(body, onClose) {
    const render = () => {
      const S = this._hass.states;
      const ids = this._brainIds || [];
      const dom = {};
      ids.forEach((id) => { const d = id.split('.')[0]; dom[d] = (dom[d] || 0) + 1; });
      const NAMES = { light: 'Lichter', switch: 'Schalter', input_boolean: 'Helfer', fan: 'Lüfter', climate: 'Thermostate', cover: 'Rollos', lock: 'Schlösser', media_player: 'Medien', camera: 'Kameras', binary_sensor: 'Melder', sensor: 'Sensoren', person: 'Personen', device_tracker: 'Tracker', automation: 'Automationen', timer: 'Timer', vacuum: 'Sauger', remote: 'Fernbedienungen' };
      const bad = ids.filter((id) => BAD(S[id])).sort((a, b) => String((S[a] || {}).attributes?.friendly_name || a).localeCompare(String((S[b] || {}).attributes?.friendly_name || b)));
      const lit2 = ids.filter((id) => lit(id, S[id]));
      body.innerHTML = `
        <div class="estats">
          <div class="st"><small>Neuronen</small><b>${ids.length}</b></div>
          <div class="st"><small>Erreichbar</small><b>${ids.length - bad.length} / ${ids.length}</b></div>
          <div class="st"><small>Aktiv</small><b>${lit2.length}</b></div>
          <div class="st"><small>Signale / min</small><b>${this._signals.length}</b></div>
        </div>
        <div class="sub">Gerätetypen</div>
        <div class="elist">${Object.entries(dom).sort((a, b) => b[1] - a[1]).map(([d, n]) => `<div class="ei"><ha-icon icon="mdi:circle-small"></ha-icon><span>${esc(NAMES[d] || d)}</span><b>${n}</b></div>`).join('')}</div>
        <div class="sub">Nicht erreichbar (${bad.length})</div>
        ${bad.map((id) => { const st = S[id]; return `<div class="nrow off" data-e="${esc(id)}"><ha-icon icon="mdi:alert-circle-outline"></ha-icon><div class="nn"><b>${esc((st && st.attributes.friendly_name) || id)}</b><small>${esc(id)}${st ? ' · ' + esc(de(st.state)) + ' ' + esc(ago(st.last_changed)) : ' · fehlt'}</small></div><span></span></div>`; }).join('') || '<div class="hint">Alle Geräte erreichbar.</div>'}
        <div class="sub">Gerade aktiv (${lit2.length})</div>
        ${lit2.map((id) => `<div class="nrow" data-e="${esc(id)}"><ha-icon icon="mdi:lightning-bolt-circle"></ha-icon><div class="nn"><b>${esc(S[id].attributes.friendly_name || id)}</b><small>${esc(de(S[id].state))} · seit ${esc(ago(S[id].last_changed).replace('vor ', ''))}</small></div><span></span></div>`).join('') || '<div class="hint">Gerade nichts aktiv.</div>'}
        <div class="hint">Unwichtiges blenden Sie im Editor unter Gehirn aus (Gerätetypen) oder mit „exclude“ in der YAML.</div>`;
    };
    body.onclick = (e) => { const r = e.target.closest('[data-e]'); if (r) this._moreInfo(r.dataset.e); };
    render();
    const tick = setInterval(render, 5000);
    onClose(() => clearInterval(tick));
  }

  /* ------------------------------------------- Licht-Übersicht (Overlay) */
  _openLights() {
    if (!this._hass) return;
    const { sh, body, onClose } = this._sheet('LICHT', '<button class="sb" data-a="off">Alle aus</button>');
    body.innerHTML = '<div class="sub" id="sch">Szenen</div><div class="scenes" id="sc"></div><div class="sub">Lampen</div><div id="ll"></div>';
    const q = (id) => sh.querySelector('#' + id);
    const S = () => this._hass.states;
    const lcfg = this._cfg.lights || {};
    const lexcl = asList(lcfg.exclude).map((s) => String(s).toLowerCase());
    const sceneIds = asList(lcfg.scenes).length ? asList(lcfg.scenes)
      : Object.keys(S()).filter((k) => k.startsWith('scene.')).sort((a, b) => String(S()[a].attributes.friendly_name || a).localeCompare(String(S()[b].attributes.friendly_name || b)));
    const lightIds = (asList(lcfg.entities).length ? asList(lcfg.entities) : Object.keys(S()).filter((k) => k.startsWith('light.')))
      .filter((k) => !lexcl.some((x) => k.toLowerCase().includes(x)))
      .sort((a, b) => String((S()[a] || {}).attributes?.friendly_name || a).localeCompare(String((S()[b] || {}).attributes?.friendly_name || b)));
    q('sch').hidden = !sceneIds.length;
    q('sc').innerHTML = sceneIds.map((id) => {
      const st = S()[id];
      return `<button class="scn" data-s="${esc(id)}"><ha-icon icon="${esc((st && st.attributes.icon) || 'mdi:palette')}"></ha-icon><span>${esc((st && st.attributes.friendly_name) || id)}</span></button>`;
    }).join('');
    q('ll').innerHTML = lightIds.map((id) => `<div class="lrow" data-l="${esc(id)}">
        <button class="lic" data-t="${esc(id)}"><ha-icon></ha-icon></button>
        <div class="ln"><b></b><small></small><input type="range" min="1" max="100" data-b="${esc(id)}"></div>
        <button class="sw" data-t="${esc(id)}"><i></i></button></div>`).join('') || '<div class="hint">Keine Lampen gefunden.</div>';

    const paint = () => {
      if (!sh.isConnected) { this._hassListeners.delete(paint); return; }
      sh.querySelectorAll('.lrow').forEach((row) => {
        const st = S()[row.dataset.l];
        const on = !!st && st.state === 'on', bad = BAD(st);
        const a = (st && st.attributes) || {};
        const pct = on && a.brightness ? Math.max(1, Math.round((a.brightness / 255) * 100)) : 0;
        const rgb = on && Array.isArray(a.rgb_color) ? `rgb(${a.rgb_color.join(',')})` : on ? '#FFC857' : '';
        row.classList.toggle('on', on);
        row.classList.toggle('bad', bad);
        row.querySelector('b').textContent = a.friendly_name || row.dataset.l;
        row.querySelector('small').textContent = bad ? 'nicht verfügbar' : on ? 'an' + (pct ? ' · ' + pct + ' %' : '') : 'aus';
        const ic = row.querySelector('.lic');
        ic.style.color = rgb; ic.style.boxShadow = on ? `0 0 14px ${rgb}` : '';
        row.querySelector('ha-icon').setAttribute('icon', a.icon || (on ? 'mdi:lightbulb-on' : 'mdi:lightbulb-outline'));
        const sl = row.querySelector('input');
        const dim = asList(a.supported_color_modes).some((m) => m !== 'onoff');
        sl.hidden = !dim || bad;
        if (this.shadowRoot.activeElement !== sl) sl.value = pct || 1;
        sl.style.setProperty('--c', rgb || '#34E7FF');
      });
    };
    this._lightsPaint = paint;
    this._hassListeners.add(paint);
    onClose(() => this._hassListeners.delete(paint));
    paint();

    sh.onclick = (e) => {
      const b = e.target.closest('[data-a],[data-s],[data-t]');
      if (!b) return;
      if (b.dataset.a === 'close') return;
      if (b.dataset.a === 'off') { this._hass.callService('light', 'turn_off', { entity_id: lightIds }); return; }
      if (b.dataset.s) { this._hass.callService('scene', 'turn_on', { entity_id: b.dataset.s }); b.classList.add('hit'); setTimeout(() => b.classList.remove('hit'), 600); this._trace('Szene › ' + b.textContent.trim()); return; }
      if (b.dataset.t) this._hass.callService('light', 'toggle', { entity_id: b.dataset.t });
    };
    sh.onchange = (e) => {
      const sl = e.target.closest('input[data-b]');
      if (sl) this._hass.callService('light', 'turn_on', { entity_id: sl.dataset.b, brightness_pct: Number(sl.value) });
    };
  }

  /* -------------------------------------------------------- Infofelder */
  _infoList() {
    const c = this._cfg;
    const base = c.info || ['brain', 'lights', 'battery', 'timer', 'weather', 'connection'];
    return [...asList(base).map((x) => (typeof x === 'string' ? { type: x } : x)), ...asList(c.info_entities).map((e) => ({ type: 'entity', entity: e }))];
  }
  _infoTile(it, ctx) {
    const S = this._hass.states;
    const T = (label, val, entity, warn, open) => ({ label, val, entity, warn, open });
    switch (it.type) {
      case 'brain': return T(it.name || 'Gehirn', (ctx.neurons || 0) + ' Neuronen', null, false, 'brain');
      case 'lights': return T(it.name || 'Lichter', Object.keys(S).filter((k) => k.startsWith('light.') && S[k].state === 'on').length + ' an', null, false, 'lights');
      case 'battery': {
        const b = batteries(S)[0];
        return b ? T(it.name || 'Akku min.', Math.round(num(b.state)) + ' %', b.entity_id, num(b.state) < 20) : T(it.name || 'Akku', '–');
      }
      case 'calendar': {
        const c = this._opt('calendar', {});
        const ids = asList(c.calendars).length ? asList(c.calendars) : Object.keys(S).filter((k) => k.startsWith('calendar.'));
        const wIds = asList(c.waste).length ? asList(c.waste) : ids.filter((k) => WASTE_RX.test(k + ' ' + ((S[k] && S[k].attributes.friendly_name) || '')));
        const nx = ids.map((k) => S[k]).filter((s) => s && s.attributes.start_time && s.attributes.message)
          .map((s) => ({ s, t: new Date(String(s.attributes.start_time).replace(' ', 'T')), w: wIds.includes(s.entity_id) || (s.attributes.all_day && WASTE_RX.test(s.attributes.message)) }))
          .filter((x) => !Number.isNaN(x.t)).sort((a, b) => a.t - b.t);
        const waste = nx.find((x) => x.w && dayDiff(x.t) <= 1 && dayDiff(x.t) >= 0);
        if (waste) { const wt = wasteType(waste.s.attributes.message); return T(it.name || 'Müll', relDay(dayDiff(waste.t)) + ': ' + wt.n, null, dayDiff(waste.t) === 1 && new Date().getHours() >= 16, 'calendar'); }
        const ev = nx.find((x) => !x.w);
        if (!ev) return T(it.name || 'Termine', 'keine', null, false, 'calendar');
        const dd = dayDiff(ev.t), tm = ev.s.attributes.all_day ? '' : pad(ev.t.getHours()) + ':' + pad(ev.t.getMinutes()) + ' ';
        return T(it.name || (dd === 0 ? 'Termin heute' : dd === 1 ? 'Termin morgen' : 'Termin ' + DAYS[ev.t.getDay()]), tm + ev.s.attributes.message, null, false, 'calendar');
      }
      case 'climate': {
        const d = this._climData(this._opt('climate', {}));
        const tv = avg(d.temps.map((s) => num(s.state))), hv = avg(d.hums.map((s) => num(s.state)));
        const heat = d.climates.filter((c) => c.attributes.hvac_action === 'heating').length;
        const val = tv === null && hv === null ? '–' : [tv !== null ? tv.toFixed(1).replace('.', ',') + '°' : null, hv !== null ? Math.round(hv) + ' %' : null].filter(Boolean).join(' · ');
        return T(it.name || (heat ? 'Klima · heizt ' + heat : 'Klima'), val, null, hv !== null && hv > 65, 'climate');
      }
      case 'timer': {
        const act = Object.values(S).filter((s) => s.entity_id.startsWith('timer.') && timerRemain(s) !== null).sort((a, b) => timerRemain(a) - timerRemain(b))[0];
        return act ? T(it.name || 'Timer', fmtDur(timerRemain(act)), null, false, 'timer') : T(it.name || 'Timer', 'keiner', null, false, 'timer');
      }
      case 'weather': {
        const id = it.entity || Object.keys(S).find((k) => k.startsWith('weather.'));
        const w = id && S[id];
        if (BAD(w)) return T(it.name || 'Wetter', '–', id);
        const tmp = num(w.attributes.temperature);
        return T(it.name || 'Wetter', (tmp !== null ? Math.round(tmp) + '° ' : '') + (WEATHER_DE[w.state] || w.state), id);
      }
      case 'power': {
        const e = this._opt('energy', {});
        const tot = e.total_entity ? toWatt(S[e.total_entity]) : Object.values(S).filter(isPower).reduce((a, s) => a + (toWatt(s) || 0), 0);
        return T(it.name || 'Leistung', fmtPower(tot), null, false, 'energy');
      }
      case 'connection': return T(it.name || 'Verbindung', this._hass.connected === false ? 'getrennt' : 'online', null, this._hass.connected === false, 'net');
      default: {
        const st = S[it.entity];
        if (!st) return T(it.name || it.entity || '?', 'nicht gefunden', null, true);
        const u = st.attributes.unit_of_measurement;
        return T(it.name || st.attributes.friendly_name || it.entity, BAD(st) ? 'n/a' : de(st.state) + (u ? ' ' + u : ''), it.entity, BAD(st));
      }
    }
  }

  /* ------------------------------------------------------------ GEHIRN */
  _tab_brain(pane, t) {
    const bc = { ...(this._cfg.brain || {}), ...t };
    const ORDER = asList(bc.domains).length ? asList(bc.domains) : BRAIN_DOMAINS;
    const MAX = bc.max || 180;
    const MINN = bc.min_neurons || 256;
    const excl = asList(bc.exclude).map((s) => String(s).toLowerCase());
    const trEx = asList(bc.trace_exclude).map((s) => String(s).toLowerCase());
    const showInfo = bc.show_info !== false, showInput = bc.show_input !== false;
    pane.classList.add('brainpane');
    pane.innerHTML = `
      <div class="bwrap" id="bw"><canvas id="cv"></canvas><div class="bpop" id="pop" hidden></div></div>
      <div class="box core"><h4>NEURAL CORE</h4><span class="mood mono" id="mood">BEREIT</span>
        <div class="nums" id="nums"></div><div class="cbar"><i id="cb"></i></div></div>
      <div class="trace mono"><h5>GEDANKENSPUR</h5><div id="tr"></div></div>
      <div class="box dlg" id="dlg"></div>
      ${showInfo ? '<div class="infos" id="inf"></div>' : ''}
      ${showInput ? this._inputRow(t) : ''}`;
    this._wireInput(pane);
    const q = (id) => pane.querySelector('#' + id);
    const cv = q('cv');
    const ctx = cv.getContext ? cv.getContext('2d') : null;
    let nodes = [], edges = [], adj = [], pulses = [], rings = [], sig = '', raf = 0, last = 0, W = 0, H = 0;
    const REST_X = -0.12;
    let rotY = -1.25, rotX = REST_X, released = 0, drag = null, sel = -1, spark = 0, infoTick = null, ro = null, neurons = 0, onCnt = 0, badCnt = 0;

    /* Leucht-Sprites (einmal vorberechnet) */
    const sprite = (rgb) => {
      const s = 64, c = document.createElement('canvas');
      c.width = c.height = s;
      const g = c.getContext && c.getContext('2d');
      if (!g) return c;
      const gr = g.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
      gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(0.22, `rgba(${rgb},.5)`); gr.addColorStop(0.55, `rgba(${rgb},.12)`); gr.addColorStop(1, `rgba(${rgb},0)`);
      g.fillStyle = gr; g.fillRect(0, 0, s, s);
      return c;
    };
    const GRAD = [];
    for (let i = 0; i < GRAD_STEPS; i++) GRAD.push(mix(C_BACK, C_FRONT, i / (GRAD_STEPS - 1)));
    const SPR = GRAD.map((c) => sprite(c.join(',')));
    const SP_W = sprite(C_WHITE.join(',')), SP_A = sprite(C_AMBER.join(',')), SP_R = sprite(C_RED.join(',')), SP_G = sprite(C_GREEN.join(','));

    const pick = () => {
      const S = this._hass.states;
      const groups = new Map(ORDER.map((d) => [d, []]));
      Object.keys(S).forEach((id) => {
        const g = groups.get(id.split('.')[0]);
        if (!g || excl.some((x) => id.toLowerCase().includes(x))) return;
        g.push(id);
      });
      const lists = [...groups.values()].map((l) => l.sort());
      const idx = lists.map(() => 0);
      const out = [];
      let added = true;
      while (out.length < MAX && added) {
        added = false;
        lists.forEach((l, k) => { if (out.length < MAX && idx[k] < l.length) { out.push(l[idx[k]++]); added = true; } });
      }
      const ord = new Map(ORDER.map((d, i) => [d, i]));
      return out.sort((a, b) => ord.get(a.split('.')[0]) - ord.get(b.split('.')[0]) || a.localeCompare(b));
    };

    /* Gehirnform: Großhirn (2 Hälften, Furchen, Schläfenlappen), Kleinhirn, Hirnstamm */
    const shape = (n) => {
      let seed = 13;
      const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
      const ga = Math.PI * (3 - Math.sqrt(5));
      const nCb = Math.round(n * 0.1), nSt = 9, nIn = Math.round(n * 0.14), nCx = n - nCb - nSt - nIn;
      const cortex = (x, y, z) => {
        const side = x >= 0 ? 1 : -1;
        const th = Math.atan2(z, x), ph = Math.acos(Math.max(-1, Math.min(1, y)));
        const wr = 1 + 0.055 * Math.sin(th * 6 + ph * 9) * Math.cos(ph * 7 - th * 3);
        let py = y * (y > 0 ? 0.74 : 0.46) * wr;
        const pz = z * 1.02 * wr;
        if (y > 0) py -= 0.10 * Math.max(0, -z) * y;          /* Hinterkopf flacher */
        if (y < 0.05 && z > -0.35 && z < 0.75) py -= 0.16 * Math.min(1, Math.abs(x) * 1.6) * (1 - Math.abs(z - 0.2)); /* Schläfenlappen */
        if (z > 0.55 && y < 0) py += 0.12 * (z - 0.55);        /* Stirn unten abgeflacht */
        return { x: x * 0.64 * wr + side * 0.045, y: py, z: pz };
      };
      const cx = [];
      for (let i = 0; i < nCx; i++) {
        const y = 1 - ((i + 0.5) / nCx) * 2, r = Math.sqrt(1 - y * y), th = ga * i;
        cx.push({ ...cortex(Math.cos(th) * r, y, Math.sin(th) * r), k: 'c' });
      }
      for (let i = 0; i < nIn; i++) {
        const u = rnd() * 2 - 1, th = rnd() * 6.283, r = Math.sqrt(1 - u * u), s = 0.45 + rnd() * 0.4;
        const p = cortex(Math.cos(th) * r, u, Math.sin(th) * r);
        cx.push({ x: p.x * s, y: p.y * s, z: p.z * s, k: 'c' });
      }
      cx.sort((a, b) => Math.atan2(a.y, a.z) - Math.atan2(b.y, b.z));
      const extra = [];
      const CB = { y: -0.44, z: -0.66, rx: 0.5, ry: 0.2, rz: 0.3 };
      for (let i = 0; i < nCb; i++) {
        const y = 1 - ((i + 0.5) / nCb) * 2, r = Math.sqrt(1 - y * y), th = ga * i * 1.7;
        extra.push({ x: Math.cos(th) * r * CB.rx, y: CB.y + y * CB.ry, z: CB.z + Math.sin(th) * r * CB.rz, k: 'b' });
      }
      for (let i = 0; i < nSt; i++) {
        const s = i / (nSt - 1);
        extra.push({ x: (i % 2 ? 0.05 : -0.05), y: -0.3 - s * 0.62, z: -0.28 - s * 0.16, k: 's' });
      }
      rings = [];
      for (let j = 0; j < 6; j++) {
        const o = (j - 2.5) / 3.1, sc = Math.sqrt(Math.max(0, 1 - o * o));
        const ring = [];
        for (let a = 0; a <= 32; a++) {
          const an = (a / 32) * 6.283;
          ring.push({ x: Math.cos(an) * CB.rx * sc * 1.02, y: CB.y + o * CB.ry * 1.05, z: CB.z + Math.sin(an) * CB.rz * sc * 1.02 });
        }
        rings.push(ring);
      }
      return { cx, extra };
    };

    const link = () => {
      edges = []; adj = nodes.map(() => []);
      const seen = new Set();
      nodes.forEach((a, i) => {
        const ds = [];
        nodes.forEach((b, j) => { if (i !== j) { const dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z; ds.push([dx * dx + dy * dy + dz * dz, j]); } });
        ds.sort((p, r) => p[0] - r[0]);
        for (let k = 0; k < 4 && k < ds.length; k++) {
          if (k >= 2 && ds[k][0] > 0.09) break;
          const j = ds[k][1], key = i < j ? i + '-' + j : j + '-' + i;
          if (seen.has(key)) continue;
          seen.add(key); edges.push([i, j]); adj[i].push(j); adj[j].push(i);
        }
      });
    };

    const rebuild = () => {
      const ids = pick();
      const s = ids.join('|');
      if (s === sig) return false;
      sig = s;
      const total = Math.max(MINN, Math.round(ids.length * 1.35));
      const { cx, extra } = shape(total);
      cx.forEach((p) => { p.id = null; });
      ids.forEach((id, k) => { const p = cx[Math.floor((k * cx.length) / ids.length)]; if (p) p.id = id; });
      nodes = [...cx, ...extra].map((p) => {
        const tz = Math.max(0, Math.min(1, (p.z + 1) / 2.05));
        return { ...p, ci: p.k === 'c' ? Math.round(tz * (GRAD_STEPS - 1)) : p.k === 'b' ? 0 : 1, fire: 0, lc: null, lu: null, on: false, bad: false, px: 0, py: 0, d: 0, tw: Math.random() * 6.28 };
      });
      neurons = ids.length;
      this._brainIds = ids;
      link(); pulses = []; sel = -1; q('pop').hidden = true;
      return true;
    };

    const fire = (i, e, from) => {
      const n = nodes[i];
      if (!n) return;
      n.fire = Math.max(n.fire, e);
      if (e > 0.3 && pulses.length < 220) adj[i].forEach((j) => { if (j !== from) pulses.push({ a: i, b: j, t: 0, e: e * 0.62, sp: 1.2 + Math.random() * 1.2 }); });
    };
    const signal = () => { const now = Date.now(); this._signals.push(now); while (this._signals.length && now - this._signals[0] > 60000) this._signals.shift(); };

    const showPop = (i) => {
      const n = nodes[i];
      const pop = q('pop');
      if (!n || !n.id) { pop.hidden = true; return; }
      const st = this._hass.states[n.id];
      const name = (st && st.attributes.friendly_name) || n.id;
      const u = st && st.attributes.unit_of_measurement;
      const val = st ? de(st.state) + (u ? ' ' + u : '') : 'nicht gefunden';
      pop.hidden = false;
      pop.innerHTML = `<div class="bt"><b>${esc(name)}</b><span>${esc(val)}</span></div>
        ${TOGGLE.includes(n.id.split('.')[0]) ? '<button data-a="t">Schalten</button>' : ''}
        <button data-a="i">Details</button><button data-a="x">✕</button>`;
    };
    q('pop').onclick = (e) => {
      const b = e.target.closest('[data-a]');
      const n = nodes[sel];
      if (!b) return;
      if (b.dataset.a === 'x' || !n) { sel = -1; q('pop').hidden = true; return; }
      if (b.dataset.a === 't') this._act(n.id); else this._moreInfo(n.id);
    };

    const renderInfos = () => {
      const el = q('inf');
      if (!el || !this._hass) return;
      el.innerHTML = this._infoList().map((it) => {
        const v = this._infoTile(it, { neurons });
        return `<button class="inf ${v.warn ? 'warn' : ''} ${v.open ? 'link' : ''}" ${v.open ? `data-open="${v.open}"` : v.entity ? `data-e="${esc(v.entity)}"` : ''}><small>${esc(v.label)}</small><b>${esc(v.val)}</b></button>`;
      }).join('');
    };
    pane.querySelector('.core').onclick = () => this._openPanel('brain');
    if (q('inf')) q('inf').onclick = (e) => { const b = e.target.closest('[data-e],[data-open]'); if (!b) return; if (b.dataset.open) this._openPanel(b.dataset.open); else this._moreInfo(b.dataset.e); };

    const renderCore = () => {
      const now = Date.now();
      while (this._signals.length && now - this._signals[0] > 60000) this._signals.shift();
      const online = neurons ? Math.round(((neurons - badCnt) / neurons) * 100) : 0;
      q('nums').innerHTML = `<span><b>${neurons}</b>NEURONEN</span><span><b>${edges.length}</b>SYNAPSEN</span><span><b class="v">${this._signals.length}</b>SIGNALE</span><span class="act2">ERREICHBAR<b>${online} %</b></span>`;
      q('cb').style.width = online + '%';
      const m = q('mood');
      m.className = 'mood mono ' + this._mood;
      m.textContent = MOOD_TXT[this._mood] || 'BEREIT';
      const trHtml = this._traceLog.slice(0, 15).map((x) => `<div><time>${pad(x.t.getHours())}:${pad(x.t.getMinutes())}:${pad(x.t.getSeconds())}</time>› ${esc(x.text)}</div>`).join('') || '<div><time>--:--:--</time>› WARTE AUF SIGNALE</div>';
      if (trHtml !== this._trLast) { this._trLast = trHtml; q('tr').innerHTML = trHtml; q('tr').scrollTop = 0; }
      const u = [...this._msgs].reverse().find((x) => x.r === 'u');
      const a = [...this._msgs].reverse().find((x) => x.r === 'a');
      const dlgHtml = `<small>SIE</small><span class="u">${esc(u ? u.t : '…')}</span><small class="a">AMY</small><span class="a">${a ? md(a.t) : esc(t.greeting || 'Alle Systeme online. Tippe ein Neuron an oder sprich mit mir.')}</span>`;
      if (dlgHtml !== this._dlgLast) {
        this._dlgLast = dlgHtml; const d = q('dlg'); d.innerHTML = dlgHtml; const sa = d.querySelector('span.a'); if (sa) sa.scrollTop = 0;
      }
    };
    this._listeners.add(renderCore);
    q('dlg').onclick = () => this._selectType('chat');

    const resize = () => {
      const r = q('bw').getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      W = r.width; H = r.height;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      if (ctx) ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const frame = (ts) => {
      raf = requestAnimationFrame(frame);
      if (!ctx || !W || document.hidden) return;
      if (ts - last < 32) return;
      const dt = Math.min(0.1, (ts - (last || ts)) / 1000);
      last = ts;
      const mood = this._mood;
      if (!drag) {
        /* nach dem Drehen: kurz warten, dann sanft wieder aufrichten und weiterdrehen */
        const idle = ts - released;
        if (idle > (bc.realign_delay ?? 1200)) {
          const k = Math.min(1, dt * 2.2);
          rotX += (REST_X - rotX) * k;
          rotY += dt * (mood === 'think' ? 0.45 : 0.12) * Math.min(1, (idle - (bc.realign_delay ?? 1200)) / 1500);
        }
      }
      spark -= dt * 1000;
      if (spark <= 0 && nodes.length) {
        fire(Math.floor(Math.random() * nodes.length), mood === 'idle' ? 0.45 : 0.8);
        spark = mood === 'think' ? 80 : mood === 'speak' ? 150 : mood === 'listen' ? 240 : 1400 + Math.random() * 1600;
      }
      const cy = Math.cos(rotY), sy = Math.sin(rotY), cxr = Math.cos(rotX), sxr = Math.sin(rotX);
      const sc = Math.min(W * 0.43, H * 0.56) * (bc.zoom || 1), ox = W / 2, oy = H * 0.47;
      const proj = (p, o) => {
        const x1 = p.x * cy - p.z * sy, z1 = p.x * sy + p.z * cy;
        const y1 = p.y * cxr - z1 * sxr, z2 = p.y * sxr + z1 * cxr;
        const f = 3 / (3 + z2);
        o.px = ox + x1 * sc * f; o.py = oy - y1 * sc * f; o.d = Math.max(0, Math.min(1, (1.1 - z2) / 2.2));
        return o;
      };
      for (const n of nodes) { proj(n, n); if (n.fire > 0) n.fire = Math.max(0, n.fire - dt * 1.2); n.tw += dt; }
      ctx.globalCompositeOperation = 'source-over';
      ctx.clearRect(0, 0, W, H);
      const g = ctx.createRadialGradient(ox, oy, 0, ox, oy, sc * 1.25);
      g.addColorStop(0, mood === 'listen' ? 'rgba(124,255,178,.10)' : mood === 'speak' ? 'rgba(255,200,87,.10)' : 'rgba(120,170,230,.10)');
      g.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      ctx.globalCompositeOperation = 'lighter';
      /* Kleinhirn-Ringe */
      ctx.lineWidth = 0.8;
      ctx.strokeStyle = 'rgba(155,123,255,.22)';
      const tmp = {};
      for (const ring of rings) {
        ctx.beginPath();
        ring.forEach((p, k) => { proj(p, tmp); if (k) ctx.lineTo(tmp.px, tmp.py); else ctx.moveTo(tmp.px, tmp.py); });
        ctx.stroke();
      }
      /* Synapsen */
      ctx.lineWidth = 0.7;
      for (const [i, j] of edges) {
        const a = nodes[i], b = nodes[j];
        const c = GRAD[Math.round((a.ci + b.ci) / 2)];
        const al = 0.05 + 0.2 * ((a.d + b.d) / 2) + 0.6 * Math.max(a.fire, b.fire);
        ctx.strokeStyle = `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(3)})`;
        ctx.beginPath(); ctx.moveTo(a.px, a.py); ctx.lineTo(b.px, b.py); ctx.stroke();
      }
      /* Signale auf den Bahnen */
      const fSp = mood === 'listen' ? SP_G : mood === 'speak' ? SP_A : SP_W;
      for (let k = pulses.length - 1; k >= 0; k--) {
        const p = pulses[k];
        p.t += dt * p.sp;
        if (p.t >= 1) { pulses.splice(k, 1); fire(p.b, p.e, p.a); continue; }
        const a = nodes[p.a], b = nodes[p.b];
        const x = a.px + (b.px - a.px) * p.t, y = a.py + (b.py - a.py) * p.t, s = 10 + 8 * p.e;
        ctx.globalAlpha = 0.5 + 0.5 * p.e;
        ctx.drawImage(fSp, x - s / 2, y - s / 2, s, s);
      }
      /* Neuronen */
      nodes.forEach((n, i) => {
        const deco = !n.id;
        const spr = n.bad ? SP_R : SPR[n.ci];
        const base = deco ? 0.14 + 0.14 * n.d + 0.06 * Math.sin(n.tw * 1.7) : n.bad ? 0.3 : 0.3 + 0.35 * n.d;
        let s = deco ? 6 + 5 * n.d : 9 + 8 * n.d;
        if (n.on && !deco) s += 9 + 6 * n.d;
        ctx.globalAlpha = Math.max(0, Math.min(1, base + (n.on ? 0.3 : 0)));
        ctx.drawImage(spr, n.px - s / 2, n.py - s / 2, s, s);
        if (n.fire > 0.05) {
          const fs = s + 26 * n.fire;
          ctx.globalAlpha = Math.min(0.85, n.fire * 0.85);
          ctx.drawImage(mood === 'listen' ? SP_G : mood === 'speak' ? SP_A : n.fire > 0.7 ? SP_W : spr, n.px - fs / 2, n.py - fs / 2, fs, fs);
        }
        const r = deco ? 0.7 + 0.8 * n.d : 1.0 + 1.6 * n.d + (n.on ? 0.8 : 0);
        ctx.globalAlpha = deco ? 0.3 + 0.35 * n.d : 0.7 + 0.3 * n.d;
        const c = n.bad ? C_RED : n.fire > 0.75 ? C_WHITE : n.on ? mix(GRAD[n.ci], C_WHITE, 0.45) : GRAD[n.ci];
        ctx.fillStyle = `rgb(${c[0]},${c[1]},${c[2]})`;
        ctx.beginPath(); ctx.arc(n.px, n.py, r, 0, 6.283); ctx.fill();
        if (i === sel) {
          ctx.globalAlpha = 1; ctx.strokeStyle = '#fff'; ctx.lineWidth = 1.4;
          ctx.beginPath(); ctx.arc(n.px, n.py, r + 8, 0, 6.283); ctx.stroke();
        }
      });
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = 'source-over';
    };

    cv.addEventListener('pointerdown', (e) => { drag = { x: e.clientX, y: e.clientY, ry: rotY, rx: rotX, moved: false }; });
    cv.addEventListener('pointermove', (e) => {
      if (!drag) return;
      const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 7) drag.moved = true;
      if (drag.moved) { rotY = drag.ry + dx * 0.01; rotX = Math.max(-1.2, Math.min(1.2, drag.rx + dy * 0.008)); }
    });
    cv.addEventListener('pointercancel', () => { drag = null; released = performance.now(); });
    cv.addEventListener('pointerup', (e) => {
      const d = drag; drag = null; released = performance.now();
      if (!d || d.moved) return;
      const r = cv.getBoundingClientRect();
      const x = e.clientX - r.left, y = e.clientY - r.top;
      let best = -1, bd = 26 * 26;
      nodes.forEach((n, i) => {
        if (!n.id) return;
        const dd = (n.px - x) ** 2 + (n.py - y) ** 2 - n.d * 60;
        if (dd < bd) { bd = dd; best = i; }
      });
      sel = best;
      if (best >= 0) { fire(best, 1); showPop(best); } else q('pop').hidden = true;
    });

    return {
      show: () => {
        if (window.ResizeObserver && !ro) { ro = new ResizeObserver(resize); ro.observe(q('bw')); }
        resize();
        cancelAnimationFrame(raf); last = 0;
        raf = requestAnimationFrame(frame);
        clearInterval(infoTick); infoTick = setInterval(() => { renderInfos(); renderCore(); }, 1000);
        renderCore();
      },
      hide: () => {
        cancelAnimationFrame(raf); raf = 0;
        clearInterval(infoTick);
        if (ro) { ro.disconnect(); ro = null; }
      },
      update: () => {
        if (!this._hass) return;
        const first = rebuild();
        const S = this._hass.states;
        onCnt = 0; badCnt = 0;
        nodes.forEach((n, i) => {
          if (!n.id) return;
          const st = S[n.id];
          n.bad = BAD(st);
          n.on = lit(n.id, st);
          if (n.on) onCnt++;
          if (n.bad) badCnt++;
          const lc = st && st.last_changed, lu = st && st.last_updated;
          if (!first && n.lc && lc && lc !== n.lc) {
            fire(i, 1); signal();
            const dom = n.id.split('.')[0];
            if (dom !== 'sensor' && !trEx.some((x) => n.id.toLowerCase().includes(x))) this._trace(((st.attributes.friendly_name) || n.id) + ' › ' + de(st.state));
          } else if (!first && n.lu && lu && lu !== n.lu) { fire(i, 0.35); signal(); }
          n.lc = lc; n.lu = lu;
        });
        renderInfos();
        renderCore();
        if (sel >= 0) showPop(sel);
      },
    };
  }

  /* ----------------------------------------------------------- ENERGIE */
  _tab_energy(pane, o) {
    pane.classList.add('cols');
    const pins = asList(o.pins);
    const img = o.image || this._cfg.house_image || '/local/amy/haus.jpg';
    const price = num(o.price) ?? 0.35;
    const excl = asList(o.exclude).map((s) => String(s).toLowerCase());
    pane.innerHTML = `<div class="ehead"><span class="et">▸ ${esc(o.title || 'ENERGIENETZ // LIVE')}</span><span class="ev" id="tot">–</span></div>
      <div class="hwrap" id="ew" ${pins.length ? '' : 'hidden'}><div class="house" id="eh"><img id="ei" alt=""></div></div>
      <div class="box"><div class="elist" id="el"></div></div>
      <div class="box" id="ebw"><div class="bh"><span>BATTERIEGERÄTE</span><span id="bst"></span></div><div class="elist" id="eb"></div></div>
      <div class="estats" id="es"></div>`;
    const q = (id) => pane.querySelector('#' + id);
    if (o.batteries === false) q('ebw').hidden = true;
    const pinEls = pins.map((p0) => {
      const p = ent(p0);
      const d = document.createElement('button');
      d.className = 'pin';
      d.style.left = (p.x ?? 50) + '%';
      d.style.top = (p.y ?? 50) + '%';
      d.innerHTML = `<ha-icon icon="${esc(p.icon || 'mdi:flash')}"></ha-icon><em></em>`;
      d.onclick = () => this._moreInfo(p.entity);
      q('eh').appendChild(d);
      return { p, d };
    });
    if (pins.length) q('ei').src = img;
    pane.onclick = (e) => { const r = e.target.closest('[data-e]'); if (r) this._moreInfo(r.dataset.e); };
    return {
      update: () => {
        if (!this._hass) return;
        const S = this._hass.states;
        const list = asList(o.entities).length
          ? asList(o.entities).map(ent)
          : Object.values(S).filter(isPower).filter((s) => s.entity_id !== o.total_entity && !excl.some((x) => s.entity_id.toLowerCase().includes(x))).map((s) => ({ entity: s.entity_id }));
        const vals = list.map((it) => {
          const st = S[it.entity];
          return { it, st, w: toWatt(st), name: it.name || cleanName((st && st.attributes.friendly_name) || it.entity), icon: it.icon || (st && st.attributes.icon) || 'mdi:flash-outline' };
        }).sort((a, b) => (b.w ?? -1) - (a.w ?? -1));
        const sum = vals.reduce((a, v) => a + (v.w || 0), 0);
        const total = o.total_entity ? (toWatt(S[o.total_entity]) ?? sum) : sum;
        q('tot').textContent = fmtPower(total);
        q('el').innerHTML = vals.length ? vals.map((v) => {
          const cls = !v.st ? 'bad' : (v.w || 0) < 1 ? 'idle' : '';
          const val = !v.st ? 'fehlt' : v.w === null ? 'n/a' : fmtPower(v.w);
          return `<div class="ei ${cls}" data-e="${esc(v.it.entity)}"><ha-icon icon="${esc(v.icon)}"></ha-icon><span>${esc(v.name)}</span><b class="${(v.w || 0) >= 50 ? 'hi' : ''}">${esc(val)}</b></div>`;
        }).join('') : '<div class="hint">Keine Leistungs-Sensoren (W) gefunden.</div>';
        if (o.batteries !== false) {
          const bats = batteries(S).slice(0, o.battery_limit || 30);
          const low = bats.filter((s) => num(s.state) < 20).length;
          q('bst').innerHTML = low ? `<span class="low">${low} NIEDRIG</span>` : '<span class="ok">ALLE OK</span>';
          q('eb').innerHTML = bats.map((s) => {
            const v = Math.round(num(s.state));
            const name = (s.attributes.friendly_name || s.entity_id).replace(/\s*(batterie|battery|akku)\s*$/i, '');
            return `<div class="ei" data-e="${esc(s.entity_id)}"><ha-icon icon="${v < 20 ? 'mdi:battery-alert' : 'mdi:battery'}" style="color:${v < 20 ? '#FF6B6B' : '#34E7FF'}"></ha-icon><span>${esc(name)}</span><b style="color:${v < 20 ? '#FF6B6B' : '#34E7FF'}">${v}%</b></div>`;
          }).join('') || '<div class="hint">Keine Batterie-Sensoren.</div>';
        }
        const act = vals.filter((v) => (v.w || 0) >= 1).length;
        const top = vals.find((v) => v.w !== null);
        const kwh = (total * 24) / 1000;
        q('es').innerHTML = `
          <div class="st"><small>Aktive Geräte</small><b>${act} / ${vals.length}</b></div>
          <div class="st"><small>Größter Verbraucher</small><b>${esc(top ? top.name : '–')}</b></div>
          <div class="st"><small>Hochrechnung / Tag</small><b>${kwh.toFixed(2)} kWh</b></div>
          <div class="st"><small>Kosten / Tag</small><b>≈ ${(kwh * price).toFixed(2).replace('.', ',')} €</b></div>`;
        pinEls.forEach(({ p, d }) => {
          const st = S[p.entity];
          const u = st && st.attributes.unit_of_measurement;
          const w = toWatt(st);
          d.classList.toggle('bad', BAD(st));
          d.classList.toggle('on', w !== null && u !== '%' && w >= 50);
          d.querySelector('em').textContent = BAD(st) ? '–' : u === '%' ? Math.round(num(st.state)) + '%' : w !== null ? fmtPower(w) : de(st.state);
        });
      },
    };
  }

  /* ------------------------------------------------------------ SERVER */
  _tab_server(pane, t) {
    pane.classList.add('cols');
    pane.innerHTML = `
      <div class="gauges" id="g"></div>
      <div class="box"><div class="bh"><span>VERLAUF · 2 STD.</span><span id="hl"></span></div><div class="spark" id="sp"></div>
        <div class="zleg"><span><i style="background:#34E7FF"></i>CPU %</span><span><i style="background:#9B7BFF"></i>RAM %</span><span><i style="background:#FFB547"></i>Temperatur</span></div></div>
      <div class="box" id="sysb" hidden><div class="bh"><span>SYSTEM</span><span id="up"></span></div><div class="kv" id="sys"></div></div>
      <div class="box" id="stb" hidden><div class="bh"><span>SPEICHER</span><span id="sts"></span></div><div id="st"></div></div>
      <div class="box" id="nwb" hidden><div class="bh"><span>NETZWERK</span><span id="nws"></span></div><div class="kv" id="nw"></div></div>
      <div class="box" id="zcb" hidden><div class="bh"><span>ZIGBEE-KOORDINATOR</span><span id="zcs"></span></div><div class="kv" id="zc"></div></div>
      <div class="box" id="adb" hidden><div class="bh"><span>ADD-ONS</span><span id="ads"></span></div><div id="ad"></div></div>
      <div class="box" id="upb" hidden><div class="bh"><span>UPDATES</span><span id="ups"></span></div><div id="ud"></div></div>
      <div class="hint" id="sh"></div>`;
    const q = (id) => pane.querySelector('#' + id);
    const coordMatch = asList(t.coordinator_match).length ? asList(t.coordinator_match).map((x) => String(x).toLowerCase()) : ['slzb', 'smlight'];
    let reg = null, sup = {}, stats = {}, hist = null, zcoord = null, tSup = null, tHist = null;
    const S = () => this._hass.states;

    /* --- Datenquellen */
    const supApi = async (endpoint) => {
      try { const r = await this._hass.callWS({ type: 'supervisor/api', endpoint, method: 'get' }); return r && r.data ? r.data : r; } catch (e) { return null; }
    };
    const loadReg = async () => {
      if (reg) return;
      try {
        const list = await this._hass.callWS({ type: 'config/entity_registry/list' });
        reg = { sm: {}, smAll: [], coord: [], ha: [] };
        list.forEach((e) => {
          if (e.disabled_by) return;
          if (e.platform === 'systemmonitor') {
            reg.smAll.push(e);
            if (e.translation_key && !reg.sm[e.translation_key]) reg.sm[e.translation_key] = e.entity_id;
          }
          if (e.platform === 'smlight' || coordMatch.some((x) => e.entity_id.toLowerCase().includes(x))) reg.coord.push(e);
        });
      } catch (e) { reg = { sm: {}, smAll: [], coord: [] }; }
    };
    const loadSup = async () => {
      const [host, os, core, coreStats, svi, mounts, backups, addons, network] = await Promise.all(
        ['/host/info', '/os/info', '/core/info', '/core/stats', '/supervisor/info', '/mounts', '/backups', '/addons', '/network/info'].map(supApi));
      sup = { host, os, core, coreStats, svi, mounts, backups, addons, network };
      const started = asList(addons && addons.addons).filter((a) => a.state === 'started');
      const res = await Promise.all(started.map((a) => supApi(`/addons/${a.slug}/stats`)));
      stats = {};
      started.forEach((a, i) => { if (res[i]) stats[a.slug] = res[i]; });
      if (!zcoord) {
        try { const z = await this._hass.callWS({ type: 'zha/devices' }); zcoord = asList(z).find((d) => d.device_type === 'Coordinator') || false; } catch (e) { zcoord = false; }
      }
      render();
    };
    const smState = (key) => { const id = reg && reg.sm[key]; return id ? S()[id] : null; };
    const smNum = (key) => { const s = smState(key); return BAD(s) ? null : num(s.state); };
    const cpuTempEntity = () => {
      const s = smState('processor_temperature');
      if (s) return s.entity_id;
      const c = Object.values(S()).find((x) => x.entity_id.startsWith('sensor.') && x.attributes.device_class === 'temperature' && /cpu|processor|prozessor|core/i.test(x.entity_id) && !coordMatch.some((m) => x.entity_id.includes(m)));
      return c ? c.entity_id : null;
    };
    const loadHist = async () => {
      const ids = [reg && reg.sm.processor_use, reg && reg.sm.memory_use_percent, cpuTempEntity()].filter(Boolean);
      if (!ids.length) { hist = null; renderSpark(); return; }
      try {
        const start = new Date(Date.now() - 2 * 3600 * 1000).toISOString();
        hist = await this._hass.callWS({ type: 'history/history_during_period', start_time: start, entity_ids: ids, minimal_response: true, no_attributes: true, significant_changes_only: false });
      } catch (e) { hist = null; }
      renderSpark();
    };

    /* --- Anzeigen */
    const ring = (label, val, unit, max, warn, crit, icon) => {
      const pct = val === null ? 0 : Math.max(0, Math.min(1, val / max));
      const col = val === null ? '#5C7B88' : val >= crit ? '#FF6B6B' : val >= warn ? '#FFC857' : '#34E7FF';
      const C = 2 * Math.PI * 34;
      return `<div class="gauge" style="--gc:${col}">
        <svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="40" class="go"/><circle cx="42" cy="42" r="34" class="gb"/>
        <circle cx="42" cy="42" r="34" class="gv" stroke-dasharray="${(pct * C).toFixed(1)} ${C.toFixed(1)}"/></svg>
        <div class="gt"><ha-icon icon="${icon}"></ha-icon><b>${val === null ? '–' : (val < 10 && unit !== '°' ? val.toFixed(1) : Math.round(val))}<small>${unit}</small></b></div>
        <span>${esc(label)}</span></div>`;
    };
    const gb = (bytes) => (bytes === null || bytes === undefined ? '–' : bytes >= 1024 ? (bytes / 1024).toFixed(1) + ' TB' : bytes.toFixed(1) + ' GB');
    const kv = (rows) => rows.filter((r) => r && r[1] !== null && r[1] !== undefined && r[1] !== '').map(([k, v, e, c]) => `<div class="kvr" ${e ? `data-e="${esc(e)}"` : ''}><span>${esc(k)}</span><b ${c ? `style="color:${c}"` : ''}>${esc(v)}</b></div>`).join('');
    const stv = (id) => { const s = id && S()[id]; if (!s || BAD(s)) return null; const u = s.attributes.unit_of_measurement; return de(s.state) + (u ? ' ' + u : ''); };

    const renderSpark = () => {
      const el = q('sp');
      if (!hist || !Object.keys(hist).length) { el.innerHTML = '<div class="hint">Kein Verlauf – System-Monitor-Sensoren fehlen.</div>'; return; }
      const W = 320, H = 90, t0 = Date.now() - 2 * 3600 * 1000;
      const series = [[reg.sm.processor_use, '#34E7FF', 100], [reg.sm.memory_use_percent, '#9B7BFF', 100], [cpuTempEntity(), '#FFB547', null]];
      let svg = '';
      series.forEach(([id, col, max], k) => {
        const pts = asList(id && hist[id]).map((p) => [((p.lu || p.last_updated || 0) * (p.lu ? 1000 : 1)), num(p.s ?? p.state)]).filter((p) => p[1] !== null);
        if (!pts.length) return;
        const vals = pts.map((p) => p[1]);
        const hi = max || Math.max(...vals) + 3, lo = max ? 0 : Math.min(...vals) - 3;
        const xy = pts.map(([ts, v]) => [Math.max(0, ((ts - t0) / 7200000) * W), H - ((v - lo) / (hi - lo || 1)) * (H - 6) - 3]);
        xy.push([W, xy[xy.length - 1][1]]);
        const line = xy.map((p) => p[0].toFixed(1) + ',' + p[1].toFixed(1)).join(' ');
        if (k === 0) svg += `<polygon points="0,${H} ${line} ${W},${H}" fill="url(#sg)"/>`;
        svg += `<polyline points="${line}" fill="none" stroke="${col}" stroke-width="1.6" stroke-linejoin="round"/>`;
      });
      el.innerHTML = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="none"><defs><linearGradient id="sg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#34E7FF" stop-opacity=".35"/><stop offset="1" stop-color="#34E7FF" stop-opacity="0"/></linearGradient></defs>
        <line x1="0" x2="${W}" y1="${H / 2}" y2="${H / 2}" class="gl"/>${svg}</svg>`;
    };

    const render = () => {
      if (!this._hass || !reg) return;
      const h = sup.host || {};
      /* Anzeigen oben */
      const cpu = smNum('processor_use');
      const ram = smNum('memory_use_percent');
      const disk = smNum('disk_use_percent') ?? (h.disk_total ? (h.disk_used / h.disk_total) * 100 : null);
      const tId = cpuTempEntity();
      const temp = tId && !BAD(S()[tId]) ? num(S()[tId].state) : null;
      q('g').innerHTML = ring('CPU', cpu, '%', 100, 70, 90, 'mdi:cpu-64-bit') + ring('RAM', ram, '%', 100, 75, 90, 'mdi:memory')
        + ring('Speicher', disk, '%', 100, 80, 92, 'mdi:harddisk') + ring('CPU-Temp.', temp, '°', 100, 65, 80, 'mdi:thermometer');
      q('hl').textContent = cpu !== null ? `CPU ${cpu.toFixed(0)} % · RAM ${ram !== null ? ram.toFixed(0) : '–'} %` : '';

      /* System */
      const boot = h.boot_timestamp ? new Date(h.boot_timestamp / 1000) : (smState('last_boot') && !BAD(smState('last_boot')) ? new Date(smState('last_boot').state) : null);
      const cs = sup.coreStats || {};
      const load = ['load_1m', 'load_5m', 'load_15m'].map(smNum);
      const sysRows = [
        ['Hostname', h.hostname],
        ['Betriebssystem', h.operating_system || (sup.os && sup.os.version && 'Home Assistant OS ' + sup.os.version)],
        ['Board', sup.os && sup.os.board],
        ['Kernel', h.kernel],
        ['Home Assistant', sup.core && sup.core.version],
        ['Supervisor', sup.svi && sup.svi.version],
        ['Läuft seit', boot ? ago(boot).replace('vor ', '') : null],
        ['Last 1 / 5 / 15 min', load.some((x) => x !== null) ? load.map((x) => (x === null ? '–' : x.toFixed(2))).join(' / ') : null],
        ['HA-Core CPU', cs.cpu_percent !== undefined ? cs.cpu_percent.toFixed(1) + ' %' : null],
        ['HA-Core RAM', cs.memory_usage ? Math.round(cs.memory_usage / 1048576) + ' MB' + (cs.memory_percent !== undefined ? ' (' + cs.memory_percent.toFixed(1) + ' %)' : '') : null],
        ['Swap', smNum('swap_use_percent') !== null ? smNum('swap_use_percent').toFixed(0) + ' %' : null],
        ['Prozesse', smNum('process') !== null ? String(smNum('process')) : null],
      ];
      q('sys').innerHTML = kv(sysRows);
      q('sysb').hidden = !q('sys').innerHTML;
      q('up').textContent = boot ? 'ONLINE ' + ago(boot).replace('vor ', '').toUpperCase() : '';

      /* Speicher */
      let st = '';
      if (h.disk_total) {
        const p = (h.disk_used / h.disk_total) * 100;
        st += `<div class="row"><span>Systemplatte</span><span class="v">${gb(h.disk_used)} / ${gb(h.disk_total)}</span><div class="bar ${p > 92 ? 'low' : p > 80 ? 'mid' : ''}"><i style="width:${p.toFixed(1)}%"></i></div></div>`;
      } else if (disk !== null) {
        st += `<div class="row"><span>Systemplatte</span><span class="v">${disk.toFixed(0)} %</span><div class="bar"><i style="width:${disk}%"></i></div></div>`;
      }
      const memU = smNum('memory_use'), memF = smNum('memory_free');
      if (memU !== null && memF !== null) {
        const tot = memU + memF, p = (memU / tot) * 100;
        st += `<div class="row"><span>Arbeitsspeicher</span><span class="v">${(memU / 1024).toFixed(1)} / ${(tot / 1024).toFixed(1)} GB</span><div class="bar ${p > 90 ? 'low' : p > 75 ? 'mid' : ''}"><i style="width:${p.toFixed(1)}%"></i></div></div>`;
      }
      const mounts = asList(sup.mounts && sup.mounts.mounts);
      const USE = { backup: 'Backups', media: 'Medien', share: 'Freigabe' };
      mounts.forEach((m) => {
        const ok = m.state === 'active';
        st += `<div class="nrow ${ok ? '' : 'off'}"><ha-icon icon="mdi:nas"></ha-icon><div class="nn"><b>${esc(m.name)}</b><small>${esc((m.type || '').toUpperCase())} · ${esc(USE[m.usage] || m.usage || '')}${sup.mounts.default_backup_mount === m.name ? ' · Standard-Backupziel' : ''}</small></div><span class="nv" style="color:${ok ? '#7CFFB2' : '#FF6B6B'}">${ok ? 'verbunden' : m.state === 'failed' ? 'Fehler' : 'getrennt'}</span></div>`;
      });
      const bk = asList(sup.backups && sup.backups.backups).sort((a, b) => new Date(b.date) - new Date(a.date))[0];
      if (bk) {
        const age = (Date.now() - new Date(bk.date)) / 86400000;
        st += `<div class="nrow"><ha-icon icon="mdi:backup-restore"></ha-icon><div class="nn"><b>Letztes Backup</b><small>${esc(bk.name || '')}${bk.size ? ' · ' + Number(bk.size).toFixed(1) + ' MB' : ''}</small></div><span class="nv" style="color:${age > 7 ? '#FF6B6B' : age > 2 ? '#FFC857' : '#7CFFB2'}">${esc(ago(bk.date))}</span></div>`;
      }
      q('st').innerHTML = st;
      q('stb').hidden = !st;
      const offM = mounts.filter((m) => m.state !== 'active').length;
      q('sts').innerHTML = mounts.length ? (offM ? `<span class="low">${offM} NAS GETRENNT</span>` : `<span class="ok">${mounts.length} NAS VERBUNDEN</span>`) : '';

      /* Netzwerk */
      const nwRows = [];
      asList(sup.network && sup.network.interfaces).filter((i) => i.enabled && i.connected).forEach((i) => {
        nwRows.push([`${i.interface}${i.primary ? ' (primär)' : ''}`, asList(i.ipv4 && i.ipv4.address).join(', ') || (i.type || '')]);
      });
      if (reg) reg.smAll.filter((e) => /throughput_network_(in|out)/.test(e.translation_key || '')).forEach((e) => {
        const s = S()[e.entity_id];
        if (!s) return;
        nwRows.push([cleanName(s.attributes.friendly_name || e.entity_id).replace(/^system ?monitor\s*/i, ''), stv(e.entity_id), e.entity_id]);
      });
      if (cs.network_rx !== undefined) nwRows.push(['HA-Core empfangen / gesendet', `${(cs.network_rx / 1048576).toFixed(0)} / ${(cs.network_tx / 1048576).toFixed(0)} MB`]);
      q('nw').innerHTML = kv(nwRows);
      q('nwb').hidden = !q('nw').innerHTML;

      /* Zigbee-Koordinator */
      const zRows = [];
      if (zcoord) zRows.push(['Modell', [zcoord.manufacturer, zcoord.model].filter(Boolean).join(' ')], ['IEEE', zcoord.ieee]);
      reg.coord.forEach((e) => {
        const s = S()[e.entity_id];
        if (!s || e.entity_id.startsWith('button.') || e.entity_id.startsWith('update.')) return;
        const name = String(s.attributes.friendly_name || e.entity_id).replace(/^SLZB[-\w]*\s*/i, '');
        const isT = s.attributes.device_class === 'temperature';
        const v = num(s.state);
        zRows.push([name, BAD(s) ? 'n/a' : stv(e.entity_id), e.entity_id, isT && v !== null ? (v >= 70 ? '#FF6B6B' : v >= 55 ? '#FFC857' : '#7CFFB2') : null]);
      });
      q('zc').innerHTML = kv(zRows);
      q('zcb').hidden = !q('zc').innerHTML;
      const zT = reg.coord.map((e) => S()[e.entity_id]).filter((s) => s && s.attributes.device_class === 'temperature' && num(s.state) !== null).map((s) => num(s.state));
      q('zcs').textContent = zT.length ? 'MAX ' + Math.max(...zT).toFixed(1) + ' °C' : '';

      /* Add-ons */
      const ads = asList(sup.addons && sup.addons.addons);
      if (ads.length) {
        const run = ads.filter((a) => a.state === 'started').sort((a, b) => ((stats[b.slug] || {}).cpu_percent || 0) - ((stats[a.slug] || {}).cpu_percent || 0));
        q('ad').innerHTML = run.map((a) => {
          const s = stats[a.slug] || {};
          const cpuA = s.cpu_percent || 0;
          return `<div class="nrow"><ha-icon icon="mdi:puzzle"></ha-icon><div class="nn"><b>${esc(a.name)}</b><small>${s.memory_usage ? Math.round(s.memory_usage / 1048576) + ' MB RAM' : 'läuft'}${a.update_available ? ' · Update verfügbar' : ''}</small></div>
            <span class="nv" style="color:${cpuA > 50 ? '#FF6B6B' : cpuA > 15 ? '#FFC857' : '#34E7FF'}">${cpuA.toFixed(1)} %</span><div class="bar"><i style="width:${Math.min(100, cpuA)}%"></i></div></div>`;
        }).join('');
        q('ads').textContent = `${run.length} LAUFEN · ${ads.length - run.length} GESTOPPT`;
        q('adb').hidden = false;
      }

      /* Updates */
      const ups = Object.values(S()).filter((s) => s.entity_id.startsWith('update.') && s.state === 'on');
      q('ud').innerHTML = ups.map((s) => `<div class="nrow" data-e="${esc(s.entity_id)}"><ha-icon icon="mdi:package-up"></ha-icon><div class="nn"><b>${esc(s.attributes.title || s.attributes.friendly_name || s.entity_id)}</b><small>${esc(s.attributes.installed_version || '?')} → ${esc(s.attributes.latest_version || '?')}</small></div><span class="nv" style="color:#FFC857">neu</span></div>`).join('');
      q('upb').hidden = !ups.length;
      q('ups').innerHTML = ups.length ? `<span class="low">${ups.length} VERFÜGBAR</span>` : '';

      q('sh').textContent = (!reg.smAll.length ? 'Tipp: Die Integration „System Monitor“ hinzufügen und Prozessor-, Speicher- und Temperatur-Sensoren aktivieren. ' : '')
        + (!sup.host ? 'Supervisor-Daten nur mit Administrator-Konto sichtbar.' : '');
    };
    pane.onclick = (e) => { const r = e.target.closest('[data-e]'); if (r) this._moreInfo(r.dataset.e); };

    return {
      show: async () => {
        await loadReg();
        render();
        loadSup(); loadHist();
        clearInterval(tSup); clearInterval(tHist);
        tSup = setInterval(loadSup, (t.interval || 15) * 1000);
        tHist = setInterval(loadHist, 60000);
      },
      hide: () => { clearInterval(tSup); clearInterval(tHist); },
      update: () => render(),
    };
  }

  /* -------------------------------------------------------------- CHAT */
  _tab_chat(pane, t) {
    pane.classList.add('chatpane');
    pane.innerHTML = `<div class="chead"><span class="et">▸ VERLAUF</span><button class="sb" id="clr">Verlauf löschen</button></div>
      <div class="msgs"></div><div class="chips"></div>${this._inputRow(t)}`;
    this._wireInput(pane);
    const m = pane.querySelector('.msgs');
    let armed = 0;
    pane.querySelector('#clr').onclick = (e) => {
      const b = e.currentTarget;
      if (Date.now() - armed < 3000) { this._clearChat(); b.textContent = 'Verlauf löschen'; armed = 0; return; }
      armed = Date.now(); b.textContent = 'Wirklich löschen?';
      setTimeout(() => { if (armed && Date.now() - armed >= 3000) { b.textContent = 'Verlauf löschen'; armed = 0; } }, 3100);
    };
    const dayLabel = (ts) => {
      const d = new Date(ts), today = new Date();
      const y = new Date(); y.setDate(today.getDate() - 1);
      if (d.toDateString() === today.toDateString()) return 'HEUTE';
      if (d.toDateString() === y.toDateString()) return 'GESTERN';
      return DAYS[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.';
    };
    const render = () => {
      if (!this._msgs.length) { m.innerHTML = `<div class="m a">${esc(t.greeting || 'Alle Systeme online.')}</div>`; return; }
      let lastDay = '';
      const near = m.scrollHeight - m.scrollTop - m.clientHeight < 80;
      m.innerHTML = this._msgs.map((x) => {
        const day = x.ts ? dayLabel(x.ts) : '';
        const sep = day && day !== lastDay ? `<div class="day">${day}</div>` : '';
        if (day) lastDay = day;
        const tm = x.ts && !x.pending ? `<small>${pad(new Date(x.ts).getHours())}:${pad(new Date(x.ts).getMinutes())}</small>` : '';
        return `${sep}<div class="m ${x.r}${x.pending ? ' p' : ''}">${x.r === 'a' && !x.pending ? md(x.t) : esc(x.t)}${tm}</div>`;
      }).join('');
      if (near || !render.done) m.scrollTop = m.scrollHeight;
      render.done = true;
    };
    this._listeners.add(render);
    render();
    asList(t.quick || this._cfg.quick).forEach((txt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'chip';
      b.textContent = txt;
      b.onclick = () => { this._unlockAudio(); this._ask(txt); };
      pane.querySelector('.chips').appendChild(b);
    });
    return { show: () => { render.done = false; render(); } };
  }

  /* -------------------------------------------------------------- HAUS */
  _tab_house(pane, t) {
    const img = t.image || this._cfg.house_image || '/local/amy/haus.jpg';
    const items = asList(t.items).map(ent);
    pane.innerHTML = `<div class="hwrap"><div class="house" id="h"><img id="hi" alt=""></div></div><div class="hint" id="hh"></div>`;
    const h = pane.querySelector('#h');
    const hint = pane.querySelector('#hh');
    const im = pane.querySelector('#hi');
    im.onerror = () => { hint.textContent = 'Bild nicht gefunden: ' + img + ' – Datei nach /config/www/amy/ legen.'; };
    im.src = img;
    const pins = items.map((it) => {
      const d = document.createElement('button');
      d.className = 'pin';
      d.style.left = (it.x ?? 50) + '%';
      d.style.top = (it.y ?? 50) + '%';
      d.innerHTML = `<ha-icon icon="${esc(it.icon || 'mdi:circle-outline')}"></ha-icon><em></em>`;
      d.onclick = () => this._act(it.entity, it.tap);
      h.appendChild(d);
      return d;
    });
    if (!items.length) hint.textContent = 'Noch keine Geräte. Unter "house: items:" Entität, x und y (Prozent) eintragen.';
    return {
      update: () => {
        if (!this._hass) return;
        items.forEach((it, k) => {
          const st = this._hass.states[it.entity];
          pins[k].classList.toggle('on', !!st && ACTIVE.includes(st.state));
          pins[k].classList.toggle('bad', BAD(st));
          let label = '';
          if (st && !BAD(st) && (it.show === 'state' || num(st.state) !== null)) label = st.state + (st.attributes.unit_of_measurement || '');
          pins[k].querySelector('em').textContent = label;
        });
      },
    };
  }

  /* ----------------------------------------------------------- KAMERAS */
  _tab_cameras(pane, t) {
    const camIds = () => {
      const l = asList(t.cameras).map(ent);
      if (l.length) return l;
      return Object.keys((this._hass && this._hass.states) || {}).filter((k) => k.startsWith('camera.')).map((k) => ({ entity: k }));
    };
    const door = t.door ? ent(t.door) : null;
    const chron = asList(t.chronicle_entities);
    let cur = 0, thumbTimer = null, logTimer = null, live = null, liveFor = '', alarmEl = null, sig = '';
    pane.classList.add('campane');
    pane.innerHTML = `
      <div class="camL"><div class="live hui" id="lv"><div class="camtxt" id="ct"></div></div>
      <div class="thumbs" id="th"></div></div>
      <div class="camR"><div class="hui" id="al"></div>
      <div id="door"></div>
      <div class="sub" id="lh" hidden>Heute</div><div class="log" id="log"></div></div>`;
    const q = (id) => pane.querySelector('#' + id);

    const mountLive = async () => {
      const cams = camIds();
      const cam = cams[cur];
      const id = cam ? cam.entity : '';
      if (id === liveFor) return;
      liveFor = id;
      if (live) { if (live.tagName === 'IMG') live.remove(); else this._drop(live); live = null; }
      const st = id && this._hass && this._hass.states[id];
      q('ct').textContent = !cam ? 'Keine Kamera gefunden.' : !st ? 'Kamera nicht gefunden: ' + id : '';
      if (!st) { liveFor = ''; return; }
      const el = await this._hui({ type: 'picture-entity', entity: id, camera_view: 'live', show_name: false, show_state: false, tap_action: { action: 'more-info' } });
      if (liveFor !== id) { this._drop(el); return; }
      if (el) { live = el; q('lv').appendChild(el); return; }
      /* Rückfall ohne Karten-Helfer: MJPEG-Stream */
      const img = document.createElement('img');
      img.className = 'mjpeg';
      img.src = String(st.attributes.entity_picture || '').replace('camera_proxy/', 'camera_proxy_stream/');
      live = img;
      q('lv').appendChild(img);
    };

    const drawThumbs = (force) => {
      const cams = camIds();
      const nsig = cams.map((c) => c.entity).join('|');
      const th = q('th');
      th.hidden = cams.length < 2;
      if (nsig !== sig || force === 'build') {
        sig = nsig;
        th.innerHTML = cams.map((c, k) => `<button class="thumb" data-k="${k}"><img alt=""><span></span></button>`).join('');
        th.querySelectorAll('.thumb').forEach((b) => {
          b.onclick = () => { cur = Number(b.dataset.k); drawThumbs(); mountLive(); };
        });
      }
      th.querySelectorAll('.thumb').forEach((b) => {
        const c = cams[Number(b.dataset.k)];
        const st = c && this._hass && this._hass.states[c.entity];
        b.classList.toggle('act', Number(b.dataset.k) === cur);
        b.classList.toggle('off', BAD(st));
        b.querySelector('span').textContent = c.name || camName(st, c.entity);
        const pic = st && !BAD(st) && st.attributes.entity_picture;
        const img = b.querySelector('img');
        if (pic && (force || !img.src)) img.src = pic + (pic.includes('?') ? '&' : '?') + '_=' + Date.now();
        if (!pic) img.removeAttribute('src');
      });
    };

    const mountAlarm = async () => {
      if (alarmEl || t.alarm === false || !this._hass) return;
      const id = (typeof t.alarm === 'string' && t.alarm) || Object.keys(this._hass.states).find((k) => k.startsWith('alarm_control_panel.'));
      if (!id) return;
      alarmEl = true;
      alarmEl = await this._hui({ type: 'alarm-panel', entity: id, name: t.alarm_name || 'Alarmanlage', states: asList(t.alarm_states).length ? asList(t.alarm_states) : ['arm_home', 'arm_away', 'arm_night'] });
      if (alarmEl && alarmEl !== true) q('al').appendChild(alarmEl);
    };

    const stateText = (e) => {
      if (e.message) return e.message;
      if (door && e.entity_id === door.entity) return e.state === (door.open_state || 'on') ? 'geöffnet' : 'geschlossen';
      return de(e.state || '');
    };
    const loadLog = async () => {
      const ids = [...(door ? [door.entity] : []), ...chron];
      if (!ids.length || !this._hass) return;
      const start = new Date(); start.setHours(0, 0, 0, 0);
      try {
        const parts = await Promise.all(ids.map((id) => this._hass.callApi('GET', 'logbook/' + start.toISOString() + '?entity=' + encodeURIComponent(id)).catch(() => [])));
        const ev = parts.flat().sort((a, b) => new Date(b.when) - new Date(a.when)).slice(0, t.log_limit || 8);
        q('lh').hidden = !ev.length;
        q('log').innerHTML = ev.map((e) => {
          const d = new Date(e.when);
          return `<div><time>${pad(d.getHours())}:${pad(d.getMinutes())}</time><span>${esc(e.name || e.entity_id)} ${esc(stateText(e))}</span></div>`;
        }).join('');
      } catch (e) { /* optional */ }
    };

    return {
      show: () => {
        drawThumbs('build');
        mountLive();
        mountAlarm();
        clearInterval(thumbTimer); clearInterval(logTimer);
        thumbTimer = setInterval(() => drawThumbs(true), (t.interval || 10) * 1000);
        loadLog();
        logTimer = setInterval(loadLog, 60000);
      },
      hide: () => {
        clearInterval(thumbTimer); clearInterval(logTimer);
        if (live) { if (live.tagName === 'IMG') { live.removeAttribute('src'); live.remove(); } else this._drop(live); live = null; liveFor = ''; }
      },
      update: () => {
        if (!this._hass) return;
        drawThumbs();
        if (!live) mountLive();
        mountAlarm();
        if (!door) { q('door').innerHTML = ''; return; }
        const st = this._hass.states[door.entity];
        const open = !!st && st.state === (door.open_state || 'on');
        const name = door.name || (st && st.attributes.friendly_name) || 'Tür';
        q('door').innerHTML = BAD(st)
          ? `<div class="door"><ha-icon icon="mdi:door-closed-lock"></ha-icon><div>${esc(name)}<small>${st ? 'nicht verfügbar' : 'nicht gefunden: ' + esc(door.entity)}</small></div></div>`
          : `<div class="door ${open ? 'open' : ''}"><ha-icon icon="${open ? 'mdi:door-open' : 'mdi:door-closed'}"></ha-icon><div>${esc(name)}: ${open ? 'offen' : 'geschlossen'}<small>${esc(ago(st.last_changed))}</small></div></div>`;
      },
    };
  }

  /* ----------------------------------------------- NETZWERK / ZIGBEE */
  _tab_net(pane, t) {
    pane.classList.add('cols');
    const devices = asList(t.devices).map(ent);
    const wexcl = asList(t.wifi_exclude).map((s) => String(s).toLowerCase());
    let zha = null, zErr = '', reg = null, zTimer = null, ro = null;
    pane.innerHTML = `
      <div class="box" id="zb"><div class="bh"><span>ZIGBEE-NETZ</span><span id="zs"></span></div>
        <div class="zmap"><canvas id="zc"></canvas></div>
        <div class="zleg"><span><i style="background:#34E7FF"></i>Koordinator</span><span><i style="background:#9B7BFF"></i>Router</span><span><i style="background:#7CFFB2"></i>Endgerät</span><span><i style="background:#FF6B6B"></i>offline</span></div></div>
      <div class="box" id="zlb"><div class="bh"><span>ZIGBEE-GERÄTE</span><span id="zo"></span></div><div id="zl"></div></div>
      <div class="box" id="wb"><div class="bh"><span>WLAN-NETZ</span><span id="ws"></span></div>
        <div class="zmap"><canvas id="wc"></canvas></div>
        <div class="zleg"><span><i style="background:#34E7FF"></i>sehr gut</span><span><i style="background:#7CFFB2"></i>gut</span><span><i style="background:#FFC857"></i>schwach</span><span><i style="background:#FF6B6B"></i>kritisch/offline</span><span><i style="background:#7FA9B8"></i>ohne Messwert</span></div></div>
      <div class="box" id="wlb"><div class="bh"><span>WLAN- & NETZWERKGERÄTE</span><span id="wo"></span></div><div id="wl"></div></div>
      <div class="box" id="db"><div class="bh"><span>ÜBERWACHT</span><span id="do"></span></div><div class="devs" id="d"></div></div>`;
    const q = (id) => pane.querySelector('#' + id);
    if (!devices.length) q('db').hidden = true;
    if (t.zigbee === false) { q('zb').hidden = true; q('zlb').hidden = true; }
    if (t.wifi === false) { q('wb').hidden = true; q('wlb').hidden = true; }
    const zView = new MeshView(q('zc'), { rings: [0.5, 0.92] });
    const wView = new MeshView(q('wc'), { rings: [0.35, 0.6, 0.95], sweep: true });

    const navigate = (path) => { history.pushState(null, '', path); window.dispatchEvent(new CustomEvent('location-changed', { detail: { replace: false } })); };
    pane.onclick = (e) => {
      const m = e.target.closest('[data-more]');
      if (m) { open[m.dataset.more] = !open[m.dataset.more]; if (m.dataset.more === 'zl') renderZ(); else renderW(); return; }
      const r = e.target.closest('[data-e],[data-dev]');
      if (!r) return;
      if (r.dataset.e) this._moreInfo(r.dataset.e);
      else navigate('/config/devices/device/' + r.dataset.dev);
    };

    const open = { zl: false, wl: false };
    const clip = (id, html) => {
      const n = html.length, lim = t.list_limit || 6;
      const body = open[id] || n <= lim ? html.join('') : html.slice(0, lim).join('');
      return body + (n > lim ? `<button class="more" data-more="${id}">${open[id] ? 'Weniger anzeigen' : 'Alle ' + n + ' anzeigen'}</button>` : '');
    };
    const lqiCol = (l, ok) => (!ok ? '#FF6B6B' : l >= 150 ? '#34E7FF' : l >= 80 ? '#FFC857' : '#FF6B6B');
    const dbmCol = (v, ok) => (!ok ? '#FF6B6B' : v === null ? '#7FA9B8' : v >= -60 ? '#34E7FF' : v >= -70 ? '#7CFFB2' : v >= -80 ? '#FFC857' : '#FF6B6B');
    const dbmTxt = (v) => (v >= -60 ? 'sehr gut' : v >= -70 ? 'gut' : v >= -80 ? 'schwach' : 'kritisch');
    const zName = (d) => d.user_given_name || d.name || d.ieee;
    const zOk = (d) => d.available !== false;

    /* ---- Zigbee */
    const renderZ = () => {
      if (t.zigbee === false) return;
      if (!zha) { q('zs').textContent = zErr ? '' : 'LÄDT …'; q('zl').innerHTML = zErr ? `<div class="hint">${esc(zErr)}</div>` : ''; return; }
      const list = zha.filter((d) => d.device_type !== 'Coordinator');
      const off = list.filter((d) => !zOk(d)).length;
      const routers = zha.filter((d) => d.device_type === 'Router');
      const ends = list.filter((d) => d.device_type !== 'Router');
      q('zs').textContent = `${list.length} GERÄTE · ${routers.length} ROUTER`;
      q('zo').innerHTML = off ? `<span class="low">${off} OFFLINE</span>` : '<span class="ok">ALLE ONLINE</span>';
      const coord = zha.find((d) => d.device_type === 'Coordinator');
      const nodes = [];
      if (coord) nodes.push({ id: coord.ieee, a: 0, r: 0, col: '#34E7FF', size: 9, label: 'Koordinator', ok: true, center: true });
      routers.forEach((d, i) => nodes.push({ id: d.ieee, a: (i / Math.max(1, routers.length)) * 6.283 - 1.57, r: 0.5, col: zOk(d) ? '#9B7BFF' : '#FF6B6B', size: 5.5, label: zName(d), ok: zOk(d) }));
      ends.forEach((d, i) => nodes.push({ id: d.ieee, a: (i / Math.max(1, ends.length)) * 6.283 - 1.2, r: 0.92, col: zOk(d) ? '#7CFFB2' : '#FF6B6B', size: 3.5, ok: zOk(d) }));
      const links = [];
      list.forEach((d) => {
        const nb = asList(d.neighbors).filter((n) => zha.some((x) => x.ieee === n.ieee));
        const tg = nb.length ? nb.map((n) => ({ to: n.ieee, lqi: num(n.lqi) ?? d.lqi })) : coord ? [{ to: coord.ieee, lqi: d.lqi }] : [];
        tg.forEach(({ to, lqi }) => links.push({ a: d.ieee, b: to, col: lqiCol(lqi || 0, zOk(d)), ok: zOk(d), rate: d.device_type === 'Router' ? 1.6 : 4 }));
      });
      zView.set(nodes, links);
      q('zl').innerHTML = clip('zl', list.sort((a, b) => (zOk(a) - zOk(b)) || ((a.lqi || 0) - (b.lqi || 0))).map((d) => {
        const ok = zOk(d), l = num(d.lqi) || 0;
        const icon = d.device_type === 'Router' ? 'mdi:router-wireless' : String(d.power_source || '').toLowerCase().includes('batter') ? 'mdi:battery-outline' : 'mdi:zigbee';
        return `<div class="nrow ${ok ? '' : 'off'}" ${d.device_reg_id ? `data-dev="${esc(d.device_reg_id)}"` : ''}>
          <ha-icon icon="${icon}"></ha-icon><div class="nn"><b>${esc(zName(d))}</b><small>${ok ? (d.last_seen ? 'zuletzt ' + esc(ago(d.last_seen)) : esc(d.device_type || '')) : 'offline' + (d.last_seen ? ' ' + esc(ago(d.last_seen)) : '')}</small></div>
          <span class="nv" style="color:${lqiCol(l, ok)}">${ok ? 'LQI ' + l : '–'}</span>
          <div class="bar"><i style="width:${ok ? Math.min(100, (l / 255) * 100) : 0}%;background:${lqiCol(l, ok)}"></i></div></div>`;
      }));
    };

    /* ---- WLAN / Netzwerk: alle Geräte mit MAC-Adresse aus dem Geräte-Register */
    const wifiList = () => {
      const S = this._hass.states;
      /* Signal-Sensor eines Geräts: dBm bevorzugt, sonst Prozent (z. B. WLED „Wi-Fi-Signal“) */
      const isSig = (s) => s && s.entity_id.startsWith('sensor.') && (s.attributes.device_class === 'signal_strength' || /wi_?fi|wlan|signal|rssi/i.test(s.entity_id));
      const unitOf = (s) => String(s.attributes.unit_of_measurement || '').toLowerCase();
      const sigOf = (ids) => {
        const c = ids.map((id) => S[id]).filter(isSig);
        return c.find((s) => unitOf(s) === 'dbm') || c.find((s) => unitOf(s) === '%');
      };
      const toDbm = (s) => { if (!s || BAD(s)) return null; const n = num(s.state); if (n === null) return null; return unitOf(s) === '%' ? n / 2 - 100 : n; };
      const out = [];
      const seen = new Set();
      if (reg) {
        reg.devices.forEach((d) => {
          if (d.disabled_by || d.entry_type === 'service') return;
          if (!asList(d.connections).some((c) => c[0] === 'mac')) return;
          const ids = reg.byDev.get(d.id) || [];
          const name = d.name_by_user || d.name || d.model || d.id;
          if (wexcl.some((x) => String(name).toLowerCase().includes(x))) return;
          ids.forEach((i) => seen.add(i));
          const sts = ids.map((i) => S[i]).filter(Boolean);
          const ok = !sts.length || sts.some((s) => !BAD(s));
          const sig = sigOf(ids);
          const v = toDbm(sig);
          const label = sig && v !== null ? (unitOf(sig) === '%' ? Math.round(num(sig.state)) + ' %' : Math.round(v) + ' dBm') : null;
          out.push({ key: d.id, name, ok, v, label, ent: sig ? sig.entity_id : ids[0], dev: d.id, model: [d.manufacturer, d.model].filter(Boolean).join(' ') });
        });
      }
      /* Signal-Sensoren ohne Gerät im Register */
      Object.values(S).forEach((s) => {
        if (seen.has(s.entity_id) || !s.entity_id.startsWith('sensor.') || s.attributes.device_class !== 'signal_strength') return;
        if (String(s.attributes.unit_of_measurement || '').toLowerCase() !== 'dbm' || /_rssi$|lqi/.test(s.entity_id)) return;
        if (wexcl.some((x) => s.entity_id.toLowerCase().includes(x))) return;
        const name = String(s.attributes.friendly_name || s.entity_id).replace(/\s*(wi-?fi|wlan)?\s*(signal(stärke)?|signal strength|rssi)\s*$/i, '').trim();
        out.push({ key: s.entity_id, name, ok: !BAD(s), v: BAD(s) ? null : num(s.state), ent: s.entity_id, model: '' });
      });
      return out;
    };
    const renderW = () => {
      if (t.wifi === false || !this._hass) return;
      const list = wifiList().sort((a, b) => (a.ok - b.ok) || ((a.v ?? -999) - (b.v ?? -999)));
      const off = list.filter((x) => !x.ok).length;
      q('ws').textContent = `${list.length} GERÄTE`;
      q('wo').innerHTML = !list.length ? '' : off ? `<span class="low">${off} OFFLINE</span>` : '<span class="ok">ALLE ONLINE</span>';
      const sorted = [...list].sort((a, b) => a.name.localeCompare(b.name));
      const nodes = [{ id: '_router', a: 0, r: 0, col: '#34E7FF', size: 9, label: t.router_name || 'Router', ok: true, center: true }];
      sorted.forEach((x, i) => {
        const r = !x.ok ? 0.95 : x.v === null ? 0.78 : Math.max(0.3, Math.min(0.95, 0.3 + ((-x.v - 40) / 50) * 0.65));
        nodes.push({ id: x.key, a: (i / Math.max(1, sorted.length)) * 6.283 - 1.57, r, col: dbmCol(x.v, x.ok), size: 4, label: sorted.length <= 14 ? x.name : '', ok: x.ok });
      });
      const sig = nodes.map((n) => n.id + n.col + n.r).join('|');
      if (sig !== wView.sig) {
        wView.sig = sig;
        wView.set(nodes, sorted.map((x) => ({ a: x.key, b: '_router', col: dbmCol(x.v, x.ok), ok: x.ok, rate: x.v === null ? 4 : 1.5 + (-(x.v) - 40) / 15 })));
      }
      const rows = list.map((x) => {
        const col = dbmCol(x.v, x.ok);
        const pct = x.v === null ? 0 : Math.max(0, Math.min(100, ((x.v + 95) / 55) * 100));
        const sub = !x.ok ? 'offline' : x.v === null ? (x.model || 'online · kein Signalwert') : dbmTxt(x.v) + (x.model ? ' · ' + x.model : '');
        const tap = x.dev ? `data-dev="${esc(x.dev)}"` : `data-e="${esc(x.ent)}"`;
        return `<div class="nrow ${x.ok ? '' : 'off'}" ${tap}><ha-icon icon="${x.v === null ? 'mdi:lan' : 'mdi:wifi'}"></ha-icon>
          <div class="nn"><b>${esc(x.name)}</b><small>${esc(sub)}</small></div>
          <span class="nv" style="color:${col}">${!x.ok ? '–' : x.v === null ? 'online' : (x.label || Math.round(x.v) + ' dBm')}</span>
          <div class="bar"><i style="width:${pct}%;background:${col}"></i></div></div>`;
      });
      q('wl').innerHTML = rows.length ? clip('wl', rows) : '<div class="hint">Keine Netzwerkgeräte gefunden.</div>';
    };

    const renderD = () => {
      if (!devices.length || !this._hass) return;
      const S = this._hass.states;
      let online = 0;
      q('d').innerHTML = devices.map((d) => {
        const st = S[d.entity];
        const ok = !BAD(st);
        if (ok) online++;
        const name = d.name || (st && st.attributes.friendly_name) || d.entity;
        return `<div class="dev ${ok ? '' : 'off'}" data-e="${esc(d.entity)}"><span class="dot"></span><div style="min-width:0"><b>${esc(name)}</b>${ok ? '' : `<small>${st ? 'offline ' + esc(ago(st.last_changed)) : 'nicht gefunden'}</small>`}</div></div>`;
      }).join('');
      q('do').textContent = `${online} / ${devices.length} ONLINE`;
    };

    const load = async () => {
      if (!this._hass || !this._hass.callWS) return;
      if (t.zigbee !== false) {
        try { zha = await this._hass.callWS({ type: 'zha/devices' }); zErr = ''; }
        catch (e) { zha = null; zErr = 'Kein ZHA gefunden (' + (e && e.message ? e.message : 'Fehler') + ').'; }
        renderZ();
      }
      if (t.wifi !== false) {
        try {
          const [devs, ents] = await Promise.all([
            this._hass.callWS({ type: 'config/device_registry/list' }),
            this._hass.callWS({ type: 'config/entity_registry/list_for_display' }),
          ]);
          const byDev = new Map();
          asList(ents && ents.entities).forEach((e) => { if (!e.di) return; if (!byDev.has(e.di)) byDev.set(e.di, []); byDev.get(e.di).push(e.ei); });
          reg = { devices: asList(devs), byDev };
        } catch (e) { reg = null; }
        renderW();
      }
    };

    return {
      show: () => {
        load();
        clearInterval(zTimer); zTimer = setInterval(load, 60000);
        zView.start(); wView.start();
        if (window.ResizeObserver && !ro) { ro = new ResizeObserver(() => { zView.resize(); wView.resize(); }); ro.observe(q('zc')); ro.observe(q('wc')); }
      },
      hide: () => { clearInterval(zTimer); zView.stop(); wView.stop(); if (ro) { ro.disconnect(); ro = null; } },
      update: () => { renderW(); renderD(); },
    };
  }

  /* ------------------------------------------------------------- TIMER */
  /* ---------------------------------------------------------- KALENDER */
  _tab_calendar(pane, t) {
    const DAYS_AHEAD = t.days || 14;
    pane.innerHTML = `<div id="cban"></div><div class="bins" id="cbins"></div><div class="wk" id="cwk"></div><div id="cag"></div>
      <div class="box cadd" id="cadd" hidden><div class="bh"><span>NEUER TERMIN</span><span></span></div>
        <input id="cat" placeholder="Titel, z. B. Zahnarzt"><div class="crow"><input id="cad" type="date"><input id="cah" type="time" value="10:00">
        <select id="cal"><option value="60">1 Std.</option><option value="30">30 min</option><option value="120">2 Std.</option><option value="0">ganztägig</option></select></div>
        <div class="crow"><select id="cac"></select><button class="cbtn" id="cas">SPEICHERN</button></div><div class="cerr" id="cae"></div></div>
      <button class="more" id="cplus">+ TERMIN ANLEGEN</button><div class="hint" id="chint"></div>`;
    const q = (id) => pane.querySelector('#' + id);
    let events = [], loaded = 0, loading = false, sig = null;
    const H = () => this._hass;
    const ids = () => (asList(t.calendars).length ? asList(t.calendars) : Object.keys(H().states).filter((k) => k.startsWith('calendar.')));
    const isWasteCal = (id) => (asList(t.waste).length ? asList(t.waste).includes(id) : WASTE_RX.test(id + ' ' + ((H().states[id] && H().states[id].attributes.friendly_name) || '')));
    const calName = (id) => (H().states[id] && H().states[id].attributes.friendly_name) || id;
    const COLS = ['#34E7FF', '#9B7BFF', '#FF8A5B', '#7CFFB2', '#FF6BB5', '#FFC857'];
    const colOf = (id) => COLS[Math.max(0, ids().filter((x) => !isWasteCal(x)).indexOf(id)) % COLS.length];
    const parse = (v) => (v && v.dateTime ? { d: new Date(v.dateTime), all: false } : v && v.date ? { d: new Date(v.date + 'T00:00:00'), all: true } : typeof v === 'string' ? { d: new Date(v.length <= 10 ? v + 'T00:00:00' : v), all: v.length <= 10 } : null);
    const load = async (force) => {
      if (loading || (!force && Date.now() - loaded < 300000)) return;
      loading = true;
      const a = new Date(); a.setHours(0, 0, 0, 0);
      const b = new Date(a.getTime() + DAYS_AHEAD * 86400000);
      const res = await Promise.all(ids().map((id) => H().callApi('GET', `calendars/${id}?start=${encodeURIComponent(a.toISOString())}&end=${encodeURIComponent(b.toISOString())}`)
        .then((list) => asList(list).map((e) => {
          const st = parse(e.start), en = parse(e.end);
          if (!st) return null;
          const w = isWasteCal(id) || (st.all && WASTE_RX.test(e.summary || ''));
          return { id, title: e.summary || '(ohne Titel)', loc: e.location || '', start: st.d, end: en ? en.d : st.d, all: st.all, waste: w, wt: w ? wasteType((e.summary || '') + ' ' + calName(id)) : null };
        }).filter(Boolean)).catch(() => [])));
      events = res.flat().sort((x, y) => x.start - y.start || (y.all - x.all));
      loaded = Date.now(); loading = false; sig = null; draw();
    };
    const draw = () => {
      if (!H()) return;
      const nsig = loaded + ':' + new Date().getHours() + ':' + new Date().getMinutes();
      if (nsig === sig) return;
      sig = nsig;
      const now = new Date();
      /* Müll */
      const waste = events.filter((e) => e.waste && dayDiff(e.start) >= 0);
      const nextBy = new Map();
      waste.forEach((e) => { if (!nextBy.has(e.wt.k)) nextBy.set(e.wt.k, e); });
      const bins = [...nextBy.values()].sort((a, b) => a.start - b.start);
      q('cbins').innerHTML = bins.map((e) => { const n = dayDiff(e.start); return `<div class="bin ${n <= 1 ? 'soon' : ''}" style="--bc:${e.wt.c}"><div><b>${n === 0 ? 'heute' : n === 1 ? 'morgen' : n}</b>${n > 1 ? '<small>Tage</small>' : ''}</div><span>${esc(e.wt.n)}</span></div>`; }).join('');
      q('cbins').hidden = !bins.length;
      const tom = bins.filter((e) => dayDiff(e.start) === 1), tod = bins.filter((e) => dayDiff(e.start) === 0);
      const ban = tom.length && now.getHours() >= 16 ? 'Heute Abend raus: ' + tom.map((e) => e.wt.n).join(', ') : tod.length && now.getHours() < 14 ? 'Heute Abholung: ' + tod.map((e) => e.wt.n).join(', ') : '';
      const bc = (tom[0] || tod[0] || {}).wt;
      q('cban').innerHTML = ban ? `<div class="cban" style="--bc:${bc.c}"><ha-icon icon="mdi:delete-empty"></ha-icon>${esc(ban)}</div>` : '';
      /* Woche */
      const days = [...Array(7)].map((_, i) => { const d = new Date(); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() + i); return d; });
      q('cwk').innerHTML = days.map((d, i) => {
        const evs = events.filter((e) => dayKey(e.start) === dayKey(d) || (e.start < d && e.end > d && !e.waste));
        const w = evs.filter((e) => e.waste), o = evs.filter((e) => !e.waste);
        return `<button class="wd ${i === 0 ? 'td' : ''}" data-k="${dayKey(d)}"><small>${DAYS[d.getDay()]}</small><b>${d.getDate()}</b><i>${o.slice(0, 3).map((e) => `<em style="background:${colOf(e.id)}"></em>`).join('')}${w.map((e) => `<u style="background:${e.wt.c}"></u>`).join('')}</i></button>`;
      }).join('');
      /* Liste */
      const groups = new Map();
      events.forEach((e) => { if (e.end < now && !e.all) return; if (e.all && dayDiff(e.start) < 0 && e.end <= new Date(new Date().setHours(0, 0, 0, 0))) return; const k = dayKey(e.start < now ? now : e.start); if (!groups.has(k)) groups.set(k, []); groups.get(k).push(e); });
      const lbl = (k) => { const d = new Date(k + 'T00:00:00'), n = dayDiff(d); return n === 0 ? 'HEUTE' : n === 1 ? 'MORGEN' : n < 7 ? ['SONNTAG', 'MONTAG', 'DIENSTAG', 'MITTWOCH', 'DONNERSTAG', 'FREITAG', 'SAMSTAG'][d.getDay()] : DAYS[d.getDay()] + ' ' + pad(d.getDate()) + '.' + pad(d.getMonth() + 1) + '.'; };
      q('cag').innerHTML = [...groups.entries()].map(([k, list]) => `<div class="cday" id="d${k}">${lbl(k)}</div>` + list.map((e) => {
        const run = !e.all && e.start <= now && e.end > now, pr = run ? ((now - e.start) / (e.end - e.start)) * 100 : 0;
        const tm = e.all ? 'ganzt.' : pad(e.start.getHours()) + ':' + pad(e.start.getMinutes());
        const dur = e.all ? '' : Math.round((e.end - e.start) / 60000);
        const sub = [e.loc, e.waste ? 'Müllabfuhr' : calName(e.id), dur ? (dur >= 60 ? (dur / 60).toFixed(dur % 60 ? 1 : 0).replace('.', ',') + ' Std.' : dur + ' min') : ''].filter(Boolean).join(' · ');
        return `<div class="cev ${run ? 'run' : ''}" style="--ec:${e.waste ? e.wt.c : colOf(e.id)}"><time>${tm}</time><div><b>${e.waste ? '<ha-icon icon="mdi:delete"></ha-icon>' : ''}${esc(e.title)}</b><small>${esc(sub)}</small>${run ? `<div class="bar"><i style="width:${pr.toFixed(0)}%"></i></div>` : ''}</div></div>`;
      }).join('')).join('') || (loaded ? '<div class="hint">Keine Termine in den nächsten ' + DAYS_AHEAD + ' Tagen.</div>' : '<div class="hint">Lade Termine …</div>');
      q('chint').textContent = !ids().length ? 'Kein Kalender gefunden. Einstellungen > Geräte & Dienste: z. B. Google Kalender oder Lokaler Kalender hinzufügen.' : '';
      /* Kalender für neue Termine */
      const sel = q('cac');
      const writable = ids().filter((id) => !isWasteCal(id) && ((H().states[id] && H().states[id].attributes.supported_features) & 1));
      if (sel.dataset.s !== writable.join('|')) { sel.dataset.s = writable.join('|'); sel.innerHTML = writable.map((id) => `<option value="${esc(id)}">${esc(calName(id))}</option>`).join(''); }
      q('cplus').hidden = !writable.length;
    };
    q('cwk').onclick = (e) => { const b = e.target.closest('[data-k]'); if (!b) return; const d = pane.querySelector('#d' + b.dataset.k); if (d) d.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    q('cplus').onclick = () => { const f = q('cadd'); f.hidden = !f.hidden; if (!f.hidden) { q('cad').value = dayKey(new Date()); q('cat').focus(); } };
    q('cas').onclick = async () => {
      const title = q('cat').value.trim(), dte = q('cad').value, tim = q('cah').value, len = Number(q('cal').value), cal = q('cac').value;
      if (!title) { q('cae').textContent = 'Bitte einen Titel eingeben.'; return; }
      if (!dte) { q('cae').textContent = 'Bitte ein Datum wählen.'; return; }
      q('cae').textContent = '';
      const data = { entity_id: cal, summary: title };
      if (!len) { const n = new Date(dte + 'T00:00:00'); n.setDate(n.getDate() + 1); data.start_date = dte; data.end_date = dayKey(n); }
      else { const st = new Date(dte + 'T' + (tim || '10:00') + ':00'), en = new Date(st.getTime() + len * 60000); const f = (d) => dayKey(d) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':00'; data.start_date_time = f(st); data.end_date_time = f(en); }
      try { await H().callService('calendar', 'create_event', data); q('cat').value = ''; q('cadd').hidden = true; this._trace('Kalender › ' + title); setTimeout(() => load(true), 1500); }
      catch (e) { q('cae').textContent = 'Speichern fehlgeschlagen: ' + (e.message || e); }
    };
    q('cat').oninput = () => { q('cae').textContent = ''; };
    return { show: () => load(), update: () => { load(); draw(); } };
  }

  /* ------------------------------------------------------------- KLIMA */
  _climData(t) {
    const S = (this._hass && this._hass.states) || {};
    const excl = [...CLIM_EXCL, ...asList(t.exclude).map((x) => String(x).toLowerCase())];
    const fixedS = asList(t.sensors).map((x) => ent(x).entity);
    const ok = (id) => { const l = (id + ' ' + ((S[id] && S[id].attributes.friendly_name) || '')).toLowerCase(); return !excl.some((x) => l.includes(x)); };
    const pick = (dc, unit) => (fixedS.length ? fixedS.filter((id) => S[id] && (S[id].attributes.device_class === dc || S[id].attributes.unit_of_measurement === unit))
      : Object.keys(S).filter((id) => id.startsWith('sensor.') && S[id].attributes.device_class === dc && ok(id)))
      .map((id) => S[id]).filter((s) => s && !BAD(s) && num(s.state) !== null);
    const temps = pick('temperature', '°C'), hums = pick('humidity', '%');
    const fixedC = asList(t.thermostats).map((x) => ent(x).entity);
    const climates = (fixedC.length ? fixedC : Object.keys(S).filter((id) => id.startsWith('climate.') && !asList(t.exclude).some((x) => id.includes(String(x)))))
      .map((id) => S[id]).filter(Boolean);
    return { temps, hums, climates };
  }
  _tab_climate(pane, t) {
    pane.classList.add('cols');
    pane.innerHTML = `
      <div class="gauges" id="g"></div>
      <div class="box" id="thb" hidden><div class="bh"><span>THERMOSTATE</span><span id="ths"></span></div><div id="th"></div></div>
      <div class="box" id="rmb" hidden><div class="bh"><span>RÄUME</span><span id="rms"></span></div><div id="rm"></div></div>
      <div class="hint" id="kh"></div>`;
    const q = (id) => pane.querySelector('#' + id);
    const pend = {}; let thSig = null;
    const H = () => this._hass;
    const meta = (id) => {
      const h = H(), e = h.entities && h.entities[id], dv = e && e.device_id && h.devices && h.devices[e.device_id];
      const aid = (e && e.area_id) || (dv && dv.area_id), area = aid && h.areas && h.areas[aid] ? h.areas[aid].name : '';
      const dn = dv ? dv.name_by_user || dv.name : '';
      return { key: (e && e.device_id) || id, area, dev: dn };
    };
    const clean = (n) => String(n || '').replace(/\s*(temperatur(e)?|luftfeuchtigkeit|feuchtigkeit|humidity|temperature|feuchte)\s*$/i, '').trim();
    const f1 = (v) => (v === null || v === undefined ? '–' : Number(v).toFixed(1).replace('.', ','));
    const ring = (label, val, txt, frac, col, icon) => {
      const C = 2 * Math.PI * 34, pct = Math.max(0, Math.min(1, frac || 0));
      return `<div class="gauge" style="--gc:${col}"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="40" class="go"/><circle cx="42" cy="42" r="34" class="gb"/>
        <circle cx="42" cy="42" r="34" class="gv" stroke-dasharray="${(pct * C).toFixed(1)} ${C.toFixed(1)}"/></svg>
        <div class="gt"><ha-icon icon="${icon}"></ha-icon><b>${txt}</b></div><span>${esc(label)}</span></div>`;
    };
    const send = (id) => {
      const p = pend[id]; if (!p) return;
      clearTimeout(p.tm);
      p.tm = setTimeout(() => { H().callService('climate', 'set_temperature', { entity_id: id, temperature: p.v }); p.until = Date.now() + 8000; this._trace('Thermostat › ' + f1(p.v) + '°'); }, 700);
    };
    const drawTh = (list) => {
      const box = q('th');
      const sig = list.map((c) => c.entity_id + ':' + asList(c.attributes.hvac_modes).join(',')).join('|');
      if (sig !== thSig) {
        thSig = sig;
        box.innerHTML = list.map((c) => `<div class="thc" data-e="${esc(c.entity_id)}">
          <div class="thl"><b class="tn"></b><small class="ta"></small></div>
          <div class="thv"><button class="tb" data-d="-1"><ha-icon icon="mdi:minus"></ha-icon></button><div class="tset"><b></b><small>°</small></div><button class="tb" data-d="1"><ha-icon icon="mdi:plus"></ha-icon></button></div>
          <div class="thm">${asList(c.attributes.hvac_modes).filter((m) => HVAC_DE[m]).map((m) => `<button class="mch" data-m="${m}">${HVAC_DE[m]}</button>`).join('')}</div>
          <div class="tbar"><i></i><em></em></div></div>`).join('');
      }
      box.querySelectorAll('.thc').forEach((el) => {
        const c = H().states[el.dataset.e]; if (!c) return;
        const a = c.attributes, p = pend[c.entity_id];
        if (p && p.until && Date.now() > p.until) delete pend[c.entity_id];
        const tgt = pend[c.entity_id] ? pend[c.entity_id].v : num(a.temperature);
        const cur = num(a.current_temperature), act = a.hvac_action || (c.state === 'off' ? 'off' : '');
        const m = meta(c.entity_id);
        el.querySelector('.tn').textContent = a.friendly_name || c.entity_id;
        el.querySelector('.ta').innerHTML = `${m.area ? esc(m.area) + ' · ' : ''}Ist <span style="color:${tCol(cur)}">${f1(cur)}°</span>${act ? ' · ' + esc(ACTION_DE[act] || act) : ''}`;
        el.querySelector('.tset b').textContent = BAD(c) ? 'n/a' : tgt === null ? '–' : f1(tgt);
        el.querySelector('.tset b').style.color = c.state === 'off' ? '#5C7B88' : tCol(tgt);
        el.classList.toggle('heat', act === 'heating' || act === 'preheating');
        el.classList.toggle('off', c.state === 'off' || BAD(c));
        el.querySelectorAll('.tb').forEach((b) => { b.disabled = tgt === null || BAD(c); });
        el.querySelectorAll('.mch').forEach((b) => b.classList.toggle('act', b.dataset.m === c.state));
        const lo = num(a.min_temp) ?? 5, hi = num(a.max_temp) ?? 30, pos = (v) => Math.max(0, Math.min(100, ((v - lo) / (hi - lo || 1)) * 100));
        el.querySelector('.tbar i').style.width = (cur === null ? 0 : pos(cur)) + '%';
        el.querySelector('.tbar i').style.background = tCol(cur);
        el.querySelector('.tbar em').style.left = (tgt === null ? -10 : pos(tgt)) + '%';
      });
    };
    q('th').onclick = (e) => {
      const card = e.target.closest('.thc'); if (!card) return;
      const id = card.dataset.e, c = H().states[id]; if (!c) return;
      const b = e.target.closest('[data-d],[data-m]');
      if (!b) { this._moreInfo(id); return; }
      if (b.dataset.m) { H().callService('climate', 'set_hvac_mode', { entity_id: id, hvac_mode: b.dataset.m }); this._trace('Thermostat › ' + (HVAC_DE[b.dataset.m] || b.dataset.m)); return; }
      const a = c.attributes, step = num(a.target_temp_step) || (String(a.temperature_unit || '').includes('F') ? 1 : 0.5);
      const base = pend[id] ? pend[id].v : num(a.temperature); if (base === null) return;
      const v = Math.round(Math.max(num(a.min_temp) ?? 5, Math.min(num(a.max_temp) ?? 30, base + step * Number(b.dataset.d))) * 10) / 10;
      pend[id] = { ...(pend[id] || {}), v, until: 0 };
      drawTh(this._climData(t).climates);
      send(id);
    };
    q('rm').onclick = (e) => { const r = e.target.closest('[data-e]'); if (r) this._moreInfo(r.dataset.e); };
    const update = () => {
      if (!H()) return;
      const d = this._climData(t);
      /* Räume: Temperatur + Feuchte je Gerät zusammenführen */
      const groups = new Map();
      const add = (s, k) => { const m = meta(s.entity_id); const g = groups.get(m.key) || { name: m.dev || clean(s.attributes.friendly_name), area: m.area, e: s.entity_id }; g[k] = s; groups.set(m.key, g); };
      d.temps.forEach((s) => add(s, 't')); d.hums.forEach((s) => add(s, 'h'));
      const rows = [...groups.values()].sort((a, b) => (a.area || 'zzz').localeCompare(b.area || 'zzz') || a.name.localeCompare(b.name));
      const tv = avg(d.temps.map((s) => num(s.state))), hv = avg(d.hums.map((s) => num(s.state)));
      const wid = t.outdoor || Object.keys(H().states).find((k) => k.startsWith('weather.'));
      const w = wid && H().states[wid];
      const out = !w || BAD(w) ? null : wid.startsWith('weather.') ? num(w.attributes.temperature) : num(w.state);
      const heat = d.climates.filter((c) => c.attributes.hvac_action === 'heating').length;
      q('g').innerHTML = ring('Innen Ø', tv, tv === null ? '–' : f1(tv) + '<small>°</small>', tv === null ? 0 : (tv - 10) / 20, tCol(tv), 'mdi:home-thermometer')
        + ring('Feuchte Ø', hv, hv === null ? '–' : Math.round(hv) + '<small>%</small>', (hv || 0) / 100, hCol(hv), 'mdi:water-percent')
        + ring('Außen', out, out === null ? '–' : f1(out) + '<small>°</small>', out === null ? 0 : (out + 10) / 45, tCol(out), 'mdi:weather-partly-cloudy')
        + ring('Heizt', heat, d.climates.length ? heat + '<small>/' + d.climates.length + '</small>' : '–', d.climates.length ? heat / d.climates.length : 0, heat ? '#FF8A5B' : '#34E7FF', 'mdi:fire');
      q('thb').hidden = !d.climates.length;
      q('ths').textContent = d.climates.length ? (heat ? heat + ' HEIZT' : 'RUHE') : '';
      if (d.climates.length) drawTh(d.climates);
      q('rmb').hidden = !rows.length;
      const wet = rows.filter((r) => r.h && num(r.h.state) > 65).length;
      q('rms').textContent = wet ? wet + ' ZU FEUCHT' : rows.length + ' SENSOREN';
      q('rms').style.color = wet ? '#FF6B6B' : '';
      q('rm').innerHTML = rows.map((r) => {
        const tt = r.t ? num(r.t.state) : null, hh = r.h ? num(r.h.state) : null, ts = (r.t || r.h).last_updated;
        return `<div class="krow" data-e="${esc((r.t || r.h).entity_id)}"><ha-icon icon="${hh !== null && hh > 65 ? 'mdi:water-alert' : 'mdi:thermometer'}" style="color:${tCol(tt)}"></ha-icon>
          <div class="nn"><b>${esc(r.name)}</b><small>${r.area ? esc(r.area) + ' · ' : ''}${esc(ago(ts))}</small></div>
          <span class="kt" style="color:${tCol(tt)}">${tt === null ? '' : f1(tt) + '°'}</span>
          <span class="kh" style="color:${hCol(hh)}">${hh === null ? '' : '<ha-icon icon="mdi:water"></ha-icon>' + Math.round(hh) + ' %'}</span>
          ${hh !== null ? `<div class="bar"><i style="width:${Math.min(100, hh)}%;background:${hCol(hh)}"></i></div>` : ''}</div>`;
      }).join('');
      q('kh').textContent = !rows.length && !d.climates.length ? 'Keine Temperatur-/Feuchte-Sensoren oder Thermostate gefunden. Unter "climate: sensors:" bzw. "thermostats:" selbst festlegen.' : wet ? 'Über 65 % Luftfeuchte: lüften – sonst droht Schimmel.' : '';
    };
    return { update };
  }

  _tab_timer(pane, t) {
    const presets = asList(t.presets).length ? asList(t.presets) : [1, 5, 10, 15];
    let sel = 0, tick = null, sig = null;
    pane.innerHTML = `<div id="tl"></div><div class="pre" id="pre"></div>`;
    const ids = () => (asList(t.timers).length ? asList(t.timers) : Object.keys((this._hass && this._hass.states) || {}).filter((k) => k.startsWith('timer.')));
    presets.forEach((m) => {
      const b = document.createElement('button');
      b.textContent = m + ' min';
      b.onclick = () => {
        const e = ids()[sel];
        if (!e || !this._hass) return;
        this._hass.callService('timer', 'start', { entity_id: e, duration: `${pad(Math.floor(m / 60))}:${pad(m % 60)}:00` });
      };
      pane.querySelector('#pre').appendChild(b);
    });
    const draw = () => {
      if (!this._hass) return;
      const list = ids();
      const tl = pane.querySelector('#tl');
      const nsig = list.join('|');
      if (nsig !== sig) {
        sig = nsig;
        if (sel >= list.length) sel = 0;
        tl.innerHTML = list.length ? list.map((e, k) => `<div class="trow" data-k="${k}" data-e="${esc(e)}">
            <div class="tn"></div><div class="tt">--:--</div>
            <div style="display:flex;gap:6px"><button class="sm" data-a="pause"><ha-icon icon="mdi:pause"></ha-icon></button><button class="sm" data-a="cancel"><ha-icon icon="mdi:stop"></ha-icon></button></div>
            <div class="bar"><i style="width:0"></i></div></div>`).join('')
          : '<div class="hint">Kein Timer gefunden. Einstellungen &gt; Geräte &amp; Dienste &gt; Helfer &gt; Timer anlegen.</div>';
        tl.querySelectorAll('.trow').forEach((row) => {
          row.onclick = (ev) => {
            const a = ev.target.closest('[data-a]');
            const e = row.dataset.e;
            if (a) {
              const st = this._hass.states[e];
              if (a.dataset.a === 'cancel') this._hass.callService('timer', 'cancel', { entity_id: e });
              else if (st && st.state === 'paused') this._hass.callService('timer', 'start', { entity_id: e });
              else this._hass.callService('timer', 'pause', { entity_id: e });
              return;
            }
            sel = Number(row.dataset.k); draw();
          };
        });
      }
      tl.querySelectorAll('.trow').forEach((row) => {
        const st = this._hass.states[row.dataset.e];
        row.classList.toggle('sel', Number(row.dataset.k) === sel);
        row.querySelector('.tn').textContent = (st && st.attributes.friendly_name) || row.dataset.e;
        if (BAD(st)) { row.querySelector('.tt').textContent = 'n/a'; return; }
        const total = parseDur(st.attributes.duration);
        const rem = timerRemain(st) ?? total;
        row.classList.toggle('run', st.state === 'active');
        row.querySelector('.tt').textContent = st.state === 'idle' ? 'bereit' : fmtDur(rem);
        row.querySelector('.bar i').style.width = (st.state === 'idle' || !total ? 0 : Math.min(100, Math.max(0, (rem / total) * 100))) + '%';
        row.querySelector('[data-a=pause] ha-icon').setAttribute('icon', st.state === 'paused' ? 'mdi:play' : 'mdi:pause');
      });
    };
    return { show: () => { clearInterval(tick); tick = setInterval(draw, 1000); }, hide: () => clearInterval(tick), update: draw };
  }
}

/* ===================================================== Visueller Editor */
const opts = (o) => Object.entries(o).map(([value, label]) => ({ value, label }));
const EDITOR_SCHEMA = [
  { name: 'title', selector: { text: {} } },
  { name: 'subtitle', selector: { text: {} } },
  { name: 'fullscreen', selector: { boolean: {} } },
  { name: 'layout', selector: { select: { mode: 'dropdown', options: [{ value: 'auto', label: 'Automatisch (ab 900 px Tablet)' }, { value: 'tablet', label: 'Immer Tablet' }, { value: 'phone', label: 'Immer Handy' }] } } },
  { name: 'tabs', selector: { select: { multiple: true, reorder: true, options: Object.entries(TAB_DEFS).map(([v, d]) => ({ value: v, label: d.name })) } } },
  { name: 'default_tab', selector: { select: { mode: 'dropdown', options: Object.entries(TAB_DEFS).map(([v, d]) => ({ value: v, label: d.name })) } } },
  { type: 'expandable', title: 'Sprache & Stimme', icon: 'mdi:account-voice', flatten: true, schema: [
    { name: 'pipeline_id', selector: { assist_pipeline: {} } },
    { name: 'speak_on', selector: { select: { mode: 'dropdown', options: [{ value: 'device', label: 'Gerät, auf dem gesprochen wird' }, { value: 'speaker', label: 'Lautsprecher' }, { value: 'both', label: 'Beides' }, { value: 'off', label: 'Aus' }] } } },
    { name: 'speaker', selector: { entity: { domain: 'media_player' } } },
    { name: 'mic_button', selector: { boolean: {} } },
    { name: 'clean_replies', selector: { boolean: {} } },
    { name: 'style_hint', selector: { boolean: {} } },
  ] },
  { type: 'expandable', title: 'Gehirn', icon: 'mdi:brain', name: 'brain', schema: [
    { name: 'max', selector: { number: { min: 20, max: 400, mode: 'box' } } },
    { name: 'min_neurons', selector: { number: { min: 60, max: 500, mode: 'box' } } },
    { name: 'domains', selector: { select: { multiple: true, options: BRAIN_DOMAINS.map((d) => ({ value: d, label: d })) } } },
    { name: 'zoom', selector: { number: { min: 0.5, max: 1.6, step: 0.05, mode: 'slider' } } },
    { name: 'show_info', selector: { boolean: {} } },
    { name: 'show_input', selector: { boolean: {} } },
  ] },
  { type: 'expandable', title: 'Infofelder', icon: 'mdi:view-grid-outline', flatten: true, schema: [
    { name: 'info', selector: { select: { multiple: true, reorder: true, options: opts(INFO_TYPES) } } },
    { name: 'info_entities', selector: { entity: { multiple: true } } },
  ] },
  { type: 'expandable', title: 'Licht', icon: 'mdi:lightbulb-group', name: 'lights', schema: [
    { name: 'entities', selector: { entity: { multiple: true, domain: 'light' } } },
    { name: 'scenes', selector: { entity: { multiple: true, domain: 'scene' } } },
  ] },
  { type: 'expandable', title: 'Energie', icon: 'mdi:transmission-tower', name: 'energy', schema: [
    { name: 'entities', selector: { entity: { multiple: true, domain: 'sensor' } } },
    { name: 'total_entity', selector: { entity: { domain: 'sensor' } } },
    { name: 'price', selector: { number: { min: 0, max: 2, step: 0.01, mode: 'box', unit_of_measurement: '€/kWh' } } },
    { name: 'image', selector: { text: {} } },
    { name: 'batteries', selector: { boolean: {} } },
  ] },
  { type: 'expandable', title: 'Kameras', icon: 'mdi:cctv', name: 'cameras', schema: [
    { name: 'cameras', selector: { entity: { multiple: true, domain: 'camera' } } },
    { name: 'alarm', selector: { entity: { domain: 'alarm_control_panel' } } },
    { name: 'door', selector: { entity: { domain: 'binary_sensor' } } },
    { name: 'chronicle_entities', selector: { entity: { multiple: true } } },
  ] },
  { type: 'expandable', title: 'Netzwerk / Zigbee', icon: 'mdi:zigbee', name: 'net', schema: [
    { name: 'zigbee', selector: { boolean: {} } },
    { name: 'wifi', selector: { boolean: {} } },
    { name: 'router_name', selector: { text: {} } },
    { name: 'devices', selector: { entity: { multiple: true } } },
  ] },
  { type: 'expandable', title: 'Timer', icon: 'mdi:timer-outline', name: 'timer', schema: [
    { name: 'timers', selector: { entity: { multiple: true, domain: 'timer' } } },
  ] },
  { type: 'expandable', title: 'Kalender', icon: 'mdi:calendar-month', name: 'calendar', schema: [
    { name: 'calendars', selector: { entity: { multiple: true, domain: 'calendar' } } },
    { name: 'waste', selector: { entity: { multiple: true, domain: 'calendar' } } },
  ] },
  { type: 'expandable', title: 'Klima', icon: 'mdi:thermometer', name: 'climate', schema: [
    { name: 'thermostats', selector: { entity: { multiple: true, domain: 'climate' } } },
    { name: 'sensors', selector: { entity: { multiple: true, domain: 'sensor' } } },
    { name: 'outdoor', selector: { entity: {} } },
  ] },
  { type: 'expandable', title: 'Server', icon: 'mdi:server', name: 'server', schema: [
    { name: 'interval', selector: { number: { min: 5, max: 120, mode: 'box', unit_of_measurement: 's' } } },
  ] },
  { type: 'expandable', title: 'Haus', icon: 'mdi:home-outline', name: 'house', schema: [
    { name: 'image', selector: { text: {} } },
  ] },
];
const EDITOR_LABELS = {
  calendars: 'Kalender (leer = alle)', waste: 'Müll-Kalender (leer = automatisch erkennen)',
  thermostats: 'Thermostate (leer = alle)', sensors: 'Temperatur-/Feuchte-Sensoren (leer = automatisch)', outdoor: 'Außentemperatur (leer = Wetter)',
  title: 'Titel', subtitle: 'Untertitel', fullscreen: 'Vollbild (für Panel-Ansicht)', layout: 'Ansicht', tabs: 'Bereiche und Reihenfolge', default_tab: 'Startbereich',
  pipeline_id: 'Assistent (Agent + Stimme)', speak_on: 'Sprachausgabe auf', speaker: 'Lautsprecher (nur bei Lautsprecher/Beides)', mic_button: 'Großer Mikrofon-Knopf', clean_replies: 'Antworten glätten (ohne Emojis/Listen)', style_hint: 'Stilhinweis an Fragen (locker, kurz)',
  max: 'Max. Geräte-Neuronen', min_neurons: 'Mindestzahl Neuronen (Dichte)', domains: 'Gerätetypen im Gehirn', zoom: 'Größe', show_info: 'Infofelder anzeigen', show_input: 'Eingabefeld anzeigen',
  info: 'Infofelder', info_entities: 'Eigene Infofelder (Entitäten)',
  entities: 'Geräte (leer = alle Leistungs-Sensoren automatisch)', total_entity: 'Gesamt-Sensor (optional)', price: 'Strompreis', image: 'Bild (z. B. /local/amy/haus.jpg)', batteries: 'Batterien anzeigen',
  cameras: 'Kameras (leer = alle)', alarm: 'Alarmanlage (leer = automatisch)', zigbee: 'Zigbee-Netz anzeigen', wifi: 'WLAN-/Netzwerkgeräte anzeigen', router_name: 'Name des Routers in der Karte', door: 'Türsensor', chronicle_entities: 'Weitere Sensoren für die Chronik', devices: 'Zusätzlich überwachte Geräte', timers: 'Timer (leer = alle)', interval: 'Aktualisierung (Sekunden)', scenes: 'Szenen (leer = alle)',
};

class AmyDashboardCardEditor extends HTMLElement {
  setConfig(config) { this._config = config; this._render(); }
  set hass(h) { this._hass = h; if (this._form) this._form.hass = h; else this._render(); }

  _toForm(c) {
    const d = { ...c };
    d.tabs = asList(c.tabs).map((t) => (typeof t === 'string' ? t : t.type));
    const info = asList(c.info);
    d.info = info.filter((i) => typeof i === 'string' || !i.entity).map((i) => (typeof i === 'string' ? i : i.type));
    d.info_entities = [...asList(c.info_entities), ...info.filter((i) => typeof i === 'object' && i.entity).map((i) => i.entity)];
    if (!c.info) delete d.info;
    if (!d.info_entities.length) delete d.info_entities;
    ['cameras', 'net', 'energy', 'timer', 'brain', 'house'].forEach((k) => {
      if (!c[k] || typeof c[k] !== 'object') return;
      const o = { ...c[k] };
      if (k === 'cameras') { o.cameras = asList(o.cameras).map((x) => ent(x).entity); if (o.door) o.door = ent(o.door).entity; }
      if (k === 'net') o.devices = asList(o.devices).map((x) => ent(x).entity);
      if (k === 'energy' && o.entities) o.entities = asList(o.entities).map((x) => ent(x).entity);
      d[k] = o;
    });
    return d;
  }

  _fromForm(v) {
    const old = this._config || {};
    const objs = new Map(asList(old.tabs).filter((t) => typeof t === 'object').map((t) => [t.type, t]));
    const out = { ...v, type: old.type || 'custom:amy-dashboard-card' };
    out.tabs = asList(v.tabs).map((t) => objs.get(t) || t);
    /* Objekte aus YAML (Namen, Symbole) erhalten */
    const keep = (k, sub) => {
      const prev = old[k] && asList(old[k][sub]);
      if (!out[k] || !prev) return;
      const byId = new Map(prev.filter((x) => typeof x === 'object').map((x) => [x.entity, x]));
      out[k] = { ...out[k], [sub]: asList(out[k][sub]).map((e) => byId.get(e) || e) };
    };
    keep('cameras', 'cameras'); keep('net', 'devices'); keep('energy', 'entities');
    if (old.cameras && typeof old.cameras.door === 'object' && out.cameras && out.cameras.door === old.cameras.door.entity) out.cameras.door = old.cameras.door;
    if (old.energy && old.energy.pins && out.energy) out.energy.pins = old.energy.pins;
    if (old.house && old.house.items && out.house) out.house.items = old.house.items;
    Object.keys(out).forEach((k) => { if (out[k] === '' || out[k] === undefined || (Array.isArray(out[k]) && !out[k].length && k !== 'tabs')) delete out[k]; });
    return out;
  }

  _render() {
    if (!this._hass || !this._config) return;
    if (!this._form) {
      this.innerHTML = '<div style="padding:4px 0 10px;font-size:13px;opacity:.75">Hauspunkte (pins/items) bitte im YAML-Modus eintragen. Alles andere hier.</div>';
      this._form = document.createElement('ha-form');
      this._form.computeLabel = (s) => EDITOR_LABELS[s.name] || s.title || s.name;
      this._form.addEventListener('value-changed', (e) => {
        this._config = this._fromForm(e.detail.value);
        this.dispatchEvent(new CustomEvent('config-changed', { detail: { config: this._config }, bubbles: true, composed: true }));
      });
      this.appendChild(this._form);
    }
    this._form.hass = this._hass;
    this._form.schema = EDITOR_SCHEMA;
    this._form.data = this._toForm(this._config);
  }
}

if (!customElements.get('amy-dashboard-card')) customElements.define('amy-dashboard-card', AmyDashboardCard);
if (!customElements.get('amy-dashboard-card-editor')) customElements.define('amy-dashboard-card-editor', AmyDashboardCardEditor);
window.customCards = window.customCards || [];
window.customCards.push({ type: 'amy-dashboard-card', name: 'AMY Dashboard', description: '3D-Gehirn, Assist, Kameras, Netzwerk, Energie, Server, Klima, Kalender (ESPerimente)', preview: false });
console.info('%c AMY-DASHBOARD %c v' + AMY_VERSION + ' ', 'background:#34E7FF;color:#04131C;font-weight:700', 'background:#04131C;color:#34E7FF');
