// #/features/owners/queries/owner.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { OWNER_KEYS } from "#/features/owners/queries/owner.keys.ts";
import type { OwnerFormData } from "#/features/owners/schema/owners-form.schema.ts";
import type { OwnersListParams } from "#/features/owners/schema/owners-search.schema.ts";
import {
	createOwnerFn,
	deleteOwnerFn,
	deleteOwnersFn,
	getOwnerFn,
	getOwnerOptionsFn,
	getOwnersFn,
	updateOwnerFn,
	updateOwnersFn,
} from "#/features/owners/server/owners.functions.ts";

interface OwnerMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated owners list, keyed by the current table state. */
export function useOwnersPaginateQuery(params: OwnersListParams) {
	const getOwners = useServerFn(getOwnersFn);

	return useQuery({
		queryKey: OWNER_KEYS.lists(params),
		queryFn: () => getOwners({ data: params }),
	});
}

/** A single owner by ID. */
export function useOwnerQuery(id?: string, enabled = true) {
	const getOwner = useServerFn(getOwnerFn);

	return useQuery({
		queryKey: OWNER_KEYS.detail(id ?? ""),
		queryFn: () => getOwner({ data: id as string }),
		enabled: enabled && Boolean(id),
	});
}

/** Owners available for picker options. */
export function useOwnerOptionsQuery() {
	const getOwnerOptions = useServerFn(getOwnerOptionsFn);

	return useQuery({
		queryKey: OWNER_KEYS.options(),
		queryFn: () => getOwnerOptions(),
		staleTime: 1000 * 60 * 5,
	});
}

/** Creates an owner. */
export function useCreateOwnerMutation(options?: OwnerMutationOptions) {
	const queryClient = useQueryClient();
	const createOwner = useServerFn(createOwnerFn);

	return useMutation({
		mutationFn: (payload: OwnerFormData) => createOwner({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: OWNER_KEYS.all });
			toast.success("Owner created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create owner.")),
	});
}

/** Updates an existing owner. */
export function useUpdateOwnerMutation(options?: OwnerMutationOptions) {
	const queryClient = useQueryClient();
	const updateOwner = useServerFn(updateOwnerFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: OwnerFormData }) =>
			updateOwner({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: OWNER_KEYS.all });
			toast.success("Owner updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update owner.")),
	});
}

/** Updates multiple owners in one batch. */
export function useBulkUpdateOwnersMutation(options?: OwnerMutationOptions) {
	const queryClient = useQueryClient();
	const updateOwners = useServerFn(updateOwnersFn);

	return useMutation({
		mutationFn: ({
			items,
		}: {
			items: Array<{ id: string; payload: OwnerFormData }>;
			successMessage?: string;
		}) => updateOwners({ data: { items } }),
		onSuccess: async (_result, variables) => {
			await queryClient.invalidateQueries({ queryKey: OWNER_KEYS.all });
			toast.success(
				variables.successMessage ?? "Selected owners updated successfully.",
			);
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(
				getErrorMessage(error, "Could not update selected owners."),
			),
	});
}

/** Deletes a single owner. */
export function useDeleteOwnerMutation(options?: OwnerMutationOptions) {
	const queryClient = useQueryClient();
	const deleteOwner = useServerFn(deleteOwnerFn);

	return useMutation({
		mutationFn: (id: string) => deleteOwner({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: OWNER_KEYS.all });
			toast.success("Owner deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete owner.")),
	});
}

/** Deletes the selected owners in one batch. */
export function useDeleteOwnersMutation(options?: OwnerMutationOptions) {
	const queryClient = useQueryClient();
	const deleteOwners = useServerFn(deleteOwnersFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteOwners({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: OWNER_KEYS.all });
			toast.success("Selected owners deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete owners.")),
	});
}
