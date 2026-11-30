// #/features/settings/server/settings.server.ts
import type {
	SettingGroup,
	SettingValue,
} from "#/features/settings/types/settings.type.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches settings grouped for the settings interface.
 */
export async function fetchSettingGroups(): Promise<SettingGroup[]> {
	const { data } = await api.get<SettingGroup[]>("/admin/settings/groups");
	return data;
}

/**
 * Applies multiple setting changes in one request.
 */
export async function updateSettingsBulkRequest(
	changes: Array<{ key: string; value: SettingValue }>,
): Promise<{ success: boolean }> {
	await api.put("/admin/settings/bulk", { settings: changes });
	return { success: true };
}
