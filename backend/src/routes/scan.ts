import { Router, Request, Response } from "express";
import { runFullScan } from "../scanner";
import type { ApiResponse, ScanResult } from "../types/index";

export const scanRouter = Router();

scanRouter.post("/", async (_req: Request, res: Response) => {
  try {
    const result = await runFullScan();
    const response: ApiResponse<ScanResult> = { success: true, data: result };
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
