// #/features/owners/server/owners.server.ts

import type {
	OwnerOption,
	OwnerRecord,
} from "#/features/owners/types/owners.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches paginated central owner profiles.
 */
export async function fetchOwners(
	params: AdminListParams,
): Promise<AdminListResult<OwnerRecord>> {
	const { data } = await api.get<AdminListResult<OwnerRecord>>(
		"/admin/owners",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}

/**
 * Fetches owner options for assignment pickers.
 */
export async function fetchOwnerOptions(perPage = 100): Promise<OwnerOption[]> {
	try {
		const { data } = await api.get<OwnerOption[]>("/admin/owners", {
			params: { per_page: perPage },
		});
		return data;
	} catch (error) {
		console.error("Failed to load owners:", error);
		return [];
	}
}
