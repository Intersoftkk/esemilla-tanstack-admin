// #/features/audit-logs/server/audit-logs.server.ts
import type { AuditLogRecord } from "#/features/audit-logs/types/audit-logs.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/**
 * Fetches paginated audit log entries.
 */
export async function fetchAuditLogs(
	params: AdminListParams,
): Promise<AdminListResult<AuditLogRecord>> {
	const { data } = await api.get<AdminListResult<AuditLogRecord>>(
		"/admin/audit-logs",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}

/**
 * Fetches audit history for a specific record.
 */
export async function fetchAuditLogsForRecord(
	type: string,
	id: string,
): Promise<AdminListResult<AuditLogRecord>> {
	const { data } = await api.get<AdminListResult<AuditLogRecord>>(
		`/admin/audit-logs/record/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
	);
	return data;
}
