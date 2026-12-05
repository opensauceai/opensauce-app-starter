# Start here

> **First time building? Do not build from this overview — open Worksheet 1 so you don't miss the 3 hidden switches. Follow the Worksheets, not this summary; use this page as a quick map once you've launched.**

This page is the map, not the road. The **Worksheets (1–9)** are the step-by-step path — every click, every blank to fill in (your Project ID, your live address, your invite code). Where this map and a worksheet ever disagree, **the worksheet wins**.

> **The $0 Rule: Nothing in this kit ever requires a credit card. If GitHub, Firebase, or Google Cloud asks for billing info or offers a 'Free Trial,' STOP — you clicked a paid door. Close it and check Fixes F-09 / F-12.**

## The map

1. **Worksheet 1 — Open your two accounts.** GitHub (your app's filing cabinet) and Firebase (the building your app lives in). Personal `@gmail.com` for Firebase — work and school accounts often block setup.
2. **Worksheet 2 — Copy the template.** **Use this template → Create a new repository** on this page's repo. Your copy is yours; OpenSauce holds no key to it.
3. **Worksheet 3 — Make your Firebase project and turn on sign-in.** Create the project, flip on Email/Password **with its Email link switch** plus Google sign-in, and create the Firestore database in **production mode** (test mode silently breaks your app in 30 days).
4. **Worksheet 4 — Paste the one config block.** Register a web app in Firebase, copy its `firebaseConfig` block, and paste it into `public/firebase-config.js` in your repo.
5. **Worksheet 5 — Run the workflow and go live.** The deploy key goes in GitHub Secrets, your Project ID in GitHub Variables, your `PROJECT-ID.web.app` address in Firebase's authorized domains — then **Run workflow** and your app is live. Nothing in this kit ever requires a credit card; if a screen asks for billing, you clicked a paid door (Fixes F-09 / F-12).
6. **Worksheet 6 — Sign in and watch it sync.** Sign in on your phone, add an item, watch it appear on a second screen by itself.
7. **Worksheet 7 — Install it like an app.** The Install Steps document puts the app on your home screen, one platform at a time.
8. **Worksheet 8 — Connect your AI and make one change that's yours.** Connect whichever AI you already use so it sees your real app (paste the file, share the repo link, or use its own GitHub connection if it offers one), then make changes by asking in normal words — ask, commit, Run workflow, see it live. The Never-Paste Rule lives here: your deploy key, passwords, and secret values never enter an AI chat. A closing part covers the paid-AI upgrade honestly — free AI only goes so far, and our first recommendation is a Claude subscription; an upgrade, never a requirement.
9. **Worksheet 9 — Brand theme.** Repaint your app in one word — by hand, or by asking your connected AI from Worksheet 8. Post-launch, by choice — never part of the road to live.

## Your kit companions

- **The Worksheets (1–9)** — the road itself, slowed down, with blanks to fill in as you go.
- **The Fix Library** — when a screen does not match what a worksheet says, look there first. Every fix has the same shape: what you see, what it means, the fix. Most stucks are already in it.
- **The Install Steps** — the full tap-by-tap home-screen install, one platform at a time.

**Stuck? Go in this order:** the Fix Library first. If your problem is not in it, copy the exact words of the error, paste them to your AI, and say: *"I'm a beginner, walk me through the fix."* That move works on anything in this kit.
