// #/features/role-permissions/server/role.server.ts

import type { RoleFormData } from "#/features/role-permissions/schema/role-api.schema.ts";

import { api } from '#/server/api.server.ts'
import { buildQueryString } from '#/utils/query-builder.ts'
import type { QueryBuilderInput } from '#/utils/query-builder.ts'
import type { PaginatedResponse } from '#/types'
import type { Role } from '#/features/role-permissions/types/role.type.ts'

/**
 * Fetch paginated roles using Spatie QueryBuilder query parameters
 */
export async function fetchPaginatedRoles(
  params?: QueryBuilderInput,
): Promise<PaginatedResponse<Role>> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<PaginatedResponse<Role>>(
    `/admin/user/roles${qs}`,
  )
  return data
}

/**
 * Fetch all roles list (searchable / unpaginated) using Spatie QueryBuilder query parameters
 */
export async function fetchRoles(params?: QueryBuilderInput): Promise<Role[]> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<Role[]>(`/admin/user/roles${qs}`)
  return data
}

/**
 * Fetch single role by ID with optional includes
 */
export async function fetchRoleById(
  id: number | string,
  params?: Pick<QueryBuilderInput, 'include' | 'fields'>,
): Promise<Role> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<{ data: Role }>(
    `/admin/user/roles/${id}${qs}`,
  )
  return data.data
}

/**
 * Create a new role
 */
export async function createRoleRequest(formData: RoleFormData): Promise<Role> {
  const { data } = await api.post<{ data: Role }>(
    '/admin/user/roles',
    formData,
  )
  return data.data
}

/**
 * Update an existing role
 */
export async function updateRoleRequest(
  id: number | string,
  formData: Partial<RoleFormData>,
): Promise<Role> {
  const { data } = await api.put<{ data: Role }>(
    `/admin/user/roles/${id}`,
    formData,
  )
  return data.data
}

/**
 * Delete a role
 */
export async function deleteRoleRequest(
  id: number | string,
): Promise<{ success: boolean }> {
  await api.delete(`/admin/user/roles/${id}`)
  return { success: true }
}