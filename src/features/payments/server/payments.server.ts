// #/features/payments/server/payments.server.ts

import type { PaymentFormData } from "#/features/payments/schema/payments-form.schema.ts";
import type { PaymentsListParams } from "#/features/payments/schema/payments-search.schema.ts";
import type {
	CompanyOption,
	PaymentRecord,
} from "#/features/payments/types/payments.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches paginated payments from the backend.
 */
export async function fetchPayments(
	params: PaymentsListParams,
): Promise<PaginatedResponse<PaymentRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<PaymentRecord>>(
		`/payments${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single payment by ID.
 */
export async function fetchPayment(id: string): Promise<PaymentRecord> {
	const { data } = await api.get<{ data: PaymentRecord }>(
		`/payments/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a payment in the backend.
 */
export async function createPaymentRequest(
	payload: PaymentFormData,
): Promise<PaymentRecord> {
	const { data } = await api.post<{ data: PaymentRecord }>("/payments", payload);
	return data.data;
}

/**
 * Updates an existing payment in the backend.
 */
export async function updatePaymentRequest(
	id: string,
	payload: PaymentFormData,
): Promise<PaymentRecord> {
	const { data } = await api.put<{ data: PaymentRecord }>(
		`/payments/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Deletes a payment from the backend.
 */
export async function deletePaymentRequest(id: string): Promise<void> {
	await api.delete(`/payments/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for payment assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for payments:", error);
		return [];
	}
}
