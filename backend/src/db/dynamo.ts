import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
} from "@aws-sdk/lib-dynamodb";
import type { EC2Instance, S3Bucket, CISCheckResult } from "../types/index";

const raw = new DynamoDBClient({ region: process.env.AWS_REGION });
const db = DynamoDBDocumentClient.from(raw);

const RESOURCES_TABLE = "scan-resources";
const CIS_TABLE = "cis-results";

// ─── Write ────────────────────────────────────────────────────────────────────

export async function saveInstances(
  scanId: string,
  timestamp: string,
  instances: EC2Instance[]
): Promise<void> {
  await db.send(
    new PutCommand({
      TableName: RESOURCES_TABLE,
      Item: {
        resourceType: "EC2",
        scanId: timestamp, // ISO timestamp sorts lexicographically — enables ScanIndexForward: false
        data: instances,
        actualScanId: scanId,
        timestamp,
      },
    })
  );
}

export async function saveBuckets(
  scanId: string,
  timestamp: string,
  buckets: S3Bucket[]
): Promise<void> {
  await db.send(
    new PutCommand({
      TableName: RESOURCES_TABLE,
      Item: {
        resourceType: "S3",
        scanId: timestamp,
        data: buckets,
        actualScanId: scanId,
        timestamp,
      },
    })
  );
}

export async function saveCISResults(
  scanId: string,
  results: CISCheckResult[]
): Promise<void> {
  const timestamp = new Date().toISOString();
  // Write to fixed "LATEST" key — always overwritten, no ordering needed
  await db.send(
    new PutCommand({
      TableName: CIS_TABLE,
      Item: {
        scanId: "LATEST",
        checkId: "ALL",
        data: results,
        actualScanId: scanId,
        timestamp,
      },
    })
  );
}

// ─── Read ─────────────────────────────────────────────────────────────────────

export async function getLatestInstances(): Promise<EC2Instance[]> {
  const res = await db.send(
    new QueryCommand({
      TableName: RESOURCES_TABLE,
      KeyConditionExpression: "resourceType = :type",
      ExpressionAttributeValues: { ":type": "EC2" },
      ScanIndexForward: false,
      Limit: 1,
    })
  );
  return (res.Items?.[0]?.data as EC2Instance[]) ?? [];
}

export async function getLatestBuckets(): Promise<S3Bucket[]> {
  const res = await db.send(
    new QueryCommand({
      TableName: RESOURCES_TABLE,
      KeyConditionExpression: "resourceType = :type",
      ExpressionAttributeValues: { ":type": "S3" },
      ScanIndexForward: false,
      Limit: 1,
    })
  );
  return (res.Items?.[0]?.data as S3Bucket[]) ?? [];
}

export async function getLatestCISResults(): Promise<CISCheckResult[]> {
  const res = await db.send(
    new GetCommand({
      TableName: CIS_TABLE,
      Key: { scanId: "LATEST", checkId: "ALL" },
    })
  );
  return (res.Item?.data as CISCheckResult[]) ?? [];
}
