import type { RolePermissionFormData } from "#/features/permissions/schema/role-form.schema.ts";
import type { RolePermissionRecord } from "#/features/permissions/types/role-permissions.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

const ROLE_PERMISSIONS_ENDPOINT = "/admin/user/role-permissions";

export async function fetchRolePermissionRecords(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<RolePermissionRecord>> {
	const query = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<RolePermissionRecord>>(
		`${ROLE_PERMISSIONS_ENDPOINT}${query}`,
	);
	return data;
}

export async function createRolePermissionRequest(
	payload: RolePermissionFormData,
): Promise<RolePermissionRecord> {
	const { data } = await api.post<{ data: RolePermissionRecord }>(
		ROLE_PERMISSIONS_ENDPOINT,
		payload,
	);
	return data.data;
}

export async function updateRolePermissionRequest(
	id: string,
	payload: RolePermissionFormData,
): Promise<RolePermissionRecord> {
	const { data } = await api.put<{ data: RolePermissionRecord }>(
		`${ROLE_PERMISSIONS_ENDPOINT}/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

export async function deleteRolePermissionRecordRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`${ROLE_PERMISSIONS_ENDPOINT}/${encodeURIComponent(id)}`);
	return { success: true };
}
