// #/features/plans/types/plans.type.ts
import type { FeatureRecord } from "#/features/features/types/features.type.ts";

export type PlanStatus = "draft" | "active" | "completed" | "archived";

export type BillingPeriod = "day" | "week" | "month" | "year" | (string & {});

export interface PlanRecord {
	id: string;
	tenant_id?: string | null;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	slug?: string | null;
	description?: string | null;
	price?: number | string | null;
	currency?: string | null;
	is_free?: boolean | null;
	is_active?: boolean | null;
	billing_period?: BillingPeriod | null;
	billing_interval?: number | null;
	trial_days?: number | null;
	grace_days?: number | null;
	sort_order?: number | null;
	start_date?: string | null;
	end_date?: string | null;
	status?: PlanStatus | null;
	features?: FeatureRecord[];
}

/** Option shape used by the plan pickers. */
export interface PlanOption {
	id: string;
	name?: string | null;
}
