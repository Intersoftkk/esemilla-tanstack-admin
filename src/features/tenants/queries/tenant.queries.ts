// #/features/tenants/queries/tenant.queries.ts
import { useQuery } from "@tanstack/react-query";
import type { AdminListParams } from "#/features/platform/schema/admin-list.schema.ts";
import { TENANT_KEYS } from "#/features/tenants/queries/tenant.keys.ts";
import {
	fetchPaginatedTenants,
	fetchTenant,
	fetchTenantOptions,
} from "#/features/tenants/service/tenants.service.ts";

/** Paginated tenants, keyed by the current table state. */
export function useTenantsPaginateQuery(params: AdminListParams) {
	return useQuery({
		queryKey: TENANT_KEYS.lists(params),
		queryFn: () => fetchPaginatedTenants(params),
	});
}

/** A single tenant by ID. */
export function useTenantQuery(id?: string, enabled = true) {
	return useQuery({
		queryKey: TENANT_KEYS.detail(id ?? ""),
		queryFn: () => fetchTenant(id as string),
		enabled: enabled && Boolean(id),
	});
}

/** Tenants available for assignment when creating or editing a record. */
export function useTenantOptionsQuery() {
	return useQuery({
		queryKey: TENANT_KEYS.options(),
		queryFn: fetchTenantOptions,
		staleTime: 1000 * 60 * 5,
	});
}
