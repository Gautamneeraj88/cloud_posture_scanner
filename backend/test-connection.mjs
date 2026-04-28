// backend/test-connection.js
import { EC2Client, DescribeRegionsCommand } from "@aws-sdk/client-ec2";
import dotenv from "dotenv";
dotenv.config();

const client = new EC2Client({ region: process.env.AWS_REGION });
const res = await client.send(new DescribeRegionsCommand({}));
console.log("Connected! Regions:", res.Regions.length);
