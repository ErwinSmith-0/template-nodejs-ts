import mongoose, { Schema, model } from "mongoose";

const ProfileSchema = new Schema(
  {
    fullName: { type: Schema.Types.String, requried: true },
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
    },
    profilePicture: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Media",
      required: true,
    },
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: false,
    },
  },
  {
    timestamps: true,
  }
);

ProfileSchema.index({ location: "2dsphere" });

const ProfileModel = model("Profile", ProfileSchema);

export default ProfileModel;
