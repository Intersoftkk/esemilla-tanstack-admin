// #/features/auth/server/role.server.ts

import type { RoleFormData } from "#/features/auth/schema/role-permission.schema.ts";
import type { Role } from "#/features/auth/types/role-permission.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated roles using Spatie QueryBuilder query parameters.
 */
export async function fetchPaginatedRoles(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<Role>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<Role>>(
		`/school/user/roles${qs}`,
	);
	return data;
}

/**
 * Fetch all roles (searchable / unpaginated) using Spatie QueryBuilder query parameters.
 */
export async function fetchRoles(params?: QueryBuilderInput): Promise<Role[]> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<Role[]>(`/school/user/roles${qs}`);
	return data;
}

/**
 * Fetch a single role by ID with optional includes and sparse fields.
 */
export async function fetchRoleById(
	id: number,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<Role> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: Role }>(
		`/school/user/roles/${id}${qs}`,
	);
	return data.data;
}

/**
 * Create a new role.
 */
export async function createRoleRequest(formData: RoleFormData): Promise<Role> {
	const { data } = await api.post<{ data: Role }>(
		"/school/user/roles",
		formData,
	);
	return data.data;
}

/**
 * Update an existing role.
 */
export async function updateRoleRequest(
	id: number,
	formData: Partial<RoleFormData>,
): Promise<Role> {
	const { data } = await api.put<{ data: Role }>(
		`/school/user/roles/${id}`,
		formData,
	);
	return data.data;
}

/**
 * Delete a role.
 */
export async function deleteRoleRequest(
	id: number,
): Promise<{ success: boolean }> {
	await api.delete(`/school/user/roles/${id}`);
	return { success: true };
}
