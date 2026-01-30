import { z, ZodSchema } from "zod";

export const createBusinessProfileSchema: ZodSchema<{
    businessType?: string;
    businessEntity?: string;
    businessName?: string;
    businessEmail?: string;
    businessDescription?: string;
    phoneNumber: string;
    long?: number;
    lat?: number;
    locationName?: string;
    City?: string;
    State?: string;
    ZIP?: string;
    services?: string[];
}> = z.object({
    businessType: z.string().optional(),
    businessEntity: z.string().optional(),
    businessName: z.string().optional(),
    businessEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
    businessDescription: z.string().optional(),
    phoneNumber: z.string()
        .min(1, "Phone number is required")
        .min(8, "Phone number must be at least 8 characters")
        .max(15, "Phone number must be between 8 and 15 characters")
        .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters"),
    long: z.coerce.number()
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .optional()
        .refine((val) => val === undefined || (!isNaN(val) && isFinite(val)), {
            message: "Longitude must be a valid number"
        }),
    lat: z.coerce.number()
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .optional()
        .refine((val) => val === undefined || (!isNaN(val) && isFinite(val)), {
            message: "Latitude must be a valid number"
        }),
    locationName: z.string().optional(),
    City: z.string().optional(),
    State: z.string().optional(),
    ZIP: z.string().optional(),
    services: z.array(z.string().refine((id) => {
        try {
            return /^[0-9a-fA-F]{24}$/.test(id);
        } catch {
            return false;
        }
    }, { message: "Invalid service ID format" })).optional(),
}).refine((data) => {
    // If one coordinate is provided, both must be provided
    if ((data.long !== undefined && data.lat === undefined) || (data.long === undefined && data.lat !== undefined)) {
        return false;
    }
    return true;
}, {
    message: "Both longitude and latitude must be provided together",
    path: ["long", "lat"]
});

export const updateBusinessProfileSchema: ZodSchema<{
    businessType?: string;
    businessEntity?: string;
    businessName?: string;
    businessEmail?: string;
    businessDescription?: string;
    phoneNumber?: string;
    long?: number;
    lat?: number;
    locationName?: string;
    City?: string;
    State?: string;
    ZIP?: string;
    services?: string[];
}> = z.object({
    businessType: z.string().optional(),
    businessEntity: z.string().optional(),
    businessName: z.string().optional(),
    businessEmail: z.string().email("Invalid email format").optional().or(z.literal("")),
    businessDescription: z.string().optional(),
    phoneNumber: z.string()
        .min(8, "Phone number must be at least 8 characters")
        .max(15, "Phone number must be between 8 and 15 characters")
        .regex(/^[0-9+\-\s()]+$/, "Phone number contains invalid characters")
        .optional()
        .refine((val) => val === undefined || val.trim() !== "", {
            message: "Phone number cannot be empty"
        }),
    long: z.coerce.number()
        .min(-180, "Longitude must be between -180 and 180")
        .max(180, "Longitude must be between -180 and 180")
        .optional()
        .refine((val) => val === undefined || (!isNaN(val) && isFinite(val)), {
            message: "Longitude must be a valid number"
        }),
    lat: z.coerce.number()
        .min(-90, "Latitude must be between -90 and 90")
        .max(90, "Latitude must be between -90 and 90")
        .optional()
        .refine((val) => val === undefined || (!isNaN(val) && isFinite(val)), {
            message: "Latitude must be a valid number"
        }),
    locationName: z.string().optional(),
    City: z.string().optional(),
    State: z.string().optional(),
    ZIP: z.string().optional(),
    services: z.array(z.string().refine((id) => {
        try {
            return /^[0-9a-fA-F]{24}$/.test(id);
        } catch {
            return false;
        }
    }, { message: "Invalid service ID format" })).optional(),
}).refine((data) => {
    // If one coordinate is provided, both must be provided
    if ((data.long !== undefined && data.lat === undefined) || (data.long === undefined && data.lat !== undefined)) {
        return false;
    }
    return true;
}, {
    message: "Both longitude and latitude must be provided together",
    path: ["long", "lat"]
});
