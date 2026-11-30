// #/src/features/owners/schema/owners-features.schema.ts
/**
 * Plan ↔ feature attachment payloads.
 *
 * The canonical definitions live in `#/features/features/schema/features.schema.ts`
 * (the shared feature catalogue); this module re-exports them under plan-scoped
 * names so plan call sites read naturally and there is a single source of truth.
 */
import {
	featureIdsSchema,
	type FeatureIdsInput,
} from "#/features/features/schema/features.schema.ts";

/** Payload accepted by the attach-features and sync-features endpoints. */
export const planFeaturesSchema = featureIdsSchema;

export type PlanFeaturesInput = FeatureIdsInput;
