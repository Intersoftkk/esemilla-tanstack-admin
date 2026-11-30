// #/features/admins/schema/admins-form.schema.ts
import { z } from "zod";

/**
 * Admin form schema.
 *
 * `email` accepts an empty string so the form can bind directly to a text
 * input; empty values are normalized to `undefined` on submit.
 */
export const adminSchema = z.object({
	name: z.string().trim().min(1, "Admin name is required"),
	email: z
		.union([
			z.string().trim().email("Enter a valid email address"),
			z.literal(""),
		])
		.optional(),
	status: z.string().trim().min(1, "Status is required"),
	roles: z.array(z.string()).optional(),
});

export type AdminFormData = z.infer<typeof adminSchema>;
