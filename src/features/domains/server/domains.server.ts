// #/features/domains/server/domains.server.ts
import type { DomainRecord } from "#/features/domains/types/domains.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches paginated custom domains.
 */
export async function fetchDomains(
	params: AdminListParams,
): Promise<AdminListResult<DomainRecord>> {
	const { data } = await api.get<AdminListResult<DomainRecord>>(
		"/admin/domains",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}
