import {
  S3Client,
  ListBucketsCommand,
  GetBucketLocationCommand,
  GetBucketEncryptionCommand,
  GetBucketPolicyStatusCommand,
} from "@aws-sdk/client-s3";
import type { S3Bucket } from "../../types/index";

const baseClient = new S3Client({ region: process.env.AWS_REGION });

function clientFor(region: string): S3Client {
  return new S3Client({ region });
}

async function getBucketRegion(name: string): Promise<string> {
  try {
    const res = await baseClient.send(
      new GetBucketLocationCommand({ Bucket: name })
    );
    return res.LocationConstraint ?? "us-east-1";
  } catch {
    return process.env.AWS_REGION ?? "us-east-1";
  }
}

export async function discoverS3Buckets(): Promise<S3Bucket[]> {
  const { Buckets } = await baseClient.send(new ListBucketsCommand({}));
  const buckets: S3Bucket[] = [];

  for (const bucket of Buckets ?? []) {
    const name = bucket.Name!;
    const region = await getBucketRegion(name);
    const regional = clientFor(region);

    let encrypted = false;
    try {
      await regional.send(new GetBucketEncryptionCommand({ Bucket: name }));
      encrypted = true;
    } catch {}

    let isPublic = false;
    try {
      const policy = await regional.send(
        new GetBucketPolicyStatusCommand({ Bucket: name })
      );
      isPublic = policy.PolicyStatus?.IsPublic ?? false;
    } catch {}

    buckets.push({ name, region, encrypted, isPublic });
  }

  return buckets;
}
