// #/features/admins/queries/admin.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { ADMIN_KEYS } from "#/features/admins/queries/admin.keys.ts";
import type { AdminFormData } from "#/features/admins/schema/admins-form.schema.ts";
import type { AdminsListParams } from "#/features/admins/schema/admins-search.schema.ts";
import {
	createAdminFn,
	deleteAdminFn,
	deleteAdminsFn,
	getAdminFn,
	getAdminsFn,
	updateAdminFn,
	updateAdminsFn,
} from "#/features/admins/server/admins.functions.ts";

interface AdminMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated admins list, keyed by the current table state. */
export function useAdminsPaginateQuery(params: AdminsListParams) {
	const getAdmins = useServerFn(getAdminsFn);

	return useQuery({
		queryKey: ADMIN_KEYS.lists(params),
		queryFn: () => getAdmins({ data: params }),
	});
}

/** A single admin by ID. */
export function useAdminQuery(id?: string, enabled = true) {
	const getAdmin = useServerFn(getAdminFn);

	return useQuery({
		queryKey: ADMIN_KEYS.detail(id ?? ""),
		queryFn: () => getAdmin({ data: id as string }),
		enabled: enabled && Boolean(id),
	});
}

/** Creates an admin. */
export function useCreateAdminMutation(options?: AdminMutationOptions) {
	const queryClient = useQueryClient();
	const createAdmin = useServerFn(createAdminFn);

	return useMutation({
		mutationFn: (payload: AdminFormData) => createAdmin({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.all });
			toast.success("Admin created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create admin.")),
	});
}

/** Updates an existing admin. */
export function useUpdateAdminMutation(options?: AdminMutationOptions) {
	const queryClient = useQueryClient();
	const updateAdmin = useServerFn(updateAdminFn);

	return useMutation({
		mutationFn: ({ id, payload }: { id: string; payload: AdminFormData }) =>
			updateAdmin({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.all });
			toast.success("Admin updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update admin.")),
	});
}

/** Updates multiple admins in one batch. */
export function useBulkUpdateAdminsMutation(options?: AdminMutationOptions) {
	const queryClient = useQueryClient();
	const updateAdmins = useServerFn(updateAdminsFn);

	return useMutation({
		mutationFn: ({
			items,
		}: {
			items: Array<{ id: string; payload: AdminFormData }>;
			successMessage?: string;
		}) => updateAdmins({ data: { items } }),
		onSuccess: async (_result, variables) => {
			await queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.all });
			toast.success(
				variables.successMessage ?? "Selected admins updated successfully.",
			);
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(
				getErrorMessage(error, "Could not update selected admins."),
			),
	});
}

/** Deletes a single admin. */
export function useDeleteAdminMutation(options?: AdminMutationOptions) {
	const queryClient = useQueryClient();
	const deleteAdmin = useServerFn(deleteAdminFn);

	return useMutation({
		mutationFn: (id: string) => deleteAdmin({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.all });
			toast.success("Admin deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete admin.")),
	});
}

/** Deletes the selected admins in one batch. */
export function useDeleteAdminsMutation(options?: AdminMutationOptions) {
	const queryClient = useQueryClient();
	const deleteAdmins = useServerFn(deleteAdminsFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteAdmins({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: ADMIN_KEYS.all });
			toast.success("Selected admins deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete admins.")),
	});
}
