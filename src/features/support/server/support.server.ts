// #/features/support/server/support.server.ts

import type { SupportFormData } from "#/features/support/schema/support-form.schema.ts";
import type { SupportListParams } from "#/features/support/schema/support-search.schema.ts";
import type {
	CompanyOption,
	SupportRecord,
} from "#/features/support/types/support.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated support list from the backend.
 */
export async function fetchSupportList(
	params: SupportListParams,
): Promise<PaginatedResponse<SupportRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<SupportRecord>>(
		`/support${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single support ticket by ID.
 */
export async function fetchSupport(id: string): Promise<SupportRecord> {
	const { data } = await api.get<{ data: SupportRecord }>(
		`/support/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Raises a support ticket in the backend.
 */
export async function createSupportRequest(
	payload: SupportFormData,
): Promise<SupportRecord> {
	const { data } = await api.post<{ data: SupportRecord }>("/support", payload);
	return data.data;
}

/**
 * Updates an existing support ticket in the backend.
 */
export async function updateSupportRequest(
	id: string,
	payload: SupportFormData,
): Promise<SupportRecord> {
	const { data } = await api.put<{ data: SupportRecord }>(
		`/support/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes a support ticket from the backend.
 */
export async function deleteSupportRequest(id: string): Promise<void> {
	await api.delete(`/support/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for ticket assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for support tickets:", error);
		return [];
	}
}
