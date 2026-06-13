# Westside Strength + Conditioning Tracker

A local-first Vue 3 + TypeScript multi-athlete training tracker for a V2 powerbuilding block and recurring glute/leg bodybuilding split.

## Features

- Separate athlete profiles, dashboards, programs, history, preferences, and recommendations
- Strength athlete: 16-week strength block, conditioning, rehab, pullups, nutrition, readiness, and three-week reviews
- Bodybuilding athlete: recurring split adherence, lower-body volume, optional conditioning/bodyweight, and recovery guidance
- Shared workout logger with prescription snapshots, volume, top sets, estimated 1RM, pain, duration, and notes
- Capability-driven navigation and safe pain-warning language
- Versioned LocalStorage persistence and schema-v2 migration
- Validated complete backups and athlete-only import/export packages
- In-app athlete creation, capability controls, and safe deletion previews
- Athlete-private custom exercises and direct program substitutions
- Athlete-scoped history, progress charts, and complete weekly coach reports
- Offline-first Firebase-authenticated FastAPI + Firestore sync with validated guarded pulls

## Run Locally

```bash
npm install
npm run dev
```

## Verify

```bash
npm test
npm run lint
npm run build
```

## Architecture

- `src/types/training.ts` — multi-athlete domain and API contracts
- `src/stores/training.ts` — athlete-scoped reactive state
- `src/services/trainingPersistence.ts` — LocalStorage schema and migrations
- `src/services/dataManagement.ts` — validated backup, import, and deletion rules
- `src/services/api.ts` — authenticated FastAPI client boundary
- `src/services/firebaseAuth.ts` — Firebase Authentication and ID-token bridge
- `src/services/integrations.ts` — configurable offline-first sync controls
- `backend/` — Firebase-authenticated FastAPI + Firestore service
- `src/services/coach.ts` — complete athlete-aware deterministic weekly coach

## Safety

The tracker provides training organization and deterministic guidance, not medical diagnosis or treatment. Worsening or persistent pain prompts load reduction and consultation with a qualified professional.

## Optional Future Work

- Split high-volume Firestore logs into subcollections before the 1 MiB state-document limit
- Add wearable import adapters
- Add optional LLM-assisted recommendations behind deterministic safety rules
- Support multiple concurrent active enrollments per athlete

## Cloud Deployment

See [`backend/README.md`](backend/README.md) for Firebase, FastAPI, Firestore, Cloud Run, and Netlify setup. The root `netlify.toml` builds the Vue SPA and preserves client-side routes.
