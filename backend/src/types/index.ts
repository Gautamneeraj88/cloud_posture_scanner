// ─── Resource Types ───────────────────────────────────────────────────────────

export interface SecurityGroupRef {
  id: string;
  name: string;
}

export interface EC2Instance {
  instanceId: string;
  instanceType: string;
  region: string;
  publicIp: string;
  state: string;
  securityGroups: SecurityGroupRef[];
}

export interface S3Bucket {
  name: string;
  region: string;
  encrypted: boolean;
  isPublic: boolean;
}

// ─── CIS Check Types ──────────────────────────────────────────────────────────

export type CheckStatus = "PASS" | "FAIL" | "ERROR";

export interface CISCheckResult {
  checkId: string;
  title: string;
  status: CheckStatus;
  evidence: string;
}

// ─── Scan Types ───────────────────────────────────────────────────────────────

export interface ScanResult {
  scanId: string;
  timestamp: string;
  instances: EC2Instance[];
  buckets: S3Bucket[];
  cisResults: CISCheckResult[];
}

// ─── API Response Wrapper ─────────────────────────────────────────────────────

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  error?: string;
}
