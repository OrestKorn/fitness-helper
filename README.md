# Fitness Helper

Test task. Two packages:

- `frontend/` - React 18 + Vite + TypeScript + Tailwind. Hosted on Firebase Hosting.
- `backend/` - Node 20 + Express + ws + SQLite. Hosted on Render.

Live:

- Frontend: <https://fitness-helper-test.web.app>
- Backend: <https://fitness-helper-backend.onrender.com> (`/health`, `POST /jobs`, `GET /jobs/:id`, `WS /ws?jobId=...`)

Note: Render free tier sleeps after 15 min idle, the first request may take ~50s while it wakes up.

The flow: Wish -> Weight -> Goal weight -> Processing. The Processing screen
runs a backend job in one of two modes: WebSocket (live progress %) or HTTP
polling (indeterminate bar, then mock result).

## Part 0

### Scenarios

1. User picks a wish, fills in current weight and goal weight, hits "Start via
   WebSocket". Frontend POSTs `/jobs`, opens `WS /ws?jobId=...`, shows progress
   from 0 to 100 in real time.
2. Pipeline finishes on the server. Backend writes `status=done` and the
   result to SQLite, emits an event. Frontend (WS or HTTP) gets the terminal
   state and replaces the progress UI with a small result card.

### Job processing

`POST /jobs` inserts a row with `status=queued, progress=0`, schedules the
runner via `queueMicrotask`, returns the new job. The runner sets
`status=processing` and walks the steps array sequentially. Each step gets an
equal slice of the 0..100 range (with 3 steps: 0..33, 33..66, 66..99) and
reports progress via a callback that writes to SQLite and emits on the bus.
On the last step the runner sets `status=done, progress=100, result=...`. If
a step throws, the job goes to `failed` with the error message.

To add a step: drop a file under `backend/src/pipeline/steps/` and append it
to the array in `steps.ts`. The runner re-divides progress automatically.

### Status updates: WebSocket vs HTTP

WebSocket (`/ws?jobId=...`) is push-based. On connect the server sends the
current row, then forwards every update on the `job:{id}` channel and closes
the socket once status hits `done` or `failed`. The client renders a circular
live-percent indicator.

HTTP polling (`GET /jobs/:id`) is pull-based. The client renders an
indeterminate progress bar (no %) and re-reads the row every second until
the status is terminal. No % matches the spec ("без %").

SQLite is the source of truth. The event bus is just a notification channel,
both transports read state through `getJob`.

### Diagram

```mermaid
sequenceDiagram
    autonumber
    participant C as Client
    participant API as Express
    participant DB as SQLite
    participant R as Runner
    participant P as Pipeline
    participant WS as WS server

    C->>API: POST /jobs {wish, weightKg, goalKg}
    API->>DB: INSERT (queued, progress=0)
    API->>R: queueMicrotask(execute(id))
    API-->>C: 201 { id, status: queued }

    alt WebSocket
        C->>WS: open /ws?jobId=:id
        WS->>DB: getJob(id)
        WS-->>C: {status, progress}
    else HTTP polling
        loop until done/failed
            C->>API: GET /jobs/:id
            API->>DB: SELECT
            API-->>C: job row
        end
    end

    R->>DB: UPDATE status=processing
    R->>P: runPipeline(input, onProgress)
    loop each step
        P->>DB: UPDATE progress
        P-->>WS: emit job:{id}
        WS-->>C: {progress}
    end
    R->>DB: UPDATE status=done, result=...
    WS-->>C: {status: done, result}
    WS-->>C: close
```

## Architecture notes

SQLite. Spec allows it, the schema is tiny (`id, status, progress, createdAt`
plus input/result blobs). Single file, WAL mode. On Render free tier the
DB is ephemeral, which is fine for the demo. If we needed Postgres later it
would be a one-file change in `db.ts` and `store.ts`.

Plain `EventEmitter` (no Redis). One Node process, no need for cross-process
pub/sub. The bus only notifies, every read goes through SQLite, so a dropped
emit cannot desync WS from the DB.

Raw `ws` (no Socket.IO). Only need server -> client status updates, no
rooms, no acks, no fallback transports. About 30 lines of code.

Equal-slice progress allocator. Steps don't know how many siblings they
have. Adding a 4th step doesn't touch the existing three, the runner re-
divides the 0..99 range across whatever is registered.

Single-shot WebSocket (no auto-reconnect). Job lifetime is a few seconds.
If the socket drops, the page refresh rebuilds state from `GET /jobs/:id`.

Zustand for frontend state. Four screens, one shared slice, no async
middleware. Each component subscribes to the field it actually reads.

## Local dev

```bash
# backend on :8080
cd backend
npm install
npm run dev

# frontend on :5173 (separate terminal)
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open <http://localhost:5173>, walk through the four screens, then on the
Processing screen try both buttons.

Direct API check:

```bash
curl -X POST http://localhost:8080/jobs \
  -H 'content-type: application/json' \
  -d '{"wish":"Lose weight","weightKg":80,"goalKg":75}'

curl http://localhost:8080/jobs/<id>
```

## Deploy

### Backend (Render)

1. Connect the GitHub repo as a Render web service. Render picks up
   `backend/render.yaml`.
2. Set `FRONTEND_ORIGIN` to the Firebase URL (e.g.
   `https://fitness-helper-test.web.app`).
3. SQLite runs ephemerally (free tier has no persistent disk). Jobs reset
   when the service redeploys or sleeps, which is fine for the demo. To
   persist across restarts, switch to a paid plan and re-add the `disk`
   section to `render.yaml` with `DB_PATH=/data/jobs.db`.

### Frontend (Firebase Hosting)

```bash
cd frontend
echo "VITE_API_BASE=https://<render-app>.onrender.com" > .env.production
echo "VITE_WS_BASE=wss://<render-app>.onrender.com" >> .env.production

npm run build
npx firebase login
npx firebase deploy --only hosting
```

`firebase.json` rewrites unknown paths to `index.html` (SPA routing) and
caches hashed assets long-term.

## Project layout

```
fitnesshelper/
├── backend/
│   ├── src/
│   │   ├── index.ts            # express + ws bootstrap
│   │   ├── db.ts               # sqlite init
│   │   ├── api/
│   │   │   ├── routes.ts       # POST /jobs, GET /jobs/:id
│   │   │   └── ws.ts           # /ws?jobId=...
│   │   ├── jobs/
│   │   │   ├── store.ts        # sqlite CRUD
│   │   │   ├── runner.ts       # queued -> processing -> done/failed
│   │   │   ├── events.ts       # EventEmitter bus
│   │   │   └── types.ts
│   │   └── pipeline/
│   │       ├── index.ts        # equal-slice runner
│   │       ├── steps.ts        # ordered registry
│   │       └── steps/
│   │           ├── validateInput.ts
│   │           ├── computePlan.ts
│   │           └── persistResult.ts
│   └── render.yaml
└── frontend/
    ├── src/
    │   ├── App.tsx, main.tsx
    │   ├── pages/              # WishPage, WeightPage, GoalWeightPage, ProcessingPage
    │   ├── components/         # OnboardingShell, ContinueButton, UnitToggle, CircularProgress, IndeterminateBar
    │   ├── store/onboarding.ts
    │   ├── api/{client,socket}.ts
    │   ├── lib/units.ts
    │   └── types.ts
    └── firebase.json
```
