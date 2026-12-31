
import { z } from "zod";

export const createRiderApplicationSchema = z.object({
  body: z.object({
    firstName: z
      .string()
      .trim()
      .min(2, "First name must contain at least 2 characters"),

    lastName: z
      .string()
      .trim()
      .min(2, "Last name must contain at least 2 characters"),

    phone: z
      .string()
      .trim()
      .min(9, "Enter a valid phone number"),

    email: z
      .union([
        z.string().trim().email("Enter a valid email address"),
        z.literal(""),
      ])
      .optional(),

    vehicleType: z.enum([
      "BICYCLE",
      "MOTORCYCLE",
      "CAR",
    ]),

    vehicleDescription: z
      .string()
      .trim()
      .optional(),
  }),
  params: z.object({}),
  query: z.object({}),
});
