import { IAMClient, GetAccountSummaryCommand } from "@aws-sdk/client-iam";
import type { CISCheckResult } from "../../types/index";

const client = new IAMClient({ region: process.env.AWS_REGION });

export async function checkRootMFA(): Promise<CISCheckResult> {
  try {
    const res = await client.send(new GetAccountSummaryCommand({}));
    const mfaEnabled = res.SummaryMap?.AccountMFAEnabled === 1;

    return {
      checkId: "CIS-IAM-1",
      title: "IAM root account has MFA enabled",
      status: mfaEnabled ? "PASS" : "FAIL",
      evidence: mfaEnabled
        ? "Root account MFA is enabled"
        : "Root account MFA is NOT enabled — critical risk",
    };
  } catch (err) {
    return {
      checkId: "CIS-IAM-1",
      title: "IAM root account has MFA enabled",
      status: "ERROR",
      evidence: `Could not retrieve IAM summary: ${(err as Error).message}`,
    };
  }
}
