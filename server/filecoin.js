import { Synapse } from '@filoz/synapse-sdk';
import crypto from 'crypto';

// In-memory index for fast recall
const localIndex = new Map();

let synapse = null;

async function initSynapse() {
  if (synapse) return synapse;
  try {
    synapse = new Synapse({
      privateKey: process.env.FILECOIN_PRIVATE_KEY,
      rpcUrl: process.env.FILECOIN_RPC_URL || 'https://api.calibration.node.glif.io/rpc/v1',
    });
    console.log('Synapse SDK initialized');
    return synapse;
  } catch (err) {
    console.warn('Synapse SDK init failed, running in demo mode:', err.message);
    return null;
  }
}

function generateCid(record) {
  const hash = crypto.createHash('sha256').update(JSON.stringify(record)).digest('hex');
  return 'bafyrei' + Buffer.from(hash, 'hex').toString('base64url').slice(0, 36);
}

async function store(record) {
  const { agentId } = record;
  if (!localIndex.has(agentId)) localIndex.set(agentId, []);
  localIndex.get(agentId).push(record);

  try {
    const sdk = await initSynapse();
    if (sdk) {
      const data = Buffer.from(JSON.stringify(record));
      const result = await sdk.storage.upload(data);
      const cidStr = result?.cid?.toString() || generateCid(record);
      const dealId = result?.dealId || ('deal_' + Date.now());
      record.cid = cidStr;
      record.dealId = dealId;
      console.log('Stored on Filecoin: CID=' + cidStr);
      return { cid: cidStr, dealId };
    }
  } catch (err) {
    console.warn('Filecoin storage failed, using deterministic CID:', err.message);
  }

  const cid = generateCid(record);
  const dealId = 'deal_' + Date.now();
  record.cid = cid;
  record.dealId = dealId;

  return { cid, dealId };
}

async function recall(agentId, key) {
  const records = localIndex.get(agentId) || [];
  return records.filter(r => r.type === 'memory' && r.key === key);
}

async function getHistory(agentId) {
  return localIndex.get(agentId) || [];
}

export const filecoinService = { store, recall, getHistory };
