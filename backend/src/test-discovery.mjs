import dotenv from "dotenv";
dotenv.config();

import { discoverEC2Instances } from "./aws/discovery/ec2.js";
import { discoverS3Buckets } from "./aws/discovery/s3.js";

console.log("EC2:", await discoverEC2Instances());
console.log("S3:", await discoverS3Buckets());
