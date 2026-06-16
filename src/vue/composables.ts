import { inject, ref } from 'vue';
import { createIvpVerifier } from '../verifier';
import type { IvpVerificationInput, IvpVerificationResult, IvpVerifier } from '../types';
import { ivpVerifierKey } from './plugin';

export function useIvpVerification(verifierOverride?: IvpVerifier) {
  const injectedVerifier = inject(ivpVerifierKey, null);
  const verifier = verifierOverride ?? injectedVerifier ?? createIvpVerifier();

  const result = ref<IvpVerificationResult | null>(null);
  const loading = ref(false);
  const error = ref<Error | null>(null);

  async function verify(input: IvpVerificationInput) {
    loading.value = true;
    error.value = null;

    try {
      const verificationResult = await verifier.verify(input);
      result.value = verificationResult;
      return verificationResult;
    } catch (caughtError) {
      const normalizedError = caughtError instanceof Error ? caughtError : new Error('IVP verification failed');
      error.value = normalizedError;
      throw normalizedError;
    } finally {
      loading.value = false;
    }
  }

  function reset() {
    result.value = null;
    loading.value = false;
    error.value = null;
  }

  return {
    verify,
    result,
    loading,
    error,
    reset
  };
}
