// #/features/features/server/features.server.ts

import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";
import { api } from "#/server/api.server.ts";

/** `GET /admin/features` */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<FeatureRecord[]>("/admin/features", {
		params: { per_page: 100 },
	});
	return data;
}

/** `POST /admin/features` */
export async function createFeatureRequest(
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.post<{ data: FeatureRecord }>(
		"/admin/features",
		payload,
	);
	return data.data;
}

/** `PUT /admin/features/{id}` */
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

/** `DELETE /admin/features/{id}` */
export async function deleteFeatureRequest(id: string): Promise<void> {
	await api.delete(`/admin/features/${encodeURIComponent(id)}`);
}
