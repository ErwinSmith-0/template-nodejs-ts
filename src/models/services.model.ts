import mongoose, { Schema, model } from "mongoose";
import { RoleEnums } from "../constants/enums";

const ServicesSchema = new Schema(
    {
        name: { type: Schema.Types.String, requried: true },
        icon: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Media",
            default: null
        },
    },
    {
        timestamps: true,
    }
);

const ServicesModel = model("Services", ServicesSchema);

export default ServicesModel;
