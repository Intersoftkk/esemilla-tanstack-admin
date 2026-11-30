// #/features/role-permissions/server/role.server.ts

import type { RolePermissionFormData } from "#/features/role-permissions/schema/role-permissions-form.schema.ts";
import type { RolePermissionRecord } from "#/features/role-permissions/types/role-permissions.type.ts";

import { api } from '#/server/api.server.ts'
import { buildQueryString } from '#/utils/query-builder.ts'
import type { QueryBuilderInput } from '#/utils/query-builder.ts'
import type { PaginatedResponse } from '#/types'
import type { Role } from '#/features/auth/types/role-permission.type.ts'
import type { RoleFormData } from '#/features/auth/schema/role-permission.schema.ts'

/**
 * Fetch paginated roles using Spatie QueryBuilder query parameters
 */
export async function fetchPaginatedRoles(
  params?: QueryBuilderInput,
): Promise<PaginatedResponse<Role>> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<PaginatedResponse<Role>>(
    `/school/user/roles${qs}`,
  )
  return data
}

/**
 * Fetch all roles list (searchable / unpaginated) using Spatie QueryBuilder query parameters
 */
export async function fetchRoles(params?: QueryBuilderInput): Promise<Role[]> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<Role[]>(`/school/user/roles${qs}`)
  return data
}

/**
 * Fetch single role by ID with optional includes
 */
export async function fetchRoleById(
  id: number,
  params?: Pick<QueryBuilderInput, 'include' | 'fields'>,
): Promise<Role> {
  const qs = params ? buildQueryString(params) : ''
  const { data } = await api.get<{ data: Role }>(
    `/school/user/roles/${id}${qs}`,
  )
  return data.data
}

/**
 * Create a new role
 */
export async function createRoleRequest(formData: RoleFormData): Promise<Role> {
  const { data } = await api.post<{ data: Role }>(
    '/school/user/roles',
    formData,
  )
  return data.data
}

/**
 * Update an existing role
 */
export async function updateRoleRequest(
  id: number,
  formData: Partial<RoleFormData>,
): Promise<Role> {
  const { data } = await api.put<{ data: Role }>(
    `/school/user/roles/${id}`,
    formData,
  )
  return data.data
}

/**
 * Delete a role
 */
export async function deleteRoleRequest(
  id: number,
): Promise<{ success: boolean }> {
  await api.delete(`/school/user/roles/${id}`)
  return { success: true }
}

/**
 * Fetch paginated role permissions using Spatie QueryBuilder query parameters.
 */
export async function fetchRolePermissions(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<RolePermissionRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<RolePermissionRecord>>(
		`/admin/roles${qs}`,
	);
	return data;
}

/**
 * Fetch a single role permission by ID with optional includes and sparse fields.
 */
export async function fetchRolePermission(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<RolePermissionRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: RolePermissionRecord }>(
		`/admin/roles/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new role permission.
 */
export async function createRolePermissionRequest(
	payload: RolePermissionFormData,
): Promise<RolePermissionRecord> {
	const { data } = await api.post<{ data: RolePermissionRecord }>(
		"/admin/roles",
		payload,
	);
	return data.data;
}

/**
 * Update an existing role permission.
 */
export async function updateRolePermissionRequest(
	id: string,
	payload: RolePermissionFormData,
): Promise<RolePermissionRecord> {
	const { data } = await api.put<{ data: RolePermissionRecord }>(
		`/admin/roles/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete a role permission.
 */
export async function deleteRolePermissionRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/roles/${encodeURIComponent(id)}`);
	return { success: true };
}
