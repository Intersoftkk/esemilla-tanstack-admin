import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import {
	adminListParamsSchema,
	toQueryBuilderInput,
} from "#/lib/admin-list.schema.ts";
import {
	checkSlugAvailability,
	createTenantRequest,
	deleteTenantRequest,
	fetchPaginatedTenants,
	fetchTenantById,
	fetchTenants,
	updateTenantRequest,
	updateTenantStatusRequest,
} from "#/features/tenants/server/tenants.server.ts";
import type {
	CreateTenantPayload,
	TenantRecord,
	TenantStatus,
	UpdateTenantPayload,
} from "#/features/tenants/types/tenants.type.ts";

const tenantIdSchema = z.union([z.string(), z.number()]).transform(String);
const tenantPayloadSchema = z.object({
	name: z.string().trim().min(1),
	slug: z.string().trim().optional(),
	status: z.enum(["pending", "active", "suspended", "archived"]).optional(),
	ownerId: z.string().nullable().optional(),
});

export const getPaginatedTenantsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) =>
		fetchPaginatedTenants(toQueryBuilderInput(data)),
	);

export const getTenantsFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }): Promise<TenantRecord[]> =>
		fetchTenants({
			perPage: data.perPage,
			filters: {
				...(data.search ? { search: data.search } : {}),
				...data.filters,
			},
		}),
	);

export const getTenantByIdFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => tenantIdSchema.parse(data))
	.handler(async ({ data: id }): Promise<TenantRecord> => fetchTenantById(id));

export const getTenantOptionsFn = createServerFn({ method: "GET" }).handler(
	async () => fetchTenants({ perPage: 100 }),
);

export const createTenantFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => tenantPayloadSchema.parse(data))
	.handler(async ({ data }) =>
		createTenantRequest(data as CreateTenantPayload),
	);

export const updateTenantFn = createServerFn({ method: "POST" })
	.validator((data: unknown) =>
		z
			.object({ id: tenantIdSchema, payload: tenantPayloadSchema.partial() })
			.parse(data),
	)
	.handler(async ({ data }) =>
		updateTenantRequest(data.id, data.payload as UpdateTenantPayload),
	);

export const updateTenantStatusFn = createServerFn({ method: "POST" })
	.validator((data: unknown) =>
		z
			.object({
				id: tenantIdSchema,
				status: z.enum(["pending", "active", "suspended", "archived"]),
			})
			.parse(data),
	)
	.handler(async ({ data }) =>
		updateTenantStatusRequest(data.id, data.status as TenantStatus),
	);

export const deleteTenantFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => tenantIdSchema.parse(data))
	.handler(async ({ data: id }) => deleteTenantRequest(id));

export const checkTenantSlugFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => z.string().trim().min(1).parse(data))
	.handler(async ({ data: slug }) => checkSlugAvailability(slug));
