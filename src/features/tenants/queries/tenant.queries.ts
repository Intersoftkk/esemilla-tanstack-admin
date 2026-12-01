import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import type { AdminListParams } from "#/lib/admin-list.schema.ts";
import { TENANT_KEYS } from "#/features/tenants/queries/tenant.keys.ts";
import {
	checkTenantSlugFn,
	createTenantFn,
	deleteTenantFn,
	getPaginatedTenantsFn,
	getTenantByIdFn,
	getTenantOptionsFn,
	getTenantsFn,
	updateTenantFn,
	updateTenantStatusFn,
} from "#/features/tenants/server/tenants.functions.ts";
import type {
	CreateTenantPayload,
	TenantStatus,
	UpdateTenantPayload,
} from "#/features/tenants/types/tenants.type.ts";

function useInvalidateTenants() {
	const client = useQueryClient();
	return async () => {
		await client.invalidateQueries({ queryKey: TENANT_KEYS.all });
	};
}
function showMutationError(error: unknown) {
	toast.error(
		error instanceof Error ? error.message : "Tenant request failed.",
	);
}
export function useTenantsPaginateQuery(params: AdminListParams) {
	const fn = useServerFn(getPaginatedTenantsFn);
	return useQuery({
		queryKey: TENANT_KEYS.lists(params),
		queryFn: () => fn({ data: params }),
	});
}
export function useTenantsQuery(params?: AdminListParams) {
	const fn = useServerFn(getTenantsFn);
	return useQuery({
		queryKey: [...TENANT_KEYS.all, "all", params ?? {}],
		queryFn: () => fn({ data: params ?? {} }),
	});
}
export function useTenantQuery(id?: string, enabled = true) {
	const fn = useServerFn(getTenantByIdFn);
	return useQuery({
		queryKey: TENANT_KEYS.detail(id ?? ""),
		queryFn: () => fn({ data: id as string }),
		enabled: enabled && Boolean(id),
	});
}
export function useTenantOptionsQuery() {
	const fn = useServerFn(getTenantOptionsFn);
	return useQuery({
		queryKey: TENANT_KEYS.options(),
		queryFn: () => fn(),
		staleTime: 300_000,
	});
}
export function useCreateTenantMutation() {
	const invalidate = useInvalidateTenants();
	const fn = useServerFn(createTenantFn);
	return useMutation({
		mutationFn: (data: CreateTenantPayload) => fn({ data }),
		onSuccess: async () => {
			await invalidate();
			toast.success("Tenant created successfully.");
		},
		onError: showMutationError,
	});
}
export function useUpdateTenantMutation() {
	const invalidate = useInvalidateTenants();
	const fn = useServerFn(updateTenantFn);
	return useMutation({
		mutationFn: (data: { id: string; payload: UpdateTenantPayload }) =>
			fn({ data }),
		onSuccess: async () => {
			await invalidate();
			toast.success("Tenant updated successfully.");
		},
		onError: showMutationError,
	});
}
export function useUpdateTenantStatusMutation() {
	const invalidate = useInvalidateTenants();
	const fn = useServerFn(updateTenantStatusFn);
	return useMutation({
		mutationFn: (data: { id: string; status: TenantStatus }) => fn({ data }),
		onSuccess: async () => {
			await invalidate();
			toast.success("Tenant status updated.");
		},
		onError: showMutationError,
	});
}
export function useDeleteTenantMutation() {
	const invalidate = useInvalidateTenants();
	const fn = useServerFn(deleteTenantFn);
	return useMutation({
		mutationFn: (id: string) => fn({ data: id }),
		onSuccess: async () => {
			await invalidate();
			toast.success("Tenant deleted successfully.");
		},
		onError: showMutationError,
	});
}
export function useCheckTenantSlugMutation() {
	const fn = useServerFn(checkTenantSlugFn);
	return useMutation({ mutationFn: (slug: string) => fn({ data: slug }) });
}
