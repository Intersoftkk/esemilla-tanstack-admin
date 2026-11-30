// #/features/subscriptions/server/subscriptions.server.ts

import type { SubscriptionFormData } from "#/features/subscriptions/schema/subscriptions-form.schema.ts";
import type { SubscriptionsListParams } from "#/features/subscriptions/schema/subscriptions-search.schema.ts";
import type { FeatureRecord } from "#/features/subscriptions/types/features.type.ts";
import type { SubscriptionRecord } from "#/features/subscriptions/types/subscriptions.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of subscriptions from the backend.
 */
export async function fetchSubscriptions(
	params: SubscriptionsListParams,
): Promise<PaginatedResponse<SubscriptionRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<SubscriptionRecord>>(
		`/admin/subscriptions${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single subscription by ID.
 */
export async function fetchSubscription(
	id: string,
): Promise<SubscriptionRecord> {
	const { data } = await api.get<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a subscription in the backend.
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
 * Updates an existing subscription in the backend.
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
 * Deletes a subscription from the backend.
 */
export async function deleteSubscriptionRequest(id: string): Promise<void> {
	await api.delete(`/admin/subscriptions/${encodeURIComponent(id)}`);
}

/**
 * Fetches the features currently assigned to a subscription.
 */
export async function fetchSubscriptionFeatures(
	id: string,
): Promise<FeatureRecord[]> {
	const { data } = await api.get<{ data: SubscriptionRecord }>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
		{ params: { include: "features" } },
	);
	return data.data.features ?? [];
}

/**
 * Attaches features to a subscription without removing existing ones.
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
 * Replaces a subscription's features with exactly the given list.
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
