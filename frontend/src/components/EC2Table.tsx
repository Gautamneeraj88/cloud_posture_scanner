import type { EC2Instance } from "../types/index";

interface Props {
  instances: EC2Instance[];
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

export function EC2Table({ instances }: Props) {
  if (instances.length === 0) {
    return (
      <p style={{ color: "#9ca3af", fontSize: "14px", padding: "16px 0" }}>
        No EC2 instances found. Launch a test instance and run a scan.
      </p>
    );
  }

  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            <th style={TH}>Instance ID</th>
            <th style={TH}>Type</th>
            <th style={TH}>Region</th>
            <th style={TH}>Public IP</th>
            <th style={TH}>State</th>
            <th style={TH}>Security Groups</th>
          </tr>
        </thead>
        <tbody>
          {instances.map((inst) => (
            <tr key={inst.instanceId}>
              <td style={{ ...TD, fontFamily: "monospace", fontSize: "13px" }}>
                {inst.instanceId}
              </td>
              <td style={TD}>{inst.instanceType}</td>
              <td style={TD}>{inst.region}</td>
              <td style={{ ...TD, fontFamily: "monospace", fontSize: "13px" }}>
                {inst.publicIp}
              </td>
              <td style={TD}>
                <span
                  style={{
                    background: inst.state === "running" ? "#dcfce7" : "#f3f4f6",
                    color: inst.state === "running" ? "#166534" : "#374151",
                    padding: "2px 8px",
                    borderRadius: "4px",
                    fontSize: "12px",
                    fontWeight: 500,
                  }}
                >
                  {inst.state}
                </span>
              </td>
              <td style={TD}>
                <div style={{ display: "flex", flexWrap: "wrap", gap: "4px" }}>
                  {inst.securityGroups.map((sg) => (
                    <span
                      key={sg.id}
                      title={sg.id}
                      style={{
                        background: "#eff6ff",
                        color: "#1d4ed8",
                        padding: "2px 8px",
                        borderRadius: "4px",
                        fontSize: "12px",
                        fontFamily: "monospace",
                      }}
                    >
                      {sg.name}
                    </span>
                  ))}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
