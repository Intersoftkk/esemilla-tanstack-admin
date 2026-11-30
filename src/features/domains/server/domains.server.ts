// #/features/domains/server/domains.server.ts

import type { DomainRecord } from "#/features/domains/types/domains.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated custom domains using Spatie QueryBuilder query parameters.
 */
export async function fetchDomains(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<DomainRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<DomainRecord>>(
		`/admin/domains${qs}`,
	);
	return data;
}
