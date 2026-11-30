// #/features/tenants/server/tenants.server.ts

import type {
	CreateTenantPayload,
	SlugAvailability,
	TenantRecord,
	TenantStatus,
	UpdateTenantPayload,
} from "#/features/tenants/types/tenants.type.ts";
import { ApiError, api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated tenant workspaces using Spatie QueryBuilder query parameters.
 */
export async function fetchPaginatedTenants(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<TenantRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<TenantRecord>>(
		`/admin/tenants${qs}`,
	);
	return data;
}

/**
 * Fetch all tenant workspaces (searchable / unpaginated) using Spatie QueryBuilder query parameters.
 */
export async function fetchTenants(
	params?: QueryBuilderInput,
): Promise<TenantRecord[]> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<TenantRecord[]>(`/admin/tenants${qs}`);
	return data;
}

/**
 * Fetch a single tenant workspace by ID with optional includes and sparse fields.
 */
export async function fetchTenantById(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<TenantRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: TenantRecord }>(
		`/admin/tenants/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new tenant workspace.
 */
export async function createTenantRequest(
	payload: CreateTenantPayload,
): Promise<TenantRecord> {
	const { data } = await api.post<{ data: TenantRecord }>(
		"/admin/tenants",
		payload,
	);
	return data.data;
}

/**
 * Update an existing tenant workspace.
 */
export async function updateTenantRequest(
	id: string,
	payload: UpdateTenantPayload,
): Promise<TenantRecord> {
	const { data } = await api.put<{ data: TenantRecord }>(
		`/admin/tenants/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Update the status of a tenant workspace.
 */
export async function updateTenantStatusRequest(
	id: string,
	status: TenantStatus,
): Promise<TenantRecord> {
	const { data } = await api.patch<{ data: TenantRecord }>(
		`/admin/tenants/${encodeURIComponent(id)}/status`,
		{ status },
	);
	return data.data;
}

/**
 * Delete a tenant workspace.
 */
export async function deleteTenantRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/tenants/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Check whether a tenant slug is available.
 */
export async function checkSlugAvailability(
	slug: string,
): Promise<SlugAvailability> {
	try {
		const { data } = await api.get<SlugAvailability>(
			"/admin/tenants/slug-availability",
			{ params: { slug } },
		);
		return data;
	} catch (error) {
		if (
			error instanceof ApiError &&
			(error.status === 404 || error.status === 405)
		) {
			return { available: true, suggestions: [] };
		}
		throw error;
	}
}
