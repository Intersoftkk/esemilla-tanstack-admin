// #/features/tenants/server/tenants.functions.ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	adminListParamsSchema,
	toQueryBuilderInput,
} from "#/features/platform/schema/admin-list.schema.ts";
import {
	fetchTenant,
	fetchTenantOptions,
	fetchTenants,
} from "#/features/tenants/server/tenants.server.ts";
import type { TenantOption } from "#/features/tenants/types/tenants.type.ts";

const tenantIdSchema = z.union([z.string(), z.number()]).transform(String);

/**
 * Server function: paginated tenants.
 */
export const getTenantsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) => fetchTenants(toQueryBuilderInput(data)));

/**
 * Server function: a single tenant by ID.
 */
export const getTenantFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => tenantIdSchema.parse(data))
	.handler(async ({ data: id }) => fetchTenant(id));

/**
 * Server function: tenants reduced to picker options.
 */
export const getTenantOptionsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<TenantOption[]> => fetchTenantOptions(),
);
