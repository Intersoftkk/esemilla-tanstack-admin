// #/features/features/server/features.functions.ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { featureSchema } from "#/features/features/schema/features.schema.ts";
import {
	createFeatureRequest,
	deleteFeatureRequest,
	fetchFeatures,
	updateFeatureRequest,
} from "#/features/features/server/features.server.ts";
import type { FeatureRecord } from "#/features/features/types/features.type.ts";

const featureIdSchema = z.union([z.string(), z.number()]).transform(String);

const updateFeatureSchema = z.object({
	id: featureIdSchema,
	payload: featureSchema,
});

/**
 * Server function: the shared feature catalogue.
 */
export const getFeaturesFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<FeatureRecord[]> => fetchFeatures(),
);

/**
 * Server function: create a catalogue feature.
 */
export const createFeatureFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => featureSchema.parse(data))
	.handler(
		async ({ data }): Promise<FeatureRecord> => createFeatureRequest(data),
	);

/**
 * Server function: update a catalogue feature.
 */
export const updateFeatureFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateFeatureSchema.parse(data))
	.handler(
		async ({ data }): Promise<FeatureRecord> =>
			updateFeatureRequest(data.id, data.payload),
	);

/**
 * Server function: delete a catalogue feature.
 */
export const deleteFeatureFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => featureIdSchema.parse(data))
	.handler(async ({ data: id }): Promise<void> => {
		await deleteFeatureRequest(id);
	});
