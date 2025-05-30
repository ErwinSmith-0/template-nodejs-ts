import { Schema, model } from "mongoose";
import { DeviceTypeEnums } from "../constants/enums";

const DeviceSchema = new Schema({
  auth: { type: Schema.Types.ObjectId, ref: "Auth" },
  deviceToken: { type: Schema.Types.String, default: "" },
  isLoggedIn: { type: Schema.Types.Boolean, default: true },
  deviceType: {
    type: Schema.Types.String,
    enum: Object.values(DeviceTypeEnums),
    default: "Web",
  },
  deviceName: { type: Schema.Types.String, default: "" },
  isDeleted: { type: Schema.Types.Boolean, default: false },
}, {
  timestamps: true,
},);

const DeviceModel = model("Device", DeviceSchema);

export default DeviceModel;
