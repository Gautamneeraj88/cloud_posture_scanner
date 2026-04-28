import type { CISCheckResult } from "../types/index";
import { StatusBadge } from "./StatusBadge";

interface Props {
  results: CISCheckResult[];
}

export function CISResults({ results }: Props) {
  if (results.length === 0) {
    return (
      <p style={{ color: "#9ca3af", fontSize: "14px", padding: "16px 0" }}>
        No CIS results yet. Click "Run Scan" to start.
      </p>
    );
  }

  const passed = results.filter((r) => r.status === "PASS").length;
  const failed = results.filter((r) => r.status === "FAIL").length;

  return (
    <div>
      <div style={{ display: "flex", gap: "16px", marginBottom: "20px" }}>
        <span style={{ fontSize: "14px", color: "#374151" }}>
          <strong style={{ color: "#166534" }}>{passed}</strong> passing
        </span>
        <span style={{ fontSize: "14px", color: "#374151" }}>
          <strong style={{ color: "#991b1b" }}>{failed}</strong> failing
        </span>
        <span style={{ fontSize: "14px", color: "#374151" }}>
          <strong>{results.length}</strong> total
        </span>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: "10px" }}>
        {results.map((result) => (
          <div
            key={result.checkId}
            style={{
              padding: "16px",
              borderRadius: "8px",
              border: "1px solid",
              borderColor:
                result.status === "PASS"
                  ? "#bbf7d0"
                  : result.status === "FAIL"
                  ? "#fecaca"
                  : "#fef08a",
              background:
                result.status === "PASS"
                  ? "#f0fdf4"
                  : result.status === "FAIL"
                  ? "#fef2f2"
                  : "#fefce8",
            }}
          >
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "flex-start",
                marginBottom: "8px",
                gap: "12px",
              }}
            >
              <div>
                <span
                  style={{
                    fontFamily: "monospace",
                    fontSize: "11px",
                    color: "#9ca3af",
                    display: "block",
                    marginBottom: "2px",
                  }}
                >
                  {result.checkId}
                </span>
                <span style={{ fontWeight: 600, fontSize: "14px", color: "#111827" }}>
                  {result.title}
                </span>
              </div>
              <StatusBadge status={result.status} />
            </div>
            <p
              style={{
                margin: 0,
                fontSize: "13px",
                color: "#6b7280",
                lineHeight: "1.5",
              }}
            >
              {result.evidence}
            </p>
          </div>
        ))}
      </div>
    </div>
  );
}
