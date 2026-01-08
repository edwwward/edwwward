#!/usr/bin/env node
/**
 * POST https://api.portal.therapyappointment.com/therapist/publicSearch
 * with a userId in the JSON payload.
 *
 * Usage:
 *   node scripts/publicSearchPost.js --userId 123
 *   USER_ID=123 node scripts/publicSearchPost.js
 *   node scripts/publicSearchPost.js --userId 123 --payloadFile ./payload.json
 *   node scripts/publicSearchPost.js --userId 123 --payload '{"zip":"94110"}'
 */
/* eslint-disable no-console */

const fs = require("node:fs");
const https = require("node:https");

const ENDPOINT =
  "https://api.portal.therapyappointment.com/therapist/publicSearch";

function parseArgs(argv) {
  const out = {};
  for (let i = 2; i < argv.length; i += 1) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const key = a.slice(2);
    const val = argv[i + 1] && !argv[i + 1].startsWith("--") ? argv[i + 1] : "";
    if (val) i += 1;
    out[key] = val || true;
  }
  return out;
}

function tryParseJson(text) {
  try {
    return { ok: true, value: JSON.parse(text) };
  } catch {
    return { ok: false, value: text };
  }
}

async function postJson(url, payload, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  const headers = {
    "content-type": "application/json",
    accept: "application/json",
    ...extraHeaders,
  };

  // Prefer built-in fetch when available (Node 18+).
  if (typeof globalThis.fetch === "function") {
    const res = await globalThis.fetch(url, {
      method: "POST",
      headers,
      body,
    });
    const text = await res.text();
    const parsed = tryParseJson(text);
    return {
      status: res.status,
      ok: res.ok,
      headers: Object.fromEntries(res.headers.entries()),
      data: parsed.value,
      raw: text,
    };
  }

  // Fallback for older Node versions without fetch.
  return await new Promise((resolve, reject) => {
    const u = new URL(url);
    const req = https.request(
      {
        method: "POST",
        hostname: u.hostname,
        path: `${u.pathname}${u.search}`,
        headers: {
          ...headers,
          "content-length": Buffer.byteLength(body),
        },
      },
      (res) => {
        const chunks = [];
        res.on("data", (d) => chunks.push(d));
        res.on("end", () => {
          const text = Buffer.concat(chunks).toString("utf8");
          const parsed = tryParseJson(text);
          resolve({
            status: res.statusCode || 0,
            ok: (res.statusCode || 0) >= 200 && (res.statusCode || 0) < 300,
            headers: res.headers,
            data: parsed.value,
            raw: text,
          });
        });
      },
    );
    req.on("error", reject);
    req.write(body);
    req.end();
  });
}

async function main() {
  const args = parseArgs(process.argv);
  const userId = args.userId || args.userid || process.env.USER_ID;

  if (!userId) {
    console.error("Missing userId. Provide --userId <value> or set USER_ID.");
    process.exit(2);
  }

  let payload = { userId };

  if (args.payloadFile) {
    const txt = fs.readFileSync(args.payloadFile, "utf8");
    payload = JSON.parse(txt);
    payload.userId = userId;
  } else if (args.payload) {
    payload = JSON.parse(args.payload);
    payload.userId = userId;
  }

  const result = await postJson(ENDPOINT, payload);

  // Print status + response body.
  console.error(`HTTP ${result.status}`);
  if (typeof result.data === "string") {
    process.stdout.write(result.data + (result.data.endsWith("\n") ? "" : "\n"));
  } else {
    process.stdout.write(JSON.stringify(result.data, null, 2) + "\n");
  }

  if (!result.ok) process.exit(1);
}

main().catch((err) => {
  console.error(err?.stack || String(err));
  process.exit(1);
});
