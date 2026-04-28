import type { CISCheckResult } from "../../types/index";
import { checkNoPublicBuckets, checkAllBucketsEncrypted } from "./s3Checks";
import { checkRootMFA } from "./iamChecks";
import { checkCloudTrailEnabled } from "./cloudtrailChecks";
import { checkNoOpenSSHRDP } from "./sgChecks";

export async function runAllChecks(): Promise<CISCheckResult[]> {
  // Promise.allSettled so one failing check never aborts the scan
  const results = await Promise.allSettled([
    checkNoPublicBuckets(),     // CIS-S3-1
    checkAllBucketsEncrypted(), // CIS-S3-2
    checkRootMFA(),             // CIS-IAM-1
    checkCloudTrailEnabled(),   // CIS-CT-1
    checkNoOpenSSHRDP(),        // CIS-SG-1
  ]);

  return results.map((result, i) => {
    if (result.status === "fulfilled") return result.value;
    return {
      checkId: `CHECK-${i}`,
      title: "Unknown check",
      status: "ERROR" as const,
      evidence: (result.reason as Error)?.message ?? "Unknown error",
    };
  });
}
