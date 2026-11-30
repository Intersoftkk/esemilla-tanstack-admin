// #/features/features/service/features.service.ts

import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import {
	createFeatureFn,
	deleteFeatureFn,
	getFeaturesFn,
	updateFeatureFn,
} from "#/features/features/server/features.functions.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";

/** Client wrapper for the feature catalogue query. */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	return getFeaturesFn();
}

/** Client wrapper for creating a catalogue feature. */
export async function createFeature(
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	return createFeatureFn({ data: payload });
}

/** Client wrapper for updating a catalogue feature. */
export async function updateFeature(
	id: string,
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	return updateFeatureFn({ data: { id, payload } });
}

/** Client wrapper for deleting a catalogue feature. */
export async function deleteFeature(id: string): Promise<void> {
	await deleteFeatureFn({ data: id });
}
