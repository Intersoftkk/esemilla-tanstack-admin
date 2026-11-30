// #/features/tenants/server/tenants.server.ts

import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import type {
	TenantOption,
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";
import { api } from "#/server/api.server.ts";

/** `GET /admin/tenants` */
export async function fetchTenants(
	params: AdminListParams,
): Promise<AdminListResult<TenantRecord>> {
	const { data } = await api.get<AdminListResult<TenantRecord>>(
		"/admin/tenants",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}

/** `GET /admin/tenants/{id}` */
export async function fetchTenant(id: string): Promise<TenantRecord> {
	const { data } = await api.get<{ data: TenantRecord }>(
		`/admin/tenants/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/** `GET /admin/tenants` reduced to the option fields used by assignment pickers. */
export async function fetchTenantOptions(
	perPage = 100,
): Promise<TenantOption[]> {
	try {
		const { data } = await api.get<TenantOption[]>("/admin/tenants", {
			params: { per_page: perPage },
		});
		return data;
	} catch (error) {
		console.error("Failed to load tenants:", error);
		return [];
	}
}
