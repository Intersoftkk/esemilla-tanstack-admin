import type { TenantFormData } from "#/features/tenants/schema/tenant-form.schema.ts";
import type {
	TenantRecord,
	TenantStatus,
} from "#/features/tenants/types/tenants.type.ts";
import { saveBlob } from "#/lib/download.ts";

function escapeCsv(
	value: string | number | boolean | null | undefined,
): string {
	const text = value === null || value === undefined ? "" : String(value);
	return `"${text.replaceAll('"', '""')}"`;
}

export function tenantsToCsv(tenants: TenantRecord[]): string {
	const header = ["ID", "Name", "Slug", "Status", "Owner ID", "Created At"]
		.map(escapeCsv)
		.join(",");
	const rows = tenants.map((tenant) =>
		[
			tenant.id,
			tenant.name,
			tenant.slug ?? "",
			tenant.status,
			tenant.ownerId ?? "",
			tenant.createdAt,
		]
			.map(escapeCsv)
			.join(","),
	);
	return [header, ...rows].join("\r\n");
}

export function downloadTenantsCsv(tenants: TenantRecord[]): void {
	saveBlob(
		new Blob([tenantsToCsv(tenants)], { type: "text/csv;charset=utf-8;" }),
		`tenants-${new Date().toISOString().slice(0, 10)}.csv`,
	);
}

export function tenantRecordToFormData(
	tenant: TenantRecord,
	patch: Partial<TenantFormData> = {},
): TenantFormData {
	return {
		name: tenant.name,
		slug: tenant.slug ?? "",
		status: ["pending", "active", "suspended", "archived"].includes(
			tenant.status,
		)
			? (tenant.status as TenantFormData["status"])
			: "pending",
		ownerId: tenant.ownerId ?? "",
		...patch,
	};
}

export function countTenantsByStatus(
	tenants: TenantRecord[],
): Record<TenantStatus, number> {
	const counts: Record<TenantStatus, number> = {
		pending: 0,
		active: 0,
		suspended: 0,
		archived: 0,
	};
	for (const tenant of tenants) {
		if (tenant.status in counts) counts[tenant.status as TenantStatus] += 1;
	}
	return counts;
}
