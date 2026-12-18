# Reading Desk

A mobile reading list for articles and hands-on labs. Filter by time, save notes and check off completed readings. The collection contains 114 web links and three placeholders for local exercises.

## Milestones

- [x] 1 · Mobile dashboard. Open web/index.html, select a time budget, check an article and refresh.
- [x] 2 · Published [reading-desk](https://github.com/amitmodi/reading-desk) and verified public access.
- [x] 3 · Verified live Google sign-in and private note sync. Tested other-account access in the Firebase rules simulator.
- [ ] 4 · Connect the Chrome extension. Check and undo an item on both devices.
- [ ] 5 · Deploy on Firebase Spark and test the iPhone Home Screen app.

Keep personal notes, backups and account configuration out of Git. Use standard Firebase Hosting and the free Firestore quota. Never attach a billing account.

See [milestone checks](MILESTONES.md) for current status and acceptance tests.

## Development

Run `node test.mjs` for merge tests. The cloud build uses standard Firebase Hosting on a web.app origin, an authenticated Firestore database and Google sign-in. Set OWNER_EMAIL locally and run `node configure.mjs` to generate ignored owner-specific rules. Deploy the rules before enabling sync. Only the public web/ folder belongs on Hosting.

Use `node build.mjs https://PROJECT.web.app/` with your deployed address. Load dist/ as an unpacked Chrome extension. The extension exchanges completion status with the dashboard. A checkmark opens a background dashboard tab if needed. The dashboard must connect to Google for cross-device sync. Reopen it to receive changes from another device.
