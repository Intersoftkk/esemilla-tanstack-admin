// #/features/invoices/server/invoices.server.ts

import type { FeatureFormData } from "#/features/invoices/schema/features.schema.ts";
import type { InvoiceFormData } from "#/features/invoices/schema/invoices-form.schema.ts";
import type { FeatureRecord } from "#/features/invoices/types/features.type.ts";
import type {
	CompanyOption,
	InvoiceRecord,
} from "#/features/invoices/types/invoices.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated invoices using Spatie QueryBuilder query parameters.
 */
export async function fetchInvoices(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<InvoiceRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<InvoiceRecord>>(
		`/invoices${qs}`,
	);
	return data;
}

/**
 * Fetch a single invoice by ID with optional includes and sparse fields.
 */
export async function fetchInvoice(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<InvoiceRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new invoice.
 */
export async function createInvoiceRequest(
	payload: InvoiceFormData,
): Promise<InvoiceRecord> {
	const { data } = await api.post<{ data: InvoiceRecord }>(
		"/invoices",
		payload,
	);
	return data.data;
}

/**
 * Update an existing invoice.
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
 * Delete an invoice.
 */
export async function deleteInvoiceRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/invoices/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for invoice assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for invoices:", error);
		return [];
	}
}

/**
 * Fetch the feature catalog from the Laravel `features` resource.
 */
export async function fetchFeatures(): Promise<FeatureRecord[]> {
	const { data } = await api.get<FeatureRecord[]>(
		`/features${buildQueryString({ perPage: 100 })}`,
	);
	return data;
}

/**
 * Fetch the features currently assigned to an invoice.
 */
export async function fetchInvoiceFeatures(
	id: string,
): Promise<FeatureRecord[]> {
	const qs = buildQueryString({ include: ["features"] });
	const { data } = await api.get<{ data: InvoiceRecord }>(
		`/invoices/${encodeURIComponent(id)}${qs}`,
	);
	return data.data.features ?? [];
}

/**
 * Attach features to an invoice without removing existing ones.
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
 * Replace an invoice's features with exactly the given list.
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
 * Create a new feature in the catalog.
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
 * Update an existing feature in the catalog.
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
 * Delete a feature from the catalog.
 */
export async function deleteFeatureRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/features/${encodeURIComponent(id)}`);
	return { success: true };
}
