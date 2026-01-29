import { z, ZodSchema } from "zod";

export const contactSchema: ZodSchema<{
    emailAddress: string;
    phoneNumber: string;
}> = z.object({
    emailAddress: z.string().email("Invalid email format").max(255),
    phoneNumber: z.string().min(8, "Phone number must be at least 8 characters").max(15, "Phone number must be between 8 and 15 characters"),
});

export const createServiceSchema: ZodSchema<{
    name: string;
}> = z.object({
    name: z.string().min(1, "Service name is required").max(255),
});
