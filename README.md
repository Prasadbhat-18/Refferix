# Referrix

Referrix is an AI-powered, privacy-first referral platform that connects candidates with trusted employees for high-signal referrals. This prototype includes a landing experience, role-based UI shells, and Firebase/OpenAI wiring placeholders.

## Features

- Landing page with clear user flow and business model
- Role-based app shell (dashboard, profile, matches, referrals, status, admin)
- Referral request pipeline UI and credibility indicators
- Firebase config placeholders for Auth, Firestore, Storage
- AI matching and resume feedback API placeholders

## Routes

- / (Landing)
- /login, /signup
- /dashboard
- /profile
- /matches
- /referrals
- /status
- /admin

## Getting started

```bash
npm install
npm run dev
```

Then open http://localhost:3000.

## Environment variables

Copy .env.example to .env.local and fill the values.

```
NEXT_PUBLIC_FIREBASE_API_KEY=
NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN=
NEXT_PUBLIC_FIREBASE_PROJECT_ID=
NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET=
NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID=
NEXT_PUBLIC_FIREBASE_APP_ID=
OPENAI_API_KEY=
```

## Notes

- Firebase and OpenAI integration are placeholders in this prototype.
- Replace mock data in src/lib/mock-data.ts with live data sources.
