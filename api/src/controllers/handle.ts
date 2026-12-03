import { Request, Response, NextFunction } from "express";
import { sendResponse } from "../utils/sendResponse";

/** Patrón estándar de controller (api-guide §16): try → sendResponse → catch next(err). */
export function handle(
  action: (req: Request) => Promise<unknown>,
  status: (req: Request) => number = () => 200,
) {
  return async (req: Request, res: Response, next: NextFunction): Promise<void> => {
    try {
      sendResponse(req, res, await action(req), status(req));
    } catch (err) {
      next(err);
    }
  };
}

export const createdOrUpdated = (req: Request): number => (req.body.id ? 200 : 201);
