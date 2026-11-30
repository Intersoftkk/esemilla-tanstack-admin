// #/features/owners/server/owners.functions.ts
import { createServerFn } from "@tanstack/react-start";
import {
	fetchOwnerOptions,
	fetchOwners,
} from "#/features/owners/server/owners.server.ts";
import type { OwnerOption } from "#/features/owners/types/owners.type.ts";
import {
	adminListParamsSchema,
	toQueryBuilderInput,
} from "#/features/platform/schema/admin-list.schema.ts";

/**
 * Server function: paginated central owners.
 */
export const getOwnersFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => adminListParamsSchema.parse(data ?? {}))
	.handler(async ({ data }) => fetchOwners(toQueryBuilderInput(data)));

/**
 * Server function: owners reduced to picker options.
 */
export const getOwnerOptionsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<OwnerOption[]> => fetchOwnerOptions(),
);
