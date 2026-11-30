// #/features/owners/schema/owners-form.schema.ts
import { z } from "zod";

/**
 * Owner form schema.
 *
 * `email` and `phone` accept an empty string so the form can bind directly
 * to text inputs; empty values are normalized to `undefined` on submit.
 */
export const ownerSchema = z.object({
	name: z.string().trim().min(1, "Owner name is required"),
	email: z
		.union([
			z.string().trim().email("Enter a valid email address"),
			z.literal(""),
		])
		.optional(),
	phone: z.string().trim().optional(),
	status: z.string().trim().min(1, "Status is required"),
});

export type OwnerFormData = z.infer<typeof ownerSchema>;
