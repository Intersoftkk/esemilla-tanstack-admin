// #/features/role-permissions/queries/role-permission.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { ROLE_PERMISSION_KEYS } from "#/features/role-permissions/queries/role-permission.keys.ts";
import type { RolePermissionFormData } from "#/features/role-permissions/schema/role-permissions-form.schema.ts";
import type { RolePermissionsListParams } from "#/features/role-permissions/schema/role-permissions-search.schema.ts";
import {
	createRolePermissionFn,
	deleteRolePermissionFn,
	deleteRolePermissionsFn,
	getRolePermissionsFn,
	updateRolePermissionFn,
} from "#/features/role-permissions/server/role.functions.ts";

interface RolePermissionMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated rolePermissions list, keyed by the current table state. */
export function useRolePermissionsPaginateQuery(
	params: RolePermissionsListParams,
) {
	const getRolePermissions = useServerFn(getRolePermissionsFn);

	return useQuery({
		queryKey: ROLE_PERMISSION_KEYS.lists(params),
		queryFn: () => getRolePermissions({ data: params }),
	});
}

/** Creates a role permission. */
export function useCreateRolePermissionMutation(
	options?: RolePermissionMutationOptions,
) {
	const queryClient = useQueryClient();
	const createRolePermission = useServerFn(createRolePermissionFn);

	return useMutation({
		mutationFn: (payload: RolePermissionFormData) =>
			createRolePermission({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ROLE_PERMISSION_KEYS.all,
			});
			toast.success("RolePermission created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create rolePermission.")),
	});
}

/** Updates an existing rolePermission. */
export function useUpdateRolePermissionMutation(
	options?: RolePermissionMutationOptions,
) {
	const queryClient = useQueryClient();
	const updateRolePermission = useServerFn(updateRolePermissionFn);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: RolePermissionFormData;
		}) => updateRolePermission({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ROLE_PERMISSION_KEYS.all,
			});
			toast.success("RolePermission updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update rolePermission.")),
	});
}

/** Deletes a single rolePermission. */
export function useDeleteRolePermissionMutation(
	options?: RolePermissionMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteRolePermission = useServerFn(deleteRolePermissionFn);

	return useMutation({
		mutationFn: (id: string) => deleteRolePermission({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ROLE_PERMISSION_KEYS.all,
			});
			toast.success("RolePermission deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete rolePermission.")),
	});
}

/** Deletes the selected rolePermissions in one batch. */
export function useDeleteRolePermissionsMutation(
	options?: RolePermissionMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteRolePermissions = useServerFn(deleteRolePermissionsFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteRolePermissions({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({
				queryKey: ROLE_PERMISSION_KEYS.all,
			});
			toast.success("Selected rolePermissions deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete rolePermissions.")),
	});
}
