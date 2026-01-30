import { Router } from "express";
import {
    createBusinessProfile,
    updateBusinessProfile,
    getBusinessProfile,
} from "../../controllers/vendor/business-profile.controller";
import { handleMediaFilesLocal } from "../../utils/Mutlipart";
import { checkUserAuth } from "../../middleware/check-user-auth.middleware";
import { validate } from "../../middleware/validate.middleware";
import {
    createBusinessProfileSchema,
    updateBusinessProfileSchema,
} from "../../validators/business.validator";

const router = Router();

// Create business profile route
router.post(
    "/create",
    checkUserAuth,
    handleMediaFilesLocal.fields([
        { name: "profilePicture", maxCount: 1 },
        { name: "portfolioImages", maxCount: 10 },
        { name: "businessIdentificationDocument", maxCount: 1 },
        { name: "ownerPhotoID", maxCount: 1 },
        { name: "additionalBusinessLicense", maxCount: 10 },
    ]),
    validate(createBusinessProfileSchema),
    createBusinessProfile
);

// Update business profile route
router.post(
    "/update",
    checkUserAuth,
    handleMediaFilesLocal.fields([
        { name: "profilePicture", maxCount: 1 },
        { name: "portfolioImages", maxCount: 10 },
        { name: "businessIdentificationDocument", maxCount: 1 },
        { name: "ownerPhotoID", maxCount: 1 },
        { name: "additionalBusinessLicense", maxCount: 10 },
    ]),
    validate(updateBusinessProfileSchema),
    updateBusinessProfile
);

// Get business profile route
router.get("/", checkUserAuth, getBusinessProfile);

export default router;
