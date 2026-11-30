// #/features/admins/server/admins.server.ts

import type { AdminFormData } from "#/features/admins/schema/admins-form.schema.ts";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated central admin accounts using Spatie QueryBuilder query parameters.
 */
export async function fetchAdmins(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<AdminRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<AdminRecord>>(
		`/admin/admins${qs}`,
	);
	return data;
}

/**
 * Fetch a single admin by ID with optional includes and sparse fields.
 */
export async function fetchAdmin(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<AdminRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: AdminRecord }>(
		`/admin/admins/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new admin account.
 */
export async function createAdminRequest(
	payload: AdminFormData,
): Promise<AdminRecord> {
	const { data } = await api.post<{ data: AdminRecord }>(
		"/admin/admins",
		payload,
	);
	return data.data;
}

/**
 * Update an existing admin account.
 */
export async function updateAdminRequest(
	id: string,
	payload: AdminFormData,
): Promise<AdminRecord> {
	const { data } = await api.put<{ data: AdminRecord }>(
		`/admin/admins/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete an admin account.
 */
export async function deleteAdminRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/admins/${encodeURIComponent(id)}`);
	return { success: true };
}
