import { EC2Client, DescribeInstancesCommand } from "@aws-sdk/client-ec2";
import type { EC2Instance } from "../../types/index";

const client = new EC2Client({ region: process.env.AWS_REGION });

export async function discoverEC2Instances(): Promise<EC2Instance[]> {
  const response = await client.send(new DescribeInstancesCommand({}));
  const instances: EC2Instance[] = [];

  for (const reservation of response.Reservations ?? []) {
    for (const instance of reservation.Instances ?? []) {
      instances.push({
        instanceId: instance.InstanceId ?? "unknown",
        instanceType: instance.InstanceType ?? "unknown",
        region: process.env.AWS_REGION ?? "unknown",
        publicIp: instance.PublicIpAddress ?? "N/A",
        state: instance.State?.Name ?? "unknown",
        securityGroups: (instance.SecurityGroups ?? []).map((sg) => ({
          id: sg.GroupId ?? "",
          name: sg.GroupName ?? "",
        })),
      });
    }
  }

  return instances;
}
