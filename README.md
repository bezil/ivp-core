# ivp-core

Vue 3 SDK for the **Intent Verification Protocol (IVP)**.

> **Patent Pending**: Intent Verification Protocol (IVP), including latency-aware input throttling, confidence scoring, cognitive handshakes, and temporary privilege-token patterns described by this SDK, is patent pending. Unauthorized copying or derivative implementations intended to bypass attribution or ownership are discouraged.

`ivp-core` helps Vue applications verify user intent before high-risk actions are transmitted. It is designed for workflows where latency, panic clicks, double submissions, or reflexive actions can trigger costly mistakes.

Example use cases:

- Trading and fintech order confirmation
- Payment approval and transfer confirmation
- DevOps deploy/delete/restart commands
- Admin dashboards with destructive actions
- Booking, checkout, and duplicate transaction prevention

## Status

This repository is a public proof of concept. Developers can clone it, inspect the SDK source, and install dependencies on their own development machine before testing or integrating it.

## Install

From GitHub after cloning:

```bash
git clone <repository-url>
cd ivp-core
npm install
npm run build
```

From a nearby local project during development:

```bash
npm install ../ivp-core
```

After npm publication later, the package can be installed as a normal npm dependency.

## Vue plugin setup

```ts
import { createApp } from 'vue';
import { createIvpPlugin } from 'ivp-core';
import App from './App.vue';

createApp(App)
  .use(
    createIvpPlugin({
      endpoint: '/api/ivp/verify',
      appId: 'my-vue-app'
    })
  )
  .mount('#app');
```

If `endpoint` is omitted, the SDK uses deterministic local proof-of-concept verification.

## Composable usage

```vue
<script setup lang="ts">
import { IvpVerificationBadge, useIvpVerification } from 'ivp-core';

const { verify, result, loading, error, reset } = useIvpVerification();

async function approveTransfer() {
  const verification = await verify({
    subjectId: 'user_123',
    sessionId: 'session_abc',
    intent: 'approve-transfer',
    action: {
      type: 'transfer.approve',
      amount: 10000,
      currency: 'USD',
      riskLevel: 'high'
    }
  });

  if (verification.verified) {
    // Continue with the protected action.
  }
}
</script>

<template>
  <button :disabled="loading" @click="approveTransfer">
    Approve transfer
  </button>

  <IvpVerificationBadge :result="result" :pending="loading" />
  <p v-if="error">{{ error.message }}</p>
  <button @click="reset">Reset</button>
</template>
```

## Core TypeScript usage

```ts
import { createIvpVerifier } from 'ivp-core';

const ivp = createIvpVerifier({
  endpoint: '/api/ivp/verify',
  appId: 'checkout-app'
});

const result = await ivp.verify({
  subjectId: 'user_123',
  intent: 'confirm-sensitive-action',
  action: {
    type: 'payment.approve',
    amount: 2500,
    currency: 'USD',
    riskLevel: 'high'
  }
});

if (result.verified) {
  // Send or execute the high-risk action.
}
```

## Verification endpoint contract

When `endpoint` is configured, the SDK sends a `POST` request with JSON:

```json
{
  "subjectId": "user_123",
  "intent": "approve-transfer",
  "action": {
    "type": "transfer.approve",
    "amount": 10000,
    "currency": "USD",
    "riskLevel": "high"
  },
  "timestamp": 1790000000000
}
```

The endpoint should return:

```json
{
  "verified": true,
  "confidence": 0.92,
  "reason": "Intent verified",
  "timestamp": 1790000000000,
  "proofId": "proof_123",
  "challengeRequired": false
}
```

## Example app

```bash
npm install
npm run build
npm --prefix examples/vue-basic install
npm run example:dev
```

Open the local Vite URL printed by the command.

## Development

```bash
npm install
npm run typecheck
npm run test
npm run build
```

## Public API

```ts
createIvpVerifier(options)
verifyIntent(input, options)
createIvpPlugin(options)
useIvpVerification()
IvpVerificationBadge
```

## Notes for integrators

- Keep Vue as a peer dependency in consuming apps.
- Use local POC mode for demos only.
- For production, connect `endpoint` to a server-side IVP verifier that can inspect session history, latency metrics, challenge responses, and signed privilege tokens.
- Add a second confirmation or cognitive challenge before critical actions when `challengeRequired` is true.

## License and patent notice

See `LICENSE`. Patent pending notice applies to IVP concepts and SDK patterns described in this repository.
