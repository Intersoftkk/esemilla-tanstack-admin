// #/features/features/server/features.server.ts

import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";
import { asRecord, readText, unwrapEntity, unwrapList } from "#/lib/payload.ts";
import { api } from "#/server/api.server.ts";

/** Normalizes an API payload into a feature record. */
export function normalizeFeature(value: unknown): FeatureRecord | null {
	const record = asRecord(value);
	const id = readText(record.id, record.uuid);
	if (!id) return null;

	return {
		id,
		name: readText(record.name) ?? `Feature ${id}`,
		code: readText(record.code, record.slug, record.key),
		description: readText(record.description),
	};
}

/** `GET /admin/features` */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<unknown>("/admin/features", {
		params: { per_page: 100 },
	});

	return unwrapList(data)
		.map(normalizeFeature)
		.filter((item): item is FeatureRecord => item !== null);
}

/** `POST /admin/features` */
export async function createFeatureRequest(
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.post<unknown>("/admin/features", payload);
	const feature = normalizeFeature(unwrapEntity(data) ?? data);
	if (!feature) throw new Error("Created feature could not be parsed.");
	return feature;
}

/** `PUT /admin/features/{id}` */
export async function updateFeatureRequest(
	id: string,
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.put<unknown>(
		`/admin/features/${encodeURIComponent(id)}`,
		payload,
	);
	const feature = normalizeFeature(unwrapEntity(data) ?? data);
	if (!feature) throw new Error("Updated feature could not be parsed.");
	return feature;
}

/** `DELETE /admin/features/{id}` */
export async function deleteFeatureRequest(id: string): Promise<void> {
	await api.delete(`/admin/features/${encodeURIComponent(id)}`);
}
