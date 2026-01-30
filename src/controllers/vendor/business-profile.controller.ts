import { Request, Response } from "express";
import { CustomRequest } from "../../interfaces/auth";
import { CustomError } from "../../classes/CustomError";
import ResponseUtil from "../../utils/Response/responseUtils";
import { STATUS_CODES } from "../../constants/statusCodes";
import AuthModel from "../../models/auth.model";
import BusinessModel from "../../models/business.model";
import ProfileModel from "../../models/profile.model";
import MediaModel from "../../models/media.model";
import { BUSINESS_CONSTANTS } from "../../constants/messages";
import { UPLOADS_URL } from "../../config/environment";
import { get_full_business_population_query } from "../../queries/business.queries";
import { get_full_user_profile_population_from_auth_query } from "../../queries/user.queries";
import mongoose from "mongoose";

export const createBusinessProfile = async (req: CustomRequest, res: Response) => {
    try {
        const { authId } = req;
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
        const profilePicture = files?.profilePicture?.[0];
        const portfolioImages = files?.portfolioImages || [];
        const businessIdentificationDocument = files?.businessIdentificationDocument?.[0];
        const ownerPhotoID = files?.ownerPhotoID?.[0];
        const additionalBusinessLicense = files?.additionalBusinessLicense || [];

        if (!profilePicture) {
            throw new CustomError(
                STATUS_CODES.BAD_REQUEST,
                BUSINESS_CONSTANTS.BUSINESS_PROFILE_PICTURE_REQUIRED
            );
        }

        // Check if user has a profile
        const user = await AuthModel.findById(authId).populate(get_full_user_profile_population_from_auth_query);
        if (!user || !user.profile) {
            throw new CustomError(
                STATUS_CODES.NOT_FOUND,
                BUSINESS_CONSTANTS.USER_PROFILE_NOT_FOUND
            );
        }

        // Check if business profile already exists
        const existingBusiness = await BusinessModel.findOne({ profile: user.profile._id });
        if (existingBusiness) {
            throw new CustomError(
                STATUS_CODES.BAD_REQUEST,
                BUSINESS_CONSTANTS.BUSINESS_ALREADY_EXISTS
            );
        }

        const {
            businessType,
            businessEntity,
            businessName,
            businessEmail,
            businessDescription,
            phoneNumber,
            long,
            lat,
            locationName,
            City,
            State,
            ZIP,
            services,
        } = req.body;

        const coordinates: number[] = [];
        if (long !== undefined && lat !== undefined) {
            const parsedLong = parseFloat(String(long));
            const parsedLat = parseFloat(String(lat));
            if (!isNaN(parsedLong) && !isNaN(parsedLat) && isFinite(parsedLong) && isFinite(parsedLat)) {
                coordinates.push(parsedLong, parsedLat);
            }
        }

        // Create profile picture media
        const profilePictureMedia = await MediaModel.create({
            type: "Image",
            mimeType: profilePicture.mimetype || "jpeg",
            fieldName: profilePicture.fieldname || "fieldName",
            fileName: profilePicture.filename || "filename",
            originalName: profilePicture.originalname || "originalname",
            url: UPLOADS_URL + profilePicture.filename || "",
            size: profilePicture.size || 0,
        });

        // Create portfolio images media
        const portfolioMediaIds: mongoose.Types.ObjectId[] = [];
        for (const image of portfolioImages) {
            const portfolioMedia = await MediaModel.create({
                type: "Image",
                mimeType: image.mimetype || "jpeg",
                fieldName: image.fieldname || "fieldName",
                fileName: image.filename || "filename",
                originalName: image.originalname || "originalname",
                url: UPLOADS_URL + image.filename || "",
                size: image.size || 0,
            });
            portfolioMediaIds.push(portfolioMedia._id);
        }

        // Create business identification document media
        let businessIdentificationDocumentId: mongoose.Types.ObjectId | undefined;
        if (businessIdentificationDocument) {
            const docMedia = await MediaModel.create({
                type: "Document",
                mimeType: businessIdentificationDocument.mimetype || "pdf",
                fieldName: businessIdentificationDocument.fieldname || "fieldName",
                fileName: businessIdentificationDocument.filename || "filename",
                originalName: businessIdentificationDocument.originalname || "originalname",
                url: UPLOADS_URL + businessIdentificationDocument.filename || "",
                size: businessIdentificationDocument.size || 0,
            });
            businessIdentificationDocumentId = docMedia._id;
        }

        // Create owner photo ID media
        let ownerPhotoIDId: mongoose.Types.ObjectId | undefined;
        if (ownerPhotoID) {
            const photoMedia = await MediaModel.create({
                type: "Image",
                mimeType: ownerPhotoID.mimetype || "jpeg",
                fieldName: ownerPhotoID.fieldname || "fieldName",
                fileName: ownerPhotoID.filename || "filename",
                originalName: ownerPhotoID.originalname || "originalname",
                url: UPLOADS_URL + ownerPhotoID.filename || "",
                size: ownerPhotoID.size || 0,
            });
            ownerPhotoIDId = photoMedia._id;
        }

        // Create additional business license media
        const additionalLicenseIds: mongoose.Types.ObjectId[] = [];
        for (const license of additionalBusinessLicense) {
            const licenseMedia = await MediaModel.create({
                type: "Document",
                mimeType: license.mimetype || "pdf",
                fieldName: license.fieldname || "fieldName",
                fileName: license.filename || "filename",
                originalName: license.originalname || "originalname",
                url: UPLOADS_URL + license.filename || "",
                size: license.size || 0,
            });
            additionalLicenseIds.push(licenseMedia._id);
        }

        // Convert services array to ObjectIds if provided - validate ObjectIds
        const serviceIds: mongoose.Types.ObjectId[] = [];
        if (services && Array.isArray(services)) {
            for (const id of services) {
                if (id && mongoose.Types.ObjectId.isValid(id)) {
                    serviceIds.push(new mongoose.Types.ObjectId(id));
                }
            }
        }

        const userProfile = user.profile as any;

        // Build location object - only include type if coordinates exist (MongoDB GeoJSON requirement)
        const locationData: any = {
            locationName: locationName || "",
            City: City || "",
            State: State || "",
            ZIP: ZIP || "",
        };
        if (coordinates.length > 0) {
            locationData.type = "Point";
            locationData.coordinates = coordinates;
        }

        const newBusiness = new BusinessModel({
            businessType: businessType || "",
            businessEntity: businessEntity || "",
            profile: userProfile._id,
            services: serviceIds,
            profilePicture: profilePictureMedia._id,
            portfolioImages: portfolioMediaIds,
            businessIdentificationDocument: businessIdentificationDocumentId,
            ownerPhotoID: ownerPhotoIDId,
            additionalBusinessLicense: additionalLicenseIds,
            businessName: businessName || "",
            businessEmail: businessEmail || "",
            businessDescription: businessDescription || "",
            phoneNumber: phoneNumber,
            location: locationData,
        });

        // Save business first to get the _id
        const savedBusiness = await newBusiness.save();

        // Update profile with business reference and profile picture
        await ProfileModel.findByIdAndUpdate(
            userProfile._id,
            { business: savedBusiness._id, profilePicture: profilePictureMedia._id }
        );

        const populatedBusiness = await BusinessModel.findById(savedBusiness._id)
            .populate(get_full_business_population_query);

        return ResponseUtil.successResponse(
            res,
            STATUS_CODES.SUCCESS,
            { business: populatedBusiness },
            BUSINESS_CONSTANTS.BUSINESS_PROFILE_CREATED
        );
    } catch (err) {
        if (err instanceof CustomError)
            return ResponseUtil.errorResponse(res, err.statusCode, err.message);
        ResponseUtil.handleError(res, err);
    }
};

export const updateBusinessProfile = async (req: CustomRequest, res: Response) => {
    try {
        const { authId } = req;
        const files = req.files as { [fieldname: string]: Express.Multer.File[] };
        const profilePicture = files?.profilePicture?.[0];
        const portfolioImages = files?.portfolioImages || [];
        const businessIdentificationDocument = files?.businessIdentificationDocument?.[0];
        const ownerPhotoID = files?.ownerPhotoID?.[0];
        const additionalBusinessLicense = files?.additionalBusinessLicense || [];

        // Get user with profile
        const user = await AuthModel.findById(authId).populate(get_full_user_profile_population_from_auth_query);
        if (!user || !user.profile) {
            throw new CustomError(
                STATUS_CODES.NOT_FOUND,
                BUSINESS_CONSTANTS.USER_PROFILE_NOT_FOUND
            );
        }

        const userProfile = user.profile as any;

        // Find existing business profile
        const existingBusiness = await BusinessModel.findOne({ profile: userProfile._id })
            .populate(get_full_business_population_query);

        if (!existingBusiness) {
            throw new CustomError(
                STATUS_CODES.NOT_FOUND,
                BUSINESS_CONSTANTS.BUSINESS_PROFILE_NOT_FOUND
            );
        }

        const {
            businessType,
            businessEntity,
            businessName,
            businessEmail,
            businessDescription,
            phoneNumber,
            long,
            lat,
            locationName,
            City,
            State,
            ZIP,
            services,
        } = req.body;

        const updateData: any = {};

        // Update text fields if provided - handle empty strings
        if (businessType !== undefined) updateData.businessType = businessType || "";
        if (businessEntity !== undefined) updateData.businessEntity = businessEntity || "";
        if (businessName !== undefined) updateData.businessName = businessName || "";
        if (businessEmail !== undefined) updateData.businessEmail = businessEmail || "";
        if (businessDescription !== undefined) updateData.businessDescription = businessDescription || "";
        if (phoneNumber !== undefined) {
            if (!phoneNumber || phoneNumber.trim() === "") {
                throw new CustomError(
                    STATUS_CODES.BAD_REQUEST,
                    "Phone number is required"
                );
            }
            updateData.phoneNumber = phoneNumber;
        }

        // Update location if provided - handle partial updates properly
        if (long !== undefined || lat !== undefined || locationName !== undefined || City !== undefined || State !== undefined || ZIP !== undefined) {
            const existingCoords = existingBusiness.location?.coordinates || [];
            let coordinates: number[] = [];

            // Only update coordinates if both long and lat are provided
            if (long !== undefined && lat !== undefined) {
                const parsedLong = parseFloat(String(long));
                const parsedLat = parseFloat(String(lat));
                if (!isNaN(parsedLong) && !isNaN(parsedLat)) {
                    coordinates = [parsedLong, parsedLat];
                } else if (existingCoords.length === 2) {
                    coordinates = existingCoords;
                }
            } else if (existingCoords.length === 2) {
                // Preserve existing coordinates if only one is provided
                coordinates = existingCoords;
            }

            // Build location object - only include type if coordinates exist
            const locationUpdate: any = {
                locationName: locationName !== undefined ? (locationName || "") : (existingBusiness.location?.locationName || ""),
                City: City !== undefined ? (City || "") : (existingBusiness.location?.City || ""),
                State: State !== undefined ? (State || "") : (existingBusiness.location?.State || ""),
                ZIP: ZIP !== undefined ? (ZIP || "") : (existingBusiness.location?.ZIP || ""),
            };

            if (coordinates.length === 2) {
                locationUpdate.type = "Point";
                locationUpdate.coordinates = coordinates;
            } else if (existingBusiness.location?.type) {
                locationUpdate.type = existingBusiness.location.type;
            }

            updateData.location = locationUpdate;
        }

        // Update profile picture if provided
        if (profilePicture) {
            const profilePictureMedia = await MediaModel.create({
                type: "Image",
                mimeType: profilePicture.mimetype || "jpeg",
                fieldName: profilePicture.fieldname || "fieldName",
                fileName: profilePicture.filename || "filename",
                originalName: profilePicture.originalname || "originalname",
                url: UPLOADS_URL + profilePicture.filename || "",
                size: profilePicture.size || 0,
            });
            updateData.profilePicture = profilePictureMedia._id;
            // Also update the profile's profilePicture
            await ProfileModel.findByIdAndUpdate(
                userProfile._id,
                { profilePicture: profilePictureMedia._id }
            );
        }

        // Update portfolio images if provided
        if (portfolioImages.length > 0) {
            const portfolioMediaIds: mongoose.Types.ObjectId[] = [];
            for (const image of portfolioImages) {
                const portfolioMedia = await MediaModel.create({
                    type: "Image",
                    mimeType: image.mimetype || "jpeg",
                    fieldName: image.fieldname || "fieldName",
                    fileName: image.filename || "filename",
                    originalName: image.originalname || "originalname",
                    url: UPLOADS_URL + image.filename || "",
                    size: image.size || 0,
                });
                portfolioMediaIds.push(portfolioMedia._id);
            }
            // Append to existing portfolio images
            const existingPortfolioIds = existingBusiness.portfolioImages?.map((img: any) => img._id || img) || [];
            updateData.portfolioImages = [...existingPortfolioIds, ...portfolioMediaIds];
        }

        // Update business identification document if provided
        if (businessIdentificationDocument) {
            const docMedia = await MediaModel.create({
                type: "Document",
                mimeType: businessIdentificationDocument.mimetype || "pdf",
                fieldName: businessIdentificationDocument.fieldname || "fieldName",
                fileName: businessIdentificationDocument.filename || "filename",
                originalName: businessIdentificationDocument.originalname || "originalname",
                url: UPLOADS_URL + businessIdentificationDocument.filename || "",
                size: businessIdentificationDocument.size || 0,
            });
            updateData.businessIdentificationDocument = docMedia._id;
        }

        // Update owner photo ID if provided
        if (ownerPhotoID) {
            const photoMedia = await MediaModel.create({
                type: "Image",
                mimeType: ownerPhotoID.mimetype || "jpeg",
                fieldName: ownerPhotoID.fieldname || "fieldName",
                fileName: ownerPhotoID.filename || "filename",
                originalName: ownerPhotoID.originalname || "originalname",
                url: UPLOADS_URL + ownerPhotoID.filename || "",
                size: ownerPhotoID.size || 0,
            });
            updateData.ownerPhotoID = photoMedia._id;
        }

        // Update additional business license if provided
        if (additionalBusinessLicense.length > 0) {
            const additionalLicenseIds: mongoose.Types.ObjectId[] = [];
            for (const license of additionalBusinessLicense) {
                const licenseMedia = await MediaModel.create({
                    type: "Document",
                    mimeType: license.mimetype || "pdf",
                    fieldName: license.fieldname || "fieldName",
                    fileName: license.filename || "filename",
                    originalName: license.originalname || "originalname",
                    url: UPLOADS_URL + license.filename || "",
                    size: license.size || 0,
                });
                additionalLicenseIds.push(licenseMedia._id);
            }
            // Append to existing licenses
            const existingLicenseIds = existingBusiness.additionalBusinessLicense?.map((lic: any) => lic._id || lic) || [];
            updateData.additionalBusinessLicense = [...existingLicenseIds, ...additionalLicenseIds];
        }

        // Update services if provided - validate ObjectIds
        if (services !== undefined && Array.isArray(services)) {
            const validServiceIds: mongoose.Types.ObjectId[] = [];
            for (const id of services) {
                if (id && mongoose.Types.ObjectId.isValid(id)) {
                    validServiceIds.push(new mongoose.Types.ObjectId(id));
                }
            }
            updateData.services = validServiceIds;
        }

        // Only update if there are actual changes
        if (Object.keys(updateData).length === 0) {
            return ResponseUtil.successResponse(
                res,
                STATUS_CODES.SUCCESS,
                { business: existingBusiness },
                "No changes to update"
            );
        }

        const updatedBusiness = await BusinessModel.findByIdAndUpdate(
            existingBusiness._id,
            updateData,
            { new: true }
        ).populate(get_full_business_population_query);

        return ResponseUtil.successResponse(
            res,
            STATUS_CODES.SUCCESS,
            { business: updatedBusiness },
            BUSINESS_CONSTANTS.BUSINESS_PROFILE_UPDATED
        );
    } catch (err) {
        if (err instanceof CustomError)
            return ResponseUtil.errorResponse(res, err.statusCode, err.message);
        ResponseUtil.handleError(res, err);
    }
};

export const getBusinessProfile = async (req: CustomRequest, res: Response) => {
    try {
        const { authId } = req;

        // Get user with profile
        const user = await AuthModel.findById(authId).populate(get_full_user_profile_population_from_auth_query);
        if (!user || !user.profile) {
            throw new CustomError(
                STATUS_CODES.NOT_FOUND,
                BUSINESS_CONSTANTS.USER_PROFILE_NOT_FOUND
            );
        }

        const userProfile = user.profile as any;

        // Find business profile
        const business = await BusinessModel.findOne({ profile: userProfile._id })
            .populate(get_full_business_population_query);

        if (!business) {
            throw new CustomError(
                STATUS_CODES.NOT_FOUND,
                BUSINESS_CONSTANTS.BUSINESS_PROFILE_NOT_FOUND
            );
        }

        return ResponseUtil.successResponse(
            res,
            STATUS_CODES.SUCCESS,
            { business },
            BUSINESS_CONSTANTS.BUSINESS_PROFILE_FETCHED
        );
    } catch (err) {
        if (err instanceof CustomError)
            return ResponseUtil.errorResponse(res, err.statusCode, err.message);
        ResponseUtil.handleError(res, err);
    }
};
