import express from 'express';
import pool from '../config/db.js';
import { computeSignature, verifySignature } from '../utils/verifySignature.js';

const router = express.Router();

/**
 * POST /webhook/payments
 * Accepts Razorpay/PayPal-like payload.
 * Validates X-Razorpay-Signature = hmac_sha256(secret, raw_body)
 * Stores event with idempotency by event_id.
 */
router.post('/payments', async (req, res) => {
  try {
    // raw body is available because we mounted express.raw for this route
    const rawBody = req.body;
    if (!rawBody || !(rawBody instanceof Buffer)) {
      return res.status(400).json({ error: 'Invalid or missing raw payload buffer' });
    }

    const signatureHeader = req.get('X-Razorpay-Signature');
    if (!signatureHeader) {
      return res.status(403).json({ error: 'Missing signature' });
    }

    const expected = computeSignature(rawBody);
    const valid = verifySignature(signatureHeader, expected);

    if (!valid) {
      return res.status(403).json({ error: 'Invalid signature' });
    }

    // Parse JSON after signature validation
    let payload;
    try {
      payload = JSON.parse(rawBody.toString('utf8'));
    } catch (e) {
      return res.status(400).json({ error: 'Invalid JSON' });
    }

    // Extract fields (Razorpay-style mock supported)
    // Support both 'event' and 'event_type' keys; event_id from 'id'
    const event_type = payload.event || payload.event_type || 'unknown';
    const event_id = payload.id || payload.event_id || null;
    const payment_id =
      payload?.payload?.payment?.entity?.id ||
      payload?.resource?.id || // PayPal-like placeholder
      null;

    if (!event_id || !payment_id) {
      return res.status(400).json({ error: 'Missing event_id or payment_id in payload' });
    }

    // Insert into DB with idempotency (unique on event_id)
    const text = `
      INSERT INTO payment_events (event_id, payment_id, event_type, payload)
      VALUES ($1, $2, $3, $4::jsonb)
      ON CONFLICT (event_id) DO NOTHING
      RETURNING *;
    `;
    const values = [event_id, payment_id, event_type, JSON.stringify(payload)];
    const result = await pool.query(text, values);

    if (result.rowCount === 0) {
      // Duplicate (idempotent)
      return res.status(200).json({ status: 'duplicate_ignored', event_id });
    }

    return res.status(201).json({ status: 'stored', event_id, payment_id });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
