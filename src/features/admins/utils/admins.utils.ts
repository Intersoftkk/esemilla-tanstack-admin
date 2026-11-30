// #/src/features/admins/utils/admins.utils.ts

import type { PlanFormData } from "#/features/plans/schema/plans-form.schema.ts";
import type {
	PlanRecord,
	PlanStatus,
} from "#/features/plans/types/plans.type.ts";
import { saveBlob } from "#/lib/download.ts";

/** Quotes a CSV cell and escapes embedded double quotes. */
function escapeCsv(
	value: string | number | boolean | null | undefined,
): string {
	const text = value === null || value === undefined ? "" : String(value);
	return `"${text.replaceAll('"', '""')}"`;
}

/** Converts plans into a CSV document with a header row. */
export function plansToCsv(plans: PlanRecord[]): string {
	const header = [
		"ID",
		"Name",
		"Slug",
		"Description",
		"Price",
		"Currency",
		"Free",
		"Active",
		"Billing Period",
		"Billing Interval",
		"Trial Days",
		"Grace Days",
		"Sort Order",
	]
		.map(escapeCsv)
		.join(",");

	const rows = plans.map((plan) =>
		[
			plan.id,
			plan.name,
			plan.slug ?? "",
			plan.description ?? "",
			plan.price ?? "",
			plan.currency ?? "",
			plan.is_free === null || plan.is_free === undefined
				? ""
				: Boolean(plan.is_free),
			plan.is_active === null || plan.is_active === undefined
				? ""
				: Boolean(plan.is_active),
			plan.billing_period ?? "",
			plan.billing_interval ?? "",
			plan.trial_days ?? "",
			plan.grace_days ?? "",
			plan.sort_order ?? "",
		]
			.map(escapeCsv)
			.join(","),
	);

	return [header, ...rows].join("\r\n");
}

/** Downloads the given plans as a CSV file. */
export function downloadPlansCsv(plans: PlanRecord[]): void {
	saveBlob(
		new Blob([plansToCsv(plans)], { type: "text/csv;charset=utf-8;" }),
		`plans-${new Date().toISOString().slice(0, 10)}.csv`,
	);
}

/** Normalizes a `PlanRecord` combined with a partial update into `PlanFormData`. */
export function planRecordToFormData(
	plan: PlanRecord,
	patch: Partial<PlanFormData> = {},
): PlanFormData {
	const parsedPrice =
		typeof plan.price === "number" ? plan.price : Number(plan.price ?? 0);
	const fallbackSlug =
		plan.name
			.toLowerCase()
			.trim()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "") || `plan-${plan.id}`;

	return {
		name: plan.name,
		slug: plan.slug?.trim() || fallbackSlug,
		description: plan.description ?? undefined,
		price: Number.isFinite(parsedPrice) && parsedPrice >= 0 ? parsedPrice : 0,
		currency: (plan.currency?.trim() || "USD").toUpperCase(),
		is_free: Boolean(plan.is_free),
		is_active:
			plan.is_active !== null && plan.is_active !== undefined
				? Boolean(plan.is_active)
				: plan.status === "active",
		billing_period: plan.billing_period ? String(plan.billing_period) : "month",
		billing_interval:
			typeof plan.billing_interval === "number" && plan.billing_interval >= 1
				? plan.billing_interval
				: 1,
		trial_days:
			typeof plan.trial_days === "number" && plan.trial_days >= 0
				? plan.trial_days
				: 0,
		grace_days:
			typeof plan.grace_days === "number" && plan.grace_days >= 0
				? plan.grace_days
				: 0,
		sort_order:
			typeof plan.sort_order === "number" && plan.sort_order >= 0
				? plan.sort_order
				: 0,
		...patch,
	};
}

/** Counts plans per status for the summary cards. */
export function countPlansByStatus(
	plans: PlanRecord[],
): Record<PlanStatus, number> {
	const counts: Record<PlanStatus, number> = {
		draft: 0,
		active: 0,
		completed: 0,
		archived: 0,
	};

	for (const plan of plans) {
		if (plan.status && plan.status in counts) {
			counts[plan.status] += 1;
		} else if (plan.is_active !== null && plan.is_active !== undefined) {
			if (plan.is_active) counts.active += 1;
			else counts.archived += 1;
		}
	}
	return counts;
}
