# Marine Engineering

Shipboard references and tools for marine engineers and ETOs.

## Unlisted Alarm Desk

Interactive troubleshooting for:

- **BAM unlisted alerts** (IEC 62923-2 manufacturer IDs `10000–9999999`)
- **AMS/UMS points** missing from the approved alarm list

Open the desk: [`app/index.html`](./app/index.html)

Guides and templates:

- [Unlisted alarm troubleshooting](./docs/unlisted-alarms.md)
- [BAM identifier ranges](./docs/bam-identifiers.md)
- [AMS / UMS procedures](./docs/ams-procedures.md)
- [Investigation template](./docs/templates/alarm-investigation.md)
- [Inhibit register](./docs/templates/inhibit-register.md)
- [Generator engine OMD troubleshooting](./docs/omd/Generator_Engine_OMD_Troubleshooting.xlsx) — Graviner Mk6 fault layout (job aid, case log, register, photos)

### Run locally

Serve the repo root (required so the app can load `app/data/procedures.json`):

```bash
python3 -m http.server 8080
```

Then open `http://localhost:8080/app/`.

## Vessel Fit (calorie tracker + workout plan)

Offline app combining:

- Food / protein / water / weight tracking (ship-mess quick-adds)
- Your **4-day vessel gym spreadsheet** (sets, cues, YouTube form videos, session logging)

Open: [`app/calorie-tracker/`](./app/calorie-tracker/) → `http://localhost:8080/app/calorie-tracker/`

Tabs: **Food** · **Train** · **Progress**

On phone: open in browser → **Add to Home Screen**. Data stays on device.
The Excel source remains at [`docs/fitness/`](./docs/fitness/) if you still want Google Sheets.

## Engine Journal

Daily journal for the engine room: the work on each watch, and troubleshooting ideas kept until they are proved or parked.

Open the app from the `journal/` project:

```bash
cd journal
npm install
env -u DATABASE_URL npm run dev
```

Then open `http://127.0.0.1:3000`.

A signed-in engineer has their own pages. On a public link, the journal opens without sign-in and keeps that browser’s entries. A watch holds the passage, plant note, jobs, and handover. Ideas can stand alone or stay attached to the watch where they came up.

## Ember

A pocket shelf of five-minute original briefings, in the spirit of a bite-sized book app. Illustrations and idea text are original. They are not excerpts from the books.

Open: [`app/ember/`](./app/ember/) → `http://localhost:8080/app/ember/`

Pick a starting style, then listen, stash ideas, and reorder the shelf. Playback uses the device voice when one is available. Saved ideas stay in the browser.

## PSC Round

Onboard PSC readiness app for every ship visit:

- Arrival check, regular round of high-detention items, and full check before PSC
- Defect notes that stay open until a later round marks them OK
- Searchable Paris / Tokyo deficiency codes and Form B action codes

Open: [`app/psc/`](./app/psc/) → `http://localhost:8080/app/psc/`

On phone: open in browser → **Add to Home Screen**. Checks stay on the device.
