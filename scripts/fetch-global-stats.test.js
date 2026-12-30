/* global describe, it, expect, beforeEach, afterEach, __dirname */
// Runs a copy of the script in a temp folder, with Google's two endpoints
// faked, and checks when it writes the snapshot the landing page reads.
const { spawnSync } = require('child_process');
const crypto = require('crypto');
const fs = require('fs');
const os = require('os');
const path = require('path');

const { privateKey } = crypto.generateKeyPairSync('rsa', {
  modulusLength: 2048,
  privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  publicKeyEncoding: { type: 'spki', format: 'pem' },
});
const SAVED = '{"totalMinutes":100,"totalSessions":4,"updatedAt":"2026-12-01T00:00:00.000Z"}\n';

let root;
let output;

beforeEach(() => {
  root = fs.mkdtempSync(path.join(os.tmpdir(), 'global-stats-'));
  output = path.join(root, 'components', 'landing', 'global-stats.json');
  fs.mkdirSync(path.dirname(output), { recursive: true });
  fs.mkdirSync(path.join(root, 'scripts'));
  fs.copyFileSync(path.join(__dirname, 'fetch-global-stats.mjs'), path.join(root, 'scripts', 'fetch-global-stats.mjs'));
});

afterEach(() => {
  fs.rmSync(root, { recursive: true, force: true });
});

function run(totalMinutes, totalSessions, status = 200) {
  const doc = { fields: { totalMinutes: { integerValue: `${totalMinutes}` }, totalSessions: { integerValue: `${totalSessions}` } } };
  const mock = `globalThis.fetch = async (url) => url.includes('oauth2')
    ? Response.json({ access_token: 'test' })
    : Response.json(${JSON.stringify(doc)}, { status: ${status} });`;
  return spawnSync(process.execPath, [
    '--import', `data:text/javascript,${encodeURIComponent(mock)}`,
    path.join(root, 'scripts', 'fetch-global-stats.mjs'),
  ], {
    encoding: 'utf8',
    env: { ...process.env, FIREBASE_SERVICE_ACCOUNT: JSON.stringify({ project_id: 'demo', client_email: 'a@b.c', private_key: privateKey }) },
  }).status;
}

const written = () => JSON.parse(fs.readFileSync(output, 'utf8'));

describe('fetch-global-stats', () => {
  it('leaves the file untouched when both totals are the same', () => {
    fs.writeFileSync(output, SAVED);
    expect(run(100, 4)).toBe(0);
    expect(fs.readFileSync(output, 'utf8')).toBe(SAVED);
  });

  it('writes when either total changes', () => {
    fs.writeFileSync(output, SAVED);
    expect(run(125, 4)).toBe(0);
    expect(written().totalMinutes).toBe(125);
    expect(run(125, 5)).toBe(0);
    expect(written().totalSessions).toBe(5);
  });

  it('writes when the saved file is missing or broken', () => {
    expect(run(100, 4)).toBe(0);
    expect(written().totalSessions).toBe(4);
    fs.writeFileSync(output, '{"totalMin');
    expect(run(100, 4)).toBe(0);
    expect(written().totalSessions).toBe(4);
  });

  it('fails and keeps the file when Firestore answers with an error', () => {
    fs.writeFileSync(output, SAVED);
    expect(run(0, 0, 429)).toBe(1);
    expect(fs.readFileSync(output, 'utf8')).toBe(SAVED);
  });
});
