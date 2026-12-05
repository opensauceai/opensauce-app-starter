// Deploy Firestore rules through the Firebase Rules API directly.
//
// Why this exists: the service-account key a student generates in the
// Firebase console (Worksheet 5, Part A) can create a ruleset and update
// the live release, but it cannot run the "test compile" or "check the
// service" calls that the firebase-tools deploy command makes first.
// This script publishes the rules with only the two calls the student's
// key is allowed to make, so the main path through the kit works.
//
// Node built-ins only. Plain-words errors with Fix Library pointers.

import { readFileSync } from "node:fs";
import { createSign } from "node:crypto";

function fail(message) {
  console.error(`::error title=Deploy Firestore rules::${message}`);
  console.error(message);
  process.exit(1);
}

function b64url(input) {
  return Buffer.from(input)
    .toString("base64")
    .replace(/\+/g, "-")
    .replace(/\//g, "_")
    .replace(/=+$/, "");
}

const projectId = process.env.FIREBASE_PROJECT_ID;
if (!projectId) {
  fail(
    "The FIREBASE_PROJECT_ID variable is not set in this repo. That is Worksheet 5, Part C — see Fix F-15 in the Fix Library."
  );
}

const credPath = process.env.GOOGLE_APPLICATION_CREDENTIALS;
if (!credPath) {
  fail(
    "No service-account key was provided to this step. That is Worksheet 5, Part B — see Fix F-15 in the Fix Library."
  );
}

let key;
try {
  key = JSON.parse(readFileSync(credPath, "utf8"));
} catch {
  fail(
    "The deploy secret could not be read as a Firebase key file. Re-copy the whole key exactly as downloaded — see Fix F-15 in the Fix Library."
  );
}

if (key.project_id !== projectId) {
  fail(
    `This key belongs to the Firebase project "${key.project_id}", but this repo is set to deploy to "${projectId}". The key and the Project ID must come from the same project — see Fix F-15 in the Fix Library.`
  );
}

// 1. Exchange the service-account key for an access token (JWT flow).
const now = Math.floor(Date.now() / 1000);
const header = b64url(JSON.stringify({ alg: "RS256", typ: "JWT" }));
const claims = b64url(
  JSON.stringify({
    iss: key.client_email,
    scope: "https://www.googleapis.com/auth/cloud-platform",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })
);
const signer = createSign("RSA-SHA256");
signer.update(`${header}.${claims}`);
let signature;
try {
  signature = signer.sign(key.private_key, "base64");
} catch {
  fail(
    "The deploy key could not be used to sign in. The key file may be damaged — generate a fresh key in Worksheet 5, Part A and update the secret. See Fix F-15 in the Fix Library."
  );
}
const jwt = `${header}.${claims}.${signature
  .replace(/\+/g, "-")
  .replace(/\//g, "_")
  .replace(/=+$/, "")}`;

const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
  method: "POST",
  headers: { "Content-Type": "application/x-www-form-urlencoded" },
  body: new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion: jwt,
  }),
});
if (!tokenResponse.ok) {
  const text = await tokenResponse.text();
  fail(
    `Google would not exchange the deploy key for an access token. The exact answer was: ${text} — see Fix F-15 in the Fix Library.`
  );
}
const { access_token: accessToken } = await tokenResponse.json();
const authHeaders = {
  Authorization: `Bearer ${accessToken}`,
  "Content-Type": "application/json",
};

// 2. Create a new ruleset from this repo's firestore.rules file.
let rulesContent;
try {
  rulesContent = readFileSync("firestore.rules", "utf8");
} catch {
  fail("This repo is missing its firestore.rules file, so there is nothing to publish.");
}

const createResponse = await fetch(
  `https://firebaserules.googleapis.com/v1/projects/${projectId}/rulesets`,
  {
    method: "POST",
    headers: authHeaders,
    body: JSON.stringify({
      source: { files: [{ name: "firestore.rules", content: rulesContent }] },
    }),
  }
);
if (!createResponse.ok) {
  const text = await createResponse.text();
  fail(
    `Google would not accept the security rules. The exact answer was: ${text} — if you edited firestore.rules, undo the edit and press Run workflow again; if you did not edit it, see Fix F-05 in the Fix Library.`
  );
}
const ruleset = await createResponse.json();
console.log(`Rules accepted by Firebase (${ruleset.name}).`);

// 3. Point the live cloud.firestore release at the new ruleset.
// The Rules API wraps this call: the release goes in a "release" field
// and the list of fields being changed travels with it.
const releaseName = `projects/${projectId}/releases/cloud.firestore`;
const patchResponse = await fetch(
  `https://firebaserules.googleapis.com/v1/${releaseName}`,
  {
    method: "PATCH",
    headers: authHeaders,
    body: JSON.stringify({
      release: { name: releaseName, rulesetName: ruleset.name },
      updateMask: "rulesetName",
    }),
  }
);
if (patchResponse.status === 404) {
  fail(
    "Your Firestore security rules have never been published yet, so there is nothing for this workflow to update. Do this once: open your Firebase console, go to Firestore Database, open the Rules tab, and click Publish. After that one click, this workflow keeps your rules updated by itself."
  );
}
if (!patchResponse.ok) {
  const text = await patchResponse.text();
  fail(
    `The new rules were accepted but could not be made live. The exact answer was: ${text} — see Fix F-05 in the Fix Library.`
  );
}
console.log("Firestore rules are live.");
