// #/features/owners/utils/owners.utils.ts

import type { OwnerFormData } from "#/features/owners/schema/owners-form.schema.ts";
import type {
	OwnerRecord,
	OwnerStatus,
} from "#/features/owners/types/owners.type.ts";
import { saveBlob } from "#/lib/download.ts";

/** Quotes a CSV cell and escapes embedded double quotes. */
function escapeCsv(
	value: string | number | boolean | null | undefined,
): string {
	const text = value === null || value === undefined ? "" : String(value);
	return `"${text.replaceAll('"', '""')}"`;
}

/** Converts owners into a CSV document with a header row. */
export function ownersToCsv(owners: OwnerRecord[]): string {
	const header = [
		"ID",
		"Name",
		"Email",
		"Phone",
		"Status",
		"Tenants",
		"Created At",
	]
		.map(escapeCsv)
		.join(",");

	const rows = owners.map((owner) =>
		[
			owner.id,
			owner.name ?? "",
			owner.email ?? "",
			owner.phone ?? "",
			owner.status ?? "",
			owner.tenantsCount ?? "",
			owner.createdAt ?? "",
		]
			.map(escapeCsv)
			.join(","),
	);

	return [header, ...rows].join("\r\n");
}

/** Downloads the given owners as a CSV file. */
export function downloadOwnersCsv(owners: OwnerRecord[]): void {
	saveBlob(
		new Blob([ownersToCsv(owners)], { type: "text/csv;charset=utf-8;" }),
		`owners-${new Date().toISOString().slice(0, 10)}.csv`,
	);
}

/** Normalizes an `OwnerRecord` combined with a partial update into `OwnerFormData`. */
export function ownerRecordToFormData(
	owner: OwnerRecord,
	patch: Partial<OwnerFormData> = {},
): OwnerFormData {
	return {
		name: owner.name ?? "",
		email: owner.email ?? "",
		phone: owner.phone ?? "",
		status: owner.status ? String(owner.status) : "active",
		...patch,
	};
}

/** Counts owners per status for the summary cards. */
export function countOwnersByStatus(
	owners: OwnerRecord[],
): Record<OwnerStatus, number> {
	const counts: Record<OwnerStatus, number> = {
		active: 0,
		inactive: 0,
		suspended: 0,
	};

	for (const owner of owners) {
		const status = owner.status as OwnerStatus;
		if (status in counts) {
			counts[status] += 1;
		}
	}
	return counts;
}
