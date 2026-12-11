# ENT Department app

Web app (phone + department PC) over the **ENT DEPARTMENT** Google Sheet. The sheet stays the database:
everything the app writes lands in the same tabs and columns, and edits made directly in the sheet show up in the app.

- `server/Code.gs` — Google Apps Script web app (API, login codes, audit log, 09:30 rollover trigger).
- `web/` — static front end (GitHub Pages). Set the web-app URL in `web/config.js`.
- `test/` — mock of the Apps Script services, server tests and browser tests with fake data.

## Install (once)
1. https://script.google.com → New project → paste `server/Code.gs` → Save.
2. Run `setup` → allow access. The log shows the first admin login code.
3. Deploy → New deployment → Web app → Execute as **Me**, Who has access **Anyone** → Deploy → copy the `/exec` URL.
4. Put that URL in `web/config.js`.

## What setup() adds to the sheet
- Hidden tabs: APP_USERS (hashed codes), APP_LOG, APP_IMAGES, APP_LISTS, APP_TASKS, APP_META.
- INPATIENT column Z "APP ID" (hidden). ENT DATABASE columns AA–AD: OUTCOME, CATEGORY, APP ID, BIOPSY DONE.
- PENDING BIOPSY columns M–N: RESULT IMAGE, APP ID (N hidden).
- Daily trigger ~09:35 (Asia/Hebron) on meeting days: new admissions admitted before today and operated cases operated before today move to "حالات القسم".
- Images go to a private Drive folder "ENT Department app - images".

## Tests
    node test/server.test.js      # server logic on a mocked sheet
    node test/devserver.js &      # local app on :8787 with fake data
    node test/e2e.js              # clicks through every screen (Playwright)
