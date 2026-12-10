# Forma project board

A single-board Next.js app with five renameable columns, add/delete cards, and pointer or keyboard drag and drop. All changes reset on reload.

```powershell
npm install
npm run dev
```

Open http://127.0.0.1:3000. Drag a card using its grip, or focus the grip and use Space, arrow keys, then Space to drop (Escape cancels). Click a column name to rename it.

Checks: `npm test`, `npm run typecheck`, `npm run build`, and `npm run test:e2e`. Install the test browser once with `npx playwright install chromium`. Browser tests use a production server on port 3000.
