import mongoose, { Schema, model } from "mongoose";
import { RoleEnums } from "../constants/enums";

const AuthSchema = new Schema(
  {
    email: { type: Schema.Types.String, requried: true, unique: true },
    password: { type: Schema.Types.String, requried: true },
    role: {
      type: Schema.Types.String,
      enum: Object.values(RoleEnums),
      default: "User",
    },
    devices: [
      {
        type: Schema.Types.ObjectId,
        ref: "Devices",
      },
    ],
    profile: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Profile",
    },
    isVerified: {
      type: Schema.Types.Boolean,
      default: false,
    },
    isProfileCompleted: {
      type: Schema.Types.Boolean,
      default: false,
    },
    isDeleted: {
      type: Schema.Types.Boolean,
      default: false,
    },
    isBlocked: {
      type: Schema.Types.Boolean,
      default: false,
    },
    isSubscriptionActive: {
      type: Schema.Types.Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

const AuthModel = model("Auth", AuthSchema);

export default AuthModel;
