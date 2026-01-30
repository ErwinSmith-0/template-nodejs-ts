import { Router } from "express";
import businessProfileRoutes from "./business-profile.routes";

const router = Router();

// Vendor routes
router.use("/business-profile", businessProfileRoutes);

export default router;
