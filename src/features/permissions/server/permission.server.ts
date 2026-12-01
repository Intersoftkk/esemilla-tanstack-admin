// #/features/permissions/server/permission.server.ts

import type {
	PermissionRecord,
	GroupedPermissions,
} from "#/features/permissions/types/permissions.type.ts";
import { api } from "#/server/api.server.ts";
import { buildQueryString } from "#/utils/query-builder.ts";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";

/** Fetch permissions grouped by module using Spatie QueryBuilder parameters. */
export async function fetchPermissions(
	params?: QueryBuilderInput,
): Promise<GroupedPermissions> {
	const query = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: GroupedPermissions }>(
		`/admin/permissions${query}`,
	);
	return data.data;
}

/** Fetch a single permission by ID or UUID with optional includes. */
export async function fetchPermissionById(
	id: number | string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<PermissionRecord> {
	const query = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: PermissionRecord }>(
		`/admin/permissions/${encodeURIComponent(String(id))}${query}`,
	);
	return data.data;
}
