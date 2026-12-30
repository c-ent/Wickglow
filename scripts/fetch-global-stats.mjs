import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FIRESTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';
const TOKEN_URL = 'https://oauth2.googleapis.com/token';
const OUTPUT_PATH = path.resolve(
  import.meta.dirname,
  '..',
  'components',
  'landing',
  'global-stats.json'
);

/**
 * Load the Firebase service account JSON from an environment variable
 * containing either raw JSON or a path to a JSON file.
 */
function loadServiceAccount() {
  const raw = process.env.FIREBASE_SERVICE_ACCOUNT?.trim();
  if (!raw) {
    throw new Error('FIREBASE_SERVICE_ACCOUNT environment variable is required.');
  }

  let jsonText = raw;
  if (!raw.startsWith('{')) {
    if (!fs.existsSync(raw)) {
      throw new Error(`FIREBASE_SERVICE_ACCOUNT file not found: ${raw}`);
    }
    jsonText = fs.readFileSync(raw, 'utf8');
  }

  const parsed = JSON.parse(jsonText);
  if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
    throw new Error(
      'Service account JSON must include project_id, client_email, and private_key.'
    );
  }
  return parsed;
}

/**
 * Create a signed RS256 JWT and exchange it for a Google OAuth2 access token.
 */
async function getAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: 'RS256', typ: 'JWT' }),
    'utf8'
  ).toString('base64url');
  const payload = Buffer.from(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: FIRESTORE_SCOPE,
      aud: TOKEN_URL,
      iat: now,
      exp: now + 3600,
    }),
    'utf8'
  ).toString('base64url');

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  const signature = signer.sign(serviceAccount.private_key, 'base64url');
  const assertion = `${signingInput}.${signature}`;

  const response = await fetch(TOKEN_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
      assertion,
    }).toString(),
  });

  if (!response.ok) {
    const body = await response.text();
    throw new Error(`OAuth2 token request failed (${response.status}): ${body}`);
  }

  const data = await response.json();
  if (!data.access_token) {
    throw new Error('OAuth2 token response did not include access_token.');
  }
  return data.access_token;
}

/**
 * Parse a Firestore REST API numeric field (integerValue or doubleValue).
 */
function parseFirestoreNumber(field) {
  if (!field || typeof field !== 'object') return 0;
  if (field.integerValue !== undefined) {
    const n = Number(field.integerValue);
    return Number.isFinite(n) ? n : 0;
  }
  if (field.doubleValue !== undefined) {
    const n = Number(field.doubleValue);
    return Number.isFinite(n) ? n : 0;
  }
  return 0;
}

/**
 * The snapshot saved by the last run, or null when it is missing or unreadable.
 */
function readSavedSnapshot() {
  try {
    return JSON.parse(fs.readFileSync(OUTPUT_PATH, 'utf8'));
  } catch {
    return null;
  }
}

async function main() {
  const serviceAccount = loadServiceAccount();
  const accessToken = await getAccessToken(serviceAccount);

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    serviceAccount.project_id
  )}/databases/(default)/documents/stats/global`;

  const response = await fetch(url, {
    headers: { Authorization: `Bearer ${accessToken}` },
  });

  let totalMinutes = 0;
  let totalSessions = 0;

  if (response.status === 404) {
    console.log('Firestore document stats/global not found; defaulting to 0.');
  } else if (!response.ok) {
    const body = await response.text();
    throw new Error(`Firestore request failed (${response.status}): ${body}`);
  } else {
    const doc = await response.json();
    totalMinutes = parseFirestoreNumber(doc.fields?.totalMinutes);
    totalSessions = parseFirestoreNumber(doc.fields?.totalSessions);
  }

  // A new `updatedAt` alone would give the daily workflow a commit and a deploy.
  const saved = readSavedSnapshot();
  if (saved?.totalMinutes === totalMinutes && saved?.totalSessions === totalSessions) {
    console.log('Totals unchanged; nothing written.');
    return;
  }

  const snapshot = {
    totalMinutes,
    totalSessions,
    updatedAt: new Date().toISOString(),
  };

  fs.mkdirSync(path.dirname(OUTPUT_PATH), { recursive: true });
  fs.writeFileSync(OUTPUT_PATH, `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8');
  console.log(`Wrote ${OUTPUT_PATH}:`, snapshot);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
