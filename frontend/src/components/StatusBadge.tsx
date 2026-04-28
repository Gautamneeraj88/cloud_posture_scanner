import type { CheckStatus } from "../types/index";

interface Props {
  status: CheckStatus | boolean;
  trueLabel?: string;
  falseLabel?: string;
}

const STATUS_STYLES: Record<string, React.CSSProperties> = {
  PASS: { background: "#dcfce7", color: "#166534", border: "1px solid #86efac" },
  FAIL: { background: "#fee2e2", color: "#991b1b", border: "1px solid #fca5a5" },
  ERROR: { background: "#fef9c3", color: "#854d0e", border: "1px solid #fde047" },
};

export function StatusBadge({ status, trueLabel = "PASS", falseLabel = "FAIL" }: Props) {
  const label =
    typeof status === "boolean" ? (status ? trueLabel : falseLabel) : status;
  const styleKey =
    typeof status === "boolean" ? (status ? "PASS" : "FAIL") : status;

  return (
    <span
      style={{
        padding: "2px 10px",
        borderRadius: "999px",
        fontSize: "12px",
        fontWeight: 600,
        fontFamily: "monospace",
        display: "inline-block",
        ...STATUS_STYLES[styleKey],
      }}
    >
      {label}
    </span>
  );
}
