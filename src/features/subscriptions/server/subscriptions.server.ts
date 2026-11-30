// #/features/subscriptions/server/subscriptions.server.ts

import { normalizeFeature } from "#/features/features/server/features.server.ts";
import type { SubscriptionFormData } from "#/features/subscriptions/schema/subscriptions-form.schema.ts";
import type { SubscriptionsListParams } from "#/features/subscriptions/schema/subscriptions-search.schema.ts";
import type { FeatureRecord } from "#/features/subscriptions/types/features.type.ts";
import type {
	SubscriptionRecord,
	SubscriptionStatus,
} from "#/features/subscriptions/types/subscriptions.type.ts";
import {
	asRecord,
	readList,
	readText,
	unwrapEntity,
	unwrapList,
} from "#/lib/payload.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

const SUBSCRIPTION_STATUSES: SubscriptionStatus[] = [
	"draft",
	"active",
	"completed",
	"archived",
];

/** Maps an API status value onto the subscription status union. */
function normalizeStatus(value: unknown): SubscriptionStatus {
	const status = readText(value)?.toLowerCase();
	return SUBSCRIPTION_STATUSES.find((item) => item === status) ?? "draft";
}

/** Normalizes an API payload into a subscription record. */
export function normalizeSubscription(
	value: unknown,
): SubscriptionRecord | null {
	const record = asRecord(value);
	const id = readText(record.id, record.uuid);
	if (!id) return null;

	const owner = asRecord(record.owner);
	const plan = asRecord(record.plan);
	const ownerId =
		readText(record.owner_id, record.ownerId) ?? readText(owner.id) ?? "";

	return {
		id,
		owner_id: ownerId,
		owner:
			ownerId || readText(owner.name)
				? {
						id: ownerId,
						name: readText(owner.name, record.owner_name),
					}
				: null,
		tenant_id: readText(record.tenant_id, record.tenantId),
		plan_id:
			readText(record.plan_id, record.planId) ?? readText(plan.id) ?? null,
		plan: Object.keys(plan).length
			? {
					id: readText(plan.id) ?? "",
					name: readText(plan.name),
				}
			: null,
		name: readText(record.name) ?? "Untitled subscription",
		description: readText(record.description),
		start_date: readText(record.start_date, record.startDate),
		end_date: readText(record.end_date, record.endDate),
		status: normalizeStatus(record.status),
		features: readList(record.features)
			.map(normalizeFeature)
			.filter((item): item is FeatureRecord => item !== null),
	};
}

/** Fetches a paginated list of subscriptions from the backend. */
export async function fetchSubscriptions(
	params: SubscriptionsListParams,
): Promise<PaginatedResponse<SubscriptionRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});

	const { data } = await api.get<unknown>(
		`/admin/subscriptions${queryString ? `?${queryString}` : ""}`,
	);

	const root = asRecord(data);
	const envelope = asRecord(root.data);
	const payload = Object.keys(envelope).length ? envelope : root;
	const records = unwrapList(payload)
		.map(normalizeSubscription)
		.filter((item): item is SubscriptionRecord => item !== null);

	const total = Number(payload.total ?? records.length);
	const perPage = Number(payload.per_page ?? params.pagination?.pageSize ?? 10);
	const currentPage = Number(payload.current_page ?? 1);

	return {
		current_page: currentPage,
		from: Number(payload.from ?? 0),
		last_page: Number(
			payload.last_page ?? Math.ceil(total / Math.max(perPage, 1)),
		),
		links: Array.isArray(payload.links) ? payload.links : [],
		path: readText(payload.path) ?? "/admin/subscriptions",
		per_page: perPage,
		to: Number(payload.to ?? 0),
		total,
		data: records,
	};
}

/** Fetches a single subscription by ID. */
export async function fetchSubscription(
	id: string,
): Promise<SubscriptionRecord> {
	const { data } = await api.get<unknown>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
	);
	const subscription = normalizeSubscription(unwrapEntity(data) ?? data);
	if (!subscription)
		throw new Error("Subscription record could not be parsed.");
	return subscription;
}

/** Creates a subscription in the backend. */
export async function createSubscriptionRequest(
	payload: SubscriptionFormData,
): Promise<SubscriptionRecord> {
	const { data } = await api.post<unknown>("/admin/subscriptions", payload);
	const subscription = normalizeSubscription(unwrapEntity(data) ?? data);
	if (!subscription)
		throw new Error("Created subscription could not be parsed.");
	return subscription;
}

/** Updates an existing subscription in the backend. */
export async function updateSubscriptionRequest(
	id: string,
	payload: SubscriptionFormData,
): Promise<SubscriptionRecord> {
	const { data } = await api.put<unknown>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
		payload,
	);
	const subscription = normalizeSubscription(unwrapEntity(data) ?? data);
	if (!subscription)
		throw new Error("Updated subscription could not be parsed.");
	return subscription;
}

/** Deletes a subscription from the backend. */
export async function deleteSubscriptionRequest(id: string): Promise<void> {
	await api.delete(`/admin/subscriptions/${encodeURIComponent(id)}`);
}

/** Fetches the features currently assigned to a subscription. */
export async function fetchSubscriptionFeatures(
	id: string,
): Promise<FeatureRecord[]> {
	const { data } = await api.get<unknown>(
		`/admin/subscriptions/${encodeURIComponent(id)}`,
		{ params: { include: "features" } },
	);

	const subscription = normalizeSubscription(unwrapEntity(data) ?? data);
	return subscription?.features ?? [];
}

/** Attaches features to a subscription without removing existing ones. */
export async function attachSubscriptionFeatures(
	id: string,
	featureIds: string[],
): Promise<SubscriptionRecord> {
	const { data } = await api.post<unknown>(
		`/admin/subscriptions/${encodeURIComponent(id)}/attach-features`,
		{ feature_ids: featureIds },
	);

	return (
		normalizeSubscription(unwrapEntity(data) ?? data) ?? fetchSubscription(id)
	);
}

/** Replaces a subscription's features with exactly the given list. */
export async function syncSubscriptionFeatures(
	id: string,
	featureIds: string[],
): Promise<SubscriptionRecord> {
	const { data } = await api.post<unknown>(
		`/admin/subscriptions/${encodeURIComponent(id)}/sync-features`,
		{ feature_ids: featureIds },
	);

	return (
		normalizeSubscription(unwrapEntity(data) ?? data) ?? fetchSubscription(id)
	);
}
