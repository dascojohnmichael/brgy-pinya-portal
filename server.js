'use strict';

const fs = require('fs');
const express = require('express');
const path = require('path');
const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { DEFAULTS } = require('./barangay-pinya-portal/lib/seed');

const PORT = process.env.PORT || 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'database.json');
const DB_VERSION = 2;

const SESSION_COOKIE = 'pinya_sid';
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const MIN_PASSWORD_LENGTH = 6;
const MAX_ITEMS = 2000;

// What each collection must contain. Admins may replace a whole collection at once.
const COLLECTIONS = {
  residents: { required: ['id', 'fullName'], dates: ['birthdate'] },
  announcements: { required: ['id', 'title'] },
  facilities: { required: ['id', 'name'] },
  equipment: { required: ['id', 'name'] },
  resolutions: { required: ['id', 'title'] },
  certHistory: { required: ['id'] },
  appointments: { required: ['id', 'residentName'] }
};

// ---------- Small helpers ----------
const text = (value, max = 200) => String(value ?? '').trim().slice(0, max);
const isISODate = value => /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value));
const todayISO = () => new Date().toISOString().slice(0, 10);
const digitsOnly = value => String(value ?? '').replace(/\D/g, '');
const newId = prefix => `${prefix}-${Date.now()}-${crypto.randomBytes(2).toString('hex')}`;
const sameName = (a, b) => text(a, 120).toLowerCase() === text(b, 120).toLowerCase();

function calculateAge(birthdate) {
  if (!isISODate(birthdate)) return null;
  const [year, month, day] = birthdate.split('-').map(Number);
  const now = new Date();
  let age = now.getFullYear() - year;
  if (now.getMonth() + 1 < month || (now.getMonth() + 1 === month && now.getDate() < day)) age--;
  return Math.max(age, 0);
}

// Validates and cleans a list of records sent by the admin page.
function cleanCollection(key, items) {
  const rule = COLLECTIONS[key];
  if (!Array.isArray(items) || items.length > MAX_ITEMS) return { error: 'Invalid list.' };

  const seen = new Set();
  const cleaned = [];
  for (const raw of items) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return { error: 'Invalid record.' };
    const record = {};
    for (const [field, value] of Object.entries(raw)) {
      if (value === null || ['string', 'number', 'boolean'].includes(typeof value)) {
        record[field] = typeof value === 'string' ? value.slice(0, 2000) : value;
      }
    }
    if (rule.required.some(field => !String(record[field] ?? '').trim())) {
      return { error: `Each record needs: ${rule.required.join(', ')}.` };
    }
    if ((rule.dates || []).some(field => record[field] && !isISODate(String(record[field])))) {
      return { error: 'Invalid date in record.' };
    }
    if (seen.has(record.id)) return { error: 'Duplicate record id.' };
    seen.add(record.id);
    cleaned.push(record);
  }
  return { items: cleaned };
}

// ---------- Database (JSON file, loaded once, written atomically) ----------
let db;

function saveDB() {
  const tmp = `${DB_FILE}.tmp`;
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), 'utf-8');
  fs.renameSync(tmp, DB_FILE);
}

function createAdmin() {
  const password = process.env.ADMIN_PASSWORD || crypto.randomBytes(6).toString('base64url');
  if (!process.env.ADMIN_PASSWORD) {
    console.log(`\n*** FIRST RUN — admin login: admin / password123 (change it in the Admin Portal) ***\n`);
  }
  return {
    username: 'admin',
    passwordHash: bcrypt.hashSync(password, 10),
    fullName: 'Hon. Reymon V. Samonte / Brgy. Secretary',
    updatedAt: new Date().toISOString()
  };
}

function loadDB() {
  fs.mkdirSync(DATA_DIR, { recursive: true });

  let existing = null;
  try {
    existing = JSON.parse(fs.readFileSync(DB_FILE, 'utf-8'));
  } catch {
    existing = null;
  }

  let admin = existing?.admin;
  if (admin && !admin.passwordHash && typeof admin.password === 'string') {
    admin.passwordHash = bcrypt.hashSync(admin.password, 10); // migrate plain-text passwords
  }
  if (admin) delete admin.password;
  if (!admin?.passwordHash) admin = createAdmin();

  // Older database files used a different layout; start from the current starter data and keep the admin login.
  db = existing?.version === DB_VERSION
    ? { ...existing, admin }
    : { version: DB_VERSION, admin, ...structuredClone(DEFAULTS) };

  Object.keys(COLLECTIONS).forEach(key => { if (!Array.isArray(db[key])) db[key] = []; });
  saveDB();
}

// ---------- Sessions (in memory, httpOnly cookie) ----------
const sessions = new Map();

function readCookie(header, name) {
  const match = (header || '').split(';').map(part => part.trim()).find(part => part.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

function sessionMiddleware(req, res, next) {
  const sid = readCookie(req.headers.cookie, SESSION_COOKIE);
  const session = sid && sessions.get(sid);
  if (session && session.expires > Date.now()) {
    session.expires = Date.now() + SESSION_TTL_MS;
    req.sid = sid;
    req.session = session;
  } else {
    if (sid) sessions.delete(sid);
    req.session = null;
  }
  next();
}

function startSession(res, data) {
  const sid = crypto.randomBytes(32).toString('hex');
  sessions.set(sid, { ...data, expires: Date.now() + SESSION_TTL_MS });
  res.cookie(SESSION_COOKIE, sid, {
    httpOnly: true,
    sameSite: 'strict',
    secure: process.env.NODE_ENV === 'production',
    maxAge: SESSION_TTL_MS
  });
}

function endSession(req, res) {
  if (req.sid) sessions.delete(req.sid);
  res.clearCookie(SESSION_COOKIE);
}

setInterval(() => {
  const now = Date.now();
  sessions.forEach((session, sid) => { if (session.expires <= now) sessions.delete(sid); });
}, 10 * 60 * 1000).unref();

const isAdmin = req => req.session?.role === 'admin';

function requireAdmin(req, res, next) {
  if (!isAdmin(req)) return res.status(401).json({ success: false, message: 'Admin sign-in required.' });
  next();
}

// ---------- Rate limiting (per IP, in memory) ----------
function rateLimit({ windowMs, max, message }) {
  const hits = new Map();
  setInterval(() => hits.clear(), windowMs).unref();
  return (req, res, next) => {
    const count = (hits.get(req.ip) || 0) + 1;
    hits.set(req.ip, count);
    if (count > max) return res.status(429).json({ success: false, message });
    next();
  };
}

const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 10, message: 'Too many sign-in attempts. Try again in 15 minutes.' });
const publicWriteLimiter = rateLimit({ windowMs: 60 * 60 * 1000, max: 30, message: 'Too many requests. Please try again later.' });

// ---------- What each kind of visitor may see ----------
function adminView() {
  return Object.fromEntries(Object.keys(COLLECTIONS).map(key => [key, db[key]]));
}

// Public visitors never receive birthdates, contact numbers, Barangay IDs or family records.
function publicView() {
  return {
    residents: db.residents.map(r => ({
      id: r.id,
      fullName: r.fullName,
      address: r.address,
      civilStatus: r.civilStatus,
      gender: r.gender,
      age: calculateAge(r.birthdate)
    })),
    announcements: db.announcements,
    facilities: db.facilities,
    equipment: db.equipment,
    certHistory: [],
    resolutions: [],
    appointments: db.appointments.map(({ id, item, qty, date, status }) => ({ id, item, qty, date, status }))
  };
}

// ---------- App ----------
const app = express();
app.disable('x-powered-by');
app.set('trust proxy', 'loopback');
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'same-origin');
  next();
});
app.use(express.json({ limit: '2mb' }));
app.use(sessionMiddleware);
app.use(express.static(path.join(__dirname, 'public'), { dotfiles: 'ignore' }));

// ----- Authentication -----
app.post('/api/admin/login', loginLimiter, (req, res) => {
  const username = text(req.body.username, 60).toLowerCase();
  const password = String(req.body.password ?? '');
  const admin = db.admin;

  if (username !== String(admin.username).toLowerCase() || !bcrypt.compareSync(password, admin.passwordHash)) {
    return res.status(401).json({ success: false, message: 'Invalid admin username or password.' });
  }
  startSession(res, { role: 'admin' });
  res.json({ success: true, message: 'Signed in successfully.' });
});

app.post('/api/admin/change-password', requireAdmin, (req, res) => {
  const currentPassword = String(req.body.currentPassword ?? '');
  const newPassword = String(req.body.newPassword ?? '');

  if (!bcrypt.compareSync(currentPassword, db.admin.passwordHash)) {
    return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
  }
  if (newPassword.length < MIN_PASSWORD_LENGTH) {
    return res.status(400).json({ success: false, message: `New password must be at least ${MIN_PASSWORD_LENGTH} characters.` });
  }
  db.admin.passwordHash = bcrypt.hashSync(newPassword, 10);
  db.admin.updatedAt = new Date().toISOString();
  saveDB();
  res.json({ success: true, message: 'Admin password updated.' });
});

// Residents sign in with Barangay ID (or full name / contact number) plus birthdate (YYYY-MM-DD).
app.post('/api/resident/login', loginLimiter, (req, res) => {
  const identifier = text(req.body.identifier, 120).toLowerCase();
  const birthdate = text(req.body.secret, 10);

  if (!identifier || !birthdate) {
    return res.status(400).json({ success: false, message: 'Enter your Resident ID and birthdate (YYYY-MM-DD).' });
  }

  const inputDigits = digitsOnly(identifier);
  const resident = db.residents.find(r =>
    [r.barangayId, r.id, r.fullName].some(value => String(value ?? '').trim().toLowerCase() === identifier) ||
    (inputDigits.length >= 7 && digitsOnly(r.contact) === inputDigits)
  );

  if (!resident || resident.birthdate !== birthdate) {
    return res.status(401).json({ success: false, message: 'Incorrect Resident ID or birthdate.' });
  }

  startSession(res, { role: 'resident', residentId: resident.id });
  res.json({
    success: true,
    role: 'resident',
    resident,
    bookings: db.appointments.filter(a => sameName(a.residentName, resident.fullName)),
    certificates: db.certHistory.filter(c => sameName(c.residentName, resident.fullName))
  });
});

// Lets the page restore a resident's view after a reload without keeping their details in the browser.
app.get('/api/resident/me', (req, res) => {
  if (req.session?.role !== 'resident') return res.json({ success: false, message: 'Not signed in as a resident.' });
  const resident = db.residents.find(r => r.id === req.session.residentId);
  if (!resident) {
    endSession(req, res);
    return res.status(401).json({ success: false, message: 'Resident record no longer exists.' });
  }
  res.json({
    success: true,
    role: 'resident',
    resident,
    bookings: db.appointments.filter(a => sameName(a.residentName, resident.fullName)),
    certificates: db.certHistory.filter(c => sameName(c.residentName, resident.fullName))
  });
});

app.post(['/api/logout', '/api/admin/logout', '/api/resident/logout'], (req, res) => {
  endSession(req, res);
  res.json({ success: true });
});

app.get('/api/session', (req, res) => {
  res.json({ role: req.session?.role || null });
});

// ----- Data -----
app.get('/api/data', (req, res) => {
  res.json(isAdmin(req) ? adminView() : publicView());
});

app.put('/api/collections/:key', requireAdmin, (req, res) => {
  const { key } = req.params;
  if (!Object.hasOwn(COLLECTIONS, key)) return res.status(404).json({ success: false, message: 'Unknown collection.' });

  const { items, error } = cleanCollection(key, req.body.items);
  if (error) return res.status(400).json({ success: false, message: error });

  db[key] = items;
  saveDB();
  res.json({ success: true });
});

// ----- Actions (anyone may request a booking; only admins may issue certificates) -----
app.post('/api/appointments', publicWriteLimiter, (req, res) => {
  const residentName = text(req.body.residentName, 120);
  const item = text(req.body.item, 200);
  const date = text(req.body.date, 10);
  const qty = Math.min(Math.max(parseInt(req.body.qty, 10) || 1, 1), 1000);

  if (!residentName || !item || !isISODate(date)) {
    return res.status(400).json({ success: false, message: 'Name, facility/equipment, and a valid date are required.' });
  }
  if (date < todayISO()) {
    return res.status(400).json({ success: false, message: 'Please choose today or a future date.' });
  }

  const appointment = {
    id: newId('app'),
    residentName,
    item,
    qty,
    date,
    purpose: text(req.body.purpose, 300) || 'Community / Personal Event',
    status: 'Pending'
  };
  db.appointments.unshift(appointment);
  saveDB();
  res.json({ success: true, appointment: isAdmin(req) ? appointment : { ...appointment, residentName: undefined, purpose: undefined } });
});

// Admin changes one booking's status without resending (and possibly overwriting) the whole list.
app.put('/api/appointments/:id/status', requireAdmin, (req, res) => {
  const status = text(req.body.status, 20);
  if (!['Pending', 'Approved', 'Returned'].includes(status)) {
    return res.status(400).json({ success: false, message: 'Invalid status.' });
  }
  const appointment = db.appointments.find(a => a.id === req.params.id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found.' });
  appointment.status = status;
  saveDB();
  res.json({ success: true });
});

// Preparing and printing official documents is for signed-in administrators only.
app.post('/api/certificates', requireAdmin, (req, res) => {
  const docType = text(req.body.docType, 80);
  const residentName = text(req.body.residentName, 120);
  if (!docType || !residentName) {
    return res.status(400).json({ success: false, message: 'Document type and name are required.' });
  }

  const record = {
    id: newId('cert'),
    controlNo: text(req.body.controlNo, 60) || `BP-2026-${Date.now().toString().slice(-4)}`,
    residentName,
    docType,
    purpose: text(req.body.purpose, 200) || 'Official Requirement',
    paperSize: text(req.body.paperSize, 10) || 'A4',
    dateIssued: isISODate(text(req.body.dateIssued, 10)) ? text(req.body.dateIssued, 10) : todayISO(),
    issuedBy: 'Admin Official'
  };
  db.certHistory.unshift(record);
  saveDB();
  res.json({ success: true, record });
});

// ----- Fallbacks -----
app.use('/api', (req, res) => {
  res.status(404).json({ success: false, message: 'Not found.' });
});

app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') return res.status(400).json({ success: false, message: 'Invalid JSON.' });
  if (err.type === 'entity.too.large') return res.status(413).json({ success: false, message: 'Request too large.' });
  console.error(err);
  res.status(500).json({ success: false, message: 'Server error.' });
});

if (require.main === module) {
  loadDB();
  app.listen(PORT, () => {
    console.log(`Barangay Pinya Portal running at http://localhost:${PORT}`);
  });
}

module.exports = { app, loadDB };
