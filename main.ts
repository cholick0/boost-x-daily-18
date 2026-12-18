// Boost X entry validator for make.fun (Node 22, standard library only, no network).
// Reads POSTS.json from MAKEFUN_BOT_DIR (default /bot), validates the handed-in
// X post addresses, and writes a canonical POSTS.json plus a deterministic
// report.json into MAKEFUN_OUTPUT_DIR (default /output).
// The output folder itself is never removed: it may be a mounted volume.

import { mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const MAX_POSTS = 4;

function fail(message: string): never {
  console.error(`boost-x-daily-18: ${message}`);
  process.exit(1);
}

let raw: string;
try {
  raw = readFileSync(join(BOT_DIR, 'POSTS.json'), 'utf8');
} catch (err) {
  fail(`cannot read POSTS.json from ${BOT_DIR}: ${(err as Error).message}`);
}

let parsed: unknown;
try {
  parsed = JSON.parse(raw!);
} catch {
  fail('POSTS.json is not valid JSON');
}

if (typeof parsed !== 'object' || parsed === null || !Array.isArray((parsed as { posts?: unknown }).posts)) {
  fail('POSTS.json must be an object with a "posts" array');
}

const posts = (parsed as { posts: unknown[] }).posts;
if (posts.length > MAX_POSTS) fail(`at most ${MAX_POSTS} posts allowed, got ${posts.length}`);

// Each entry must be an X status address; twitter.com is accepted and
// canonicalised to x.com, query strings and trailing slashes are dropped.
const STATUS_RE = /^https:\/\/(?:x\.com|twitter\.com)\/([A-Za-z0-9_]{1,15})\/status\/(\d+)\/?(?:\?\S*)?$/;

interface Entry { account: string; id: string; url: string }
const entries: Entry[] = [];
const seenIds = new Set<string>();

for (const item of posts) {
  if (typeof item !== 'string') fail('every post must be a string URL');
  const match = STATUS_RE.exec(item.trim());
  if (!match) fail(`not an X status URL: ${item}`);
  const account = match[1].toLowerCase();
  const id = match[2];
  if (account === 'makefunai') fail('posts must come from the entrant, not @makefunai');
  if (seenIds.has(id)) fail(`duplicate post id: ${id}`);
  seenIds.add(id);
  entries.push({ account, id, url: `https://x.com/${account}/status/${id}` });
}

// All posts come from one public account.
const accounts = new Set(entries.map((e) => e.account));
if (accounts.size > 1) fail(`posts span ${accounts.size} accounts, expected one`);
const account = entries.length > 0 ? entries[0].account : null;

// Prepare the output folder in place: create it if missing, clear stale
// entries inside it, but never delete or recreate the folder itself.
mkdirSync(OUTPUT_DIR, { recursive: true });
for (const name of readdirSync(OUTPUT_DIR)) {
  rmSync(join(OUTPUT_DIR, name), { recursive: true, force: true });
}

const canonical = entries.map((e) => e.url);
writeFileSync(join(OUTPUT_DIR, 'POSTS.json'), JSON.stringify({ posts: canonical }, null, 2) + '\n');

// Deterministic report: no timestamps, stable key order, so repeated runs
// over the same input are byte-identical.
const report = {
  bounty: 'boost-x-daily-20261218-2000',
  valid: true,
  count: canonical.length,
  account,
  posts: canonical,
};
writeFileSync(join(OUTPUT_DIR, 'report.json'), JSON.stringify(report, null, 2) + '\n');
console.log(`boost-x-daily-18: ${canonical.length} post(s) validated${account ? ` from @${account}` : ''}`);
