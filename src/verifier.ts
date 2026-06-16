import type { IvpVerificationInput, IvpVerificationResult, IvpVerifier, IvpVerifierOptions } from './types';

const DEFAULT_LOCAL_CONFIDENCE = 0.75;

export function createIvpVerifier(options: IvpVerifierOptions = {}): IvpVerifier {
  return {
    verify(input: IvpVerificationInput) {
      return verifyIntent(input, options);
    }
  };
}

export async function verifyIntent(
  input: IvpVerificationInput,
  options: IvpVerifierOptions = {}
): Promise<IvpVerificationResult> {
  const validationError = validateInput(input);

  if (validationError) {
    return {
      verified: false,
      confidence: 0,
      reason: validationError,
      timestamp: Date.now(),
      challengeRequired: true
    };
  }

  if (options.endpoint) {
    return verifyWithEndpoint(input, options);
  }

  return {
    verified: true,
    confidence: options.localConfidence ?? DEFAULT_LOCAL_CONFIDENCE,
    reason: 'Local POC verification passed',
    timestamp: Date.now(),
    proofId: createLocalProofId(input)
  };
}

function validateInput(input: IvpVerificationInput): string | null {
  if (!input.subjectId?.trim()) {
    return 'subjectId is required';
  }

  if (!input.intent?.trim()) {
    return 'intent is required';
  }

  if (!input.action?.type?.trim()) {
    return 'action.type is required';
  }

  return null;
}

async function verifyWithEndpoint(
  input: IvpVerificationInput,
  options: IvpVerifierOptions
): Promise<IvpVerificationResult> {
  const fetcher = options.fetcher ?? globalThis.fetch;

  if (!fetcher) {
    return {
      verified: false,
      confidence: 0,
      reason: 'No fetch implementation available',
      timestamp: Date.now(),
      challengeRequired: true
    };
  }

  try {
    const response = await fetcher(options.endpoint!, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        ...(options.appId ? { 'X-IVP-App-Id': options.appId } : {}),
        ...options.headers
      },
      body: JSON.stringify({
        ...input,
        timestamp: input.timestamp ?? Date.now()
      })
    });

    if (!response.ok) {
      return {
        verified: false,
        confidence: 0,
        reason: `IVP endpoint rejected request with status ${response.status}`,
        timestamp: Date.now(),
        challengeRequired: true
      };
    }

    const payload = (await response.json()) as Partial<IvpVerificationResult>;

    return {
      verified: Boolean(payload.verified),
      confidence: normalizeConfidence(payload.confidence),
      reason: payload.reason ?? 'Endpoint verification completed',
      timestamp: payload.timestamp ?? Date.now(),
      proofId: payload.proofId,
      challengeRequired: payload.challengeRequired
    };
  } catch (error) {
    return {
      verified: false,
      confidence: 0,
      reason: error instanceof Error ? error.message : 'IVP endpoint verification failed',
      timestamp: Date.now(),
      challengeRequired: true
    };
  }
}

function normalizeConfidence(confidence: unknown): number {
  if (typeof confidence !== 'number' || Number.isNaN(confidence)) {
    return 0;
  }

  return Math.min(1, Math.max(0, confidence));
}

function createLocalProofId(input: IvpVerificationInput): string {
  const seed = `${input.subjectId}:${input.intent}:${input.action.type}:${input.timestamp ?? Date.now()}`;
  let hash = 0;

  for (let index = 0; index < seed.length; index += 1) {
    hash = (hash << 5) - hash + seed.charCodeAt(index);
    hash |= 0;
  }

  return `ivp_local_${Math.abs(hash).toString(36)}`;
}
