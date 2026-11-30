// #/features/role-permissions/server/role-permissions.server.ts

import type { RolePermissionFormData } from "#/features/role-permissions/schema/role-permissions-form.schema.ts";
import type { RolePermissionsListParams } from "#/features/role-permissions/schema/role-permissions-search.schema.ts";
import type {
	CompanyOption,
	RolePermissionRecord,
} from "#/features/role-permissions/types/role-permissions.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of role permissions from the backend.
 */
export async function fetchRolePermissions(
	params: RolePermissionsListParams,
): Promise<PaginatedResponse<RolePermissionRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<RolePermissionRecord>>(
		`/role-permissions${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single role permission by ID.
 */
export async function fetchRolePermission(
	id: string,
): Promise<RolePermissionRecord> {
	const { data } = await api.get<{ data: RolePermissionRecord }>(
		`/role-permissions/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a role permission in the backend.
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
 * Updates an existing role permission in the backend.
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
 * Deletes a role permission from the backend.
 */
export async function deleteRolePermissionRequest(id: string): Promise<void> {
	await api.delete(`/role-permissions/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for role permission assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for role permissions:", error);
		return [];
	}
}
