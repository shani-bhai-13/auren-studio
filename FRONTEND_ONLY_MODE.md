# AUREN Studio — Frontend-only mode

This project is configured to run without a backend service.

- The frontend ignores `VITE_API_BASE_URL` and keeps API connectivity disabled.
- Public inquiries, website profile details, preferences, and demo content use browser storage (IndexedDB / LocalStorage).
- Website theme, accent color, and reduced-motion preferences are saved in the current browser only.
- No server process, database server, API key, or backend environment variables are required to run the website.

## Run locally

```bash
npm install
npm run dev
```

The existing `server/` folder is retained as project source/archive, but this frontend-only build does not start or call it.

## Important limitation

Browser-local data is available only in the same browser profile/device. It is not synchronized between visitors or devices. Contact inquiries are demo data and are not delivered to a real inbox.
