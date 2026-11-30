// #/features/features/server/features.server.ts

import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";
import { api } from "#/server/api.server.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch the shared feature catalogue.
 */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<FeatureRecord[]>(
		`/admin/features${buildQueryString({ perPage: 100 })}`,
	);
	return data;
}

/**
 * Create a new feature in the shared catalogue.
 */
export async function createFeatureRequest(
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.post<{ data: FeatureRecord }>(
		"/admin/features",
		payload,
	);
	return data.data;
}

/**
 * Update an existing feature in the shared catalogue.
 */
export async function updateFeatureRequest(
	id: string,
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.put<{ data: FeatureRecord }>(
		`/admin/features/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete a feature from the shared catalogue.
 */
export async function deleteFeatureRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/features/${encodeURIComponent(id)}`);
	return { success: true };
}
