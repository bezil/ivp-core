<script setup lang="ts">
import type { IvpVerificationResult } from '../../types';

const props = withDefaults(
  defineProps<{
    result?: IvpVerificationResult | null;
    pending?: boolean;
    label?: string;
  }>(),
  {
    result: null,
    pending: false,
    label: 'IVP'
  }
);
</script>

<template>
  <span
    class="ivp-verification-badge"
    :class="{
      'is-pending': props.pending,
      'is-verified': props.result?.verified && !props.pending,
      'is-rejected': props.result && !props.result.verified && !props.pending,
      'is-unknown': !props.result && !props.pending
    }"
  >
    <strong>{{ props.label }}</strong>
    <span v-if="props.pending">Pending</span>
    <span v-else-if="props.result?.verified">Verified {{ Math.round(props.result.confidence * 100) }}%</span>
    <span v-else-if="props.result">Not verified</span>
    <span v-else>Unknown</span>
  </span>
</template>

<style scoped>
.ivp-verification-badge {
  display: inline-flex;
  gap: 0.4rem;
  align-items: center;
  border-radius: 999px;
  padding: 0.35rem 0.7rem;
  background: #eef2ff;
  color: #3730a3;
  font-size: 0.875rem;
}

.is-verified {
  background: #dcfce7;
  color: #166534;
}

.is-rejected {
  background: #fee2e2;
  color: #991b1b;
}

.is-pending {
  background: #fef3c7;
  color: #92400e;
}

.is-unknown {
  background: #f1f5f9;
  color: #475569;
}
</style>
