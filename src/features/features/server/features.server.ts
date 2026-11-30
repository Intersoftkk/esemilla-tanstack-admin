// #/features/features/server/features.server.ts

import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches the shared feature catalogue.
 */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<FeatureRecord[]>("/admin/features", {
		params: { per_page: 100 },
	});
	return data;
}

/**
 * Creates a feature in the shared catalogue.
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
 * Updates a feature in the shared catalogue.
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
 * Deletes a feature from the shared catalogue.
 */
export async function deleteFeatureRequest(id: string): Promise<void> {
	await api.delete(`/admin/features/${encodeURIComponent(id)}`);
}
