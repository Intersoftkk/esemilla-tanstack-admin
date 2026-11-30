// #/features/audit-logs/server/audit-logs.server.ts

import type { AuditLogRecord } from "#/features/audit-logs/types/audit-logs.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated audit log entries using Spatie QueryBuilder query parameters.
 */
export async function fetchAuditLogs(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<AuditLogRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<AuditLogRecord>>(
		`/admin/audit-logs${qs}`,
	);
	return data;
}

/**
 * Fetch the audit history of a specific record using Spatie QueryBuilder query parameters.
 */
export async function fetchAuditLogsForRecord(
	type: string,
	id: string,
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<AuditLogRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<AuditLogRecord>>(
		`/admin/audit-logs/record/${encodeURIComponent(type)}/${encodeURIComponent(id)}${qs}`,
	);
	return data;
}
