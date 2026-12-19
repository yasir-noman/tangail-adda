# Tangail Adda

A beginner-friendly anonymous random text chat MVP built with HTML, CSS, JavaScript, Node.js, Express and Socket.IO.

## Requirements
- Node.js 18 or newer
- npm

## Run locally
```bash
npm install
npm run dev
```
Open http://localhost:3000 in two separate browser windows or devices. Click **আড্ডা শুরু করো** in both to test matching and messaging.

## Current MVP features
- No account or registration
- Random one-to-one text matching
- Next Stranger and End Chat
- Basic message length and rate limits
- Report event (currently counted in server memory only)
- Responsive light-theme interface

## Important limitations before public launch
1. **Bangladesh-only matching is not enforced yet.** The current server matches all connected visitors. A real country restriction needs a privacy-conscious country signal or an explicit country selection. IP geolocation is imperfect and should not be treated as identity verification.
2. Matching queue, reports and sessions are in memory. A server restart clears them; multiple server instances need shared storage such as Redis.
3. Reports are not persisted and there is no moderator dashboard.
4. Add robust moderation, spam/abuse controls, connection limits, monitoring, HTTPS, privacy notice and an abuse-response process before public release.
5. This MVP does not store chat history. Do not promise complete anonymity: hosting providers and network infrastructure may process connection metadata.

## Project structure
```text
tangail-adda/
├── public/
│   ├── index.html
│   ├── style.css
│   └── app.js
├── package.json
├── server.js
└── README.md
```
