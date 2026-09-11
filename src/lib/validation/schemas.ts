import { z } from "zod";

// Shared anti-bot fields embedded in every public form:
// - `company` is a honeypot input hidden from real users via CSS; any bot
//   that fills every field trips it.
// - `renderedAt` is a hidden timestamp set when the form mounted; a submit
//   faster than a human can plausibly fill the form is rejected.
const antiBotFields = {
  company: z.string().max(0, "Invalid submission"),
  renderedAt: z.number(),
};

export function assertHumanTiming(renderedAt: number, minMs = 1500) {
  return Date.now() - renderedAt >= minMs;
}

const nameSchema = z
  .string()
  .trim()
  .min(1, "Required")
  .max(100)
  .regex(/^[\p{L}\p{M}' .-]+$/u, "Only letters, spaces, hyphens and apostrophes allowed");

const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+?[0-9()\-.\s]{7,20}$/, "Enter a valid phone number");

const zipSchema = z.string().trim().regex(/^\d{5}(-\d{4})?$/, "Enter a valid ZIP code");

export const contactFormSchema = z.object({
  name: nameSchema,
  email: z.email("Enter a valid email address").max(254),
  phone: phoneSchema.optional().or(z.literal("")),
  subject: z.string().trim().min(1, "Required").max(150),
  message: z.string().trim().min(10, "Please share a few more details").max(4000),
  ...antiBotFields,
});
export type ContactFormInput = z.infer<typeof contactFormSchema>;

export const policyTypeSchema = z.enum([
  "AUTO",
  "HOME",
  "RENTERS",
  "LIFE",
  "COMMERCIAL",
  "FLOOD",
  "MOTORCYCLE",
  "UMBRELLA",
]);

export const quoteFormSchema = z.object({
  type: policyTypeSchema,
  firstName: nameSchema,
  lastName: nameSchema,
  email: z.email("Enter a valid email address").max(254),
  phone: phoneSchema,
  zipCode: zipSchema,
  details: z.record(z.string(), z.union([z.string(), z.number(), z.boolean()])),
  // Base64 RSA-OAEP ciphertext produced client-side; only present on quote
  // types that ask for an SSN (currently LIFE). Never a raw SSN.
  ssnCiphertext: z.string().max(4096).optional(),
  consent: z.literal(true, { error: "You must agree before submitting" }),
  ...antiBotFields,
});
export type QuoteFormInput = z.infer<typeof quoteFormSchema>;

export const registerSchema = z
  .object({
    name: nameSchema,
    email: z.email("Enter a valid email address").max(254),
    phone: phoneSchema,
    password: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(128)
      .regex(/[a-z]/, "Include a lowercase letter")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number")
      .regex(/[^a-zA-Z0-9]/, "Include a symbol"),
    confirmPassword: z.string(),
    consent: z.literal(true, { error: "You must accept the Terms and Privacy Policy" }),
    ...antiBotFields,
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  email: z.email("Enter a valid email address"),
  password: z.string().min(1, "Required"),
  ...antiBotFields,
});
export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Required"),
    newPassword: z
      .string()
      .min(12, "Use at least 12 characters")
      .max(128)
      .regex(/[a-z]/, "Include a lowercase letter")
      .regex(/[A-Z]/, "Include an uppercase letter")
      .regex(/[0-9]/, "Include a number")
      .regex(/[^a-zA-Z0-9]/, "Include a symbol"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
