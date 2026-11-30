// #/features/platform/schema/admin-list.schema.ts
import { z } from "zod";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";

/** Shared list parameters for the platform admin endpoints (Spatie query builder). */
export const adminListParamsSchema = z.object({
	page: z.coerce.number().int().min(1).catch(1).default(1),
	perPage: z.coerce.number().int().min(1).max(100).catch(20).default(20),
	search: z.string().trim().max(200).optional(),
	filters: z
		.record(z.string(), z.union([z.string(), z.number(), z.boolean()]))
		.optional(),
});

export type AdminListParams = z.infer<typeof adminListParamsSchema>;

/** Raw paginated API response returned by platform admin endpoints. */
export type AdminListResult<T> = PaginatedResponse<T>;

/**
 * Maps the shared admin list params onto the QueryBuilderInput consumed by
 * buildQueryString (`page`, `perPage`, `filter[...]`).
 */
export function toQueryBuilderInput(
	params: AdminListParams,
): QueryBuilderInput {
	return {
		page: params.page,
		perPage: params.perPage,
		filters: {
			...(params.search ? { search: params.search } : {}),
			...params.filters,
		},
	};
}
