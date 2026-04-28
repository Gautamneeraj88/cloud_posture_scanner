import { Router, Request, Response } from "express";
import { getLatestInstances } from "../db/dynamo";
import type { ApiResponse, EC2Instance } from "../types/index";

export const instancesRouter = Router();

instancesRouter.get("/", async (_req: Request, res: Response) => {
  try {
    const data = await getLatestInstances();
    const response: ApiResponse<EC2Instance[]> = { success: true, data };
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
