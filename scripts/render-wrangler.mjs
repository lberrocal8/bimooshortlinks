#!/usr/bin/env node
/**
 * bimooshortlinks: build the deployment config from environment variables.
 *
 * The committed wrangler.toml stays generic (empty IDs, no routes), so the
 * repository never contains account-specific values. This script reads it,
 * fills in the values below and writes wrangler.deploy.toml (git-ignored),
 * which the deploy commands use with --config.
 *
 * Variables (Cloudflare: Worker > Settings > Build > Variables and secrets,
 * or a local, git-ignored .env.deploy file):
 *
 *   D1_DATABASE_ID   required  D1 database UUID
 *   KV_NAMESPACE_ID  required  KV namespace ID (32 hex chars)
 *   KV_PREVIEW_ID    optional  KV preview namespace ID (defaults to KV_NAMESPACE_ID)
 *   ROUTES           required  comma-separated hostnames, attached as Custom Domains
 *                              e.g. go.example.com,go.example.es
 *   WORKER_NAME      optional  Worker name (defaults to the one in wrangler.toml)
 *
 * With ROUTES set, the public *.workers.dev and preview URLs are disabled,
 * so the dashboard is only reachable through your own domains (and WAF rules).
 *
 * Usage:  node scripts/render-wrangler.mjs [--check]
 *   --check  validate the variables and print the result without writing it
 *
 * Licensed under the GNU Affero General Public License Version 3 (AGPL-3.0)
 */

import { readFileSync, writeFileSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const SOURCE = join(root, 'wrangler.toml');
const TARGET = join(root, 'wrangler.deploy.toml');
const ENV_FILE = join(root, '.env.deploy');
const checkOnly = process.argv.includes('--check');

function fail(message) {
  console.error(`\n✘ render-wrangler: ${message}\n`);
  process.exit(1);
}

// Optional local file with KEY=value lines (never committed).
function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const raw of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const value = line.slice(eq + 1).trim().replace(/^(['"])(.*)\1$/, '$2');
    if (!(key in process.env)) process.env[key] = value;
  }
}

loadEnvFile(ENV_FILE);

const env = (name) => (process.env[name] ?? '').trim();

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const KV = /^[0-9a-f]{32}$/i;
const HOST = /^(?=.{1,253}$)(?!-)[a-z0-9-]{1,63}(?<!-)(\.(?!-)[a-z0-9-]{1,63}(?<!-))+$/i;
const NAME = /^[a-z0-9][a-z0-9-]{0,62}$/;

const d1Id = env('D1_DATABASE_ID');
const kvId = env('KV_NAMESPACE_ID');
const kvPreviewId = env('KV_PREVIEW_ID') || kvId;
const workerName = env('WORKER_NAME');
const routes = env('ROUTES')
  .split(',')
  .map((h) => h.trim().toLowerCase())
  .filter(Boolean);

const errors = [];
if (!UUID.test(d1Id)) errors.push('D1_DATABASE_ID is missing or is not a UUID');
if (!KV.test(kvId)) errors.push('KV_NAMESPACE_ID is missing or is not 32 hex characters');
if (!KV.test(kvPreviewId)) errors.push('KV_PREVIEW_ID is not 32 hex characters');
if (routes.length === 0) errors.push('ROUTES is empty (expected e.g. go.example.com,go.example.es)');
for (const host of routes) {
  if (!HOST.test(host)) errors.push(`ROUTES contains an invalid hostname: "${host}"`);
}
if (new Set(routes).size !== routes.length) errors.push('ROUTES contains duplicate hostnames');
if (workerName && !NAME.test(workerName)) errors.push('WORKER_NAME must be lowercase letters, digits and hyphens');
if (errors.length) fail(`invalid configuration:\n  - ${errors.join('\n  - ')}`);

let toml = readFileSync(SOURCE, 'utf8');

// Replace exactly one match or stop: if upstream changes wrangler.toml in a way
// this script does not expect, the build fails instead of deploying a bad config.
function replaceOnce(pattern, replacement, what) {
  const matches = toml.match(new RegExp(pattern.source, pattern.flags.includes('g') ? pattern.flags : pattern.flags + 'g'));
  if (!matches || matches.length !== 1) {
    fail(`expected exactly one ${what} in wrangler.toml, found ${matches ? matches.length : 0}`);
  }
  toml = toml.replace(pattern, replacement);
}

replaceOnce(/^database_id\s*=\s*"[^"]*"/m, `database_id = "${d1Id}"`, 'database_id');
replaceOnce(/^id\s*=\s*"[^"]*"/m, `id = "${kvId}"`, 'KV id');
replaceOnce(/^preview_id\s*=\s*"[^"]*"/m, `preview_id = "${kvPreviewId}"`, 'KV preview_id');
if (workerName) replaceOnce(/^name\s*=\s*"[^"]*"/m, `name = "${workerName}"`, 'name');

if (/^(routes|route|workers_dev|preview_urls)\s*=/m.test(toml)) {
  fail('wrangler.toml already defines routes/workers_dev/preview_urls; keep those out of the committed file');
}

// Top-level keys must come before the first [table] in TOML.
let firstTable = toml.search(/^\[/m);
if (firstTable === -1) fail('could not find any [section] in wrangler.toml');
// Insert above the comment block that documents the first section, not inside it.
const before = toml.slice(0, firstTable).split('\n');
before.pop(); // empty string after the last newline
while (before.length && /^\s*(#.*)?$/.test(before[before.length - 1])) before.pop();
firstTable = before.length ? before.join('\n').length + 1 : 0;
const topLevel =
  '\n# --- Added by scripts/render-wrangler.mjs (do not commit this file) ---\n' +
  'workers_dev = false\n' +
  'preview_urls = false\n' +
  'routes = [\n' +
  routes.map((h) => `  { pattern = "${h}", custom_domain = true },`).join('\n') +
  '\n]\n\n';
toml = toml.slice(0, firstTable) + topLevel + toml.slice(firstTable);

const summary =
  `D1 ${d1Id.slice(0, 8)}…, KV ${kvId.slice(0, 6)}…, ` +
  `${routes.length} custom domain(s): ${routes.join(', ')}` +
  (workerName ? `, worker "${workerName}"` : '');

if (checkOnly) {
  console.log(toml);
  console.log(`✔ render-wrangler (check only): ${summary}`);
} else {
  writeFileSync(TARGET, toml);
  console.log(`✔ render-wrangler: wrote wrangler.deploy.toml (${summary})`);
}
