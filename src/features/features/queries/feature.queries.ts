// #/features/features/queries/feature.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { FEATURE_KEYS } from "#/features/features/queries/feature.keys.ts";
import type { FeatureFormData } from "#/features/features/schema/features.schema.ts";
import {
	createFeatureFn,
	deleteFeatureFn,
	getFeaturesFn,
	updateFeatureFn,
} from "#/features/features/server/features.functions.ts";

interface FeatureMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** The shared feature catalogue. */
export function useFeaturesQuery(enabled = true) {
	const getFeatures = useServerFn(getFeaturesFn);

	return useQuery({
		queryKey: FEATURE_KEYS.lists(),
		queryFn: () => getFeatures(),
		enabled,
		staleTime: 1000 * 60 * 5,
	});
}

/** Creates a feature in the catalogue. */
export function useCreateFeatureMutation(options?: FeatureMutationOptions) {
	const queryClient = useQueryClient();
	const createFeature = useServerFn(createFeatureFn);

	return useMutation({
		mutationFn: (payload: FeatureFormData) => createFeature({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: FEATURE_KEYS.all });
			toast.success("Feature created.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create feature.")),
	});
}

/** Updates a feature in the catalogue. */
export function useUpdateFeatureMutation(options?: FeatureMutationOptions) {
	const queryClient = useQueryClient();
	const updateFeature = useServerFn(updateFeatureFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: FeatureFormData }) =>
			updateFeature({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: FEATURE_KEYS.all });
			toast.success("Feature updated.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update feature.")),
	});
}

/** Deletes a feature from the catalogue. */
export function useDeleteFeatureMutation(options?: FeatureMutationOptions) {
	const queryClient = useQueryClient();
	const deleteFeature = useServerFn(deleteFeatureFn);

	return useMutation({
		mutationFn: (id: string) => deleteFeature({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: FEATURE_KEYS.all });
			toast.success("Feature deleted.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete feature.")),
	});
}
