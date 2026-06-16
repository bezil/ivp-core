export type IvpRiskLevel = 'low' | 'medium' | 'high' | 'critical';

export interface IvpActionMetadata {
  type: string;
  label?: string;
  riskLevel?: IvpRiskLevel;
  amount?: number;
  currency?: string;
  target?: string;
  [key: string]: unknown;
}

export interface IvpVerificationInput {
  subjectId: string;
  intent: string;
  action: IvpActionMetadata;
  sessionId?: string;
  timestamp?: number;
  nonce?: string;
  challengeResponse?: string;
  signature?: string;
  metadata?: Record<string, unknown>;
}

export interface IvpVerificationResult {
  verified: boolean;
  confidence: number;
  reason: string;
  timestamp: number;
  proofId?: string;
  challengeRequired?: boolean;
}

export interface IvpVerifierOptions {
  endpoint?: string;
  appId?: string;
  fetcher?: typeof fetch;
  headers?: Record<string, string>;
  localConfidence?: number;
}

export interface IvpVerifier {
  verify(input: IvpVerificationInput): Promise<IvpVerificationResult>;
}

export interface IvpPluginOptions extends IvpVerifierOptions {}
