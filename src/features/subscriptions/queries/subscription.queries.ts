// #/features/subscriptions/queries/subscription.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { SUBSCRIPTION_KEYS } from "#/features/subscriptions/queries/subscription.keys.ts";
import type { FeatureFormData } from "#/features/subscriptions/schema/features.schema.ts";
import type { SubscriptionFormData } from "#/features/subscriptions/schema/subscriptions-form.schema.ts";
import type { SubscriptionsListParams } from "#/features/subscriptions/schema/subscriptions-search.schema.ts";
import {
	attachSubscriptionFeaturesFn,
	createFeatureFn,
	createSubscriptionFn,
	deleteFeatureFn,
	deleteSubscriptionFn,
	deleteSubscriptionsFn,
	getFeaturesFn,
	getOwnerOptionsForSubscriptionFn,
	getPlanOptionsForSubscriptionFn,
	getSubscriptionFeaturesFn,
	getSubscriptionsFn,
	getTenantOptionsForSubscriptionFn,
	syncSubscriptionFeaturesFn,
	updateFeatureFn,
	updateSubscriptionFn,
} from "#/features/subscriptions/server/subscriptions.functions.ts";

interface SubscriptionMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated subscriptions list, keyed by the current table state. */
export function useSubscriptionsPaginateQuery(params: SubscriptionsListParams) {
	const getSubscriptions = useServerFn(getSubscriptionsFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.lists(params),
		queryFn: () => getSubscriptions({ data: params }),
	});
}

/** Owners available for assignment when creating or editing a subscription. */
export function useOwnersQuery() {
	const getOwnerOptionsForSubscription = useServerFn(getOwnerOptionsForSubscriptionFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.owners(),
		queryFn: () => getOwnerOptionsForSubscription(),
		staleTime: 1000 * 60 * 5,
	});
}

/** Plans available for assignment on a subscription. */
export function usePlansQuery() {
	const getPlanOptionsForSubscription = useServerFn(getPlanOptionsForSubscriptionFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.plans(),
		queryFn: () => getPlanOptionsForSubscription(),
		staleTime: 1000 * 60 * 5,
	});
}

/** Tenants (schools) available for assignment on a subscription. */
export function useTenantsQuery() {
	const getTenantOptionsForSubscription = useServerFn(getTenantOptionsForSubscriptionFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.tenants(),
		queryFn: () => getTenantOptionsForSubscription(),
		staleTime: 1000 * 60 * 5,
	});
}

/** Creates a subscription. */
export function useCreateSubscriptionMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const createSubscription = useServerFn(createSubscriptionFn);

	return useMutation({
		mutationFn: (payload: SubscriptionFormData) => createSubscription({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all });
			toast.success("Subscription created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create subscription.")),
	});
}

/** Updates an existing subscription. */
export function useUpdateSubscriptionMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const updateSubscription = useServerFn(updateSubscriptionFn);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: SubscriptionFormData;
		}) => updateSubscription({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all });
			toast.success("Subscription updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update subscription.")),
	});
}

/** Deletes a single subscription. */
export function useDeleteSubscriptionMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteSubscription = useServerFn(deleteSubscriptionFn);

	return useMutation({
		mutationFn: (id: string) => deleteSubscription({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all });
			toast.success("Subscription deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete subscription.")),
	});
}

/** Deletes the selected subscriptions in one batch. */
export function useDeleteSubscriptionsMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteSubscriptions = useServerFn(deleteSubscriptionsFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteSubscriptions({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all });
			toast.success("Selected subscriptions deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete subscriptions.")),
	});
}

/** Feature catalog available to subscriptions. */
export function useFeaturesQuery(enabled = true) {
	const getFeatures = useServerFn(getFeaturesFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.features(),
		queryFn: () => getFeatures(),
		enabled,
		staleTime: 1000 * 60 * 5,
	});
}

/** Features already assigned to a subscription. */
export function useSubscriptionFeaturesQuery(
	subscriptionId?: string,
	enabled = true,
) {
	const getSubscriptionFeatures = useServerFn(getSubscriptionFeaturesFn);

	return useQuery({
		queryKey: SUBSCRIPTION_KEYS.subscriptionFeatures(subscriptionId ?? ""),
		queryFn: () => getSubscriptionFeatures({ data: subscriptionId as string }),
		enabled: enabled && Boolean(subscriptionId),
	});
}

/** Attaches selected features to a subscription without removing existing ones. */
export function useAttachSubscriptionFeaturesMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const attachSubscriptionFeatures = useServerFn(attachSubscriptionFeaturesFn);

	return useMutation({
		mutationFn: ({ id, featureIds }: { id: string; featureIds: string[] }) =>
			attachSubscriptionFeatures({ data: { id, feature_ids: featureIds } }),
		onSuccess: async (_result, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all }),
				queryClient.invalidateQueries({
					queryKey: SUBSCRIPTION_KEYS.subscriptionFeatures(variables.id),
				}),
			]);
			toast.success("Features attached to the subscription.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not attach features.")),
	});
}

/** Replaces a subscription's features with the selected list. */
export function useSyncSubscriptionFeaturesMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const syncSubscriptionFeatures = useServerFn(syncSubscriptionFeaturesFn);

	return useMutation({
		mutationFn: ({ id, featureIds }: { id: string; featureIds: string[] }) =>
			syncSubscriptionFeatures({ data: { id, feature_ids: featureIds } }),
		onSuccess: async (_result, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all }),
				queryClient.invalidateQueries({
					queryKey: SUBSCRIPTION_KEYS.subscriptionFeatures(variables.id),
				}),
			]);
			toast.success("Subscription features synchronized.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not sync features.")),
	});
}

/** Creates a feature in the catalog. */
export function useCreateFeatureMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const createFeature = useServerFn(createFeatureFn);

	return useMutation({
		mutationFn: (payload: FeatureFormData) => createFeature({ data: payload }),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: SUBSCRIPTION_KEYS.features(),
				}),
				queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all }),
			]);
			toast.success("Feature created.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create feature.")),
	});
}

/** Updates a feature in the catalog. */
export function useUpdateFeatureMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const updateFeature = useServerFn(updateFeatureFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: FeatureFormData }) =>
			updateFeature({ data: { id, payload } }),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: SUBSCRIPTION_KEYS.features(),
				}),
				queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all }),
			]);
			toast.success("Feature updated.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update feature.")),
	});
}

/** Deletes a feature from the catalog. */
export function useDeleteFeatureMutation(
	options?: SubscriptionMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteFeature = useServerFn(deleteFeatureFn);

	return useMutation({
		mutationFn: (id: string) => deleteFeature({ data: id }),
		onSuccess: async () => {
			await Promise.all([
				queryClient.invalidateQueries({
					queryKey: SUBSCRIPTION_KEYS.features(),
				}),
				queryClient.invalidateQueries({ queryKey: SUBSCRIPTION_KEYS.all }),
			]);
			toast.success("Feature deleted.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete feature.")),
	});
}
