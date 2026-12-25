const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const app = express();
const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const CONFIG_PATH = path.join(DATA_DIR, 'site-config.json');
const DEFAULT_CONFIG_PATH = path.join(DATA_DIR, 'default-site-config.json');
const AUTH_PATH = path.join(DATA_DIR, 'admin-auth.json');
const CLEAN_INDEX = path.join(ROOT_DIR, 'index-e1b607b2.html');
const FALLBACK_INDEX = path.join(ROOT_DIR, 'index.html');
const ENTRY_FILE = fs.existsSync(CLEAN_INDEX) ? CLEAN_INDEX : FALLBACK_INDEX;
const ADMIN_INDEX = path.join(ROOT_DIR, 'admin', 'index.html');

app.use(express.json({ limit: '1mb' }));

// ---- Lightweight Gzip Compression for HTML/JS/CSS/JSON/SVG ----
const COMPRESSIBLE_TYPES = /^(?:text\/|application\/(?:javascript|json|xml|manifest\+json)|image\/svg\+xml)/i;
const gzipCache = new Map(); // cacheKey -> Buffer

function sendGzippedFile(req, res, filePath, contentType, cacheControl) {
  if (!fs.existsSync(filePath)) return false;
  const stat = fs.statSync(filePath);
  const etag = `W/"${stat.size.toString(16)}-${Math.floor(stat.mtimeMs).toString(16)}"`;
  if (cacheControl) res.setHeader('Cache-Control', cacheControl);
  res.setHeader('ETag', etag);
  res.setHeader('Vary', 'Accept-Encoding');
  if (req.get('if-none-match') === etag) {
    res.status(304).end();
    return true;
  }
  const acceptsGzip = /\bgzip\b/i.test(req.get('accept-encoding') || '');
  if (contentType) res.setHeader('Content-Type', contentType);
  if (acceptsGzip && stat.size > 1024) {
    const key = `${filePath}:${stat.size}:${stat.mtimeMs}`;
    let gz = gzipCache.get(key);
    if (!gz) {
      if (gzipCache.size > 80) gzipCache.clear();
      const raw = fs.readFileSync(filePath);
      gz = zlib.gzipSync(raw, { level: 6 });
      gzipCache.set(key, gz);
    }
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Content-Length', String(gz.length));
    res.status(200).end(req.method === 'HEAD' ? undefined : gz);
    return true;
  }
  res.sendFile(filePath);
  return true;
}

app.use((req, res, next) => {
  const acceptsGzip = /\bgzip\b/i.test(req.get('accept-encoding') || '');
  if (!acceptsGzip || req.method === 'HEAD') return next();
  const origJson = res.json.bind(res);
  res.json = (body) => {
    const raw = Buffer.from(JSON.stringify(body));
    if (raw.length < 1024) return origJson(body);
    const gz = zlib.gzipSync(raw, { level: 6 });
    res.setHeader('Content-Type', 'application/json; charset=utf-8');
    res.setHeader('Content-Encoding', 'gzip');
    res.setHeader('Vary', 'Accept-Encoding');
    res.setHeader('Content-Length', String(gz.length));
    return res.end(gz);
  };
  return next();
});

// ---- Auth & Session State (in-memory, server-side only) ----
const SESSION_TTL_MS = 24 * 60 * 60 * 1000;
const LOGIN_WINDOW_MS = 15 * 60 * 1000;
const MAX_LOGIN_ATTEMPTS = 10;

const sessions = new Map(); // token -> { createdAt, expiresAt }
const loginAttempts = new Map(); // ip -> { count, resetAt }

function cleanupExpired() {
  const now = Date.now();
  for (const [token, s] of sessions.entries()) {
    if (s.expiresAt <= now) sessions.delete(token);
  }
  for (const [ip, rec] of loginAttempts.entries()) {
    if (rec.resetAt <= now) loginAttempts.delete(ip);
  }
}

function safeEqualStrings(a, b) {
  const ha = crypto.createHash('sha256').update(String(a)).digest();
  const hb = crypto.createHash('sha256').update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

function verifyAdminPassword(candidate) {
  if (typeof candidate !== 'string' || candidate.length === 0 || candidate.length > 256) {
    return false;
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0) {
    return safeEqualStrings(candidate, process.env.ADMIN_PASSWORD);
  }
  if (!fs.existsSync(AUTH_PATH)) {
    return false;
  }
  try {
    const auth = JSON.parse(fs.readFileSync(AUTH_PATH, 'utf8'));
    if (!auth || typeof auth.salt !== 'string' || typeof auth.hash !== 'string') {
      return false;
    }
    const derived = crypto.scryptSync(candidate, auth.salt, 64);
    const stored = Buffer.from(auth.hash, 'hex');
    if (derived.length !== stored.length) return false;
    return crypto.timingSafeEqual(derived, stored);
  } catch {
    return false;
  }
}

function saveAdminPasswordHash(newPassword) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(newPassword, salt, 64).toString('hex');
  atomicWriteJson(AUTH_PATH, { salt, hash, updatedAt: new Date().toISOString() }, 0o600);
}

function getBearerToken(req) {
  const header = req.get('authorization') || '';
  if (!header.startsWith('Bearer ')) return '';
  return header.slice(7).trim();
}

function requireAdmin(req, res, next) {
  cleanupExpired();
  const token = getBearerToken(req);
  if (!token || !sessions.has(token)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const session = sessions.get(token);
  if (session.expiresAt <= Date.now()) {
    sessions.delete(token);
    return res.status(401).json({ error: 'Session expired' });
  }
  req.adminToken = token;
  return next();
}

function atomicWriteJson(filePath, data, mode) {
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  const tmpPath = `${filePath}.${crypto.randomBytes(6).toString('hex')}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(data, null, 2), { encoding: 'utf8', mode: mode || 0o644 });
  fs.renameSync(tmpPath, filePath);
}

function sanitizeText(value, maxLen = 200) {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function sanitizeUrl(value) {
  if (typeof value !== 'string') return '#';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '#') return '#';
  const lower = trimmed.toLowerCase();
  if (
    lower.startsWith('javascript:') ||
    lower.startsWith('data:') ||
    lower.startsWith('vbscript:')
  ) {
    return '#';
  }
  if (
    lower.startsWith('https://') ||
    lower.startsWith('http://') ||
    trimmed.startsWith('/') ||
    trimmed.startsWith('version%20html/') ||
    trimmed.startsWith('version html/') ||
    trimmed.startsWith('urlapp')
  ) {
    return trimmed.slice(0, 600);
  }
  return '#';
}

function readSiteConfig() {
  for (const p of [CONFIG_PATH, DEFAULT_CONFIG_PATH]) {
    if (fs.existsSync(p)) {
      try {
        return JSON.parse(fs.readFileSync(p, 'utf8'));
      } catch (err) {
        console.warn('Failed to parse config file:', p, err.message);
      }
    }
  }
  return {
    siteTitle: 'Dev Sohan',
    siteDescription: 'Dev Sohan - Creative Developer',
    maintenanceMode: false,
    maintenanceMessage: 'We are currently updating the site. Please check back shortly.',
    telegramPopup: {
      enabled: true,
      title: 'Join Official Channel',
      message: 'Get latest updates, tools, and new versions directly on Telegram.',
      buttonText: 'Join Telegram',
      url: 'https://t.me/DevSohanAura',
    },
    versions: [],
    botVersions: [],
    extras: [],
  };
}

function normalizeSiteConfig(input) {
  const src = input && typeof input === 'object' ? input : {};
  const versions = Array.isArray(src.versions)
    ? src.versions.slice(0, 200).map((item, idx) => ({
        id: sanitizeText(item && item.id, 60) || `web-${idx + 1}`,
        label: sanitizeText(item && item.label, 80) || `Version ${(1 + idx * 0.5).toFixed(1)}`,
        description: sanitizeText(item && item.description, 160),
        dataVersion: sanitizeText(item && item.dataVersion, 30),
        href: sanitizeUrl(item && item.href),
        buttonText: sanitizeText(item && item.buttonText, 24) || 'VIEW',
        visible: item && typeof item.visible === 'boolean' ? item.visible : true,
      }))
    : [];

  const botVersions = Array.isArray(src.botVersions)
    ? src.botVersions.slice(0, 100).map((item, idx) => ({
        id: sanitizeText(item && item.id, 60) || `bot-${idx + 1}`,
        label: sanitizeText(item && item.label, 80) || `Version ${idx + 1}.0`,
        description: sanitizeText(item && item.description, 160),
        dataBotVersion: sanitizeText(item && item.dataBotVersion, 30),
        href: sanitizeUrl(item && item.href),
        buttonText: sanitizeText(item && item.buttonText, 24) || 'VIEW',
        visible: item && typeof item.visible === 'boolean' ? item.visible : true,
      }))
    : [];

  const allowedModals = new Set(['securityModal', 'customApkVersionsModal', 'githubProjectModal']);
  const extras = Array.isArray(src.extras)
    ? src.extras.slice(0, 50).map((item, idx) => ({
        id: sanitizeText(item && item.id, 60) || `extra-${idx + 1}`,
        modal: allowedModals.has(item && item.modal) ? item.modal : 'securityModal',
        label: sanitizeText(item && item.label, 120),
        description: sanitizeText(item && item.description, 160),
        href: sanitizeUrl(item && item.href),
        buttonText: sanitizeText(item && item.buttonText, 24) || 'OPEN',
        visible: item && typeof item.visible === 'boolean' ? item.visible : true,
      }))
    : [];

  const tg = src.telegramPopup && typeof src.telegramPopup === 'object' ? src.telegramPopup : {};
  return {
    siteTitle: sanitizeText(src.siteTitle, 80) || 'Dev Sohan',
    siteDescription: sanitizeText(src.siteDescription, 200) || 'Dev Sohan - Creative Developer',
    maintenanceMode: Boolean(src.maintenanceMode),
    maintenanceMessage:
      sanitizeText(src.maintenanceMessage, 300) ||
      'We are currently updating the site. Please check back shortly.',
    telegramPopup: {
      enabled: typeof tg.enabled === 'boolean' ? tg.enabled : true,
      title: sanitizeText(tg.title, 100) || 'Join Official Channel',
      message: sanitizeText(tg.message, 300),
      buttonText: sanitizeText(tg.buttonText, 40) || 'Join Telegram',
      url: sanitizeUrl(tg.url),
    },
    versions,
    botVersions,
    extras,
  };
}

// ---- Security guard: never serve server-side /data or dotfiles ----
app.use((req, res, next) => {
  const decoded = safeDecode(req.path);
  if (
    decoded === '/data' ||
    decoded.startsWith('/data/') ||
    decoded === '/.env' ||
    decoded.startsWith('/.env')
  ) {
    return res.status(404).end();
  }
  return next();
});

// ---- Public Site Config API ----
app.get('/api/site-config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json(readSiteConfig());
});

// ---- Admin Auth & Management API ----
app.post('/api/admin/login', (req, res) => {
  cleanupExpired();
  const ip = req.ip || req.socket.remoteAddress || 'unknown';
  const now = Date.now();
  const rec = loginAttempts.get(ip);
  if (rec && rec.count >= MAX_LOGIN_ATTEMPTS && rec.resetAt > now) {
    return res.status(429).json({ error: 'Too many failed attempts. Please wait 15 minutes.' });
  }

  const password = req.body && typeof req.body.password === 'string' ? req.body.password : '';
  if (!verifyAdminPassword(password)) {
    const nextRec = rec && rec.resetAt > now ? { count: rec.count + 1, resetAt: rec.resetAt } : { count: 1, resetAt: now + LOGIN_WINDOW_MS };
    loginAttempts.set(ip, nextRec);
    return res.status(401).json({ error: 'Incorrect password.' });
  }

  loginAttempts.delete(ip);
  const token = crypto.randomBytes(32).toString('hex');
  sessions.set(token, { createdAt: now, expiresAt: now + SESSION_TTL_MS });
  return res.json({ token, expiresInMs: SESSION_TTL_MS });
});

app.post('/api/admin/logout', requireAdmin, (req, res) => {
  sessions.delete(req.adminToken);
  return res.json({ ok: true });
});

app.get('/api/admin/me', requireAdmin, (_req, res) => {
  return res.json({ authenticated: true });
});

app.get('/api/admin/config', requireAdmin, (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  return res.json(readSiteConfig());
});

app.put('/api/admin/config', requireAdmin, (req, res) => {
  const normalized = normalizeSiteConfig(req.body);
  atomicWriteJson(CONFIG_PATH, normalized);
  return res.json({ ok: true, config: normalized });
});

app.post('/api/admin/reset', requireAdmin, (_req, res) => {
  if (!fs.existsSync(DEFAULT_CONFIG_PATH)) {
    return res.status(404).json({ error: 'Default config not found.' });
  }
  const defaults = JSON.parse(fs.readFileSync(DEFAULT_CONFIG_PATH, 'utf8'));
  atomicWriteJson(CONFIG_PATH, defaults);
  return res.json({ ok: true, config: defaults });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const currentPassword = req.body && typeof req.body.currentPassword === 'string' ? req.body.currentPassword : '';
  const newPassword = req.body && typeof req.body.newPassword === 'string' ? req.body.newPassword : '';
  if (!verifyAdminPassword(currentPassword)) {
    return res.status(401).json({ error: 'Current password is incorrect.' });
  }
  if (newPassword.length < 8 || newPassword.length > 128) {
    return res.status(400).json({ error: 'New password must be between 8 and 128 characters.' });
  }
  if (process.env.ADMIN_PASSWORD && process.env.ADMIN_PASSWORD.length > 0) {
    return res.status(400).json({ error: 'Password is managed by the ADMIN_PASSWORD environment variable.' });
  }
  saveAdminPasswordHash(newPassword);
  // Invalidate all other sessions so only current token stays active.
  for (const token of [...sessions.keys()]) {
    if (token !== req.adminToken) sessions.delete(token);
  }
  return res.json({ ok: true });
});

// ---- Admin Panel Page ----
app.get(['/admin', '/admin/', '/admin/index.html'], (_req, res) => {
  res.setHeader('Cache-Control', 'no-store');
  if (fs.existsSync(ADMIN_INDEX)) {
    return res.sendFile(ADMIN_INDEX);
  }
  return res.status(404).send('Admin panel not found');
});

// Load non-recursive route mappings from offline-map.json so SiteSaver sub-page
// links (e.g. /version%20html/FFX%203.5.html) resolve to their archived HTML.
const routeRedirects = new Map();
const offlineMapPath = path.join(ROOT_DIR, 'offline-map.json');
if (fs.existsSync(offlineMapPath)) {
  try {
    const rawMap = JSON.parse(fs.readFileSync(offlineMapPath, 'utf8'));
    for (const [key, target] of Object.entries(rawMap)) {
      if (
        !key.startsWith('/') ||
        key.includes('version%20html/version%20html') ||
        typeof target !== 'string' ||
        target.includes('version html/version html')
      ) {
        continue;
      }
      if (target === 'index.html' || target === 'index-qdae6f47a.html') {
        continue;
      }
      if (target.endsWith('/index.html') || (target.startsWith('_external/') && target.endsWith('.html'))) {
        const decodedKey = safeDecode(key);
        const targetPath = path.join(ROOT_DIR, target);
        if (fs.existsSync(targetPath)) {
          const encodedTarget = '/' + target.split('/').map(encodeURIComponent).join('/');
          routeRedirects.set(decodedKey, encodedTarget);
        }
      }
    }
  } catch (err) {
    console.warn('Could not load offline-map.json:', err.message);
  }
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

const BRAND_DIR = path.join(ROOT_DIR, 'assets', 'brand');
const BRAND_BANNER = path.join(
  ROOT_DIR,
  'public',
  'assets',
  'aistudio',
  'Neon_DevSohan_Aura_Gaming_Banner_e49d3cb0.png'
);

function sendOptimizedFile(fullPath, cacheControl = 'public, max-age=86400, stale-while-revalidate=604800') {
  return (_req, res, next) => {
    if (fs.existsSync(fullPath)) {
      res.setHeader('Cache-Control', cacheControl);
      return res.sendFile(fullPath);
    }
    if (fs.existsSync(BRAND_BANNER)) {
      res.setHeader('Cache-Control', cacheControl);
      return res.sendFile(BRAND_BANNER);
    }
    return next();
  };
}

// Serve tiny optimized brand images for icons, avatars, and posters (dramatically faster loads).
app.get(['/favicon.ico', '/favicon.png', '/favicon-48x48.png', '/icon-32.png'], sendOptimizedFile(path.join(BRAND_DIR, 'icon-32.png')));
app.get(['/apple-touch-icon.png', '/icon-192.png'], sendOptimizedFile(path.join(BRAND_DIR, 'icon-192.png')));
app.get('/avatar-80.jpg', sendOptimizedFile(path.join(BRAND_DIR, 'avatar-80.jpg')));
app.get(['/avatar-120.jpg', '/avatar-160.jpg', '/profile.jpg'], sendOptimizedFile(path.join(BRAND_DIR, 'avatar-160.jpg')));
app.get('/devsohanx.jpg', sendOptimizedFile(path.join(BRAND_DIR, 'poster.jpg')));
app.get('/assets/aistudio/Neon_DevSohan_Aura_Gaming_Banner_e49d3cb0.png', sendOptimizedFile(BRAND_BANNER, 'public, max-age=604800'));

const cleanEntryPaths = new Set([
  '/version html/facebook',
  '/version html/facebook/',
  '/version html/facebook/index.html',
  '/version html/instagram',
  '/version html/instagram/',
  '/version html/instagram/index.html',
  '/version html/tiktok',
  '/version html/tiktok/',
  '/version html/tiktok/index.html',
  '/version html/youtube',
  '/version html/youtube/',
  '/version html/youtube/index.html',
]);

// Serve the clean original Vite entry HTML (gzipped) for root and SPA fallback paths.
app.get(['/', '/index.html', '/index.htm', '/urlapp', '/urlapp/', '/urlapp/index.html', '/promos', '/promos.html'], (req, res) => {
  sendGzippedFile(req, res, ENTRY_FILE, 'text/html; charset=UTF-8', 'no-cache');
});

// Redirect SiteSaver-archived route aliases (e.g. /version%20html/FFX%203.5.html)
// to their directory index.html so relative "../../" asset paths resolve correctly.
app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  let decodedPath = safeDecode(req.path);

  if (cleanEntryPaths.has(decodedPath)) {
    return sendGzippedFile(req, res, ENTRY_FILE, 'text/html; charset=UTF-8', 'no-cache');
  }

  // Collapse accidentally duplicated "/version html/version html/..." crawler paths.
  while (decodedPath.includes('/version html/version html/')) {
    decodedPath = decodedPath.replace('/version html/version html/', '/version html/');
  }
  if (decodedPath !== safeDecode(req.path)) {
    const collapsedTarget = decodedPath.split('/').map(encodeURIComponent).join('/');
    return res.redirect(302, collapsedTarget);
  }

  if (routeRedirects.has(decodedPath)) {
    return res.redirect(302, routeRedirects.get(decodedPath));
  }

  if (decodedPath.startsWith('/version html/') && decodedPath.endsWith('.html')) {
    const base = decodedPath.slice(1, -5); // strip leading "/" and ".html"
    const dirIndex = path.join(ROOT_DIR, base, 'index.html');
    if (fs.existsSync(dirIndex)) {
      const encodedTarget = '/' + `${base}/index.html`.split('/').map(encodeURIComponent).join('/');
      return res.redirect(302, encodedTarget);
    }
  }

  // Fallback for missing /version html/offline-shim.js requests from sub-pages.
  if (decodedPath === '/version html/offline-shim.js') {
    return res.sendFile(path.join(ROOT_DIR, 'offline-shim.js'));
  }

  // Guard code/data asset extensions so archived HTML fallback blobs never
  // trigger "Uncaught SyntaxError: Unexpected token '<'" in the browser.
  const ext = path.extname(decodedPath).toLowerCase();
  if (ext === '.js' || ext === '.mjs' || ext === '.cjs' || ext === '.css' || ext === '.json') {
    const candidate = path.resolve(ROOT_DIR, '.' + decodedPath);
    if (candidate.startsWith(ROOT_DIR + path.sep) && fs.existsSync(candidate) && fs.statSync(candidate).isFile()) {
      const fd = fs.openSync(candidate, 'r');
      const buf = Buffer.alloc(64);
      const bytesRead = fs.readSync(fd, buf, 0, 64, 0);
      fs.closeSync(fd);
      const head = buf.slice(0, bytesRead).toString('utf8').trimStart();
      if (head.startsWith('<')) {
        if (ext === '.css') {
          return res.status(200).type('text/css; charset=UTF-8').send('/* archived placeholder */\n');
        }
        if (ext === '.json') {
          return res.status(404).type('application/json; charset=UTF-8').send('{}');
        }
        return res.status(200).type('application/javascript; charset=UTF-8').send('/* archived placeholder */\n');
      }
    }
  }

  return next();
});

// Serve compressed JS/CSS/HTML static assets with browser caching.
const MIME_BY_EXT = {
  '.js': 'application/javascript; charset=UTF-8',
  '.mjs': 'application/javascript; charset=UTF-8',
  '.css': 'text/css; charset=UTF-8',
  '.html': 'text/html; charset=UTF-8',
  '.htm': 'text/html; charset=UTF-8',
  '.json': 'application/json; charset=UTF-8',
  '.svg': 'image/svg+xml',
};

app.use((req, res, next) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return next();
  const decodedPath = safeDecode(req.path);
  const ext = path.extname(decodedPath).toLowerCase();
  if (!MIME_BY_EXT[ext]) return next();
  const candidate = path.resolve(ROOT_DIR, '.' + decodedPath);
  if (!candidate.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(candidate) || !fs.statSync(candidate).isFile()) {
    return next();
  }
  const cacheControl = decodedPath.startsWith('/assets/')
    ? 'public, max-age=86400, stale-while-revalidate=604800'
    : 'no-cache';
  if (COMPRESSIBLE_TYPES.test(MIME_BY_EXT[ext])) {
    return sendGzippedFile(req, res, candidate, MIME_BY_EXT[ext], cacheControl);
  }
  return next();
});

// Serve static assets (handles HTTP Range requests for video.mp4 automatically).
app.use(
  express.static(ROOT_DIR, {
    index: false,
    dotfiles: 'ignore',
    extensions: ['html'],
    setHeaders: (res, filePath) => {
      if (filePath.includes(`${path.sep}assets${path.sep}`)) {
        res.setHeader('Cache-Control', 'public, max-age=86400, stale-while-revalidate=604800');
      }
    },
  })
);

// SPA fallback for client-side navigation routes (do not hijack missing asset files).
app.use((req, res) => {
  const ext = path.extname(req.path).toLowerCase();
  if (ext && ext !== '.html' && ext !== '.htm') {
    if (ext === '.js' || ext === '.mjs' || ext === '.cjs') {
      return res.status(404).type('application/javascript; charset=UTF-8').end();
    }
    return res.status(404).end();
  }
  return sendGzippedFile(req, res, ENTRY_FILE, 'text/html; charset=UTF-8', 'no-cache');
});

app.listen(PORT, HOST, () => {
  console.log(`Server listening on http://${HOST}:${PORT}`);
});
