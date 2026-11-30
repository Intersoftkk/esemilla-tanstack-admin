// #/features/support/queries/support.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { SUPPORT_KEYS } from "#/features/support/queries/support.keys.ts";
import type { SupportFormData } from "#/features/support/schema/support-form.schema.ts";
import type { SupportListParams } from "#/features/support/schema/support-search.schema.ts";
import {
	createSupportFn,
	deleteSupportFn,
	deleteSupportsFn,
	getSupportListFn,
	updateSupportFn,
} from "#/features/support/server/support.functions.ts";

interface SupportMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated support list, keyed by the current table state. */
export function useSupportPaginateQuery(params: SupportListParams) {
	const getSupportList = useServerFn(getSupportListFn);

	return useQuery({
		queryKey: SUPPORT_KEYS.lists(params),
		queryFn: () => getSupportList({ data: params }),
	});
}

/** Creates a support. */
export function useCreateSupportMutation(options?: SupportMutationOptions) {
	const queryClient = useQueryClient();
	const createSupport = useServerFn(createSupportFn);

	return useMutation({
		mutationFn: (payload: SupportFormData) => createSupport({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUPPORT_KEYS.all });
			toast.success("Ticket created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create ticket.")),
	});
}

/** Updates an existing support. */
export function useUpdateSupportMutation(options?: SupportMutationOptions) {
	const queryClient = useQueryClient();
	const updateSupport = useServerFn(updateSupportFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: SupportFormData }) =>
			updateSupport({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUPPORT_KEYS.all });
			toast.success("Ticket updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update ticket.")),
	});
}

/** Deletes a single support. */
export function useDeleteSupportMutation(options?: SupportMutationOptions) {
	const queryClient = useQueryClient();
	const deleteSupport = useServerFn(deleteSupportFn);

	return useMutation({
		mutationFn: (id: string) => deleteSupport({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUPPORT_KEYS.all });
			toast.success("Ticket deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete ticket.")),
	});
}

/** Deletes the selected support in one batch. */
export function useDeleteSupportsMutation(options?: SupportMutationOptions) {
	const queryClient = useQueryClient();
	const deleteSupports = useServerFn(deleteSupportsFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteSupports({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: SUPPORT_KEYS.all });
			toast.success("Selected tickets deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete ticket.")),
	});
}
