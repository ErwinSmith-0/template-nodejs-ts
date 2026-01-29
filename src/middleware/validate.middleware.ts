import { Request, Response, NextFunction } from "express";
import { ZodSchema, ZodError } from "zod";
import ResponseUtil from "../utils/Response/responseUtils";

export const validate = (schema: ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      // Parse and validate the request body
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        return ResponseUtil.handleError(res, error);
      }
      return ResponseUtil.errorResponse(res, 500, "Validation error occurred");
    }
  };
};
