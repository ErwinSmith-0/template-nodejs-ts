import jwt from "jsonwebtoken";
import { Response, NextFunction } from "express";
import AuthConfig from "../config/authConfig";
import { CustomRequest, JwtPayload } from "../interfaces/auth";
import { RoleEnums } from "../constants/enums";

export const checkUserAuth = (
  req: CustomRequest,
  res: Response,
  next: NextFunction
) => {
  const tokenHeader = req.headers["authorization"];

  if (!tokenHeader) {
    res.status(410).json({ message: "UnAuthorized Request" });
  }

  const token = tokenHeader && tokenHeader.split(" ")[1];

  jwt.verify(String(token), String(AuthConfig.JWT_SECRET), (err, decoded) => {
    if (err) {
      res.status(410).json({ message: "Invalid Token" });
    } else {
      const decodedPayload = decoded as JwtPayload;
      req.authId = decodedPayload.authId;
      req.email = decodedPayload.email;
      req.role = decodedPayload.role;
      if (req.baseUrl && (req.baseUrl.includes("customer") || req.baseUrl.includes("user")) && decodedPayload.role !== RoleEnums.Customer) {
        return res.status(410).json({ message: "Invalid Role Login as Customer to Access this api" });
      }
      if (req.baseUrl && (req.baseUrl.includes("vendor") || req.baseUrl.includes("user")) && decodedPayload.role !== RoleEnums.Vendor) {
        return res.status(410).json({ message: "Invalid Role Login as Vendor to Access this api" });
      }
      next();
    }
  });
};
