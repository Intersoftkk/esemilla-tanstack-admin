// #/features/admins/utils/admins.utils.ts

import type { AdminFormData } from "#/features/admins/schema/admins-form.schema.ts";
import type {
	AdminRecord,
	AdminStatus,
} from "#/features/admins/types/admins.type.ts";
import { saveBlob } from "#/lib/download.ts";

/** Quotes a CSV cell and escapes embedded double quotes. */
function escapeCsv(
	value: string | number | boolean | null | undefined,
): string {
	const text = value === null || value === undefined ? "" : String(value);
	return `"${text.replaceAll('"', '""')}"`;
}

/** Converts admins into a CSV document with a header row. */
export function adminsToCsv(admins: AdminRecord[]): string {
	const header = [
		"ID",
		"Name",
		"Email",
		"Status",
		"Roles",
		"Last Login",
		"Created At",
	]
		.map(escapeCsv)
		.join(",");

	const rows = admins.map((admin) =>
		[
			admin.id,
			admin.name ?? "",
			admin.email ?? "",
			admin.status ?? "",
			(admin.roles ?? []).join(", "),
			admin.lastLoginAt ?? "",
			admin.createdAt ?? "",
		]
			.map(escapeCsv)
			.join(","),
	);

	return [header, ...rows].join("\r\n");
}

/** Downloads the given admins as a CSV file. */
export function downloadAdminsCsv(admins: AdminRecord[]): void {
	saveBlob(
		new Blob([adminsToCsv(admins)], { type: "text/csv;charset=utf-8;" }),
		`admins-${new Date().toISOString().slice(0, 10)}.csv`,
	);
}

/** Normalizes an `AdminRecord` combined with a partial update into `AdminFormData`. */
export function adminRecordToFormData(
	admin: AdminRecord,
	patch: Partial<AdminFormData> = {},
): AdminFormData {
	return {
		name: admin.name ?? "",
		email: admin.email ?? "",
		status: admin.status ? String(admin.status) : "active",
		roles: admin.roles ? [...admin.roles] : [],
		...patch,
	};
}

/** Counts admins per status for the summary cards. */
export function countAdminsByStatus(
	admins: AdminRecord[],
): Record<AdminStatus, number> {
	const counts: Record<AdminStatus, number> = {
		active: 0,
		inactive: 0,
		suspended: 0,
	};

	for (const admin of admins) {
		const status = admin.status as AdminStatus;
		if (status in counts) {
			counts[status] += 1;
		}
	}
	return counts;
}
