import { z, ZodSchema } from "zod";
import { PRODUCT_IMAGE_UPLOAD_MAX_BYTES } from "@/lib/catalog/product-image-limits";

export const productSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, { message: "name is required." })
    .max(100, {
      message: "name must be less than 100 characters.",
    }),
  price: z.coerce.number().int().min(0, {
    message: "price must be a positive number.",
  }),
  currency: z
    .string()
    .trim()
    .toUpperCase()
    .regex(/^[A-Z]{3}$/, { message: "currency must be a 3-letter ISO code." }),
  description: z
    .string()
    .default("")
    .refine(
      (description) => {
        const wordCount = description.trim()
          ? description.trim().split(/\s+/).length
          : 0;
        return wordCount <= 1000;
      },
      {
        message: "description must be at most 1000 words.",
      }
    ),
});
export const imageSchema = z.object({
  image: validateImageFile(),
});

function validateImageFile() {
  // Raw upload cap; server compresses to WebP (target ≤1 MB) in utils/images.ts.
  return z
    .custom<File>((value) => typeof File !== "undefined" && value instanceof File, {
      message: "Image file is required",
    })
    .refine((file) => file.size > 0 && file.size <= PRODUCT_IMAGE_UPLOAD_MAX_BYTES, {
      message: "File size must be less than 10MB",
    })
    .refine((file) => file.type.startsWith("image/"), {
      message: "File must be an image",
    });
}

export function validateWithZodSchema<T>(
  schema: ZodSchema<T>,
  data: unknown
): T {
  const result = schema.safeParse(data);
  if (!result.success) {
    const errors = result.error.errors.map((error) => error.message);
    throw new Error(errors.join(","));
  }
  return result.data;
}

export const reviewSchema = z.object({
  productId: z.string().refine((value) => value !== "", {
    message: "Product ID cannot be empty",
  }),
  authorName: z.string().refine((value) => value !== "", {
    message: "Author name cannot be empty",
  }),
  authorImageUrl: z.string().optional().default(""),
  rating: z.coerce
    .number()
    .int()
    .min(1, { message: "Rating must be at least 1" })
    .max(5, { message: "Rating must be at most 5" }),
  comment: z
    .string()
    .min(10, { message: "Comment must be at least 10 characters long" })
    .max(1000, { message: "Comment must be at most 1000 characters long" }),
});

export const callbackInquirySchema = z.object({
  phone: z
    .string()
    .trim()
    .min(1, { message: "Enter a phone number." })
    .refine((value) => /^\+?[\d\s()-]{10,20}$/.test(value), {
      message: "Enter a valid phone number.",
    }),
  productId: z.string().trim().optional().or(z.literal("")),
  productName: z.string().trim().max(200).optional().or(z.literal("")),
  productCode: z.string().trim().max(32).optional().or(z.literal("")),
  note: z
    .string()
    .trim()
    .max(2000, { message: "Message must be at most 2000 characters." })
    .optional()
    .or(z.literal("")),
});

export const updateAccountProfileSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(80, { message: "Name must be less than 80 characters." }),
  phone: z
    .string()
    .trim()
    .transform((value) => {
      const compact = value.replace(/\s+/g, " ");
      const digits = compact.replace(/\D/g, "");
      // Mask prefix only (+38 / +38 () → treat as cleared.
      if (!digits || digits === "3" || digits === "38" || digits === "380") {
        return "";
      }
      return compact;
    })
    .refine(
      (value) => value === "" || /^\+?[\d\s()-]{10,20}$/.test(value),
      { message: "Enter a valid phone number." }
    ),
});

export const adminCreateUserSchema = z.object({
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(80, { message: "Name must be less than 80 characters." }),
  email: z.string().trim().email({ message: "Enter a valid email." }),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ?? "").replace(/\s+/g, " "))
    .refine(
      (value) => value === "" || /^\+?[\d\s()-]{10,20}$/.test(value),
      { message: "Enter a valid phone number." }
    ),
  role: z
    .enum(["USER", "ADMIN", "MANAGER"])
    .optional()
    .default("USER"),
  password: z
    .string()
    .min(8, { message: "Password must be at least 8 characters." }),
});

export const adminUpdateUserSchema = z.object({
  id: z.string().min(1),
  name: z
    .string()
    .trim()
    .min(2, { message: "Name must be at least 2 characters." })
    .max(80, { message: "Name must be less than 80 characters." }),
  email: z.string().trim().email({ message: "Enter a valid email." }),
  phone: z
    .string()
    .trim()
    .optional()
    .transform((value) => (value ?? "").replace(/\s+/g, " "))
    .refine(
      (value) => value === "" || /^\+?[\d\s()-]{10,20}$/.test(value),
      { message: "Enter a valid phone number." }
    ),
  role: z.enum(["USER", "ADMIN", "MANAGER"]).optional(),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, { message: "Current password is required." }),
    newPassword: z
      .string()
      .min(8, { message: "Password must be at least 8 characters." }),
    confirmPassword: z.string().min(1, { message: "Confirm your new password." }),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export const userRequestOrderSchema = z.object({
  note: z
    .string()
    .trim()
    .min(10, { message: "Describe the vehicle you need (at least 10 characters)." })
    .max(2000, { message: "Note must be at most 2000 characters." }),
});

export const adminOrderSchema = z.object({
  userId: z.string().min(1, { message: "Select a customer." }),
  productId: z
    .string()
    .optional()
    .transform((value) => (value && value.trim() ? value.trim() : "")),
  products: z.coerce.number().int().min(0, {
    message: "Quantity must be zero or greater.",
  }),
  orderTotal: z.coerce.number().int().min(0, {
    message: "Order total must be zero or greater.",
  }),
  tax: z.coerce.number().int().min(0, {
    message: "Tax must be zero or greater.",
  }),
  shipping: z.coerce.number().int().min(0, {
    message: "Shipping must be zero or greater.",
  }),
  isPaid: z.coerce.boolean(),
});

export const partnershipInquirySchema = z.object({
  name: z.string().trim().min(2, { message: "Name must be at least 2 characters." }),
  email: z.string().trim().email({ message: "Enter a valid email." }),
  company: z.string().trim().min(2, { message: "Company must be at least 2 characters." }),
  message: z
    .string()
    .trim()
    .min(10, { message: "Message must be at least 10 characters." })
    .max(2000, { message: "Message must be at most 2000 characters." }),
});
