// #/src/features/owners/queries/owner.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { PLAN_KEYS } from "#/features/plans/queries/plan.keys.ts";
import type { PlanFormData } from "#/features/plans/schema/plans-form.schema.ts";
import type { PlansListParams } from "#/features/plans/schema/plans-search.schema.ts";
import {
	attachPlanFeaturesFn,
	createPlanFn,
	deletePlanFn,
	deletePlansFn,
	getPlanFeaturesFn,
	getPlanFn,
	getPlanOptionsFn,
	getPlansFn,
	syncPlanFeaturesFn,
	updatePlanFn,
	updatePlansFn,
} from "#/features/plans/server/plans.functions.ts";

interface PlanMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated plans list, keyed by the current table state. */
export function usePlansPaginateQuery(params: PlansListParams) {
	const getPlans = useServerFn(getPlansFn);

	return useQuery({
		queryKey: PLAN_KEYS.lists(params),
		queryFn: () => getPlans({ data: params }),
	});
}

/** A single plan by ID. */
export function usePlanQuery(id?: string, enabled = true) {
	const getPlan = useServerFn(getPlanFn);

	return useQuery({
		queryKey: PLAN_KEYS.detail(id ?? ""),
		queryFn: () => getPlan({ data: id as string }),
		enabled: enabled && Boolean(id),
	});
}

/** Plans available for picker options. */
export function usePlanOptionsQuery() {
	const getPlanOptions = useServerFn(getPlanOptionsFn);

	return useQuery({
		queryKey: PLAN_KEYS.options(),
		queryFn: () => getPlanOptions(),
		staleTime: 1000 * 60 * 5,
	});
}

/** Creates a plan. */
export function useCreatePlanMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const createPlan = useServerFn(createPlanFn);

	return useMutation({
		mutationFn: (payload: PlanFormData) => createPlan({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all });
			toast.success("Plan created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create plan.")),
	});
}

/** Updates an existing plan. */
export function useUpdatePlanMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const updatePlan = useServerFn(updatePlanFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: PlanFormData }) =>
			updatePlan({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all });
			toast.success("Plan updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update plan.")),
	});
}

/** Updates multiple plans in one batch. */
export function useBulkUpdatePlansMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const updatePlans = useServerFn(updatePlansFn);

	return useMutation({
		mutationFn: ({
			items,
		}: {
			items: Array<{ id: string; payload: PlanFormData }>;
			successMessage?: string;
		}) => updatePlans({ data: { items } }),
		onSuccess: async (_result, variables) => {
			await queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all });
			toast.success(
				variables.successMessage ?? "Selected plans updated successfully.",
			);
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update selected plans.")),
	});
}

/** Deletes a single plan. */
export function useDeletePlanMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const deletePlan = useServerFn(deletePlanFn);

	return useMutation({
		mutationFn: (id: string) => deletePlan({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all });
			toast.success("Plan deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete plan.")),
	});
}

/** Deletes the selected plans in one batch. */
export function useDeletePlansMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const deletePlans = useServerFn(deletePlansFn);

	return useMutation({
		mutationFn: (ids: string[]) => deletePlans({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all });
			toast.success("Selected plans deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete plans.")),
	});
}

/** Features already assigned to a plan. */
export function usePlanFeaturesQuery(planId?: string, enabled = true) {
	const getPlanFeatures = useServerFn(getPlanFeaturesFn);

	return useQuery({
		queryKey: PLAN_KEYS.planFeatures(planId ?? ""),
		queryFn: () => getPlanFeatures({ data: planId as string }),
		enabled: enabled && Boolean(planId),
	});
}

/** Attaches selected features to a plan without removing existing ones. */
export function useAttachPlanFeaturesMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const attachFeatures = useServerFn(attachPlanFeaturesFn);

	return useMutation({
		mutationFn: ({ id, featureIds }: { id: string; featureIds: string[] }) =>
			attachFeatures({ data: { id, feature_ids: featureIds } }),
		onSuccess: async (_result, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all }),
				queryClient.invalidateQueries({
					queryKey: PLAN_KEYS.planFeatures(variables.id),
				}),
			]);
			toast.success("Features attached to the plan.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not attach features.")),
	});
}

/** Replaces a plan's features with the selected list. */
export function useSyncPlanFeaturesMutation(options?: PlanMutationOptions) {
	const queryClient = useQueryClient();
	const syncFeatures = useServerFn(syncPlanFeaturesFn);

	return useMutation({
		mutationFn: ({ id, featureIds }: { id: string; featureIds: string[] }) =>
			syncFeatures({ data: { id, feature_ids: featureIds } }),
		onSuccess: async (_result, variables) => {
			await Promise.all([
				queryClient.invalidateQueries({ queryKey: PLAN_KEYS.all }),
				queryClient.invalidateQueries({
					queryKey: PLAN_KEYS.planFeatures(variables.id),
				}),
			]);
			toast.success("Plan features synchronized.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not sync features.")),
	});
}
