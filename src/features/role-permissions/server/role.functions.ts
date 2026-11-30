// #/features/role-permissions/server/role.functions.ts

import { z } from "zod";

import { rolePermissionSchema } from "#/features/role-permissions/schema/role-permissions-form.schema.ts";
import { rolePermissionsListParamsSchema } from "#/features/role-permissions/schema/role-permissions-search.schema.ts";
import {
	createRolePermissionRequest,
	deleteRolePermissionRequest,
	fetchRolePermission,
	fetchRolePermissions,
	updateRolePermissionRequest,
} from "#/features/role-permissions/server/role.server.ts";
import { toQueryBuilderInput } from "#/utils/query-builder.ts";

import { createServerFn } from '@tanstack/react-start'
import {
  roleSchema,
  roleSearchSchema,
  updateRoleSchema,
  getRoleByIdSchema,
} from '#/features/auth/schema/role-permission.schema.ts'
import {
  fetchPaginatedRoles,
  fetchRoles,
  fetchRoleById,
  createRoleRequest,
  updateRoleRequest,
  deleteRoleRequest,
} from '#/features/role-permissions/server/role.server.ts'
import type { Role } from '#/features/auth/types/role-permission.type.ts'
import type { PaginatedResponse } from '#/types'

export const getPaginatedRolesFn = createServerFn({ method: 'GET' })
  .validator((data?: unknown) => roleSearchSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PaginatedResponse<Role>> => {
    return await fetchPaginatedRoles(data)
  })

export const getRolesFn = createServerFn({ method: 'GET' })
  .validator((data?: unknown) => roleSearchSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<Role[]> => {
    return await fetchRoles(data)
  })

export const getRoleByIdFn = createServerFn({ method: 'GET' })
  .validator((data: unknown) => getRoleByIdSchema.parse(data))
  .handler(async ({ data }): Promise<Role> => {
    return await fetchRoleById(data.id, { include: data.include })
  })

export const createRoleFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => roleSchema.parse(data))
  .handler(async ({ data }): Promise<Role> => {
    return await createRoleRequest(data)
  })

export const updateRoleFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => updateRoleSchema.parse(data))
  .handler(async ({ data }): Promise<Role> => {
    const { id, payload } = data
    return await updateRoleRequest(id, payload)
  })

export const deleteRoleFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => getRoleByIdSchema.parse(data))
  .handler(async ({ data }): Promise<{ success: boolean }> => {
    return await deleteRoleRequest(data.id)
  })

const rolePermissionIdSchema = z
	.union([z.string(), z.number()])
	.transform(String);

const updateRolePermissionSchema = z.object({
	id: rolePermissionIdSchema,
	payload: rolePermissionSchema,
});

/**
 * Server function: paginated rolePermissions list.
 */
export const getRolePermissionsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) =>
		rolePermissionsListParamsSchema.parse(data ?? {}),
	)
	.handler(async ({ data }) => fetchRolePermissions(toQueryBuilderInput(data)));

/**
 * Server function: a single rolePermission by ID.
 */
export const getRolePermissionFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => rolePermissionIdSchema.parse(data))
	.handler(async ({ data: id }) => fetchRolePermission(id));

/**
 * Server function: create a role permission.
 */
export const createRolePermissionFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => rolePermissionSchema.parse(data))
	.handler(async ({ data }) => createRolePermissionRequest(data));

/**
 * Server function: update a role permission.
 */
export const updateRolePermissionFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateRolePermissionSchema.parse(data))
	.handler(async ({ data }) =>
		updateRolePermissionRequest(data.id, data.payload),
	);

/**
 * Server function: delete a role permission.
 */
export const deleteRolePermissionFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => rolePermissionIdSchema.parse(data))
	.handler(async ({ data: id }) => deleteRolePermissionRequest(id));

/**
 * Server function: delete several rolePermissions in one request.
 */
export const deleteRolePermissionsFn = createServerFn({ method: "POST" })
	.validator((data: unknown) =>
		z.array(rolePermissionIdSchema).min(1).parse(data),
	)
	.handler(async ({ data: ids }) => {
		await Promise.all(ids.map((id) => deleteRolePermissionRequest(id)));
		return { deleted: ids.length };
	});
