import {
  CloudTrailClient,
  DescribeTrailsCommand,
  GetTrailStatusCommand,
} from "@aws-sdk/client-cloudtrail";
import type { CISCheckResult } from "../../types/index";

const client = new CloudTrailClient({ region: process.env.AWS_REGION });

export async function checkCloudTrailEnabled(): Promise<CISCheckResult> {
  try {
    const { trailList } = await client.send(
      new DescribeTrailsCommand({ includeShadowTrails: false })
    );

    if (!trailList || trailList.length === 0) {
      return {
        checkId: "CIS-CT-1",
        title: "CloudTrail is enabled in the region",
        status: "FAIL",
        evidence: `No CloudTrail trails found in ${process.env.AWS_REGION}`,
      };
    }

    const activeTrails: string[] = [];

    for (const trail of trailList) {
      try {
        const status = await client.send(
          new GetTrailStatusCommand({ Name: trail.TrailARN! })
        );
        if (status.IsLogging) activeTrails.push(trail.Name ?? "unnamed");
      } catch {}
    }

    return {
      checkId: "CIS-CT-1",
      title: "CloudTrail is enabled in the region",
      status: activeTrails.length > 0 ? "PASS" : "FAIL",
      evidence:
        activeTrails.length > 0
          ? `Active trails: ${activeTrails.join(", ")}`
          : "No active CloudTrail trails found",
    };
  } catch (err) {
    return {
      checkId: "CIS-CT-1",
      title: "CloudTrail is enabled in the region",
      status: "ERROR",
      evidence: `Error checking CloudTrail: ${(err as Error).message}`,
    };
  }
}
