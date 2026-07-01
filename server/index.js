import express from 'express';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import { filecoinService } from './filecoin.js';

const app = express();
app.use(cors());
app.use(express.json());

// Health check
app.get('/', (req, res) => {
  res.json({ status: 'ProofTrail running', version: '1.0.0' });
});

// POST /log — record an agent action/decision to Filecoin
app.post('/log', async (req, res) => {
  try {
    const { agentId, event, metadata = {} } = req.body;
    if (!agentId || !event) {
      return res.status(400).json({ error: 'agentId and event are required' });
    }

    const record = {
      id: uuidv4(),
      agentId,
      type: 'log',
      event,
      metadata,
      timestamp: new Date().toISOString(),
    };

    const { cid, dealId } = await filecoinService.store(record);

    res.json({
      success: true,
      record: { ...record, cid, dealId },
      proof: { cid, dealId, verified: true },
    });
  } catch (err) {
    console.error('log error:', err);
    res.status(500).json({ error: err.message });
  }
});

// POST /remember — store long-term memory for an agent
app.post('/remember', async (req, res) => {
  try {
    const { agentId, key, value, metadata = {} } = req.body;
    if (!agentId || !key || value === undefined) {
      return res.status(400).json({ error: 'agentId, key, and value are required' });
    }

    const record = {
      id: uuidv4(),
      agentId,
      type: 'memory',
      key,
      value,
      metadata,
      timestamp: new Date().toISOString(),
    };

    const { cid, dealId } = await filecoinService.store(record);

    res.json({
      success: true,
      record: { ...record, cid, dealId },
      proof: { cid, dealId, verified: true },
    });
  } catch (err) {
    console.error('remember error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /recall/:agentId/:key — pull memory back by agent + key
app.get('/recall/:agentId/:key', async (req, res) => {
  try {
    const { agentId, key } = req.params;
    const records = await filecoinService.recall(agentId, key);

    if (!records || records.length === 0) {
      return res.json({ success: true, found: false, value: null });
    }

    // Return the most recent entry
    const latest = records.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))[0];
    res.json({ success: true, found: true, ...latest });
  } catch (err) {
    console.error('recall error:', err);
    res.status(500).json({ error: err.message });
  }
});

// GET /history/:agentId — full audit trail for an agent
app.get('/history/:agentId', async (req, res) => {
  try {
    const { agentId } = req.params;
    const history = await filecoinService.getHistory(agentId);

    res.json({
      success: true,
      agentId,
      count: history.length,
      history: history.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)),
    });
  } catch (err) {
    console.error('history error:', err);
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`ProofTrail API running on port ${PORT}`);
});
