// #/features/tenants/queries/tenant.queries.ts
import { useQuery } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import type { AdminListParams } from "#/features/platform/schema/admin-list.schema.ts";
import { TENANT_KEYS } from "#/features/tenants/queries/tenant.keys.ts";
import {
	getPaginatedTenantsFn,
	getTenantByIdFn,
	getTenantOptionsFn,
} from "#/features/tenants/server/tenants.functions.ts";

/** Paginated tenants, keyed by the current table state. */
export function useTenantsPaginateQuery(params: AdminListParams) {
	const getPaginatedTenants = useServerFn(getPaginatedTenantsFn);

	return useQuery({
		queryKey: TENANT_KEYS.lists(params),
		queryFn: () => getPaginatedTenants({ data: params }),
	});
}

/** A single tenant by ID. */
export function useTenantQuery(id?: string, enabled = true) {
	const getTenantById = useServerFn(getTenantByIdFn);

	return useQuery({
		queryKey: TENANT_KEYS.detail(id ?? ""),
		queryFn: () => getTenantById({ data: id as string }),
		enabled: enabled && Boolean(id),
	});
}

/** Tenants available for assignment when creating or editing a record. */
export function useTenantOptionsQuery() {
	const getTenantOptions = useServerFn(getTenantOptionsFn);

	return useQuery({
		queryKey: TENANT_KEYS.options(),
		queryFn: () => getTenantOptions(),
		staleTime: 1000 * 60 * 5,
	});
}
