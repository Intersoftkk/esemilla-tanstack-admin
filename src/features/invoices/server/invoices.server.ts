// #/features/invoices/server/invoices.server.ts

import type { FeatureFormData } from "#/features/invoices/schema/features.schema.ts";
import type { InvoiceFormData } from "#/features/invoices/schema/invoices-form.schema.ts";
import type { InvoicesListParams } from "#/features/invoices/schema/invoices-search.schema.ts";
import type { FeatureRecord } from "#/features/invoices/types/features.type.ts";
import type {
	CompanyOption,
	InvoiceRecord,
} from "#/features/invoices/types/invoices.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of invoices from the backend.
 */
export async function fetchInvoices(
	params: InvoicesListParams,
): Promise<PaginatedResponse<InvoiceRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<InvoiceRecord>>(
		`/invoices${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single invoice by ID.
 */
export async function fetchInvoice(id: string): Promise<InvoiceRecord> {
	const { data } = await api.get<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates an invoice in the backend.
 */
export async function createInvoiceRequest(
	payload: InvoiceFormData,
): Promise<InvoiceRecord> {
	const { data } = await api.post<{ data: InvoiceRecord }>("/invoices", payload);
	return data.data;
}

/**
 * Updates an existing invoice in the backend.
 */
export async function updateInvoiceRequest(
	id: string,
	payload: InvoiceFormData,
): Promise<InvoiceRecord> {
	const { data } = await api.put<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes an invoice from the backend.
 */
export async function deleteInvoiceRequest(id: string): Promise<void> {
	await api.delete(`/invoices/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for invoice assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for invoices:", error);
		return [];
	}
}

/**
 * Fetches the feature catalog from the Laravel `features` resource.
 */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<FeatureRecord[]>("/features", {
		params: { per_page: 100 },
	});
	return data;
}

/**
 * Fetches the features currently assigned to an invoice.
 */
export async function fetchInvoiceFeatures(
	id: string,
): Promise<FeatureRecord[]> {
	const { data } = await api.get<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}`,
		{ params: { include: "features" } },
	);
	return data.data.features ?? [];
}

/**
 * Attaches features to an invoice without removing existing ones.
 */
export async function attachInvoiceFeatures(
	id: string,
	featureIds: string[],
): Promise<InvoiceRecord> {
	const { data } = await api.post<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}/attach-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}

/**
 * Replaces an invoice's features with exactly the given list.
 */
export async function syncInvoiceFeatures(
	id: string,
	featureIds: string[],
): Promise<InvoiceRecord> {
	const { data } = await api.post<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}/sync-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}

/**
 * Creates a feature in the catalog.
 */
export async function createFeatureRequest(
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.post<{ data: FeatureRecord }>(
		"/features",
		payload,
	);
	return data.data;
}

/**
 * Updates a feature in the catalog.
 */
export async function updateFeatureRequest(
	id: string,
	payload: FeatureFormData,
): Promise<FeatureRecord> {
	const { data } = await api.put<{ data: FeatureRecord }>(
		`/features/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes a feature from the catalog.
 */
export async function deleteFeatureRequest(id: string): Promise<void> {
	await api.delete(`/features/${encodeURIComponent(id)}`);
}
