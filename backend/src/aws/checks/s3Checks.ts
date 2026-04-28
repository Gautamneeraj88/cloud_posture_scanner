import {
  S3Client,
  ListBucketsCommand,
  GetBucketLocationCommand,
  GetBucketEncryptionCommand,
  GetBucketPolicyStatusCommand,
} from "@aws-sdk/client-s3";
import type { CISCheckResult } from "../../types/index";

const baseClient = new S3Client({ region: process.env.AWS_REGION });

function clientFor(region: string): S3Client {
  return new S3Client({ region });
}

async function getAllBucketsWithRegion(): Promise<
  Array<{ name: string; regional: S3Client }>
> {
  const { Buckets } = await baseClient.send(new ListBucketsCommand({}));

  return Promise.all(
    (Buckets ?? []).map(async (b) => {
      const name = b.Name!;
      let region = "us-east-1";
      try {
        const loc = await baseClient.send(
          new GetBucketLocationCommand({ Bucket: name })
        );
        region = loc.LocationConstraint ?? "us-east-1";
      } catch {}
      return { name, regional: clientFor(region) };
    })
  );
}

export async function checkNoPublicBuckets(): Promise<CISCheckResult> {
  const buckets = await getAllBucketsWithRegion();
  const publicBuckets: string[] = [];

  for (const { name, regional } of buckets) {
    try {
      const res = await regional.send(
        new GetBucketPolicyStatusCommand({ Bucket: name })
      );
      if (res.PolicyStatus?.IsPublic) publicBuckets.push(name);
    } catch {}
  }

  return {
    checkId: "CIS-S3-1",
    title: "No S3 buckets publicly accessible",
    status: publicBuckets.length === 0 ? "PASS" : "FAIL",
    evidence:
      publicBuckets.length === 0
        ? "All buckets are private"
        : `Public buckets: ${publicBuckets.join(", ")}`,
  };
}

export async function checkAllBucketsEncrypted(): Promise<CISCheckResult> {
  const buckets = await getAllBucketsWithRegion();
  const unencrypted: string[] = [];

  for (const { name, regional } of buckets) {
    try {
      await regional.send(new GetBucketEncryptionCommand({ Bucket: name }));
    } catch {
      unencrypted.push(name);
    }
  }

  return {
    checkId: "CIS-S3-2",
    title: "All S3 buckets have server-side encryption enabled",
    status: unencrypted.length === 0 ? "PASS" : "FAIL",
    evidence:
      unencrypted.length === 0
        ? "All buckets are encrypted"
        : `Unencrypted buckets: ${unencrypted.join(", ")}`,
  };
}
