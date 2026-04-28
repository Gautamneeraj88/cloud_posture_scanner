import { Router, Request, Response } from "express";
import { getLatestBuckets } from "../db/dynamo";
import type { ApiResponse, S3Bucket } from "../types/index";

export const bucketsRouter = Router();

bucketsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await getLatestBuckets();
    const response: ApiResponse<S3Bucket[]> = { success: true, data };
    res.json(response);
  } catch (err) {
    const response: ApiResponse<null> = {
      success: false,
      data: null,
      error: (err as Error).message,
    };
    res.status(500).json(response);
  }
});
