// #/features/feature-usage/server/feature-usage.server.ts
import type { FeatureUsageRecord } from "#/features/feature-usage/types/feature-usage.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/** `GET /admin/feature-usage` */
export async function fetchFeatureUsages(
	params: AdminListParams,
): Promise<AdminListResult<FeatureUsageRecord>> {
	const { data } = await api.get<AdminListResult<FeatureUsageRecord>>(
		"/admin/feature-usage",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}

/** `POST /admin/feature-usage/{featureUsage}/reset` */
export async function resetFeatureUsageRequest(id: string): Promise<void> {
	await api.post(`/admin/feature-usage/${encodeURIComponent(id)}/reset`);
}
