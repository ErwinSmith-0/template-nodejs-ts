import mongoose, { Schema, model } from "mongoose";

const ProfileSchema = new Schema(
  {
    fullName: { type: Schema.Types.String, requried: true },
    gender: { type: Schema.Types.String, requried: true },
    age: {
      type: Schema.Types.Number,
      min: 0,
      required: true,
    },
    auth: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "auth",
      required: true,
    },
    phoneNumber: {
      type: Schema.Types.String,
      required: true,
    },
    location: {
      type: {
        type: Schema.Types.String,
        enum: ["Point"],
        default: "Point",
      },
      coordinates: {
        type: [Schema.Types.Number],
        required: true,
      },
      locationName: {
        type: Schema.Types.String,
        required: false, // Optional field
      },
    },
    profilePicture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      required: true,
    },
    TinNumber: {
      type: Schema.Types.Number,
      default: 0,
    },
    services: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Services",
      default: null,
    }],
    experience: {
      type: Schema.Types.String,
      default: "",
    },
    certificate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    },
    businessLicense: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    },
    insuranceCertificate: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    },
    compensationInsurance: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    },
    TradeLicenses: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      default: null,
    }],
  },
  {
    timestamps: true,
  }
);

ProfileSchema.index({ location: "2dsphere" });

const ProfileModel = model("Profile", ProfileSchema);

export default ProfileModel;
