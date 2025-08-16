# Webhook Listener (Node.js + Express + PostgreSQL)

Minimal, secure webhook listener that accepts mocked payment status updates (Razorpay/PayPal style), validates a simulated signature, stores events, and exposes a query API.

## Tech
- Node.js, Express.js
- PostgreSQL (`pg`)
- HMAC SHA256 signature simulation (Razorpay-like)
- Raw body validation for webhook endpoints
- Idempotent event ingestion with unique `event_id`

## Quick Start

### 1) Prerequisites
- Node.js >= 18
- PostgreSQL >= 13
- `psql` CLI in PATH (for migrations)

### 2) Clone & Install
```bash
npm install
```

### 3) Configure Environment
Copy `.env.example` to `.env` and edit if needed:
```bash
cp .env.example .env
```

### 4) Create Database & Run Migration
```bash
createdb webhooks_db || true
npm run migrate
```

### 5) Start Server
```bash
npm run dev
# Server on http://localhost:8000
```

---

## Signature Simulation

For each POST to `/webhook/payments`, send header:

```
X-Razorpay-Signature: <hmac_sha256(secret=test_secret, body=raw_payload)>
```

You **must** compute it over the exact raw file bytes. Helpers are included for Windows.

### 🔹 On Windows (PowerShell)
```powershell
.\scripts\sign.ps1 mock_payloads\payment_authorized.json
# outputs: <hex_signature>
```

---

## Sending Requests

### Windows (PowerShell)
```powershell
$signature = .\scripts\sign.ps1 mock_payloads\payment_authorized.json

curl.exe -X POST http://localhost:8000/webhook/payments `
  -H "Content-Type: application/json" `
  -H "X-Razorpay-Signature: $signature" `
  --data-binary "@mock_payloads\payment_authorized.json"
```

> ⚠️ Always use `--data-binary` (not `-d`) so cURL doesn’t alter the payload — this ensures the signature matches.

---

## Endpoints

- **POST** `/webhook/payments`  
  Validates signature, parses payload, stores event (idempotent).

- **GET** `/payments/:payment_id/events`  
  Returns `[ { event_type, received_at }, ... ]` sorted ascending by `received_at`.

See `DOCS.md` for full API docs.

---

## Testing with Provided Mocks

1) Authorized  

```powershell
# Windows PowerShell
$signature = .\scripts\sign.ps1 mock_payloads\payment_authorized.json
curl.exe -X POST http://localhost:8000/webhook/payments `
  -H "Content-Type: application/json" `
  -H "X-Razorpay-Signature: $signature" `
  --data-binary "@mock_payloads\payment_authorized.json"
```

2) Captured / Failed — just swap in the other mock payloads (`payment_captured.json`, `payment_failed.json`).

3) Query events:
```bash
curl http://localhost:8000/payments/pay_014/events
```

---

## Notes
- Duplicate `event_id` is ignored and returns `{ "status": "duplicate_ignored" }`.
- The webhook route uses `express.raw({ type: 'application/json' })` for reliable signature checks.
- You can also deploy with a single `DATABASE_URL` (Render, Heroku, etc.).
