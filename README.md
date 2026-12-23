# Plant Doctor — Final Project revision

The original Phase 4 production source was reconstructed, and its pre-revision build was checked against the submitted dist archive. The final revision preserves the existing Firebase project and screen assets. It does not change Firebase security rules or the Netlify project.

## Run and build
- `npm ci`
- `npm run dev` for local preview.
- `npm test` for the five logic tests.
- `npm run lint` checks authored source and tests.
- `npm run build` generates the production `dist` folder.
- Deploy the contents of `dist` to the existing Netlify project's production deploys. Keep the current site URL. The dashboard is available at `/?dashboard=1`.

## Final revision
- Welcoming message on demo login, contextual greeting by local time, garden and reminder context.
- Clear primary actions and visible focus/highlight states.
- Add plant saves name, type, light and watering notes in the existing anonymous user's Firestore collection. Success is displayed only after save.
- Delete saved plant from garden/details with confirmation; cancel leaves record unchanged; errors do not report success. Sample plants are separate and not deletable.
- Personalized suggestions adapt to chosen light, care effort, experience and saved plant names/species. Filter incompatible light/time and already-owned entries; rank match by light (50 or 42), care effort (25), experience (15); show up to three matching examples. Preferences are stored locally per Firebase anonymous account/browser. This is a transparent rule-based demo, not a trained AI model.
- UX monitoring: 8 numeric project-defined thresholds, Safe/Warning/Critical/No data, provisional for <5 observations; current anonymous test account, consent-based logging, latest 1,000 events within seven days. No personal inputs logged. Repeated errors or 30-second idle on active tracked tasks trigger assistance. High adaptation counts are review flags, not failures.
- Future enhancement (concept only, **not implemented**): seasonal advice based on location/climate, season and plant species; opt-in location or manually selected region; adjust watering checks, sunlight and temperature advice to the plant's observed condition. Do not assume identical seasons or plant needs for all users.

## Verification and scope
- Unit tests cover context, personalization, dashboard thresholds and missing data.
- The local DOM integration harness used **mock storage only** to check login welcome, add validation, add success, confirmation, cancel, deletion failure, deletion success, changing recommendations, saved preferences, eight dashboard metrics and No data. It is not included in the production build and is not evidence of live Firebase writes. Real visual/browser checks and live Firebase permissions still need confirmation after publishing.
- Optional repeat of local DOM test: in a disposable copy, install happy-dom (`npm install --no-save --package-lock=false happy-dom`), run `npx vite build --config tests/vite.mock.config.js --outDir /tmp/plant-test-dist --emptyOutDir` and `node tests/dom-test.mjs` on Linux. The normal build never uses test aliases.
- Existing demo limitations are retained: login uses anonymous Firebase, not actual email/password accounts; selected photos are not uploaded; reminders are in-session; health checks, specialist payment and messaging are simulated. No real diagnoses or payments.
- After publishing, create one test plant in the app, cancel delete, verify it remains, confirm delete, refresh and check it has gone. Verify suggestions and dashboard status. Do not use a real plant record for the deletion test. If Firebase rules reject delete, check the owner-scoped rule; do not enable global public access.
