// #/features/payments/server/payments.server.ts

import type { PaymentFormData } from "#/features/payments/schema/payments-form.schema.ts";
import type {
	CompanyOption,
	PaymentRecord,
} from "#/features/payments/types/payments.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated payments using Spatie QueryBuilder query parameters.
 */
export async function fetchPayments(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<PaymentRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<PaymentRecord>>(
		`/payments${qs}`,
	);
	return data;
}

/**
 * Fetch a single payment by ID with optional includes and sparse fields.
 */
export async function fetchPayment(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<PaymentRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: PaymentRecord }>(
		`/payments/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new payment.
 */
export async function createPaymentRequest(
	payload: PaymentFormData,
): Promise<PaymentRecord> {
	const { data } = await api.post<{ data: PaymentRecord }>(
		"/payments",
		payload,
	);
	return data.data;
}

/**
 * Update an existing payment.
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
 * Delete a payment.
 */
export async function deletePaymentRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/payments/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for payment assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for payments:", error);
		return [];
	}
}
