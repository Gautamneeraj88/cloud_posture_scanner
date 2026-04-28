import { useState } from "react";
import {
  triggerScan,
  fetchInstances,
  fetchBuckets,
  fetchCISResults,
} from "../api/client";
import { EC2Table } from "../components/EC2Table";
import { S3Table } from "../components/S3Table";
import { CISResults } from "../components/CISResults";
import type { EC2Instance, S3Bucket, CISCheckResult } from "../types/index";

type Tab = "cis" | "ec2" | "s3";

export function Dashboard() {
  const [tab, setTab] = useState<Tab>("cis");
  const [scanning, setScanning] = useState(false);
  const [loading, setLoading] = useState(false);
  const [lastScan, setLastScan] = useState<string | null>(null);
  const [instances, setInstances] = useState<EC2Instance[]>([]);
  const [buckets, setBuckets] = useState<S3Bucket[]>([]);
  const [cisResults, setCisResults] = useState<CISCheckResult[]>([]);
  const [error, setError] = useState<string | null>(null);

  async function handleScan() {
    setScanning(true);
    setError(null);
    try {
      const result = await triggerScan();
      setInstances(result.instances);
      setBuckets(result.buckets);
      setCisResults(result.cisResults);
      setLastScan(result.timestamp);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setScanning(false);
    }
  }

  async function handleLoad() {
    setLoading(true);
    setError(null);
    try {
      const [inst, buck, cis] = await Promise.all([
        fetchInstances(),
        fetchBuckets(),
        fetchCISResults(),
      ]);
      setInstances(inst);
      setBuckets(buck);
      setCisResults(cis);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  }

  const TABS: { key: Tab; label: string; count: number }[] = [
    { key: "cis", label: "CIS Checks", count: cisResults.length },
    { key: "ec2", label: "EC2 Instances", count: instances.length },
    { key: "s3", label: "S3 Buckets", count: buckets.length },
  ];

  return (
    <div
      style={{
        maxWidth: "1100px",
        margin: "0 auto",
        padding: "40px 24px",
        fontFamily:
          "-apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
        color: "#111827",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: "36px",
        }}
      >
        <div>
          <h1 style={{ margin: 0, fontSize: "22px", fontWeight: 700 }}>
            ☁️ Cloud Posture Scanner
          </h1>
          <p style={{ margin: "6px 0 0", fontSize: "13px", color: "#9ca3af" }}>
            {lastScan
              ? `Last scan: ${new Date(lastScan).toLocaleString()}`
              : "No scan run yet"}
          </p>
        </div>
        <div style={{ display: "flex", gap: "10px" }}>
          <button
            onClick={handleLoad}
            disabled={loading}
            style={{
              padding: "8px 16px",
              border: "1px solid #d1d5db",
              borderRadius: "6px",
              background: "white",
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "14px",
              color: "#374151",
              opacity: loading ? 0.6 : 1,
            }}
          >
            {loading ? "Loading..." : "Load Latest"}
          </button>
          <button
            onClick={handleScan}
            disabled={scanning}
            style={{
              padding: "8px 20px",
              background: scanning ? "#93c5fd" : "#1d4ed8",
              color: "white",
              border: "none",
              borderRadius: "6px",
              cursor: scanning ? "not-allowed" : "pointer",
              fontWeight: 600,
              fontSize: "14px",
            }}
          >
            {scanning ? "Scanning..." : "▶ Run Scan"}
          </button>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div
          style={{
            padding: "12px 16px",
            background: "#fef2f2",
            border: "1px solid #fca5a5",
            borderRadius: "6px",
            color: "#991b1b",
            marginBottom: "24px",
            fontSize: "14px",
          }}
        >
          {error}
        </div>
      )}

      {/* Tabs */}
      <div
        style={{
          display: "flex",
          borderBottom: "1px solid #e5e7eb",
          marginBottom: "24px",
          gap: "4px",
        }}
      >
        {TABS.map(({ key, label, count }) => (
          <button
            key={key}
            onClick={() => setTab(key)}
            style={{
              padding: "10px 20px",
              border: "none",
              borderBottom: tab === key ? "2px solid #1d4ed8" : "2px solid transparent",
              background: "none",
              cursor: "pointer",
              fontSize: "14px",
              fontWeight: tab === key ? 600 : 400,
              color: tab === key ? "#1d4ed8" : "#6b7280",
              marginBottom: "-1px",
            }}
          >
            {label}
            {count > 0 && (
              <span
                style={{
                  marginLeft: "6px",
                  background: tab === key ? "#dbeafe" : "#f3f4f6",
                  color: tab === key ? "#1d4ed8" : "#6b7280",
                  padding: "1px 7px",
                  borderRadius: "999px",
                  fontSize: "12px",
                  fontWeight: 500,
                }}
              >
                {count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div
        style={{
          background: "white",
          border: "1px solid #e5e7eb",
          borderRadius: "8px",
          padding: "20px",
        }}
      >
        {tab === "cis" && <CISResults results={cisResults} />}
        {tab === "ec2" && <EC2Table instances={instances} />}
        {tab === "s3" && <S3Table buckets={buckets} />}
      </div>
    </div>
  );
}
