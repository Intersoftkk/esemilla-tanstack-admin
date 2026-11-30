// #/features/admins/server/admins.server.ts
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches paginated central admin accounts.
 */
export async function fetchAdmins(
	params: AdminListParams,
): Promise<AdminListResult<AdminRecord>> {
	const { data } = await api.get<AdminListResult<AdminRecord>>(
		"/admin/admins",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}
