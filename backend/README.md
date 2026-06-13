# FastAPI + Firestore Sync Service

This service stores each Firebase-authenticated user's complete schema-v3 training state at:

```text
users/{firebase_uid}/training_state/current
```

The browser never reads Firestore directly. It signs in with Firebase Authentication, sends its Firebase ID token to FastAPI, and FastAPI uses the Firebase Admin SDK to access Firestore. `firestore.rules` therefore denies all direct client reads and writes.

Local environment files, service-account keys, private planning documents, and personalized training data must never be committed. The public seed profiles are intentionally generic; authenticated Firestore data remains private.

## Firebase Setup

1. Create a Firebase project and a Firestore database.
2. In Firebase Authentication, enable the Google provider.
3. Add a Web App and copy its config values into the frontend environment variables from `../.env.example`.
4. Create a service account for local backend development, download its JSON key outside this repository, and set:

```bash
export GOOGLE_APPLICATION_CREDENTIALS=/absolute/path/to/service-account.json
export FIREBASE_PROJECT_ID=your-project-id
```

On Google Cloud Run, use Application Default Credentials instead of a downloaded key.

## Run Locally

```bash
cd backend
python -m venv .venv
source .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload --port 8001
```

Copy `.env.example` to `.env.local`, set `GOOGLE_APPLICATION_CREDENTIALS` to the service-account JSON outside the repository, and use port `8001` when port `8000` is occupied. Then copy `../.env.example` to `../.env.local`, fill in the Firebase Web App values, and run the Vue app.

To work without Firebase Authentication during local backend-only testing, set `ALLOW_INSECURE_DEV_AUTH=true`. Never enable it in a deployed environment.

## Deploy

The included `Dockerfile` is suitable for Google Cloud Run or another container host.

Required backend variables:

- `FIREBASE_PROJECT_ID`
- `CORS_ORIGINS`, including the production Netlify URL

Required Netlify variables:

- `VITE_API_BASE_URL`, ending in `/api`
- `VITE_FIREBASE_API_KEY`
- `VITE_FIREBASE_AUTH_DOMAIN`
- `VITE_FIREBASE_PROJECT_ID`
- `VITE_FIREBASE_APP_ID`

Add the Netlify domain to Firebase Authentication's authorized domains.

## API

- `GET /api/health` — public service health
- `GET /api/training-state` — load the signed-in user's validated state
- `PUT /api/training-state` — replace the signed-in user's validated state

Firestore documents have a 1 MiB limit. The current whole-state document keeps sync simple and atomic; split high-volume logs into subcollections before the state approaches that limit.
