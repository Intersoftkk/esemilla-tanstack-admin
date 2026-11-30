// #/features/notifications/types/notifications.type.ts

export type NotificationStatus = "draft" | "active" | "completed" | "archived";

export interface NotificationRecord {
	id: string;
	tenant_id: string;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: NotificationStatus;
}
