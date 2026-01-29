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
} from "../../controllers/user/auth.controller";
import { handleMediaFilesLocal } from "../../utils/Mutlipart";
import { checkDefaultToken } from "../../middleware/check-default-token.middleware";
import { checkUserAuth } from "../../middleware/check-user-auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import { validateConditional } from "../../middleware/validate-conditional.middleware";
import {
  signupSchema,
  loginSchema,
  otpVerifySchema,
  emailSchema,
  passowrdSchema,
  changePassowrdSchema,
  createCustomerProfileSchema,
  createWorkerProfileSchema,
  updateCustomerProfileSchema,
  updateWorkerProfileSchema,
} from "../../validators/auth.validator";
import { RoleEnums } from "../../constants/enums";

const router = Router();

// Signup route
router.post("/signup", checkDefaultToken, validate(signupSchema), signup);

// Create profile route - conditional validation based on role
// Note: File upload middleware must run before validation to parse multipart form data
router.post(
  "/create-profile",
  checkUserAuth,
  handleMediaFilesLocal.fields([
    { name: "avatar", maxCount: 1 },
  ]),
  validate(createCustomerProfileSchema),
  createProfile
);

// Login route
router.post("/login", checkDefaultToken, validate(loginSchema), login);

// Verify OTP route
router.post("/verify-otp", checkDefaultToken, validate(otpVerifySchema), verifyOtp);

// Send OTP route
router.post("/send-otp", checkDefaultToken, validate(emailSchema), sendOtp);

// Forget account route
router.post("/forget", checkDefaultToken, validate(emailSchema), forgetAccount);

// Forget password route
router.post("/forget-password", checkUserAuth, validate(passowrdSchema), forgetPassword);

// Change password route
router.post("/change-password", checkUserAuth, validate(changePassowrdSchema), changePassword);
// Get profile route
router.get("/profile", checkUserAuth, getUserProfile);

// Update profile route - conditional validation based on role
// Note: File upload middleware must run before validation to parse multipart form data
router.post(
  "/update-profile",
  checkUserAuth,
  handleMediaFilesLocal.fields([
    { name: "avatar", maxCount: 1 },
    { name: "certificates", maxCount: 1 },
    { name: "businessLicense", maxCount: 1 },
    { name: "insuranceCertificate", maxCount: 1 },
    { name: "compensationInsurance", maxCount: 1 },
    { name: "TradeLicenses", maxCount: 10 }
  ]),
  validate(updateCustomerProfileSchema),
  getUserProfile
);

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
