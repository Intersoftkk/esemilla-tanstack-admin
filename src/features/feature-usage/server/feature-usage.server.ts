// #/features/feature-usage/server/feature-usage.server.ts

import type { FeatureUsageRecord } from "#/features/feature-usage/types/feature-usage.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated feature usage counters using Spatie QueryBuilder query parameters.
 */
export async function fetchFeatureUsages(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<FeatureUsageRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<FeatureUsageRecord>>(
		`/admin/feature-usage${qs}`,
	);
	return data;
}

/**
 * Reset the feature usage counter identified by ID.
 */
export async function resetFeatureUsageRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.post(`/admin/feature-usage/${encodeURIComponent(id)}/reset`);
	return { success: true };
}
