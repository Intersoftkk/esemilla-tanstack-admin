// #/features/notifications/server/notifications.server.ts

import type { NotificationFormData } from "#/features/notifications/schema/notifications-form.schema.ts";
import type {
	CompanyOption,
	NotificationRecord,
} from "#/features/notifications/types/notifications.type.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";
import type { QueryBuilderInput } from "#/utils/query-builder.ts";
import { buildQueryString } from "#/utils/query-builder.ts";

/**
 * Fetch paginated notifications using Spatie QueryBuilder query parameters.
 */
export async function fetchNotifications(
	params?: QueryBuilderInput,
): Promise<PaginatedResponse<NotificationRecord>> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<PaginatedResponse<NotificationRecord>>(
		`/notifications${qs}`,
	);
	return data;
}

/**
 * Fetch a single notification by ID with optional includes and sparse fields.
 */
export async function fetchNotification(
	id: string,
	params?: Pick<QueryBuilderInput, "include" | "fields">,
): Promise<NotificationRecord> {
	const qs = params ? buildQueryString(params) : "";
	const { data } = await api.get<{ data: NotificationRecord }>(
		`/notifications/${encodeURIComponent(id)}${qs}`,
	);
	return data.data;
}

/**
 * Create a new notification.
 */
export async function createNotificationRequest(
	payload: NotificationFormData,
): Promise<NotificationRecord> {
	const { data } = await api.post<{ data: NotificationRecord }>(
		"/notifications",
		payload,
	);
	return data.data;
}

/**
 * Update an existing notification.
 */
export async function updateNotificationRequest(
	id: string,
	payload: NotificationFormData,
): Promise<NotificationRecord> {
	const { data } = await api.put<{ data: NotificationRecord }>(
		`/notifications/${encodeURIComponent(id)}`,
		payload,
	);
	return data.data;
}

/**
 * Delete a notification.
 */
export async function deleteNotificationRequest(
	id: string,
): Promise<{ success: boolean }> {
	await api.delete(`/notifications/${encodeURIComponent(id)}`);
	return { success: true };
}

/**
 * Fetch companies available for notification assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>(
			`/companies${buildQueryString({ perPage: 100 })}`,
		);
		return data;
	} catch (error) {
		console.error("Failed to load companies for notifications:", error);
		return [];
	}
}
