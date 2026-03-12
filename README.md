# JandK-Land-Calculator

Land valuation, stamp/registration fee calculator, and area converter for Jammu & Kashmir.

## Run locally

1. Start server:
   ```bash
   python3 server.py
   ```
2. Open `http://localhost:3000`

## What's new

- Added SQLite database logging (`data/logs.db`).
- Added API:
  - `POST /api/logs` to save calculation logs.
  - `GET /api/logs` to view recent logs.
- Added `Logs` tab (`/logs.html`) to view who calculated and calculation details.

## Live link

https://calwithfaisal.netlify.app/
