// #/features/tenants/service/tenants.service.ts

import type { AdminListParams } from "#/features/platform/schema/admin-list.schema.ts";
import {
	getTenantFn,
	getTenantsFn,
} from "#/features/tenants/server/tenants.functions.ts";
import type {
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";

/** Client wrapper for the paginated tenants query. */
export async function fetchPaginatedTenants(params: AdminListParams) {
	return getTenantsFn({ data: params });
}

export async function fetchTenants(params: AdminListParams) {
	return getTenantsFn({ data: params });
}

/** Client wrapper for a single tenant. */
export async function fetchTenant(id: string): Promise<TenantRecord> {
	return getTenantFn({ data: id });
}