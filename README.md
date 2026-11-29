# HVV ETA frontend

The departure board shows the backend's configured stop and up to five upcoming buses per direction. It refreshes every 30 seconds and labels mock data and scheduled times.

Run the sibling backend's `npm run mock` and `npm start` in separate terminals, then open `http://localhost:3000/`. The backend serves this directory and the `GET /api/departures` endpoint on the same origin. The page has no frontend dependencies or local departure fixtures.
