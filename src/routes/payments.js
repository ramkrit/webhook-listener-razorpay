import express from 'express';
import pool from '../config/db.js';

const router = express.Router();

/**
 * GET /payments/:payment_id/events
 * Returns all events for a payment_id sorted by received_at ascending.
 */
router.get('/:payment_id/events', async (req, res) => {
  const { payment_id } = req.params;
  try {
    const { rows } = await pool.query(
      `SELECT event_type, received_at
       FROM payment_events
       WHERE payment_id = $1
       ORDER BY received_at ASC`,
      [payment_id]
    );
    return res.json(rows);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'Internal Server Error' });
  }
});

export default router;
