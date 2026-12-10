# Implementation plan

- [x] Scaffold a client-rendered Next.js app in `frontend`, with TypeScript, locked dependencies and `.gitignore`.
- [x] Build one polished responsive board with exactly five renameable columns, sample cards, add/delete and pointer/keyboard drag and drop. Keep all state in memory.
- [x] Unit test state transitions, input validation and immutability.
- [x] Run browser integration tests for initial state, renaming, adding, deleting, moving, reload reset and mobile layout; inspect screenshots and fix defects.
- [x] Pass TypeScript and production build, document commands and leave the local server running.


## Verification

- 13 unit tests passed.
- 18 browser tests passed across desktop and mobile Chromium; two inapplicable input-device cases skipped (desktop touch and mobile mouse).
- TypeScript and optimized production build passed.
- Desktop and mobile screenshots visually inspected.
- Production server running at http://127.0.0.1:3000.
