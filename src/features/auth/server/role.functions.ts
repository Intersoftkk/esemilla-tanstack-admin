// #/features/auth/server/role.functions.ts

import { createServerFn } from "@tanstack/react-start";
import {
	getRoleByIdSchema,
	roleSchema,
	roleSearchSchema,
	updateRoleSchema,
} from "#/features/auth/schema/role-permission.schema.ts";
import {
	createRoleRequest,
	deleteRoleRequest,
	fetchPaginatedRoles,
	fetchRoleById,
	fetchRoles,
	updateRoleRequest,
} from "#/features/auth/server/role.server.ts";
import type { Role } from "#/features/auth/types/role-permission.type.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches paginated roles using Spatie QueryBuilder parameters.
 */
export const getPaginatedRolesFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => roleSearchSchema.parse(data ?? {}))
	.handler(async ({ data }): Promise<PaginatedResponse<Role>> => {
		return await fetchPaginatedRoles(data);
	});

/**
 * Fetches the searchable, unpaginated roles list.
 */
export const getRolesFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => roleSearchSchema.parse(data ?? {}))
	.handler(async ({ data }): Promise<Role[]> => {
		return await fetchRoles(data);
	});

/**
 * Fetches one role by ID with optional included relations and fields.
 */
export const getRoleByIdFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => getRoleByIdSchema.parse(data))
	.handler(async ({ data }): Promise<Role> => {
		return await fetchRoleById(data.id, {
			include: data.include,
			fields: data.fields,
		});
	});

/**
 * Creates a role after validating the submitted form data.
 */
export const createRoleFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => roleSchema.parse(data))
	.handler(async ({ data }): Promise<Role> => {
		return await createRoleRequest(data);
	});

/**
 * Updates an existing role after validating the ID and payload.
 */
export const updateRoleFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateRoleSchema.parse(data))
	.handler(async ({ data }): Promise<Role> => {
		const { id, payload } = data;
		return await updateRoleRequest(id, payload);
	});

/**
 * Deletes the role identified by ID.
 */
export const deleteRoleFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => getRoleByIdSchema.parse(data))
	.handler(async ({ data }): Promise<{ success: boolean }> => {
		return await deleteRoleRequest(data.id);
	});
