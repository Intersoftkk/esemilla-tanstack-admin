// #/features/tenants/server/tenants.server.ts

import type {
	TenantOption,
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated tenant workspaces using Spatie QueryBuilder query parameters.
 */
export async function fetchTenants(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<TenantRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<TenantRecord>>(
		`/admin/tenants${qs}`,
	);
	return data;
}

/**
 * Fetch a single tenant workspace by ID with optional includes and sparse fields.
 */
export async function fetchTenant(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<TenantRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: TenantRecord }>(
		`/admin/tenants/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Fetch tenant options for assignment pickers.
 */
export async function fetchTenantOptions(
	perPage = 100,
): Promise<TenantOption[]> {
	try {
		const { data } = await api.get<TenantOption[]>(
			`/admin/tenants${buildQueryString({ perPage })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load tenants:", error);
		return [];
	}
}
