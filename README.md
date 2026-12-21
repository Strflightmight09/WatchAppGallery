# Watch app gallery

Apps and watch faces for the Trigon watch. The phone app reads `index.json` from this repo and lists every app in it.

## Adding an app

1. Make a folder named after the app's id with its `manifest.json`, `watch.js` and, if it has one, `phone.html`.
2. Add an entry for it to `index.json` with the same id, a name, a one-line description, a version and its list of files.
3. Raise the version whenever you change an app, so phones offer the update.
