# API Documentation

## Authentication
No auth for GET. Webhook uses signature header for authenticity:
`X-Razorpay-Signature = hmac_sha256(secret='test_secret', body=<raw_json>)`

## POST /webhook/payments

**Headers**
- `Content-Type: application/json`
- `X-Razorpay-Signature: <hex digest>`

**Body (Razorpay-like example)**
```json
{
  "event": "payment.authorized",
  "payload": {
    "payment": {
      "entity": {
        "id": "pay_014",
        "status": "authorized",
        "amount": 5000,
        "currency": "INR"
      }
    }
  },
  "created_at": 1751889865,
  "id": "evt_auth_014"
}
```

**Responses**
- `201 Created`
```json
{ "status": "stored", "event_id": "evt_auth_014", "payment_id": "pay_014" }
```
- `200 OK (Duplicate)`
```json
{ "status": "duplicate_ignored", "event_id": "evt_auth_014" }
```
- `403 Forbidden` if signature missing/invalid
- `400 Bad Request` if invalid JSON / missing fields

---

## GET /payments/:payment_id/events

**Response**
```json
[
  { "event_type": "payment_authorized", "received_at": "2025-07-08T12:00:00Z" },
  { "event_type": "payment_captured", "received_at": "2025-07-08T12:01:23Z" }
]
```
> Returned rows reflect the actual stored `event_type` and ingestion time.

**Notes**
- Sorted by `received_at` ascending.
- Does not require authentication.
