// #/src/features/owners/schema/owners-form.schema.ts
import { z } from "zod";

/**
 * Plan form schema.
 *
 * `slug` is optional because it is auto-generated from the plan name and
 * hidden from the create form; it can be entered manually on the edit page.
 */
export const planSchema = z.object({
	name: z.string().trim().min(1, "Plan name is required"),
	slug: z.string().trim().optional(),
	description: z.string().optional(),
	price: z.number().min(0, "Price must be 0 or greater"),
	currency: z.string().trim().min(1, "Currency is required"),
	is_free: z.boolean(),
	is_active: z.boolean(),
	billing_period: z.string().trim().min(1, "Billing period is required"),
	billing_interval: z
		.number()
		.int()
		.min(1, "Billing interval must be at least 1"),
	trial_days: z.number().int().min(0, "Trial days must be 0 or greater"),
	grace_days: z.number().int().min(0, "Grace days must be 0 or greater"),
	sort_order: z.number().int().min(0, "Sort order must be 0 or greater"),
});

export type PlanFormData = z.infer<typeof planSchema>;
