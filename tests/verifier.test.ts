import { describe, expect, it, vi } from 'vitest';
import { createIvpVerifier, verifyIntent } from '../src';

const validInput = {
  subjectId: 'user_123',
  intent: 'approve-high-value-action',
  action: {
    type: 'payment.approve',
    amount: 2500,
    currency: 'USD',
    riskLevel: 'high' as const
  }
};

describe('createIvpVerifier', () => {
  it('returns a verifier object', async () => {
    const verifier = createIvpVerifier();
    const result = await verifier.verify(validInput);

    expect(result.verified).toBe(true);
    expect(result.confidence).toBe(0.75);
    expect(result.proofId).toMatch(/^ivp_local_/);
  });
});

describe('verifyIntent', () => {
  it('rejects missing subjectId', async () => {
    const result = await verifyIntent({ ...validInput, subjectId: '' });

    expect(result.verified).toBe(false);
    expect(result.challengeRequired).toBe(true);
    expect(result.reason).toBe('subjectId is required');
  });

  it('rejects missing intent', async () => {
    const result = await verifyIntent({ ...validInput, intent: '' });

    expect(result.verified).toBe(false);
    expect(result.reason).toBe('intent is required');
  });

  it('normalizes endpoint responses', async () => {
    const fetcher = vi.fn().mockResolvedValue({
      ok: true,
      json: () => Promise.resolve({ verified: true, confidence: 1.5, proofId: 'server-proof' })
    });

    const result = await verifyIntent(validInput, {
      endpoint: '/api/ivp/verify',
      appId: 'demo-app',
      fetcher: fetcher as unknown as typeof fetch
    });

    expect(fetcher).toHaveBeenCalledWith('/api/ivp/verify', expect.objectContaining({ method: 'POST' }));
    expect(result.verified).toBe(true);
    expect(result.confidence).toBe(1);
    expect(result.proofId).toBe('server-proof');
  });

  it('returns challenge-required result on endpoint failure', async () => {
    const result = await verifyIntent(validInput, {
      endpoint: '/api/ivp/verify',
      fetcher: vi.fn().mockRejectedValue(new Error('network down')) as unknown as typeof fetch
    });

    expect(result.verified).toBe(false);
    expect(result.challengeRequired).toBe(true);
    expect(result.reason).toBe('network down');
  });
});
