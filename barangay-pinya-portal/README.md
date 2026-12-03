# Barangay Pinya Portal

Profiling, records, certificates and facility-borrowing portal for Barangay Pinya, Labo, Camarines Norte.

## Run it

Easiest: double-click `start.bat` (Windows) or run `./start.sh` (Mac/Linux). It installs what's needed, asks for an admin password on first run, and opens the portal.

The page must be opened through the running server at http://localhost:3000. Opening `public/index.html` directly, or hosting it as a static site, shows "Server Unreachable" because there is no server behind it.

Or by hand:

```bash
npm install
ADMIN_PASSWORD=choose-a-password npm start   # or omit it: a random one is printed on first run
```

Open http://localhost:3000. Resident data is stored in `data/database.json` (created automatically, not tracked by git).

## Accounts

- **Admin:** username `admin` and the password above. Change it in the Admin Portal.
- **Residents:** Barangay ID (or full name) plus birthdate (YYYY-MM-DD).

## How data is stored

The page loads and saves everything through the server (`/api/...`); nothing is kept in the browser or a third-party cloud.
Records live in `data/database.json`. Starter records are in `lib/seed.js` and are used only the first time the server runs.
Changes made by one person show up for others after they reload the page.
