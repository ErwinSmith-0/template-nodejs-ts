import mongoose, { Schema, model } from "mongoose";

const BusinessSchema = new Schema(
    {
        businessType: { type: Schema.Types.String, requried: false },
        businessEntity: { type: Schema.Types.String, requried: false },
        profile: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "profile",
            required: true,
        },
        services: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Services",
                required: false,
            },
        ],
        profilePicture: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Media",
            required: true,
        },
        portfolioImages: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Media",
                required: false,
            },
        ],
        businessIdentificationDocument: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Media",
            required: false,
        },
        ownerPhotoID: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Media",
            required: false,
        },
        additionalBusinessLicense: [
            {
                type: mongoose.Schema.Types.ObjectId,
                ref: "Media",
                required: false,
            },
        ],

        businessName: { type: Schema.Types.String, requried: false },
        businessEmail: { type: Schema.Types.String, requried: false },
        businessDescription: { type: Schema.Types.String, requried: false },
        phoneNumber: {
            type: Schema.Types.String,
            required: true,
        },
        location: {
            type: {
                type: Schema.Types.String,
                enum: ["Point"],
                default: null,
            },
            coordinates: {
                type: [Schema.Types.Number],
                required: false,
            },
            locationName: {
                type: Schema.Types.String,
                required: false, // Optional field
            },
            City: { type: Schema.Types.String, requried: false },
            State: { type: Schema.Types.String, requried: false },
            ZIP: { type: Schema.Types.String, requried: false },
        },
    },
    {
        timestamps: true,
    }
);

BusinessSchema.index({ location: "2dsphere" });

const BusinessModel = model("Business", BusinessSchema);

export default BusinessModel;
