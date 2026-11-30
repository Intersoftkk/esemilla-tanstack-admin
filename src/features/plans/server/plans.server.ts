// #/features/plans/server/plans.server.ts

import type { PlanFormData } from "#/features/plans/schema/plans-form.schema.ts";
import type { PlansListParams } from "#/features/plans/schema/plans-search.schema.ts";
import type { FeatureRecord } from "#/features/plans/types/features.type.ts";
import type {
	CompanyOption,
	PlanOption,
	PlanRecord,
} from "#/features/plans/types/plans.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of plans from the backend.
 */
export async function fetchPlans(
	params: PlansListParams,
): Promise<PaginatedResponse<PlanRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<PlanRecord>>(
		`/admin/plans${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single plan by ID.
 */
export async function fetchPlan(id: string): Promise<PlanRecord> {
	const { data } = await api.get<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a plan in the backend.
 */
export async function createPlanRequest(
	payload: PlanFormData,
): Promise<PlanRecord> {
	const { data } = await api.post<{ data: PlanRecord }>("/admin/plans", payload);
	return data.data;
}

/**
 * Updates an existing plan in the backend.
 */
export async function updatePlanRequest(
	id: string,
	payload: PlanFormData,
): Promise<PlanRecord> {
	const { data } = await api.put<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes a plan from the backend.
 */
export async function deletePlanRequest(id: string): Promise<void> {
	await api.delete(`/admin/plans/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for plan assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for plans:", error);
		return [];
	}
}

/**
 * Fetches the features currently assigned to a plan.
 */
export async function fetchPlanFeatures(id: string): Promise<FeatureRecord[]> {
	const { data } = await api.get<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}`,
		{ params: { include: "features" } },
	);
	return data.data.features ?? [];
}

/**
 * Attaches features to a plan without removing existing ones.
 */
export async function attachPlanFeatures(
	id: string,
	featureIds: string[],
): Promise<PlanRecord> {
	const { data } = await api.post<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}/attach-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}

/**
 * Replaces a plan's features with exactly the given list.
 */
export async function syncPlanFeatures(
	id: string,
	featureIds: string[],
): Promise<PlanRecord> {
	const { data } = await api.post<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}/sync-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}

/**
 * Fetches plan options for assignment pickers.
 */
export async function fetchPlanOptions(perPage = 100): Promise<PlanOption[]> {
	try {
		const { data } = await api.get<PlanOption[]>("/admin/plans", {
			params: { per_page: perPage },
		});
		return data;
	} catch (error) {
		console.error("Failed to load plans:", error);
		return [];
	}
}
