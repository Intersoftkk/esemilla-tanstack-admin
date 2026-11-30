// #/features/owners/server/owners.server.ts

import type { OwnerFormData } from "#/features/owners/schema/owners-form.schema.ts";
import type {
	OwnerOption,
	OwnerRecord,
} from "#/features/owners/types/owners.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated central owner profiles using Spatie QueryBuilder query parameters.
 */
export async function fetchOwners(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<OwnerRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<OwnerRecord>>(
		`/admin/owners${qs}`,
	);
	return data;
}

/**
 * Fetch a single owner by ID with optional includes and sparse fields.
 */
export async function fetchOwner(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<OwnerRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: OwnerRecord }>(
		`/admin/owners/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new owner profile.
 */
export async function createOwnerRequest(
	payload: OwnerFormData,
): Promise<OwnerRecord> {
	const { data } = await api.post<{ data: OwnerRecord }>(
		"/admin/owners",
		payload,
	);
	return data.data;
}

/**
 * Update an existing owner profile.
 */
export async function updateOwnerRequest(
	id: string,
	payload: OwnerFormData,
): Promise<OwnerRecord> {
	const { data } = await api.put<{ data: OwnerRecord }>(
		`/admin/owners/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete an owner profile.
 */
export async function deleteOwnerRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/owners/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch owner options for assignment pickers.
 */
export async function fetchOwnerOptions(perPage = 100): Promise<OwnerOption[]> {
	try {
		const { data } = await api.get<OwnerOption[]>(
			`/admin/owners${buildQueryString({ perPage })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load owners:", error);
		return [];
	}
}
