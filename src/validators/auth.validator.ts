import { z, ZodSchema } from "zod";
import { DeviceTypeEnums, RoleEnums } from "../constants/enums";
export const signupSchema: ZodSchema<{
    email: string;
    password: string;
    role: keyof typeof RoleEnums,
    deviceType: keyof typeof DeviceTypeEnums,
    deviceToken: string;
}> = z.object({
    email: z.string().email("Invalid email format").max(255),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(100),
    role: z.nativeEnum(RoleEnums, {
        errorMap: () => ({ message: `Invalid role` }),
    }),
    deviceType: z.nativeEnum(DeviceTypeEnums, {
        errorMap: () => ({ message: `Invalid Device Type` }),
    }),
    deviceToken: z.string(),
});

export const loginSchema: ZodSchema<{
    email: string;
    password: string;
    deviceToken: string;
    deviceType: keyof typeof DeviceTypeEnums,
}> = z.object({
    email: z.string().email("Invalid email format").max(255),
    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(100),
    deviceType: z.nativeEnum(DeviceTypeEnums, {
        errorMap: () => ({ message: `Invalid Device Type` }),
    }),
    deviceToken: z.string(),
});

export const otpVerifySchema: ZodSchema<{
    userId: string;
    otp: string;
}> = z.object({
    userId: z.string().min(1, "userId is required"),
    otp: z.string(),
});
export const emailSchema: ZodSchema<{
    email: string;
}> = z.object({
    email: z.string().email("Invalid email format").max(255),
});
export const passowrdSchema: ZodSchema<{
    password: string;
}> = z.object({
    password: z.string().min(8, "Password must be at least 8 characters long").max(100),
});
export const changePassowrdSchema: ZodSchema<{
    oldPassword: string;
    newPassword: string;
}> = z.object({
    oldPassword: z.string().min(8, "Password must be at least 8 characters long").max(100),
    newPassword: z.string().min(8, "Password must be at least 8 characters long").max(100),
});

export const createUserProfileSchema: ZodSchema<{
    fullName: string;
    phoneNumber: string;
    long?: number;
    lat?: number;
    locationName?: string
}> = z.object({
    fullName: z.string().max(255),
    phoneNumber: z.string().min(8, "Phone number must be at least 8 characters").max(15, "Phone number must be between 8 and 15 characters"),
    long: z.coerce.number().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180").optional(),
    lat: z.coerce.number().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90").optional(),
    locationName: z.string().optional(),
});
export const updateUserProfileSchema: ZodSchema<{
    fullName?: string | undefined;
    phoneNumber?: string | undefined;
    long?: number | undefined;
    lat?: number | undefined;
    locationName?: string | undefined;
}> = z.object({
    fullName: z.string().max(255).optional(),
    locationName: z.string().optional(),
    phoneNumber: z.string().min(8, "Phone number must be at least 8 characters").max(15, "Phone number must be between 8 and 15 characters").optional(),
    long: z.coerce.number().min(-180, "Longitude must be between -180 and 180").max(180, "Longitude must be between -180 and 180").optional(),
    lat: z.coerce.number().min(-90, "Latitude must be between -90 and 90").max(90, "Latitude must be between -90 and 90").optional(),
});