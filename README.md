# ProofTrail 🔗

**Verifiable memory and logging for AI agents, backed by Filecoin.**

Most AI agents lose their memory when a session ends — and even when they don't, there's no proof the data wasn't tampered with. ProofTrail fixes that. Drop in 3 lines of code and every decision your agent makes, every memory it stores, gets written to Filecoin with a cryptographic proof.

Built for the **FilecoinTLDR Builder Challenge Cycle 2**.

---

## What it does

- `trail.log(event)` — records any agent action or decision to Filecoin
- `trail.remember(key, value)` — stores long-term memory for an agent
- `trail.recall(key)` — pulls that memory back, verified from Filecoin
- `trail.getHistory()` — full tamper-proof audit trail for any agent

Every call returns a **CID** and **deal ID** — on-chain proof the data exists and hasn't changed.

---

## Quickstart

### 1. Clone and install
```bash
git clone https://github.com/your-username/prooftrail
cd prooftrail
npm install
```

### 2. Configure
```bash
cp .env.example .env
# Add your Filecoin private key to .env
```

### 3. Run the API
```bash
npm start
# Server runs on http://localhost:3000
```

### 4. Open the demo
Open `demo/index.html` in your browser. Chat with the demo agent and watch every message get logged to Filecoin in real time.

---

## Plug it into your own agent

```js
import { ProofTrail } from 'prooftrail/client/prooftrail.js';

const trail = new ProofTrail({
  agentId: 'my-trading-bot',
  apiUrl: 'https://your-prooftrail.railway.app',
});

// Log a decision
const proof = await trail.log('Decided to BUY ETH at $3,200', { confidence: 0.87 });
console.log(proof.proof.cid); // Filecoin CID

// Store memory
await trail.remember('last_trade', 'BUY ETH @ 3200');

// Recall it later (even after restart)
const lastTrade = await trail.recall('last_trade');

// Full audit trail
const history = await trail.getHistory();
```

---

## Tech stack

- **Filecoin** via `@filoz/synapse-sdk` — storage, deals, proofs
- **Node.js / Express** — lightweight API server
- **Vanilla JS** — zero-dependency client library
- **Railway** — deployment

---

## Why this matters

AI agents are becoming infrastructure. When an agent makes a financial decision, triggers an action, or claims to remember something — you need to be able to prove what it actually did. ProofTrail makes agent behavior auditable, persistent, and trustless.

Built by Aaron | Crypto Made Easy 🌍
