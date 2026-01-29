import { RoleEnums } from "../constants/enums";
import { CustomRequest } from "../interfaces/auth";
import ResponseUtil from "../utils/Response/responseUtils";
import { Response, NextFunction } from "express";

export const validateConditional = (
  requiredRole: keyof typeof RoleEnums
) => {
  return (req: CustomRequest, res: Response, next: NextFunction) => {
    try {
      const role = req.role;
      // if(!role){
      //   if(req.)
      // }
      if (role !== requiredRole) {
        return ResponseUtil.errorResponse(res, 403, "Forbidden: insufficient role");
      }
      next();
    } catch (error) {
      return ResponseUtil.errorResponse(res, 500, "Validation error occurred");
    }
  };
};
