// #/features/tenants/service/tenants.service.ts

import type { AdminListParams } from "#/features/platform/schema/admin-list.schema.ts";
import {
	getTenantFn,
	getTenantOptionsFn,
	getTenantsFn,
} from "#/features/tenants/server/tenants.functions.ts";
import type {
	TenantOption,
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";

/** Client wrapper for the paginated tenants query. */
export async function fetchPaginatedTenants(params: AdminListParams) {
	return getTenantsFn({ data: params });
}

/** Client wrapper for a single tenant. */
export async function fetchTenant(id: string): Promise<TenantRecord> {
	return getTenantFn({ data: id });
}

/** Client wrapper for the tenant options query. */
export async function fetchTenantOptions(): Promise<TenantOption[]> {
	return getTenantOptionsFn();
}
