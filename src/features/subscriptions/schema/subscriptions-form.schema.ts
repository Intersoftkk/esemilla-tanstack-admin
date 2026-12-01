// #/features/subscriptions/schema/subscriptions-form.schema.ts
import { z } from "zod";

export const subscriptionStatusSchema = z.enum([
	"draft",
	"active",
	"completed",
	"archived",
]);

export const subscriptionSchema = z
	.object({
		subscribableId: z.string().min(1, "Tenant is required"),
		planId: z.string().min(1, "Plan is required"),
		startsAt: z.string().min(1, "Start date is required"),
		endsAt: z.string().min(1, "End date is required"),
		status: subscriptionStatusSchema,
	})
	.superRefine((data, ctx) => {
		if (data.endsAt < data.startsAt) {
			ctx.addIssue({
				code: "custom",
				path: ["endsAt"],
				message: "End date must be on or after the start date",
			});
		}
	});

export type SubscriptionFormData = z.infer<typeof subscriptionSchema>;
