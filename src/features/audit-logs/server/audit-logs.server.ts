// #/features/audit-logs/server/audit-logs.server.ts
import type { AuditLogRecord } from "#/features/audit-logs/types/audit-logs.type.ts";
import {
	type AdminListParams,
	type AdminListResult,
	buildAdminListQuery,
} from "#/features/platform/schema/admin-list.schema.ts";
import { api } from "#/server/api.server.ts";

/** `GET /admin/audit-logs` */
export async function fetchAuditLogs(
	params: AdminListParams,
): Promise<AdminListResult<AuditLogRecord>> {
	const { data } = await api.get<AdminListResult<AuditLogRecord>>(
		"/admin/audit-logs",
		{ params: buildAdminListQuery(params) },
	);
	return data;
}

/** `GET /admin/audit-logs/record/{type}/{id}` */
export async function fetchAuditLogsForRecord(
	type: string,
	id: string,
): Promise<AdminListResult<AuditLogRecord>> {
	const { data } = await api.get<AdminListResult<AuditLogRecord>>(
		`/admin/audit-logs/record/${encodeURIComponent(type)}/${encodeURIComponent(id)}`,
	);
	return data;
}
