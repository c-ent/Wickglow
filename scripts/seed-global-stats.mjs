#!/usr/bin/env node
/**
 * One-time seed script to initialize Firestore `stats/global` from existing
 * `users/{uid}/records/s_*` session documents.
 *
 * Uses only Node 22 built-ins (no npm dependencies).
 *
 * Usage:
 *   node scripts/seed-global-stats.mjs --service-account path/to/sa.json --dry-run
 *   FIREBASE_SERVICE_ACCOUNT='{"project_id":...}' node scripts/seed-global-stats.mjs
 */

import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';

const FIRESTORE_SCOPE = 'https://www.googleapis.com/auth/datastore';
const DEFAULT_TOKEN_URI = 'https://oauth2.googleapis.com/token';

function parseArgs(argv) {
  let dryRun = false;
  let serviceAccountArg = null;
  let help = false;

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg === '--dry-run') {
      dryRun = true;
    } else if (arg === '--help' || arg === '-h') {
      help = true;
    } else if (arg === '--service-account') {
      const next = argv[i + 1];
      if (!next || next.startsWith('--')) {
        throw new Error('Missing value for --service-account');
      }
      serviceAccountArg = next;
      i += 1;
    } else if (arg.startsWith('--service-account=')) {
      serviceAccountArg = arg.slice('--service-account='.length);
      if (!serviceAccountArg) {
        throw new Error('Missing value for --service-account=');
      }
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }

  return { dryRun, serviceAccountArg, help };
}

function loadServiceAccount(serviceAccountArg) {
  const raw = serviceAccountArg ?? process.env.FIREBASE_SERVICE_ACCOUNT;
  if (!raw || !raw.trim()) {
    throw new Error(
      'Missing Firebase service account. Pass --service-account <path> or set FIREBASE_SERVICE_ACCOUNT (JSON or file path).'
    );
  }

  const trimmed = raw.trim();
  let jsonText;
  if (trimmed.startsWith('{')) {
    jsonText = trimmed;
  } else {
    const resolvedPath = path.resolve(trimmed);
    jsonText = fs.readFileSync(resolvedPath, 'utf8');
  }

  const parsed = JSON.parse(jsonText);
  if (!parsed.project_id || !parsed.client_email || !parsed.private_key) {
    throw new Error('Service account JSON must include project_id, client_email, and private_key.');
  }
  return parsed;
}

function base64UrlEncode(input) {
  return Buffer.from(input).toString('base64url');
}

async function mintAccessToken(serviceAccount) {
  const tokenUri = serviceAccount.token_uri || DEFAULT_TOKEN_URI;
  const nowSec = Math.floor(Date.now() / 1000);

  const header = base64UrlEncode(JSON.stringify({ alg: 'RS256', typ: 'JWT' }));
  const payload = base64UrlEncode(
    JSON.stringify({
      iss: serviceAccount.client_email,
      scope: FIRESTORE_SCOPE,
      aud: tokenUri,
      iat: nowSec,
      exp: nowSec + 3600,
    })
  );

  const signingInput = `${header}.${payload}`;
  const signer = crypto.createSign('RSA-SHA256');
  signer.update(signingInput);
  signer.end();
  const signature = signer.sign(serviceAccount.private_key).toString('base64url');
  const assertion = `${signingInput}.${signature}`;

  const body = new URLSearchParams({
    grant_type: 'urn:ietf:params:oauth:grant-type:jwt-bearer',
    assertion,
  });

  const res = await fetch(tokenUri, {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: body.toString(),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to mint OAuth2 access token (${res.status}): ${text}`);
  }

  const data = await res.json();
  if (!data.access_token) {
    throw new Error('OAuth2 token response did not include access_token.');
  }
  return data.access_token;
}

async function queryAllSessionTotals(projectId, accessToken) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents:runQuery`;
  const res = await fetch(url, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: 'records', allDescendants: true }],
        select: {
          fields: [{ fieldPath: 'kind' }, { fieldPath: 'minutes' }],
        },
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore runQuery failed (${res.status}): ${text}`);
  }

  const rows = await res.json();
  if (!Array.isArray(rows)) {
    throw new Error('Unexpected Firestore runQuery response format.');
  }

  let totalMinutes = 0;
  let totalSessions = 0;
  let scannedRecords = 0;

  for (const row of rows) {
    const doc = row?.document;
    if (!doc?.name || !doc?.fields) continue;
    scannedRecords += 1;

    const docId = doc.name.split('/').pop();
    if (!docId || !docId.startsWith('s_')) continue;

    if (doc.fields.kind?.stringValue !== 's') continue;

    const rawMinutes = doc.fields.minutes?.integerValue;
    if (rawMinutes === undefined || rawMinutes === null) continue;

    const minutes = Number(rawMinutes);
    if (!Number.isInteger(minutes) || minutes < 0) continue;

    totalMinutes += minutes;
    totalSessions += 1;
  }

  return { totalMinutes, totalSessions, scannedRecords };
}

async function writeGlobalStats(projectId, accessToken, { totalMinutes, totalSessions }) {
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(projectId)}/databases/(default)/documents/stats/global`;
  const res = await fetch(url, {
    method: 'PATCH',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      fields: {
        totalMinutes: { integerValue: String(totalMinutes) },
        totalSessions: { integerValue: String(totalSessions) },
      },
    }),
  });

  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Failed to write stats/global (${res.status}): ${text}`);
  }

  return res.json();
}

async function main() {
  const { dryRun, serviceAccountArg, help } = parseArgs(process.argv.slice(2));
  if (help) {
    console.log(
      'Usage: node scripts/seed-global-stats.mjs [--service-account <path>] [--dry-run]\n' +
        'Reads FIREBASE_SERVICE_ACCOUNT (JSON or file path) if --service-account is omitted.'
    );
    return;
  }

  const serviceAccount = loadServiceAccount(serviceAccountArg);
  const accessToken = await mintAccessToken(serviceAccount);
  const { totalMinutes, totalSessions, scannedRecords } = await queryAllSessionTotals(
    serviceAccount.project_id,
    accessToken
  );

  console.log(
    `Scanned ${scannedRecords} record(s): totalSessions=${totalSessions}, totalMinutes=${totalMinutes}`
  );

  if (dryRun) {
    console.log('Dry run enabled; skipping write to stats/global.');
    return;
  }

  await writeGlobalStats(serviceAccount.project_id, accessToken, { totalMinutes, totalSessions });
  console.log(`Updated projects/${serviceAccount.project_id}/databases/(default)/documents/stats/global.`);
}

main().catch((err) => {
  console.error(err instanceof Error ? err.message : err);
  process.exitCode = 1;
});
