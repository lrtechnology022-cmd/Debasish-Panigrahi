# Debasish Panigrahi – Official Website

Next.js 16 (App Router) website with a built-in admin panel. Runs on Google Cloud Run.

## Pages
- `/` – public website: hero slider, About, Journey, Work, Gallery, Press, Contact, Join with Me, chat assistant.
- `/card` – volunteers open and print their volunteer card (card number + registered phone).
- `/admin` – admin panel: team applications and volunteer cards, website text, press, home slider (max 5 photos), gallery, journey, site details, logo, password.

## Data
- Production: Google Cloud Storage bucket from `BLOB_BUCKET` (`lr-technology-sites-data`), folder `debasish/`
  (`db/content.json`, `db/applications.json`, `db/cards.json`, `media/*`, `config/admin.json`).
- Local development: `.data/` folder.

## Admin login
The first visit to `/admin` creates the admin ID and password. Optionally set `ADMIN_SETUP_CODE` on the
Cloud Run service so that first setup needs a code.
Forgot the password? Delete `gs://lr-technology-sites-data/debasish/config/admin.json` and open `/admin` again to create a new login.

## Develop
```
npm install
npm run dev
```

## Deploy
Every push to `main` deploys to Cloud Run service `debasish-panigrahi` (asia-south1) via
`.github/workflows/deploy-cloud-run.yml` (Workload Identity Federation, no keys in the repo).

Designed & Developed by [L R TECHNOLOGY](https://www.lrtechnology.in)
