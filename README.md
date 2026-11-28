# FITLOG — HTML / CSS / JavaScript

A simple personal workout accountability calendar.

## Included
- Fixed weekly schedule: Mon/Wed/Fri Strength, Tue/Thu Cardio, Sat/Sun Rest.
- Monthly calendar with completed, missed, pending and rest-day states.
- Mark a workout completed or excused.
- Missed sessions are automatically shown after the date passes.
- Weekly accountability consequence based on missed sessions.
- Dashboard statistics, streak, recent history and CSV export.
- Responsive sporty dark-navy / lime design.
- Data saved in browser localStorage.

## Run locally
Open `index.html` in a browser. No npm, build step, or terminal required.

## Publish on GitHub Pages
1. Upload `index.html`, `style.css`, `app.js`, and `README.md` to the root of a GitHub repository.
2. Open repository **Settings → Pages**.
3. Under Build and deployment, choose **Deploy from a branch**.
4. Select `main` and `/ (root)`, then Save.
5. Open the published Pages URL.

## Important data note
This lightweight version stores records in the browser using localStorage. It does not include account login or cloud synchronization. Data stays on that browser/device and may be lost if browser site data is cleared. To get cross-device sync, account login, and missed-workout processing while the site is closed, a cloud backend such as Supabase must be added.

## Schedule and accountability
- Mon: Strength
- Tue: Cardio
- Wed: Strength
- Thu: Cardio
- Fri: Strength
- Sat/Sun: Rest
- 1 missed: written self-evaluation
- 2 missed: one-day entertainment restriction
- 3 missed: weekly review
- 4–5 missed: full schedule and commitment review

The app does not prescribe physical punishment or compensatory exercise. Excused days are available for illness or emergencies.
