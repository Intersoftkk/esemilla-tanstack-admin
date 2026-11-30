// #/features/admins/server/admins.functions.ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { adminSchema } from "#/features/admins/schema/admins-form.schema.ts";
import { adminsListParamsSchema } from "#/features/admins/schema/admins-search.schema.ts";
import {
	createAdminRequest,
	deleteAdminRequest,
	fetchAdmin,
	fetchAdmins,
	updateAdminRequest,
} from "#/features/admins/server/admins.server.ts";
import { toQueryBuilderInput } from "#/utils/query-builder.ts";

const adminIdSchema = z.union([z.string(), z.number()]).transform(String);

const updateAdminSchema = z.object({
	id: adminIdSchema,
	payload: adminSchema,
});

const bulkUpdateAdminsSchema = z.object({
	items: z.array(updateAdminSchema).min(1),
});

/**
 * Server function: paginated central admins.
 */
export const getAdminsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminsListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) => fetchAdmins(toQueryBuilderInput(data)));

/**
 * Server function: a single admin by ID.
 */
export const getAdminFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminIdSchema.parse(data))
	.handler(async ({ data: id }) => fetchAdmin(id));

/**
 * Server function: create an admin.
 */
export const createAdminFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => adminSchema.parse(data))
	.handler(async ({ data }) => createAdminRequest(data));

/**
 * Server function: update an admin.
 */
export const updateAdminFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateAdminSchema.parse(data))
	.handler(async ({ data }) => updateAdminRequest(data.id, data.payload));

/**
 * Server function: update several admins in one request.
 */
export const updateAdminsFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => bulkUpdateAdminsSchema.parse(data))
	.handler(async ({ data }) => {
		await Promise.all(
			data.items.map((item) => updateAdminRequest(item.id, item.payload)),
		);
		return { updated: data.items.length };
	});

/**
 * Server function: delete an admin.
 */
export const deleteAdminFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => adminIdSchema.parse(data))
	.handler(async ({ data: id }) => deleteAdminRequest(id));

/**
 * Server function: delete several admins in one request.
 */
export const deleteAdminsFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => z.array(adminIdSchema).min(1).parse(data))
	.handler(async ({ data: ids }) => {
		await Promise.all(ids.map((id) => deleteAdminRequest(id)));
		return { deleted: ids.length };
	});
