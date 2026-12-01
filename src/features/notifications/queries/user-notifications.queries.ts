import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { NOTIFICATION_KEYS } from "#/features/notifications/queries/notification.keys.ts";
import {
	getUserNotificationsFn,
	markAllUserNotificationsReadFn,
	markUserNotificationReadFn,
} from "#/features/notifications/server/user-notifications.functions.ts";
import type {
	NotificationRecord,
	NotificationsResponse,
} from "#/types/notification.d.ts";

interface NotificationsQueryOptions {
	enabled?: boolean;
}

function markNotificationsRead(
	response: NotificationsResponse | undefined,
	notificationId?: string,
): NotificationsResponse | undefined {
	if (!response) return response;

	const now = new Date().toISOString();
	let unreadCount =
		response.unread_count ??
		response.data.filter((notification) => !notification.read_at).length;
	const data = response.data.map((notification: NotificationRecord) => {
		if (
			notification.read_at ||
			(notificationId !== undefined && notification.id !== notificationId)
		) {
			return notification;
		}

		unreadCount = Math.max(0, unreadCount - 1);
		return { ...notification, read_at: now };
	});

	return {
		...response,
		data,
		unread_count: notificationId === undefined ? 0 : unreadCount,
	};
}

/** Query the signed-in user's notification inbox. */
export function useNotificationsQuery(options: NotificationsQueryOptions = {}) {
	const getNotifications = useServerFn(getUserNotificationsFn);

	return useQuery({
		queryKey: NOTIFICATION_KEYS.all,
		queryFn: () => getNotifications(),
		enabled: options.enabled ?? true,
	});
}

/** Mark every notification in the inbox as read. */
export function useMarkAllNotificationsReadMutation() {
	const queryClient = useQueryClient();
	const markAllRead = useServerFn(markAllUserNotificationsReadFn);

	return useMutation({
		mutationFn: () => markAllRead(),
		onSuccess: async () => {
			queryClient.setQueryData<NotificationsResponse>(
				NOTIFICATION_KEYS.all,
				(response) => markNotificationsRead(response),
			);
			await queryClient.invalidateQueries({
				queryKey: NOTIFICATION_KEYS.all,
			});
		},
		onError: () => toast.error("Could not mark notifications as read."),
	});
}

/** Mark a single inbox notification as read. */
export function useMarkNotificationReadMutation() {
	const queryClient = useQueryClient();
	const markRead = useServerFn(markUserNotificationReadFn);

	return useMutation({
		mutationFn: (id: string) => markRead({ data: id }),
		onSuccess: async (_result, id) => {
			queryClient.setQueryData<NotificationsResponse>(
				NOTIFICATION_KEYS.all,
				(response) => markNotificationsRead(response, id),
			);
			await queryClient.invalidateQueries({
				queryKey: NOTIFICATION_KEYS.all,
			});
		},
		onError: () => toast.error("Could not mark the notification as read."),
	});
}
