// #/features/owners/server/owners.functions.ts
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { ownerSchema } from "#/features/owners/schema/owners-form.schema.ts";
import { ownersListParamsSchema } from "#/features/owners/schema/owners-search.schema.ts";
import {
	createOwnerRequest,
	deleteOwnerRequest,
	fetchOwner,
	fetchOwnerOptions,
	fetchOwners,
	updateOwnerRequest,
} from "#/features/owners/server/owners.server.ts";
import type { OwnerOption } from "#/features/owners/types/owners.type.ts";
import { toQueryBuilderInput } from "#/utils/query-builder.ts";

const ownerIdSchema = z.union([z.string(), z.number()]).transform(String);

const updateOwnerSchema = z.object({
	id: ownerIdSchema,
	payload: ownerSchema,
});

const bulkUpdateOwnersSchema = z.object({
	items: z.array(updateOwnerSchema).min(1),
});

/**
 * Server function: paginated central owners.
 */
export const getOwnersFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => ownersListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) => fetchOwners(toQueryBuilderInput(data)));

/**
 * Server function: a single owner by ID.
 */
export const getOwnerFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => ownerIdSchema.parse(data))
	.handler(async ({ data: id }) => fetchOwner(id));

/**
 * Server function: create an owner.
 */
export const createOwnerFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => ownerSchema.parse(data))
	.handler(async ({ data }) => createOwnerRequest(data));

/**
 * Server function: update an owner.
 */
export const updateOwnerFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateOwnerSchema.parse(data))
	.handler(async ({ data }) => updateOwnerRequest(data.id, data.payload));

/**
 * Server function: update several owners in one request.
 */
export const updateOwnersFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => bulkUpdateOwnersSchema.parse(data))
	.handler(async ({ data }) => {
		await Promise.all(
			data.items.map((item) => updateOwnerRequest(item.id, item.payload)),
		);
		return { updated: data.items.length };
	});

/**
 * Server function: delete an owner.
 */
export const deleteOwnerFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => ownerIdSchema.parse(data))
	.handler(async ({ data: id }) => deleteOwnerRequest(id));

/**
 * Server function: delete several owners in one request.
 */
export const deleteOwnersFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => z.array(ownerIdSchema).min(1).parse(data))
	.handler(async ({ data: ids }) => {
		await Promise.all(ids.map((id) => deleteOwnerRequest(id)));
		return { deleted: ids.length };
	});

/**
 * Server function: owners reduced to picker options.
 */
export const getOwnerOptionsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<OwnerOption[]> => fetchOwnerOptions(),
);
