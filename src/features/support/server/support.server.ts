// #/features/support/server/support.server.ts

import type { SupportFormData } from "#/features/support/schema/support-form.schema.ts";
import type {
	CompanyOption,
	SupportRecord,
} from "#/features/support/types/support.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated support tickets using Spatie QueryBuilder query parameters.
 */
export async function fetchSupportList(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<SupportRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<SupportRecord>>(
		`/support${qs}`,
	);
	return data;
}

/**
 * Fetch a single support ticket by ID with optional includes and sparse fields.
 */
export async function fetchSupport(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<SupportRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: SupportRecord }>(
		`/support/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new support ticket.
 */
export async function createSupportRequest(
	payload: SupportFormData,
): Promise<SupportRecord> {
	const { data } = await api.post<{ data: SupportRecord }>("/support", payload);
	return data.data;
}

/**
 * Update an existing support ticket.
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
 * Delete a support ticket.
 */
export async function deleteSupportRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/support/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for ticket assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for support tickets:", error);
		return [];
	}
}
