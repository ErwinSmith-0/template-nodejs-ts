import { Router } from "express";
import authRoutes from "./auth.routes";
import generalRoutes from "../public/general.routes";

const router = Router();

// Auth routes - authentication related endpoints
router.use("/auth", authRoutes);

// General routes - general user endpoints
router.use("/general", generalRoutes);

export default router;
