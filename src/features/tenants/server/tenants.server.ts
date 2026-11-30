// #/features/tenants/server/tenants.server.ts

import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import type {
	TenantOption,
	TenantRecord,
} from "#/features/tenants/types/tenants.type.ts";
import {
	asRecord,
	readText,
	unwrapEntity,
	unwrapList,
	unwrapPaginated,
} from "#/lib/payload.ts";
import { api } from "#/server/api.server.ts";

/** Normalizes a tenant workspace from the backend payload. */
export function normalizeTenant(value: unknown): TenantRecord | null {
	const record = asRecord(value);
	const id = readText(record.id, record.uuid);
	if (!id) return null;

	const owner = asRecord(record.owner ?? record.company);

	return {
		id,
		name: readText(record.name, record.business_name) ?? `Tenant ${id}`,
		slug: readText(record.slug, record.subdomain),
		status: readText(record.status, record.state) ?? "active",
		ownerId: readText(record.owner_id, owner.id),
		createdAt: readText(record.created_at, record.createdAt),
	};
}

/** `GET /admin/tenants` */
export async function fetchTenants(
	params: AdminListParams,
): Promise<AdminListResult<TenantRecord>> {
	const { data } = await api.get<unknown>("/admin/tenants", {
		params: buildAdminListQuery(params),
	});

	const { items, meta } = unwrapPaginated(data, normalizeTenant);
	return { items, meta };
}

/** `GET /admin/tenants/{id}` */
export async function fetchTenant(id: string): Promise<TenantRecord> {
	const { data } = await api.get<unknown>(
		`/admin/tenants/${encodeURIComponent(id)}`,
	);
	const tenant = normalizeTenant(unwrapEntity(data) ?? data);
	if (!tenant) throw new Error("Tenant record could not be parsed.");
	return tenant;
}

/** Normalizes a tenant row into a picker option. */
function normalizeTenantOption(value: unknown): TenantOption | null {
	const record = asRecord(value);
	const id = readText(record.id, record.uuid);
	if (!id) return null;
	return {
		id,
		name: readText(record.name, record.business_name),
	};
}

/** `GET /admin/tenants` reduced to the options used by assignment pickers. */
export async function fetchTenantOptions(
	perPage = 100,
): Promise<TenantOption[]> {
	try {
		const { data } = await api.get<unknown>("/admin/tenants", {
			params: { per_page: perPage },
		});
		return unwrapList(data)
			.map(normalizeTenantOption)
			.filter((item): item is TenantOption => item !== null);
	} catch (error) {
		console.error("Failed to load tenants:", error);
		return [];
	}
}
