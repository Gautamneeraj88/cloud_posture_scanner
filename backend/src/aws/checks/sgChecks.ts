import { EC2Client, DescribeSecurityGroupsCommand } from "@aws-sdk/client-ec2";
import type { CISCheckResult } from "../../types/index";

const client = new EC2Client({ region: process.env.AWS_REGION });

const DANGEROUS_PORTS: number[] = [22, 3389]; // SSH, RDP

export async function checkNoOpenSSHRDP(): Promise<CISCheckResult> {
  try {
    const res = await client.send(new DescribeSecurityGroupsCommand({}));
    const violating: string[] = [];

    for (const sg of res.SecurityGroups ?? []) {
      for (const rule of sg.IpPermissions ?? []) {
        const from = rule.FromPort ?? 0;
        const to = rule.ToPort ?? 0;

        const exposesPort = DANGEROUS_PORTS.some((p) => from <= p && p <= to);
        if (!exposesPort) continue;

        const openToWorld =
          rule.IpRanges?.some((r) => r.CidrIp === "0.0.0.0/0") ||
          rule.Ipv6Ranges?.some((r) => r.CidrIpv6 === "::/0");

        if (openToWorld) {
          violating.push(
            `${sg.GroupId} (${sg.GroupName}) — ports ${from}–${to}`
          );
        }
      }
    }

    return {
      checkId: "CIS-SG-1",
      title: "No security groups open to 0.0.0.0/0 for SSH or RDP",
      status: violating.length === 0 ? "PASS" : "FAIL",
      evidence:
        violating.length === 0
          ? "No security groups expose SSH or RDP to the world"
          : `Violating groups: ${violating.join(" | ")}`,
    };
  } catch (err) {
    return {
      checkId: "CIS-SG-1",
      title: "No security groups open to 0.0.0.0/0 for SSH or RDP",
      status: "ERROR",
      evidence: `Error checking security groups: ${(err as Error).message}`,
    };
  }
}
