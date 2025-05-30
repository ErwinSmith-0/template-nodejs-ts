import { Router } from "express";
import {
  changePassword,
  createProfile,
  forgetAccount,
  forgetPassword,
  getUserProfile,
  login,
  sendOtp,
  signup,
  verifyOtp,
} from "../controllers/auth.controller";
import { handleMediaFilesLocal } from "../utils/Mutlipart";
import { checkDefaultToken } from "../middleware/check-default-token.middleware";
import { checkUserAuth } from "../middleware/check-user-auth.middleware";

const router = Router();

router.post("/signup", checkDefaultToken, signup);
router.post(
  "/create-profile",
  checkUserAuth,
  handleMediaFilesLocal.fields([
    { name: "avatar", maxCount: 1 },
    { name: "certificates", maxCount: 1 },
    { name: "businessLicense", maxCount: 1 },
    { name: "insuranceCertificate", maxCount: 1 },
    { name: "compensationInsurance", maxCount: 1 },
    { name: "TradeLicenses", maxCount: 10 } // Allow multiple trade licenses
  ]),
  createProfile
);
// router.post(
//   "/create-profile",
//   handleMediaFilesLocal.single("avatar"),
//   createProfile
// );
router.post("/login", checkDefaultToken, login);
router.post("/verify-otp", checkDefaultToken, verifyOtp);
router.post("/send-otp", checkDefaultToken, sendOtp);
router.post("/forget", checkDefaultToken, forgetAccount);
router.post("/forget-password", checkUserAuth, forgetPassword);
router.post("/change-password", checkUserAuth, changePassword);
router.get("/profile", checkUserAuth, getUserProfile);
router.post("/update-profile", checkUserAuth, getUserProfile);

export default router;

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login to the application
 *     tags: [Authentication Flow]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successful login
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal Server Error
 */
