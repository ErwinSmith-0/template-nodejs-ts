import { Router } from "express";
import authRoutes from "./auth.routes";
import generalRoutes from "../public/general.routes";
import { RoleEnums } from "../../constants/enums";
import { validateConditional } from "../../middleware/validate-conditional.middleware";

const router = Router();

// Auth routes - authentication related endpoints
router.use("/auth", authRoutes);

// General routes - general user endpoints
router.use("/general", generalRoutes);

export default router;
