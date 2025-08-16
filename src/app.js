import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import paymentsRouter from './routes/payments.js';
import webhookRouter from './routes/webhook.js';

const app = express();

// Security & logging
app.use(helmet());
app.use(cors());
app.use(morgan('dev'));

// IMPORTANT: Returns the raw Buffer of the request body, without parsing it into JSON.
// // <Buffer 7b 22 65 76 65 6e 74 ... >
app.use('/webhook/payments', express.raw({ type: 'application/json' }));

// For all other JSON routes, use the standard JSON parser
app.use(express.json());

// Routes
app.use('/webhook', webhookRouter);
app.use('/payments', paymentsRouter);

// Health
app.get('/health', (req, res) => res.json({ ok: true }));

// 404
app.use((req, res) => res.status(404).json({ error: 'Not found' }));

export default app;
