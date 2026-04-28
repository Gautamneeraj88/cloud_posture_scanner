import { Router, Request, Response } from "express";
import { getLatestCISResults } from "../db/dynamo";
import type { ApiResponse, CISCheckResult } from "../types/index";

export const cisResultsRouter = Router();

cisResultsRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await getLatestCISResults();
    const response: ApiResponse<CISCheckResult[]> = { success: true, data };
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
