/**
 * ProofTrail — Verifiable memory & logging for AI agents, backed by Filecoin
 * 
 * Usage:
 *   import { ProofTrail } from './prooftrail.js';
 *   const trail = new ProofTrail({ agentId: 'my-bot', apiUrl: 'https://your-prooftrail.railway.app' });
 * 
 *   await trail.log('User asked about Bitcoin price');
 *   await trail.remember('user_name', 'Aaron');
 *   const name = await trail.recall('user_name');
 *   const history = await trail.getHistory();
 */

export class ProofTrail {
  constructor({ agentId, apiUrl }) {
    if (!agentId) throw new Error('ProofTrail: agentId is required');
    if (!apiUrl) throw new Error('ProofTrail: apiUrl is required');
    this.agentId = agentId;
    this.apiUrl = apiUrl.replace(/\/$/, '');
  }

  /**
   * Log an agent action or decision to Filecoin
   * Returns a proof object with CID and dealId
   */
  async log(event, metadata = {}) {
    const res = await fetch(`${this.apiUrl}/log`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId: this.agentId, event, metadata }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'ProofTrail log failed');
    return data;
  }

  /**
   * Store a key/value memory on Filecoin for long-term agent recall
   * Returns a proof object with CID and dealId
   */
  async remember(key, value, metadata = {}) {
    const res = await fetch(`${this.apiUrl}/remember`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ agentId: this.agentId, key, value, metadata }),
    });
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'ProofTrail remember failed');
    return data;
  }

  /**
   * Recall a value previously stored with remember()
   */
  async recall(key) {
    const res = await fetch(`${this.apiUrl}/recall/${this.agentId}/${encodeURIComponent(key)}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'ProofTrail recall failed');
    return data.found ? data.value : null;
  }

  /**
   * Get the full verified history/audit trail for this agent
   */
  async getHistory() {
    const res = await fetch(`${this.apiUrl}/history/${this.agentId}`);
    const data = await res.json();
    if (!data.success) throw new Error(data.error || 'ProofTrail history failed');
    return data.history;
  }
}

// CommonJS support
if (typeof module !== 'undefined') {
  module.exports = { ProofTrail };
}
