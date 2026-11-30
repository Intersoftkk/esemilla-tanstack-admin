// #/features/role-permissions/server/role-permissions.server.ts

import type { RolePermissionFormData } from "#/features/role-permissions/schema/role-permissions-form.schema.ts";
import type {
	CompanyOption,
	RolePermissionRecord,
} from "#/features/role-permissions/types/role-permissions.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated role permissions using Spatie QueryBuilder query parameters.
 */
export async function fetchRolePermissions(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<RolePermissionRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<RolePermissionRecord>>(
		`/role-permissions${qs}`,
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
		`/role-permissions/${encodeURIComponent(id)}${qs}`,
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
		"/role-permissions",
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
		`/role-permissions/${encodeURIComponent(id)}`,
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
	await api.delete(`/role-permissions/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for role permission assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for role permissions:", error);
		return [];
	}
}
