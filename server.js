// Badgeuse Nuit de l'Info — zéro dépendance. Lancer : node server.js  (tests : node server.js --test)
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');

const PORT = process.env.PORT || 3000;
const DATA = path.join(__dirname, 'data.json');
const PAGE = path.join(__dirname, 'public', 'index.html');

const keyOf = (name) => name.trim().toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, ' ');
const cleanName = (name) => String(name || '').trim().replace(/\s+/g, ' ');

// Sortie si la personne est dedans, retour si elle est dehors.
function toggle(log, rawName, now = Date.now()) {
  const name = cleanName(rawName);
  if (!name || name.length > 80) throw new Error('Nom invalide (1 à 80 caractères).');
  const key = keyOf(name);
  const open = log.find((e) => e.key === key && e.back === null);
  if (open) { open.back = now; return { type: 'retour', entry: open }; }
  const entry = { id: now + '-' + Math.random().toString(36).slice(2, 7), name, key, out: now, back: null };
  log.push(entry);
  return { type: 'sortie', entry };
}

// Annule la dernière action (sortie ou retour), quelle que soit la personne.
function undo(log) {
  let last = null, lastT = -1, isBack = false;
  for (const e of log) {
    if (e.out > lastT) { last = e; lastT = e.out; isBack = false; }
    if (e.back !== null && e.back >= lastT) { last = e; lastT = e.back; isBack = true; }
  }
  if (!last) return null;
  if (isBack) { last.back = null; return { type: 'retour annulé', entry: last }; }
  log.splice(log.indexOf(last), 1);
  return { type: 'sortie annulée', entry: last };
}

if (process.argv.includes('--test')) {
  const assert = require('assert');
  const log = [];
  assert.equal(toggle(log, ' Élodie  Martin ', 1).type, 'sortie');
  assert.equal(toggle(log, 'elodie martin', 5).type, 'retour');
  assert.equal(log[0].back - log[0].out, 4);
  assert.equal(log[0].name, 'Élodie Martin');
  assert.equal(toggle(log, 'Elodie Martin', 9).type, 'sortie');
  assert.equal(log.length, 2);
  assert.equal(undo(log).type, 'sortie annulée');
  assert.equal(undo(log).type, 'retour annulé');
  assert.equal(log[0].back, null);
  assert.throws(() => toggle(log, '   '));
  console.log('OK — tous les tests passent');
  process.exit(0);
}

let log = [];
try { log = JSON.parse(fs.readFileSync(DATA, 'utf8')); } catch (e) { if (e.code !== 'ENOENT') { console.error('data.json illisible, arrêt pour ne rien écraser :', e.message); process.exit(1); } }

function save() {
  fs.writeFileSync(DATA + '.tmp', JSON.stringify(log, null, 1));
  fs.renameSync(DATA + '.tmp', DATA); // écriture atomique : un crash ne corrompt pas data.json
}

function send(res, code, body, type = 'application/json; charset=utf-8') {
  res.writeHead(code, { 'Content-Type': type, 'Cache-Control': 'no-store' });
  res.end(type.startsWith('application/json') ? JSON.stringify(body) : body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let data = '';
    req.on('data', (c) => { data += c; if (data.length > 10000) req.destroy(); });
    req.on('end', () => { try { resolve(data ? JSON.parse(data) : {}); } catch (e) { reject(e); } });
    req.on('error', reject);
  });
}

http.createServer(async (req, res) => {
  try {
    if (req.method === 'GET' && (req.url === '/' || req.url.startsWith('/?'))) return send(res, 200, fs.readFileSync(PAGE), 'text/html; charset=utf-8');
    if (req.method === 'GET' && req.url === '/api/state') return send(res, 200, { now: Date.now(), log });
    if (req.method === 'POST' && req.url === '/api/toggle') {
      const { name } = await readBody(req);
      const r = toggle(log, name); save();
      return send(res, 200, { ...r, now: Date.now(), log });
    }
    if (req.method === 'POST' && req.url === '/api/undo') {
      const r = undo(log); if (r) save();
      return send(res, 200, { ...r, now: Date.now(), log });
    }
    send(res, 404, { error: 'Introuvable' });
  } catch (e) {
    send(res, 400, { error: e.message });
  }
}).on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Le port ${PORT} est déjà utilisé : l'appli tourne peut-être déjà (ouvrez http://localhost:${PORT}).` : e.message);
  process.exit(1);
}).listen(PORT, '0.0.0.0', () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter((i) => i && i.family === 'IPv4' && !i.internal).map((i) => i.address);
  console.log(`\n  Badgeuse prête :  http://localhost:${PORT}`);
  ips.forEach((ip) => console.log(`  Sur le même Wi-Fi : http://${ip}:${PORT}`));
  console.log(`  Données sauvegardées dans ${DATA}\n  (Ctrl+C pour arrêter)\n`);
});
