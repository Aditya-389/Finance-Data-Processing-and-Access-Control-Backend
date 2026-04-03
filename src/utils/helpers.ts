import type { NextFunction, Request, Response } from "express";

export const catchAsync =
  <TReq extends Request = Request>(
    handler: (req: TReq, res: Response, next: NextFunction) => Promise<unknown>,
  ) =>
  (req: Request, res: Response, next: NextFunction): void => {
    void handler(req as TReq, res, next).catch(next);
  };