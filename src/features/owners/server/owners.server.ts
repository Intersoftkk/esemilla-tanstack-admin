// #/features/owners/server/owners.server.ts

import type {
	OwnerOption,
	OwnerRecord,
} from "#/features/owners/types/owners.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated central owner profiles using Spatie QueryBuilder query parameters.
 */
export async function fetchOwners(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<OwnerRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<OwnerRecord>>(
		`/admin/owners${qs}`,
	);
	return data;
}

/**
 * Fetch owner options for assignment pickers.
 */
export async function fetchOwnerOptions(perPage = 100): Promise<OwnerOption[]> {
	try {
		const { data } = await api.get<OwnerOption[]>(
			`/admin/owners${buildQueryString({ perPage })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load owners:", error);
		return [];
	}
}
