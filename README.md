# Reading Desk

A mobile reading list for articles and hands-on labs. Filter by time, save notes and check off completed readings. The collection contains 114 web links, eight guided build sessions and three placeholders for local exercises.

## Milestones

- [x] 1 · Mobile dashboard. Open web/index.html, select a time budget, check an article and refresh.
- [x] 2 · Published [reading-desk](https://github.com/amitmodi/reading-desk) and verified public access.
- [x] 3 · Verified live Google sign-in and private note sync. Tested other-account access in the Firebase rules simulator.
- [x] 4 · Verified Chrome completion, dashboard undo and Firestore persistence.
- [ ] 5 · Test the iPhone Home Screen app.

Keep personal notes, backups and account configuration out of Git. Use standard Firebase Hosting and the free Firestore quota. Never attach a billing account.

See [milestone checks](MILESTONES.md) for current status and acceptance tests.

## Development

Run `node test.mjs` for merge tests. The cloud build uses standard Firebase Hosting on a web.app origin, an authenticated Firestore database and Google sign-in. Set OWNER_EMAIL locally and run `node configure.mjs` to generate ignored owner-specific rules. Deploy the rules before enabling sync. Only the public web/ folder belongs on Hosting.

Use `node build.mjs https://PROJECT.web.app/` with your deployed address. Load dist/ as an unpacked Chrome extension. The extension exchanges completion status with the dashboard. A checkmark opens a background dashboard tab if needed. The dashboard must connect to Google for cross-device sync. Reopen it to receive changes from another device.

## Recovery and tests

Use **Export progress** to save a dated JSON file outside the browser. Keep it private. **Merge backup** adds missing entries, keeps the newer completion status and combines different notes. A newer explicit undo wins over an older completion. Use **Recovery copies** to download earlier versions before merging. The browser keeps up to 24 local snapshots, subject to storage space, before imports and before edits at least an hour after the last snapshot. Clearing site data removes these copies. Cloud sync also propagates edits and deletions, so keep separate exports.

GitHub runs the merge tests, extension build and browser test on pushes and pull requests. For the browser test, install Playwright and Chromium, build the extension, then run `node browser-test.cjs`. The test uses a temporary profile, a local web server and sample records. It never requires cloud credentials.
