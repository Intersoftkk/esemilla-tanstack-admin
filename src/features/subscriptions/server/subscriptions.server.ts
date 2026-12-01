// #/features/subscriptions/server/subscriptions.server.ts

import type { FeatureRecord } from "#/features/features/types/features.type.ts";
import type { SubscriptionFormData } from "#/features/subscriptions/schema/subscriptions-form.schema.ts";
import type { SubscriptionRecord } from "#/features/subscriptions/types/subscriptions.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated subscriptions using Spatie QueryBuilder query parameters.
 */
export async function fetchSubscriptions(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<SubscriptionRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<SubscriptionRecord>>(
		`/admin/subscriptions${qs}`,
	);
	return data;
}

/**
 * Fetch a single subscription by ID with optional includes and sparse fields.
 */
export async function fetchSubscription(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<SubscriptionRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new subscription.
 */
export async function createSubscriptionRequest(
	payload: SubscriptionFormData,
): Promise<SubscriptionRecord> {
	const { data } = await api.post<{ data: SubscriptionRecord }>(
		"/admin/subscriptions",
		payload,
	);
	return data.data;
}

/**
 * Update an existing subscription.
 */
export async function updateSubscriptionRequest(
	id: string,
	payload: SubscriptionFormData,
): Promise<SubscriptionRecord> {
	const { data } = await api.put<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete a subscription.
 */
export async function deleteSubscriptionRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/admin/subscriptions/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch the features currently assigned to a subscription.
 */
export async function fetchSubscriptionFeatures(
	id: string,
): Promise<FeatureRecord[]> {
	const qs = buildQueryString({ include: ["features"] });
	const { data } = await api.get<{
		data: SubscriptionRecord & { features?: FeatureRecord[] };
	}>(`/admin/subscriptions/${encodeURIComponent(id)}${qs}`);
	return data.data.features ?? [];
}

/**
 * Attach features to a subscription without removing existing ones.
 */
export async function attachSubscriptionFeatures(
	id: string,
	featureIds: string[],
): Promise<SubscriptionRecord> {
	const { data } = await api.post<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}/attach-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}

/**
 * Replace a subscription's features with exactly the given list.
 */
export async function syncSubscriptionFeatures(
	id: string,
	featureIds: string[],
): Promise<SubscriptionRecord> {
	const { data } = await api.post<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}/sync-features`,
		{ feature_ids: featureIds },
	);
	return data.data;
}
