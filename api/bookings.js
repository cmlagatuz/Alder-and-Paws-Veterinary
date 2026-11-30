'use strict';

const { createHash } = require('node:crypto');
const { services, team, bookingTimes } = require('../public/assets/data.js');

const keyPattern =
  /^[a-f0-9]{8}-[a-f0-9]{4}-4[a-f0-9]{3}-[89ab][a-f0-9]{3}-[a-f0-9]{12}$/;
const fieldLimits = {
  key: 36,
  name: 100,
  email: 120,
  phone: 30,
  petName: 80,
  animal: 5,
  breed: 80,
  age: 40,
  gender: 7,
  service: 32,
  date: 10,
  time: 5,
  vet: 32,
  reason: 700,
  notes: 1000,
  website: 100
};
const optional = new Set(['vet', 'notes', 'website']);
const serviceIds = new Set(
  services.map((service) => service.id).filter((id) => id !== 'emergency')
);
const vetIds = new Set(team.map((vet) => vet.id));
let tokenCache;
let signingIn;

function validate(input) {
  if (
    !input ||
    typeof input !== 'object' ||
    Array.isArray(input) ||
    Object.keys(input).some((key) => !Object.hasOwn(fieldLimits, key))
  )
    return null;

  const data = {};
  for (const [key, limit] of Object.entries(fieldLimits)) {
    const value = input[key] ?? '';
    if (
      typeof value !== 'string' ||
      value.length > limit ||
      /[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/.test(value)
    )
      return null;
    data[key] = value.trim();
    if (!data[key] && !optional.has(key)) return null;
  }

  const digits = data.phone.replace(/\D/g, '');
  if (
    !keyPattern.test(data.key) ||
    data.website ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email) ||
    !/^[+0-9 ()-]+$/.test(data.phone) ||
    digits.length < 7 ||
    digits.length > 16 ||
    !['Dog', 'Cat', 'Other'].includes(data.animal) ||
    !['Female', 'Male', 'Unknown'].includes(data.gender) ||
    !serviceIds.has(data.service) ||
    (data.vet && !vetIds.has(data.vet))
  )
    return null;
  return data;
}

function config() {
  const {
    FIREBASE_DATABASE_URL,
    FIREBASE_WEB_API_KEY,
    FIREBASE_BOOKING_EMAIL,
    FIREBASE_BOOKING_PASSWORD
  } = process.env;
  if (
    !FIREBASE_DATABASE_URL ||
    !FIREBASE_WEB_API_KEY ||
    !FIREBASE_BOOKING_EMAIL ||
    !FIREBASE_BOOKING_PASSWORD
  )
    return null;
  const database = new URL(FIREBASE_DATABASE_URL);
  if (
    database.protocol !== 'https:' ||
    database.port ||
    database.username ||
    database.password ||
    database.pathname !== '/' ||
    database.search ||
    database.hash ||
    !/^[a-z0-9-]+(?:\.[a-z0-9-]+)?\.(firebaseio\.com|firebasedatabase\.app)$/.test(
      database.hostname
    )
  )
    return null;
  return {
    root: database.origin,
    key: FIREBASE_WEB_API_KEY,
    email: FIREBASE_BOOKING_EMAIL,
    password: FIREBASE_BOOKING_PASSWORD
  };
}

async function idToken(settings) {
  if (tokenCache && tokenCache.until > Date.now()) return tokenCache.value;
  if (!signingIn) {
    signingIn = (async () => {
      const login = await fetch(
        'https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=' +
          encodeURIComponent(settings.key),
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            email: settings.email,
            password: settings.password,
            returnSecureToken: true
          }),
          signal: AbortSignal.timeout(5000)
        }
      );
      if (!login.ok) throw new Error('Firebase authentication rejected');
      const session = await login.json();
      if (!session.idToken || !Number(session.expiresIn))
        throw new Error('Firebase token missing');
      tokenCache = {
        value: session.idToken,
        until: Date.now() + (Number(session.expiresIn) - 120) * 1000
      };
      return tokenCache.value;
    })().finally(() => {
      signingIn = null;
    });
  }
  return signingIn;
}

async function store(settings, data) {
  const { key, website, ...details } = data;
  const reference = 'AP-' + key.toUpperCase();
  const fingerprint = createHash('sha256')
    .update(JSON.stringify(details))
    .digest('hex');
  const record = {
    ...details,
    fingerprint,
    status: 'pending',
    createdAt: { '.sv': 'timestamp' }
  };
  const url = new URL('/appointments/' + key + '.json', settings.root);
  url.searchParams.set('auth', await idToken(settings));

  const read = async () => {
    const response = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!response.ok) throw new Error('Firebase receipt unavailable');
    const existing = await response.json();
    if (!existing) return null;
    return existing.fingerprint === fingerprint
      ? { status: 200, reference }
      : { status: 409 };
  };

  if (!bookingTimes(data.date).includes(data.time)) {
    return (await read()) || { status: 422 };
  }

  const created = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'If-Match': 'null_etag' },
    body: JSON.stringify(record),
    signal: AbortSignal.timeout(8000)
  });
  if (created.ok) return { status: 201, reference };
  if (created.status === 412) {
    const existing = await created.json();
    if (existing?.fingerprint === fingerprint)
      return { status: 200, reference };
    if (existing?.fingerprint) return { status: 409 };
  }
  // Firebase may reject updates at the rules layer before evaluating the ETag.
  if (
    created.status === 401 ||
    created.status === 403 ||
    created.status === 412
  ) {
    const existing = await read();
    if (existing) return existing;
  }
  throw new Error('Firebase did not acknowledge the write');
}

module.exports = async function bookings(req, res) {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res
      .status(405)
      .json({ message: 'Use POST to submit an appointment request.' });
  }
  if (req.headers['sec-fetch-site'] === 'cross-site') {
    return res
      .status(403)
      .json({ message: 'Open the clinic website to make a request.' });
  }
  if (
    req.headers['content-type']?.split(';')[0].trim() !== 'application/json'
  ) {
    return res
      .status(415)
      .json({ message: 'Submit the appointment form as JSON.' });
  }
  const message =
    'Online booking is temporarily unavailable. Please try again or contact the clinic.';
  try {
    let body = req.body;
    if (typeof body === 'string') {
      if (Buffer.byteLength(body) > 18000)
        return res.status(413).json({ message: 'This request is too large.' });
      try {
        body = JSON.parse(body);
      } catch {
        body = null;
      }
    }
    const data = validate(body);
    if (!data)
      return res
        .status(400)
        .json({
          message:
            'Check the appointment details and complete all required fields.'
        });
    const settings = config();
    if (!settings) return res.status(503).json({ message });
    const result = await store(settings, data);
    if (result.reference)
      return res
        .status(result.status)
        .json({ reference: result.reference, status: 'pending' });
    if (result.status === 422)
      return res
        .status(422)
        .json({
          message:
            'That date or time has passed or falls outside clinic hours. Edit your request and choose a new time.'
        });
    return res
      .status(409)
      .json({
        message:
          'This request reference already exists. Return to the form and review your details.'
      });
  } catch {
    console.error('Appointment storage unavailable');
    return res.status(503).json({ message });
  }
};
