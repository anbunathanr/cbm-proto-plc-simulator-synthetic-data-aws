# Kiro‑Ready Specification — CBM Prototype (Synthetic PLC Data)

> **Theme anchor:** Plants buy CBM for uptime/OEE improvement. OEMs buy CBM for learning & business scaling.  
> **Prototype intent:** Demonstrate behavioural logic + workflow credibility (not predictive accuracy).

---

## 1) Project overview

### Product name
**CBM Proto (PLC‑Behaviour Analytics, Synthetic Data)**

### Core goal
Demonstrate a credible CBM workflow for **plants** and **OEMs** using **synthetically generated 10 PLC tags** that are:
- **Configurable live via UI** (so it does not look hardcoded)
- **Correlated** across tags using realistic patterns
- Able to drive **early/mid/late alerts**, **role dashboards**, and **ISO/QMS assurance** (NCR/RCA/CAPA/SOP/KB)

### Non‑goals (explicit)
- No real PLC integration (OPC UA/Profinet/etc.)
- No closed‑loop control actions
- No “predictive accuracy” claims; only **behavioural logic demo**

---

## 2) Personas & role boundaries (encoded in UI + workflows)

### Roles
- **Plant Operator** (on‑site): sees only “what to do now”
- **Plant Manager** (on‑site): trends, OEE/micro‑stop, alert aging
- **OEM Service** (remote): diagnostic trends, correlations, recurrence
- **OEM Engineering** (remote): cross‑machine comparisons, design insights
- **Quality (Plant)**: NCR/RCA/CAPA/SOP evidence tracking
- **Quality (OEM)**: design FMEA/CAPA, cross‑customer patterns
- **Admin**: config, users, demo presets

### Ownership rule
- **Plant acts first** on operational/utility/maintenance actions
- **OEM supports** on repeated/unclear issues and design/advanced diagnosis
- **Late alerts** can trigger NCR (per rules); early/mid are preventive controls

---

## 3) 10 synthetic PLC tags (canonical schema)

All tags belong to a `machine_id` and have timestamped samples.

| Tag | Type | Units | Notes |
|---|---|---|---|
| `machine_run` | bool | - | runtime status |
| `machine_stop` | bool | - | stop status (micro‑stops too) |
| `auto_mode` | bool | - | auto/manual |
| `cycle_time` | float | seconds | primary performance stability |
| `feeder_motor_current` | float | amps | early wear proxy |
| `vacuum_pressure` | float | kPa (negative) | pick health proxy |
| `axis_following_error` | float | mm/deg equiv | motion stability proxy |
| `air_pressure` | float | bar | utility stability proxy |
| `reset_count` | int counter | count | operator compensation proxy |
| `jam_count` | int counter | count | late symptom proxy |

---

## 4) Behaviour patterns & usage profiles (synthetic generator)

### Usage profiles (per machine)
- `normal`
- `aggressive` (higher speed/stress, faster drift)
- `poor_pm` (higher baseline variance, lower recovery probability)

### Degradation patterns (scenario engine)
- **Pattern A: Mechanical Wear**
  - `feeder_motor_current` slow drift up + variance up
  - `cycle_time` variance increases after a lag
  - then `reset_count` rises → `jam_count` rises → micro‑stops
- **Pattern B: Utility Degradation**
  - `air_pressure` fluctuates/dips
  - `vacuum_pressure` degrades (moves toward 0) with slower recovery
  - then `reset_count` rises, cycle instability, micro‑stops
- **Pattern C: Operator Masking**
  - early drift exists but operator frequently toggles `auto_mode` and uses resets
  - delays stoppages temporarily; eventually leads to late alerts

### Realism requirements
- Correlated changes (avoid independent random spikes)
- Lagged effects (root signals drift → process instability → stops/jams)
- Allow “operator recovery” events with probability slider

### Generator UI controls (live)
- Select machine(s): A/B/C…
- Select profile: normal/aggressive/poor_pm
- Select pattern: A/B/C
- Sliders:
  - `drift_rate` (0–3)
  - `noise_level` (0–3)
  - `recovery_probability` (0–1)
  - `utility_disturbance_intensity` (0–3)
- Buttons:
  - Start/Pause/Reset simulation
  - Inject event: “utility dip”, “operator reset burst”, “minor jam burst”

### Output
- WebSocket streaming of tag samples at configurable interval (default 1s)
- Persist samples in DB for replay and evidence linking

---

## 5) CBM alert engine (early/mid/late + NCR rules)

### Key concepts
- Baseline computed per machine per profile for a stable window
- Alerts require **persistence** (avoid single spikes)
- Multi‑tag confirmation for mid/late severity where applicable

### Alert types
- **Early (Preventive)**: drift/variance deviations (feeder current, vacuum efficiency, axis stability, air stability)
- **Mid (Attention)**: cycle instability, reset‑rate up, micro‑stop bursts starting
- **Late (Impact)**: sustained micro‑stops, jam escalation, repeated stop clusters (eligible for NCR)

### NCR trigger rules (ISO layer)
Create NCR only when:
- late alert persists beyond threshold OR
- repeated late alerts in same shift/day OR
- early warning existed + ignored + late impact occurred (demo logic)

### Alert payload
- `severity`: info/warn/critical
- `stage`: early/mid/late
- `owner`: plant / oem / both
- `recommended_actions`: containment + preventive
- `evidence_links`: time window, tag charts, events

---

## 6) OEM “learning & scaling” views (must exist)

Even with synthetic data:
- **Cross‑machine drift ranking** (which machines degrade fastest)
- **Design stress index** per machine/profile/pattern
- **Variance heatmap** across machines/tags
- **Usage clustering** (optional)
- **Design margin view** (how close signals operate to “limits”)

---

## 7) ISO/QMS assurance layer requirements

Entities & workflows:
- NCR created from late alerts (with evidence)
- RCA (5‑Why) linked to NCR
- CAPA linked to NCR; include “OEM design CAPA”
- SOP update request (plant‑owned) linked to recurring patterns
- Knowledge Base entry created on closure (lesson learned + playbook update)
- Audit trail: acknowledgements, actions, timestamps, attachments

---

## 8) Role‑based dashboards (screens & minimum content)

### Plant Operator dashboard
- live machine state (run/stop/auto)
- traffic light status
- active alerts with “do this now”
- acknowledge / mark done

### Plant Manager dashboard
- micro‑stops per hour, cumulative micro‑stop time
- cycle‑time stability trend
- alert aging + response time
- “today vs baseline”
- escalate button when unresolved

### OEM Service dashboard
- correlation plots (e.g., feeder current vs stop bursts)
- alert recurrence timeline
- per‑machine health summary
- evidence download view

### OEM Engineering dashboard
- cross‑machine drift ranking
- stress index by profile/pattern
- variance heatmap
- “design weakness candidates” list (derived from rules)

### Quality dashboards
- **Plant**: NCR list/status/aging, CAPA list/status, links alert→NCR→RCA→CAPA→closure, prevented NCR counters
- **OEM**: recurring failure modes across fleet, design CAPA list, FMEA update suggestions (structured placeholders)

---

## 9) n8n workflow requirements (orchestration)

n8n is for orchestration (not core analytics):
- n8n receives webhook events:
  - `alert.created`
  - `alert.escalated`
  - `ncr.created`
  - `capa.updated`
- n8n routes notifications (email/Slack/Teams placeholders)
- n8n can auto‑create NCR on late alerts via API call (or backend creates NCR and n8n only logs/notifies)

---

## 10) Technical architecture & recommended stack

### Monorepo (TypeScript end‑to‑end)
- Frontend: **React + Vite + TypeScript**
- Backend: **Node.js + Fastify (or Express) + TypeScript**
- Realtime: **Socket.IO** (or native WS)
- DB: **PostgreSQL** (Docker) using **Prisma**
- Charts: **Recharts** or **Plotly**
- Auth: JWT + RBAC (demo‑grade)

### docker‑compose services
- `api`
- `web`
- `postgres`
- `n8n` (proto config; sqlite ok)
- optional: `redis` (not required)

---

## 11) Data model (DB tables)

### Core
- `User(id, name, email, role, password_hash?)`
- `Machine(id, name, oem_model, plant_name)`
- `SimulationConfig(id, machine_id, profile, pattern, drift_rate, noise_level, recovery_probability, created_by, created_at)`
- `TagSample(id, machine_id, ts, tag_name, value_bool?, value_float?, value_int?, run_id)`
- `DerivedFeature(id, machine_id, ts_window_start, ts_window_end, feature_name, value, run_id)`

### Alerts & actions
- `Alert(id, machine_id, created_at, stage, severity, owner, title, description, status, acknowledged_by?, acknowledged_at?, closed_at?, run_id)`
- `AlertEvidence(id, alert_id, type, ref)`
- `ActionRecommendation(id, alert_id, action_type: containment|preventive|oem_design, text, owner: plant|oem)`

### ISO/QMS
- `NCR(id, machine_id, alert_id?, created_at, status, impact_summary, raised_by, owner_org: plant|oem)`
- `RCA(id, ncr_id, method, content_json, completed_by?, completed_at?)`
- `CAPA(id, ncr_id, type: corrective|preventive|design, owner_org, status, due_date?, actions_json)`
- `SOPUpdate(id, related_alert_id?, related_capa_id?, status, description, owner_org)`
- `KnowledgeBaseEntry(id, title, tags_json, linked_entities_json, content_md, created_at)`

---

## 12) API & event contracts

### REST endpoints (minimum)

**Auth**
- `POST /api/auth/login` → JWT
- `GET /api/me`

**Machines**
- `GET /api/machines`
- `POST /api/machines`
- `GET /api/machines/:id`

**Simulation control**
- `POST /api/simulations/start` (machine_ids, config)
- `POST /api/simulations/pause`
- `POST /api/simulations/reset`
- `POST /api/simulations/inject-event` (type, params)

**Telemetry**
- `GET /api/machines/:id/tags?from=&to=`
- `GET /api/machines/:id/features?from=&to=`

**Alerts**
- `GET /api/alerts?roleView=&status=`
- `POST /api/alerts/:id/ack`
- `POST /api/alerts/:id/close`
- `POST /api/alerts/:id/escalate`

**ISO/QMS**
- `GET /api/ncr`
- `POST /api/ncr` (manual raise)
- `GET /api/ncr/:id`
- `POST /api/ncr/:id/rca`
- `POST /api/ncr/:id/capa`
- `POST /api/capa/:id/status`

**n8n webhooks**
- `POST /api/webhooks/n8n/alert-created`
- `POST /api/webhooks/n8n/ncr-created` etc.

### WebSocket events
- `telemetry.sample` (machine_id, ts, tags{...})
- `alert.created`
- `alert.updated`
- `ncr.created`
- `simulation.state`

---

## 13) Alert logic (implementable proto rules)

Baseline‑relative per machine/run. Rolling windows and persistence.

Suggested constants (make configurable):
- Early window: 5–30 min (demo choice)
- Mid window: 15–60 min
- Late window: 60–120 min or stop‑cluster logic

Examples:
- **Early: Feeder load drifting**
  - `rolling_mean(feeder_motor_current)` > `baseline_mean * (1 + 0.10)` for 30 min → early/warn  
  - if `rolling_std` > `baseline_std * 1.5` → escalate
- **Mid: Cycle instability**
  - `rolling_std(cycle_time)` > `baseline_std * 2.0` for 15 min → mid/warn
- **Mid: Operator masking**
  - reset‑rate/hr > threshold OR auto‑toggles/hr > N → mid/info→warn
- **Late: Micro‑stop burst**
  - stops derived from `machine_stop==true` durations  
  - if `count(stops<60s) >= 5/hr` while auto_mode true → late/warn  
  - sustained 2 hrs OR jam_count increments → late/critical
- **NCR**
  - NCR on late/critical OR repeated late/warn ≥3/shift  
  - evidence window attached: last 2 hrs telemetry + alert history

---

## 14) UI requirements (routes)

- `/login`
- `/control` (simulation control + machine/profile/pattern sliders)
- `/plant/operator`
- `/plant/manager`
- `/oem/service`
- `/oem/engineering`
- `/quality/plant`
- `/quality/oem`
- `/admin` (users, configs, demo presets)

### Demo presets (required)
- “Healthy baseline”
- “Pattern A escalation to NCR”
- “Pattern B utility instability”
- “Pattern C operator masking then failure”

---

## 15) Acceptance criteria (Definition of Done)

### Demo credibility
- Changing UI sliders changes multiple tags live and changes alert outcomes.
- Patterns A/B/C produce distinct sequences (early→mid→late).

### Role correctness
- Operator view shows only actions + traffic light.
- OEM engineering view shows cross‑machine comparisons and design insights.

### ISO loop
- Late alert can create NCR automatically.
- NCR links to evidence; CAPA can be created and closed; KB entry created on closure.

### n8n
- At least one sample n8n workflow running: consumes `alert.created`, routes notification, logs.

---

## 16) Repo structure (generate)

```text
cbm-proto/
  apps/
    web/                 # React UI
    api/                 # Node/Fastify API + WS
  packages/
    simulator/           # synthetic generator + patterns/profiles
    shared/              # types, constants, RBAC, event schemas
  infra/
    docker-compose.yml
    n8n/
      workflows/         # exported n8n json
  prisma/
    schema.prisma
  docs/
    DEMO_SCRIPT.md
    ROLE_BOUNDARY_RACI.md
    ALERT_RULES.md
```

---

## 17) Environment variables

API:
- `DATABASE_URL=postgresql://...`
- `JWT_SECRET=...`
- `WS_ORIGIN=http://localhost:5173`
- `N8N_WEBHOOK_URL=http://n8n:5678/webhook/...` (optional)
- `SIM_TICK_MS=1000`

WEB:
- `VITE_API_URL=http://localhost:3000`
- `VITE_WS_URL=ws://localhost:3000`

---

## 18) Kiro prompt (copy/paste)

```text
Generate a TypeScript monorepo implementing the CBM prototype described in this specification.

Must include:
1) Synthetic simulator for 10 PLC tags with UI controls for:
   - multiple machines
   - usage profiles (normal/aggressive/poor_pm)
   - patterns A/B/C
   - drift/noise/recovery sliders
   - inject events
   - websocket streaming + DB persistence

2) Backend API (Node + Fastify or Express) with:
   - Postgres + Prisma schema
   - REST endpoints and websocket events defined in the spec
   - alert engine implementing early/mid/late rules (baseline-relative, rolling windows, persistence)
   - NCR creation rules on late alerts
   - RBAC for roles

3) Frontend React dashboards for:
   - Plant Operator, Plant Manager
   - OEM Service, OEM Engineering (cross-machine insights)
   - Quality Plant, Quality OEM
   - Simulation Control page

4) ISO/QMS layer:
   - NCR/RCA/CAPA/SOPUpdate/KnowledgeBase entities
   - UI flows to create/update/close with evidence linkage

5) docker-compose:
   - web, api, postgres, n8n
   - include at least one sample n8n workflow JSON that consumes alert.created and logs/forwards it

6) Provide docs:
   - DEMO_SCRIPT.md (20-min demo story)
   - ALERT_RULES.md (constants + how to tune)
   - ROLE_BOUNDARY_RACI.md
```

---


---

# Cloudification Addendum — Serverless AWS Architecture (Lambda + API Gateway + S3 + DynamoDB + Bedrock)

## Goals
1. Deploy the prototype as a **serverless web application** (no servers to manage).
2. Support **multi-tenant demo usage** (multiple OEM/plant stakeholders can log in and run scenarios).
3. Persist **telemetry, alerts, NCR/CAPA evidence**, and demo sessions.
4. Add **LLM-assisted explanations and recommendations** using **Amazon Bedrock (Claude 3.5 Sonnet)**.
5. Add **form-based authentication with email OTP** (Name + Email + Mobile → OTP to email → verify → launch app).

## Non‑Goals (for cloudified proto)
- No PLC connectivity (still synthetic only)
- No closed-loop control actions to the machine
- No guarantees/claims of predictive accuracy

---

## Target AWS Reference Architecture

### Frontend (Web App)
- **S3 (Static site bucket)** to host the React/Next/Vite build output
- **CloudFront** in front of S3 for HTTPS, caching, and WAF integration (recommended)
- **Route 53** (optional) for custom domain

### Backend (APIs + Compute)
- **API Gateway (HTTP API)** exposes REST endpoints to the frontend
- **AWS Lambda** for:
  - session orchestration / scenario config
  - telemetry ingest + storage fanout
  - alert engine (early/mid/late)
  - ISO assurance workflow primitives (NCR/CAPA objects)
  - Bedrock-powered “Explain this alert” and “Suggested actions” text

### Data Stores
- **DynamoDB** for operational entities (machines, sessions, alerts, NCR/CAPA, users)
- **S3 (Data bucket)** for raw time-series objects + evidence exports (CSV/JSON/PDF later)

### Messaging / Workflows
- **EventBridge** for decoupled event routing (telemetry received, alert raised, NCR created)
- **n8n** (existing) remains as orchestration/notification layer; integrates via webhooks from EventBridge/Lambda
  - Alternative (AWS-native): Step Functions + SNS; keep optional.

### Authentication (Phase 1 of cloudified proto)
- **Email OTP** using n8n email node
- OTP verification + JWT session tokens via Lambda
- **DynamoDB TTL** for OTP challenges

> NOTE: For production hardening, replace Phase 1 auth with Cognito; for this proto the custom OTP flow is sufficient and keeps UX aligned with “form + OTP”.

---

## AWS Resources — Minimum Set (MVP)

### S3
1. `cbm-proto-web-<env>`  
   - Static assets (frontend build)
2. `cbm-proto-data-<env>`  
   - `raw/<tenant>/<machineId>/<yyyy>/<mm>/<dd>/<hh>/<minute>.jsonl`
   - `exports/<tenant>/<artifactType>/<id>.<ext>` (NCR export, evidence packs)

### DynamoDB Tables
1. **Users**
   - `pk` = `USER#<email>`
   - attributes: `fullName`, `mobile`, `createdAt`, `lastLoginAt`, `status`
2. **OtpChallenges** (TTL enabled)
   - `pk` = `OTP#<email>`
   - attributes: `otpHash`, `expiresAt` (TTL), `attempts`, `createdAt`, `mobileSnapshot`
3. **Tenants** (optional for proto; can be 1 default tenant)
   - `pk` = `TENANT#<tenantId>`
   - attributes: `name`, `createdAt`
4. **Machines**
   - `pk` = `TENANT#<tenantId>`
   - `sk` = `MACHINE#<machineId>`
   - attributes: `displayName`, `designVariant`, `usageProfile`, `createdAt`
5. **Sessions**
   - `pk` = `TENANT#<tenantId>`
   - `sk` = `SESSION#<sessionId>`
   - attributes: `machineIds[]`, `pattern`, `driftRate`, `noise`, `startedAt`, `endedAt`, `status`
6. **TelemetryIndex** (lightweight index; raw data lives in S3)
   - `pk` = `TENANT#<tenantId>#MACHINE#<machineId>`
   - `sk` = `TS#<isoMinute>`  
   - attributes: `s3Key`, `sampleCount`
7. **Alerts**
   - `pk` = `TENANT#<tenantId>#MACHINE#<machineId>`
   - `sk` = `ALERT#<timestamp>#<alertId>`
   - attributes: `severity` (EARLY|MID|LATE), `type`, `status` (OPEN|ACK|CLOSED), `owner` (PLANT|OEM), `summary`, `evidenceRefs[]`
8. **Ncrs**
   - `pk` = `TENANT#<tenantId>`
   - `sk` = `NCR#<ncrId>`
   - attributes: `machineId`, `triggerAlertIds[]`, `openedAt`, `status`, `impactSummary`, `rca`, `capaIds[]`
9. **Capas**
   - `pk` = `TENANT#<tenantId>`
   - `sk` = `CAPA#<capaId>`
   - attributes: `linkedNcrId`, `actions[]`, `owner` (PLANT|OEM), `dueDate`, `status`

---

## API Specification (HTTP API)

### Auth APIs (Form + Email OTP)
1. `POST /auth/request-otp`
   - body: `{ "fullName": "...", "email": "...", "mobile": "..." }`
   - behavior:
     - validate inputs
     - create/update `Users` (status=PENDING)
     - generate OTP (6 digits), store hash in `OtpChallenges` with TTL=5–10 min
     - send OTP via SES to `email`
   - response: `{ "ok": true, "challengeExpiresInSec": 600 }`

2. `POST /auth/verify-otp`
   - body: `{ "email": "...", "otp": "123456" }`
   - behavior:
     - verify OTP hash + attempts limit
     - update user status=ACTIVE, lastLoginAt
     - return **JWT access token** (signed by Lambda) and basic profile
   - response: `{ "token": "<jwt>", "profile": { "fullName": "...", "email": "...", "mobile": "..." } }`

3. `GET /me`
   - headers: `Authorization: Bearer <jwt>`
   - response: `{ "profile": ... , "tenantId": "default" }`

> JWT signing: use KMS or a Lambda env secret; store `kid` and rotate later. For proto, a single signing key is acceptable.

### Prototype APIs (Core)
4. `GET /machines`
5. `POST /machines` (create machine instances for demo)
6. `POST /sessions/start`
   - create a simulation session; returns sessionId
7. `POST /sessions/{sessionId}/step`
   - generates next tick (or batch) of telemetry for chosen pattern/profile and persists it
8. `POST /sessions/{sessionId}/stop`

### Telemetry + Alerts
9. `GET /machines/{machineId}/telemetry?from=&to=`
10. `GET /machines/{machineId}/alerts?status=OPEN`
11. `POST /alerts/{alertId}/ack`
12. `POST /alerts/{alertId}/close`

### ISO Assurance Layer
13. `POST /ncrs` (create NCR from late alert(s))
14. `GET /ncrs`
15. `POST /ncrs/{ncrId}/rca`
16. `POST /capas` (link to NCR)
17. `POST /capas/{capaId}/status`

### Bedrock Assist (Explainability)
18. `POST /assist/explain-alert`
   - body: `{ "machineId": "...", "alertId": "...", "audience": "PLANT|OEM" }`
   - response: `{ "explanation": "...", "suggestedChecks": ["..."], "containment": ["..."], "preventive": ["..."] }`

---

## Lambda Functions (Logical)

1. **AuthRequestOtpFn**
2. **AuthVerifyOtpFn**
3. **MachinesFn** (list/create)
4. **SessionFn** (start/stop)
5. **SimStepFn**
   - Generates synthetic data **server-side** (so demo cannot be accused of hardcoding in UI)
   - Also allow a mode where UI generates and backend only persists (toggle)
6. **AlertEngineFn**
   - Triggered by EventBridge “TelemetryBatchStored” OR called inline by SimStepFn
   - Runs:
     - drift detection (rolling mean/variance vs baseline)
     - instability detection (cycle_time variance, correlation)
     - late event detection (stop burst/jam rate)
     - owner mapping (PLANT vs OEM)
7. **AssuranceFn**
   - Creates NCR objects when late alert criteria met (or on user action)
8. **BedrockAssistFn**
   - Calls Bedrock Runtime with Claude 3.5 Sonnet to produce audience-specific text:
     - “What happened / why likely / what to check / when to escalate”
     - “Design insight for OEM: which subsystem is weak under which usage profile”

---

## Bedrock Integration Requirements (Claude 3.5 Sonnet)

### Configuration
- `BEDROCK_MODEL_ID` as environment variable (do not hardcode)
- Request/response logging: log token usage and latency (CloudWatch)

### Prompting Rules (for credible OEM/plant output)
- Use structured JSON output from the model to keep UI deterministic.
- Prompts must include:
  - alert type + severity + evidence snippets (summaries, not full raw time-series)
  - role/audience (PLANT operator vs OEM service vs OEM design)
  - allowed action vocabulary (clean/lube/inspect, check utilities, revalidate maintenance, etc.)
- Include a “no overclaim” clause in the prompt:
  - “This is behavioural inference from PLC-like signals; recommend checks, not guarantees.”

### Example Model Output Schema
```json
{
  "summary": "Vacuum efficiency degrading; recovery time rising.",
  "likely_causes": ["Clogged filter", "Minor hose leak"],
  "checks_now": ["Clean filter", "Inspect vacuum hose joints"],
  "containment": ["Reduce speed by 5% if picks fail repeatedly"],
  "preventive": ["Add weekly filter inspection to SOP"],
  "escalate_if": ["Alert persists for > 2 shifts", "Jam_count increases"]
}
```

---

## Authentication UX Requirements (Frontend)
1. Login page contains form fields:
   - Full name (required)
   - Email (required)
   - Mobile (required)
2. On submit:
   - call `/auth/request-otp`
3. OTP page:
   - input OTP (6 digits)
   - call `/auth/verify-otp`
4. On success:
   - store JWT in secure storage (memory preferred; fallback localStorage for proto)
   - load application shell and dashboards
5. Logout clears token.

Security notes (proto-friendly):
- Rate limit OTP requests (per email + IP) using DynamoDB counters or API Gateway throttling.
- Max OTP verify attempts (e.g., 5).

---

## Role Model (Proto)
- Roles: `PLANT`, `OEM_SERVICE`, `OEM_OWNER`, `QUALITY`
- For proto, role can be assigned:
  - by email domain allowlist, or
  - via admin toggle in `Users` table
- Frontend must render dashboards based on role.

---

## Observability & Audit Evidence (Minimum)
- CloudWatch Logs for all Lambdas (structured JSON logs)
- Correlation IDs:
  - `sessionId`, `machineId`, `alertId`, `ncrId`
- Evidence link pattern:
  - Every alert stores references to S3 keys for raw telemetry and to derived feature snapshots.

---

## Deployment (Kiro-Friendly)
Choose one (recommend **AWS SAM** for speed):
- `infrastructure/sam/template.yaml`
- `backend/` Lambda handlers (TypeScript or Python)
- `frontend/` web app

### Required Environment Variables
- `STAGE` (dev|prod)
- `DATA_BUCKET`
- `WEB_BUCKET`
- `DDB_TABLE_USERS`, `DDB_TABLE_ALERTS`, etc.
- `SES_FROM_EMAIL`
- `JWT_SIGNING_SECRET` (or KMS key id)
- `BEDROCK_MODEL_ID`

---

## Acceptance Criteria (Cloudified Proto)
1. User can log in via **form + email OTP** and reach dashboards.
2. User can run **Pattern A/B/C** with sliders and see:
   - correlated tag changes in real-time
   - early/mid/late alerts firing based on logic (not hardcoded)
3. System can show **Plant dashboards** and **OEM dashboards** with different content.
4. Late alerts can be converted to **NCR** with evidence view; CAPA can be opened/closed.
5. “Explain alert” produces role-appropriate text via Bedrock and is stored as part of evidence.

