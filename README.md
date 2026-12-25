# teamdash-site

The hosting content for https://teamdash-934a0.web.app.

Every push to `main` deploys the whole folder to Firebase Hosting (project `teamdash-934a0`,
site `teamdash-934a0.web.app`) through `.github/workflows/deploy.yml`. Nothing else is needed:
edit a file, commit, push.

- The files at the repository root are what the site serves, at the same paths.
  `index.html`, `app.v4.js`, `ops.v2.js`, `styles*.css`, `theme.js`, `vendor/` and the other pages are the current app.
- `/v2/` holds the newer React front end. Its `index.html` references `/v2/assets/...`, so keep those paths.
- `version.json` is the site's build stamp. Bump `build` when you want a visible marker.
- `firebase.json` describes the deploy (public directory `.`, cache headers).

The workflow needs one repository secret, `FIREBASE_SERVICE_ACCOUNT`: the JSON key of a Google
service account with the Firebase Hosting admin role on the project. It is never committed.
