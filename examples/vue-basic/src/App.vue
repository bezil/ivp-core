<script setup lang="ts">
import { IvpVerificationBadge, useIvpVerification } from 'ivp-core';

const { verify, result, loading, error, reset } = useIvpVerification();

async function verifyHighValueAction() {
  await verify({
    subjectId: 'demo_user_123',
    sessionId: 'demo_session',
    intent: 'approve-high-value-action',
    action: {
      type: 'payment.approve',
      label: 'Approve high-value payment',
      amount: 2500,
      currency: 'USD',
      riskLevel: 'high'
    },
    metadata: {
      source: 'vue-basic-example'
    }
  });
}
</script>

<template>
  <main class="demo-shell">
    <section class="card">
      <p class="eyebrow">Patent Pending IVP Proof of Concept</p>
      <h1>Latency-aware intent verification for Vue 3</h1>
      <p>
        This demo verifies a high-risk user action before it is sent to a server.
        Replace the local verifier with your IVP endpoint when integrating.
      </p>

      <div class="actions">
        <button :disabled="loading" @click="verifyHighValueAction">
          {{ loading ? 'Verifying...' : 'Verify high-value action' }}
        </button>
        <button type="button" @click="reset">Reset</button>
      </div>

      <IvpVerificationBadge :result="result" :pending="loading" />

      <p v-if="error" class="error">{{ error.message }}</p>
      <pre v-if="result">{{ JSON.stringify(result, null, 2) }}</pre>
    </section>
  </main>
</template>

<style scoped>
.demo-shell {
  min-height: 100vh;
  display: grid;
  place-items: center;
  background: #0f172a;
  color: #0f172a;
  font-family: Inter, ui-sans-serif, system-ui, sans-serif;
  padding: 2rem;
}

.card {
  max-width: 720px;
  border-radius: 24px;
  background: white;
  padding: 2rem;
  box-shadow: 0 24px 80px rgba(15, 23, 42, 0.4);
}

.eyebrow {
  color: #4f46e5;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  font-size: 0.75rem;
}

.actions {
  display: flex;
  gap: 0.75rem;
  margin: 1.5rem 0;
}

button {
  border: 0;
  border-radius: 999px;
  background: #4f46e5;
  color: white;
  cursor: pointer;
  font-weight: 700;
  padding: 0.75rem 1rem;
}

button + button {
  background: #64748b;
}

button:disabled {
  cursor: wait;
  opacity: 0.7;
}

.error {
  color: #b91c1c;
}

pre {
  overflow-x: auto;
  border-radius: 12px;
  background: #f8fafc;
  padding: 1rem;
}
</style>
