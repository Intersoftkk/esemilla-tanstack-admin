// #/features/plans/server/plans.server.ts

import type { PlanFormData } from "#/features/plans/schema/plans-form.schema.ts";
import type { FeatureRecord } from "#/features/plans/types/features.type.ts";
import type {
	CompanyOption,
	PlanOption,
	PlanRecord,
} from "#/features/plans/types/plans.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated plans using Spatie QueryBuilder query parameters.
 */
export async function fetchPlans(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<PlanRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<PlanRecord>>(
		`/admin/plans${qs}`,
	);
	return data;
}

/**
 * Fetch a single plan by ID with optional includes and sparse fields.
 */
export async function fetchPlan(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<PlanRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new plan.
 */
export async function createPlanRequest(
	payload: PlanFormData,
): Promise<PlanRecord> {
	const { data } = await api.post<{ data: PlanRecord }>(
		"/admin/plans",
		payload,
	);
	return data.data;
}

/**
 * Update an existing plan.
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
 * Delete a plan.
 */
export async function deletePlanRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/plans/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for plan assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for plans:", error);
		return [];
	}
}

/**
 * Fetch the features currently assigned to a plan.
 */
export async function fetchPlanFeatures(id: string): Promise<FeatureRecord[]> {
	const qs = buildQueryString({ include: ["features"] });
	const { data } = await api.get<{ data: PlanRecord }>(
		`/admin/plans/${encodeURIComponent(id)}${qs}`,
	);
	return data.data.features ?? [];
}

/**
 * Attach features to a plan without removing existing ones.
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
 * Replace a plan's features with exactly the given list.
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
 * Fetch plan options for assignment pickers.
 */
export async function fetchPlanOptions(perPage = 100): Promise<PlanOption[]> {
	try {
		const { data } = await api.get<PlanOption[]>(
			`/admin/plans${buildQueryString({ perPage })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load plans:", error);
		return [];
	}
}
