// #/features/admins/server/admins.server.ts

import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated central admin accounts using Spatie QueryBuilder query parameters.
 */
export async function fetchAdmins(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<AdminRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<AdminRecord>>(
		`/admin/admins${qs}`,
	);
	return data;
}
