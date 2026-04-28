import type { S3Bucket } from "../types/index";
import { StatusBadge } from "./StatusBadge";

interface Props {
  buckets: S3Bucket[];
}

const TH: React.CSSProperties = {
  padding: "10px 14px",
  textAlign: "left",
  fontWeight: 600,
  fontSize: "12px",
  color: "#6b7280",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
  borderBottom: "1px solid #e5e7eb",
  background: "#f9fafb",
};

const TD: React.CSSProperties = {
  padding: "12px 14px",
  fontSize: "14px",
  borderBottom: "1px solid #f3f4f6",
  verticalAlign: "middle",
};

export function S3Table({ buckets }: Props) {
  if (buckets.length === 0) {
    return (
      <p style={{ color: "#9ca3af", fontSize: "14px", padding: "16px 0" }}>
        No S3 buckets found. Run a scan first.
      </p>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={TH}>Bucket Name</th>
            <th style={TH}>Region</th>
            <th style={TH}>Encrypted</th>
            <th style={TH}>Access</th>
          </tr>
        </thead>
        <tbody>
          {buckets.map((bucket) => (
            <tr key={bucket.name}>
              <td style={{ ...TD, fontFamily: "monospace", fontSize: "13px" }}>
                {bucket.name}
              </td>
              <td style={TD}>{bucket.region}</td>
              <td style={TD}>
                <StatusBadge status={bucket.encrypted} trueLabel="Encrypted" falseLabel="None" />
              </td>
              <td style={TD}>
                <StatusBadge
                  status={!bucket.isPublic}
                  trueLabel="Private"
                  falseLabel="PUBLIC"
                />
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
