// #/features/notifications/server/notifications.server.ts

import type { NotificationFormData } from "#/features/notifications/schema/notifications-form.schema.ts";
import type { NotificationsListParams } from "#/features/notifications/schema/notifications-search.schema.ts";
import type {
	CompanyOption,
	NotificationRecord,
} from "#/features/notifications/types/notifications.type.ts";
import { buildQueryParams } from "#/lib/query-builder.ts";
import { api } from "#/server/api.server.ts";
import type { PaginatedResponse } from "#/types";

/**
 * Fetches a paginated list of notifications from the backend.
 */
export async function fetchNotifications(
	params: NotificationsListParams,
): Promise<PaginatedResponse<NotificationRecord>> {
	const queryString = buildQueryParams({
		sorting: params.sorting,
		filters: params.filters,
		pagination: params.pagination,
	});
	const { data } = await api.get<PaginatedResponse<NotificationRecord>>(
		`/notifications${queryString ? `?${queryString}` : ""}`,
	);
	return data;
}

/**
 * Fetches a single notification by ID.
 */
export async function fetchNotification(
	id: string,
): Promise<NotificationRecord> {
	const { data } = await api.get<{ data: NotificationRecord }>(
		`/notifications/${encodeURIComponent(id)}`,
	);
	return data.data;
}

/**
 * Creates a notification in the backend.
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
 * Updates an existing notification in the backend.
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
 * Deletes a notification from the backend.
 */
export async function deleteNotificationRequest(id: string): Promise<void> {
	await api.delete(`/notifications/${encodeURIComponent(id)}`);
}

/**
 * Fetches companies available for notification assignment.
 */
export async function fetchCompanies(): Promise<CompanyOption[]> {
	try {
		const { data } = await api.get<CompanyOption[]>("/companies", {
			params: { per_page: 100 },
		});
		return data;
	} catch (error) {
		console.error("Failed to load companies for notifications:", error);
		return [];
	}
}
