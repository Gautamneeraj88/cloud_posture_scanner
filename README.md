# Cloud Posture Scanner

A full-stack cloud security posture scanner built for the Visiblaze Software Engineer take-home assignment. It discovers AWS resources in a configured region, runs CIS benchmark checks against them, persists results to DynamoDB, and surfaces findings in a React dashboard.

---

## Stack

| Layer | Tech |
|---|---|
| Backend | Node.js · Express · TypeScript |
| Frontend | React · Vite · TypeScript |
| Cloud SDK | AWS SDK v3 |
| Storage | DynamoDB |
| Auth | IAM user with least-privilege read-only + DynamoDB policy |

---

## Architecture

```
Frontend (React + Vite)
    │
    │  POST /scan          → runs full scan pipeline
    │  GET  /instances     → latest EC2 results from DynamoDB
    │  GET  /buckets       → latest S3 results from DynamoDB
    │  GET  /cis-results   → latest CIS check results from DynamoDB
    ▼
Backend (Express + TypeScript)
    ├── Discovery
    │   ├── EC2  → DescribeInstances (all instances in region)
    │   └── S3   → ListBuckets + per-bucket region-aware encryption/policy checks
    │
    ├── CIS Checks (run in parallel via Promise.allSettled)
    │   ├── CIS-S3-1   No S3 buckets publicly accessible
    │   ├── CIS-S3-2   All S3 buckets have server-side encryption
    │   ├── CIS-IAM-1  Root account has MFA enabled
    │   ├── CIS-CT-1   CloudTrail is enabled and logging in the region
    │   └── CIS-SG-1   No security groups open to 0.0.0.0/0 on SSH (22) or RDP (3389)
    │
    └── Storage (DynamoDB)
        ├── scan-resources  (PK: resourceType, SK: ISO timestamp)
        └── cis-results     (PK: "LATEST", SK: "ALL" — overwrite pattern)
```

---

## Project Structure

```
cloud-posture-scanner/
├── backend/
│   ├── src/
│   │   ├── types/
│   │   │   └── index.ts              # Shared interfaces: EC2Instance, S3Bucket, CISCheckResult, ScanResult
│   │   ├── aws/
│   │   │   ├── discovery/
│   │   │   │   ├── ec2.ts            # DescribeInstances → EC2Instance[]
│   │   │   │   └── s3.ts             # ListBuckets + region-aware encryption/policy checks
│   │   │   └── checks/
│   │   │       ├── s3Checks.ts       # CIS-S3-1, CIS-S3-2
│   │   │       ├── iamChecks.ts      # CIS-IAM-1
│   │   │       ├── cloudtrailChecks.ts # CIS-CT-1
│   │   │       ├── sgChecks.ts       # CIS-SG-1
│   │   │       └── index.ts          # Promise.allSettled over all checks
│   │   ├── db/
│   │   │   └── dynamo.ts             # Typed DynamoDB helpers (save + read)
│   │   ├── routes/
│   │   │   ├── scan.ts               # POST /scan
│   │   │   ├── instances.ts          # GET  /instances
│   │   │   ├── buckets.ts            # GET  /buckets
│   │   │   └── cisResults.ts         # GET  /cis-results
│   │   ├── scanner.ts                # Orchestrator: discovery + checks + storage in parallel
│   │   └── app.ts                    # Express entry point
│   ├── .env
│   ├── tsconfig.json
│   └── package.json
│
└── frontend/
    ├── src/
    │   ├── types/index.ts            # API response types (mirrors backend)
    │   ├── api/client.ts             # Axios typed API client
    │   ├── components/
    │   │   ├── StatusBadge.tsx       # PASS / FAIL / ERROR pill — accepts CheckStatus or boolean
    │   │   ├── EC2Table.tsx          # Instance table with state + security group chips
    │   │   ├── S3Table.tsx           # Bucket table with encryption + access badges
    │   │   └── CISResults.tsx        # Check cards with evidence text
    │   ├── pages/
    │   │   └── Dashboard.tsx         # Tab layout: CIS Checks · EC2 Instances · S3 Buckets
    │   ├── App.tsx
    │   └── main.tsx
    ├── index.html
    ├── tsconfig.json
    └── package.json
```

---

## Prerequisites

- Node.js 18+
- AWS CLI configured (`aws configure`)
- An AWS IAM user with the following permissions:
  - `AmazonEC2ReadOnlyAccess`
  - `AmazonS3ReadOnlyAccess`
  - `IAMReadOnlyAccess`
  - `AWSCloudTrailReadOnlyAccess`
  - DynamoDB: `PutItem`, `Query`, `GetItem` on the two tables

---

## AWS Setup

### 1. DynamoDB Tables (ap-south-1)

```bash
aws dynamodb create-table \
  --table-name scan-resources \
  --attribute-definitions AttributeName=resourceType,AttributeType=S AttributeName=scanId,AttributeType=S \
  --key-schema AttributeName=resourceType,KeyType=HASH AttributeName=scanId,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1

aws dynamodb create-table \
  --table-name cis-results \
  --attribute-definitions AttributeName=scanId,AttributeType=S AttributeName=checkId,AttributeType=S \
  --key-schema AttributeName=scanId,KeyType=HASH AttributeName=checkId,KeyType=RANGE \
  --billing-mode PAY_PER_REQUEST \
  --region ap-south-1
```

### 2. Environment Variables

Create `backend/.env`:

```env
AWS_ACCESS_KEY_ID=your_access_key
AWS_SECRET_ACCESS_KEY=your_secret_key
AWS_REGION=ap-south-1
PORT=3001
```

---

## Running Locally

**Backend**
```bash
cd backend
npm install
npm run dev        # tsx watch — hot reloads on file changes
```

**Frontend**
```bash
cd frontend
npm install
npm run dev        # Vite dev server at http://localhost:5173
```

---

## API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/health` | Health check |
| `POST` | `/scan` | Run full scan — discovery + CIS checks + persist to DynamoDB |
| `GET` | `/instances` | Latest EC2 instances from DynamoDB |
| `GET` | `/buckets` | Latest S3 buckets from DynamoDB |
| `GET` | `/cis-results` | Latest CIS check results from DynamoDB |

### `POST /scan` response shape

```json
{
  "success": true,
  "data": {
    "scanId": "uuid-v4",
    "timestamp": "2026-04-28T08:00:00.000Z",
    "instances": [ { "instanceId": "...", "instanceType": "...", "state": "running", ... } ],
    "buckets":   [ { "name": "...", "region": "...", "encrypted": true, "isPublic": false } ],
    "cisResults": [
      { "checkId": "CIS-S3-1", "title": "...", "status": "PASS", "evidence": "..." }
    ]
  }
}
```

---

## CIS Checks Implemented

| ID | Title | Service | How it checks |
|---|---|---|---|
| CIS-S3-1 | No S3 buckets publicly accessible | S3 | `GetBucketPolicyStatus` per bucket |
| CIS-S3-2 | All S3 buckets have server-side encryption | S3 | `GetBucketEncryption` per bucket |
| CIS-IAM-1 | IAM root account has MFA enabled | IAM | `GetAccountSummary` → `AccountMFAEnabled` |
| CIS-CT-1 | CloudTrail is enabled in the region | CloudTrail | `DescribeTrails` + `GetTrailStatus.IsLogging` |
| CIS-SG-1 | No security groups open SSH/RDP to 0.0.0.0/0 | EC2 | `DescribeSecurityGroups` → port 22/3389 + CIDR check |

Each check returns `PASS`, `FAIL`, or `ERROR`. Checks run concurrently via `Promise.allSettled` — one failing check never aborts the rest.

---

## Design Decisions

**Why DynamoDB over S3 for results?**
Query patterns. Fetching the latest result by resource type is a single `Query` call on the partition key. With S3, you'd list objects and filter — slower and more fragile.

**Why ISO timestamp as DynamoDB sort key for scan-resources?**
ISO strings sort lexicographically. Using `ScanIndexForward: false, Limit: 1` on a UUID sort key returns a random item, not the latest. Timestamps give correct ordering without a GSI.

**Why overwrite pattern (`LATEST` key) for cis-results?**
The `cis-results` table has `scanId` as partition key so range queries aren't possible without a GSI. Writing every scan to a fixed `scanId = "LATEST"` key makes reads a single `GetItem` — O(1), always correct.

**Why `Promise.allSettled` in `runAllChecks`?**
Individual checks can fail due to missing IAM permissions or API throttling. `Promise.all` aborts on the first rejection. `Promise.allSettled` lets every check complete and surfaces per-check errors as `status: "ERROR"`.

**Why region-specific S3 clients per bucket?**
S3 buckets are globally named but regionally hosted. Bucket-level API calls (encryption, policy status) must go to the bucket's home region. A single regional client fails silently for buckets in other regions.

**Why read-only IAM policy?**
Principle of least privilege. A posture scanner only reads state — it should never mutate infrastructure. If credentials leak, blast radius is zero.

---

## What's Next (Production Roadmap)

1. **Scheduled scans** — EventBridge rule triggers scan Lambda every 6 hours
2. **Drift alerts** — SNS notification when a check flips from PASS to FAIL
3. **Scan history** — store all scans and render a trend line in the UI
4. **Multi-account** — assume cross-account IAM roles via STS
5. **API Gateway + Cognito** — auth layer in front of the Express API
6. **IaC** — Terraform or CDK for all AWS resources
