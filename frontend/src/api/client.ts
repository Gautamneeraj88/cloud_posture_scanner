import axios from "axios";
import type {
  ApiResponse,
  EC2Instance,
  S3Bucket,
  CISCheckResult,
  ScanResult,
} from "../types/index";

const api = axios.create({
  baseURL: "http://localhost:3001",
  timeout: 60_000,
});

export async function triggerScan(): Promise<ScanResult> {
  const res = await api.post<ApiResponse<ScanResult>>("/scan");
  return res.data.data;
}

export async function fetchInstances(): Promise<EC2Instance[]> {
  const res = await api.get<ApiResponse<EC2Instance[]>>("/instances");
  return res.data.data;
}

export async function fetchBuckets(): Promise<S3Bucket[]> {
  const res = await api.get<ApiResponse<S3Bucket[]>>("/buckets");
  return res.data.data;
}

export async function fetchCISResults(): Promise<CISCheckResult[]> {
  const res = await api.get<ApiResponse<CISCheckResult[]>>("/cis-results");
  return res.data.data;
}
