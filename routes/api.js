// routes/api.js
import express from 'express';
const router = express.Router();

router.get('/health', (req, res) => {
  res.json({ status: 'OK' });
});

router.get('/', (req, res) => {
  res.json({ ok: true });
});

export default router; // <--- default export
