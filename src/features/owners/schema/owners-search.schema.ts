// #/src/features/owners/schema/owners-search.schema.ts
import { z } from "zod";

const stringArrayParam = z
	.union([z.string(), z.array(z.string())])
	.optional()
	.catch([])
	.transform((val) => {
		const arr = Array.isArray(val) ? val : val ? [val] : [];
		return arr.map((s) => s.trim()).filter(Boolean);
	});

export const planSearchSchema = z.object({
	search: z
		.string()
		.optional()
		.catch("")
		.transform((s) => (s ?? "").trim()),

	pageIndex: z.coerce
		.number()
		.optional()
		.catch(1)
		.transform((n) => n ?? 1),
	pageSize: z.coerce
		.number()
		.optional()
		.catch(10)
		.transform((n) => n ?? 10),

	is_active: stringArrayParam,
	is_free: stringArrayParam,
	billing_period: stringArrayParam,
	billing_interval: stringArrayParam,
	currency: stringArrayParam,
	trial_days: stringArrayParam,

	sort: stringArrayParam,
});

export type PlanSearch = z.infer<typeof planSearchSchema>;

export type PlanFilters = {
	search: string;
	is_active: string[];
	is_free: string[];
	billing_period: string[];
	billing_interval: string[];
	currency: string[];
	trial_days: string[];
};

export const EMPTY_PLAN_FILTERS: PlanFilters = {
	search: "",
	is_active: [],
	is_free: [],
	billing_period: [],
	billing_interval: [],
	currency: [],
	trial_days: [],
};

/** Checks whether any plan list filter is currently active. */
export function hasActivePlanFilters(filters: PlanFilters): boolean {
	return Boolean(
		filters.search.trim() ||
			filters.is_active.length ||
			filters.is_free.length ||
			filters.billing_period.length ||
			filters.billing_interval.length ||
			filters.currency.length ||
			filters.trial_days.length,
	);
}

/** Payload accepted by the plans list server function. */
export const plansListParamsSchema = z.object({
	sorting: z.array(z.object({ id: z.string(), desc: z.boolean() })).optional(),
	filters: z
		.object({
			search: z.string().optional(),
			is_active: z.array(z.string()).optional(),
			is_free: z.array(z.string()).optional(),
			billing_period: z.array(z.string()).optional(),
			billing_interval: z.array(z.string()).optional(),
			currency: z.array(z.string()).optional(),
			trial_days: z.array(z.string()).optional(),
		})
		.optional(),
	pagination: z
		.object({ pageIndex: z.number(), pageSize: z.number() })
		.optional(),
});

export type PlansListParams = z.infer<typeof plansListParamsSchema>;
