// #/features/settings/server/settings.server.ts
import type {
	SettingGroup,
	SettingValue,
} from "#/features/settings/types/settings.type.ts";
import { api } from "#/server/api.server.ts";

/** `GET /admin/settings/groups` */
export async function fetchSettingGroups(): Promise<SettingGroup[]> {
	const { data } = await api.get<SettingGroup[]>("/admin/settings/groups");
	return data;
}

/** `PUT /admin/settings/bulk` */
export async function updateSettingsBulkRequest(
	changes: Array<{ key: string; value: SettingValue }>,
): Promise<void> {
	await api.put("/admin/settings/bulk", { settings: changes });
}
