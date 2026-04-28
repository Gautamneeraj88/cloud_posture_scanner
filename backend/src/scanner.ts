import { v4 as uuidv4 } from "uuid";
import { discoverEC2Instances } from "./aws/discovery/ec2";
import { discoverS3Buckets } from "./aws/discovery/s3";
import { runAllChecks } from "./aws/checks/index";
import { saveInstances, saveBuckets, saveCISResults } from "./db/dynamo";
import type { ScanResult } from "./types/index";

export async function runFullScan(): Promise<ScanResult> {
  const scanId = uuidv4();
  const timestamp = new Date().toISOString();

  console.log(`[scanner] Starting scan ${scanId}`);

  // Discovery and checks run in parallel
  const [instances, buckets, cisResults] = await Promise.all([
    discoverEC2Instances(),
    discoverS3Buckets(),
    runAllChecks(),
  ]);

  console.log(
    `[scanner] Found ${instances.length} instances, ${buckets.length} buckets, ${cisResults.length} checks`
  );

  // Persist all results to DynamoDB in parallel
  await Promise.all([
    saveInstances(scanId, timestamp, instances),
    saveBuckets(scanId, timestamp, buckets),
    saveCISResults(scanId, cisResults),
  ]);

  console.log(`[scanner] Scan ${scanId} persisted`);

  return { scanId, timestamp, instances, buckets, cisResults };
}
