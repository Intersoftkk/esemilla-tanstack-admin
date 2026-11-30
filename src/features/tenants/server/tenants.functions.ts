// #/features/tenants/server/tenants.functions.ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	adminListParamsSchema,
	toQueryBuilderInput,
} from "#/features/platform/schema/admin-list.schema.ts";
import {
	fetchPaginatedTenants,
	fetchTenantById,
	fetchTenants,
} from "#/features/tenants/server/tenants.server.ts";
import type {
	TenantOption,
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";

const tenantIdSchema = z.union([z.string(), z.number()]).transform(String);

/**
 * Server function: paginated tenants.
 */
export const getPaginatedTenantsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) =>
		fetchPaginatedTenants(toQueryBuilderInput(data)),
	);

/**
 * Server function: unpaginated / searchable tenants list.
 */
export const getTenantsFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(
		async ({ data }): Promise<TenantRecord[]> =>
			fetchTenants({
				perPage: data.perPage,
				filters: {
					...(data.search ? { search: data.search } : {}),
					...data.filters,
				},
			}),
	);

/**
 * Server function: a single tenant by ID.
 */
export const getTenantByIdFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => tenantIdSchema.parse(data))
	.handler(async ({ data: id }): Promise<TenantRecord> => fetchTenantById(id));

/**
 * Server function: tenants reduced to picker options.
 */
export const getTenantOptionsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<TenantOption[]> => fetchTenants({ perPage: 100 }),
);
