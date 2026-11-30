import { roleAssignmentSearchSchema, getRolePermissionByIdSchema, syncRolePermissionsSchema } from "#/features/role-permissions/schema/assignment.schema.ts";
import { fetchPaginatedRolePermissions, fetchRolePermissions, fetchRolePermissionById, syncRolePermissionsRequest, deleteRolePermissionRequest } from "#/features/role-permissions/server/role-permission.server.ts";
import type { RolePermission } from "#/features/role-permissions/types/permissions.type.ts";
// #/features/auth/server/role-permission.functions.ts

import { createServerFn } from '@tanstack/react-start'
import type { PaginatedResponse } from '#/types'

export const getPaginatedRolePermissionsFn = createServerFn({ method: 'GET' })
  .validator((data?: unknown) => roleAssignmentSearchSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<PaginatedResponse<RolePermission>> => {
    const { role_id, ...params } = data
    return await fetchPaginatedRolePermissions(role_id, params)
  })

export const getRolePermissionsFn = createServerFn({ method: 'GET' })
  .validator((data?: unknown) => roleAssignmentSearchSchema.parse(data ?? {}))
  .handler(async ({ data }): Promise<RolePermission[]> => {
    const { role_id, ...params } = data
    return await fetchRolePermissions(role_id, params)
  })

export const getRolePermissionByIdFn = createServerFn({ method: 'GET' })
  .validator((data: unknown) => getRolePermissionByIdSchema.parse(data))
  .handler(async ({ data }): Promise<RolePermission> => {
    const { role_id, id, include } = data
    return await fetchRolePermissionById(role_id, id, { include })
  })

/** Sync / Bulk assign permissions to a role */
export const syncRolePermissionsFn = createServerFn({ method: 'POST' })
  .validator(
    (data: unknown) => syncRolePermissionsSchema.parse(data),
  )
  .handler(async ({ data }): Promise<RolePermission> => {
    return await syncRolePermissionsRequest(data.role_id, {
      permissions: data.permissions,
    })
  })

export const deleteRolePermissionFn = createServerFn({ method: 'POST' })
  .validator((data: unknown) => getRolePermissionByIdSchema.parse(data))
  .handler(async ({ data }): Promise<{ success: boolean }> => {
    const { role_id, id } = data
    return await deleteRolePermissionRequest(role_id, id)
  })
