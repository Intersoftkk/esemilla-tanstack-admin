// #/features/notifications/queries/notification.queries.ts
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";

import { NOTIFICATION_KEYS } from "#/features/notifications/queries/notification.keys.ts";
import type { NotificationFormData } from "#/features/notifications/schema/notifications-form.schema.ts";
import type { NotificationsListParams } from "#/features/notifications/schema/notifications-search.schema.ts";
import {
	createNotificationFn,
	deleteNotificationFn,
	deleteNotificationsFn,
	getNotificationsFn,
	updateNotificationFn,
} from "#/features/notifications/server/notifications.functions.ts";

interface NotificationMutationOptions {
	/** Called after the cache has been invalidated and the toast shown. */
	onSuccess?: () => void;
}

/** Returns an error message suitable for a toast. */
function getErrorMessage(error: unknown, fallback: string): string {
	return error instanceof Error && error.message ? error.message : fallback;
}

/** Paginated notifications list, keyed by the current table state. */
export function useNotificationsPaginateQuery(params: NotificationsListParams) {
	const getNotifications = useServerFn(getNotificationsFn);

	return useQuery({
		queryKey: NOTIFICATION_KEYS.lists(params),
		queryFn: () => getNotifications({ data: params }),
	});
}

/** Creates a notification. */
export function useCreateNotificationMutation(
	options?: NotificationMutationOptions,
) {
	const queryClient = useQueryClient();
	const createNotification = useServerFn(createNotificationFn);

	return useMutation({
		mutationFn: (payload: NotificationFormData) => createNotification({ data: payload }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
			toast.success("Notification created successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not create notification.")),
	});
}

/** Updates an existing notification. */
export function useUpdateNotificationMutation(
	options?: NotificationMutationOptions,
) {
	const queryClient = useQueryClient();
	const updateNotification = useServerFn(updateNotificationFn);

	return useMutation({
		mutationFn: ({
			id,
			payload,
		}: {
			id: string;
			payload: NotificationFormData;
		}) => updateNotification({ data: { id, payload } }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
			toast.success("Notification updated successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not update notification.")),
	});
}

/** Deletes a single notification. */
export function useDeleteNotificationMutation(
	options?: NotificationMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteNotification = useServerFn(deleteNotificationFn);

	return useMutation({
		mutationFn: (id: string) => deleteNotification({ data: id }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
			toast.success("Notification deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete notification.")),
	});
}

/** Deletes the selected notifications in one batch. */
export function useDeleteNotificationsMutation(
	options?: NotificationMutationOptions,
) {
	const queryClient = useQueryClient();
	const deleteNotifications = useServerFn(deleteNotificationsFn);

	return useMutation({
		mutationFn: (ids: string[]) => deleteNotifications({ data: ids }),
		onSuccess: async () => {
			await queryClient.invalidateQueries({ queryKey: NOTIFICATION_KEYS.all });
			toast.success("Selected notifications deleted successfully.");
			options?.onSuccess?.();
		},
		onError: (error) =>
			toast.error(getErrorMessage(error, "Could not delete notifications.")),
	});
}
