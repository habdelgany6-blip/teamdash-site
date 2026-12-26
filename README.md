# teamdash-site

The hosting content for https://teamdash-934a0.web.app - the Teamdash app built by Muse.

Every push to `main` deploys this folder to Firebase Hosting (project `teamdash-934a0`,
site `teamdash-934a0.web.app`) through `.github/workflows/deploy.yml`. Nothing else is needed:
edit a file, commit, push.

- `index.html`, `app.js`, `styles.css`, `doctor.html` and `404.html` are the app, served at the same paths.
- `vendor/` holds the Firebase SDK files the app imports.
- `log.json` is the experiment-log metadata the app reads.
- `version.json` is the build stamp: the sha256 of each published file.
- `docs/` is documentation; `firebase.json` describes the deploy (public directory `.`, cache headers). Neither is published as site content.
- The app's source of truth is the `muse` branch, in its `muse/` folder. The files at the root of
  `main` are the published copy; when Muse changes the app on the `muse` branch, copy those files
  across so the site picks them up.

The workflow needs one repository secret, `FIREBASE_SERVICE_ACCOUNT`: the JSON key of a Google
service account with the Firebase Hosting admin role on the project. It is never committed.
