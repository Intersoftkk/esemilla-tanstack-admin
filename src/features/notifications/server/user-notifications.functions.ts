import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { api } from "#/server/api.server.ts";
import type { NotificationsResponse } from "#/types/notification.d.ts";

const USER_NOTIFICATIONS_ENDPOINT = "/user/notifications";
const notificationIdSchema = z.string().min(1);

/** Fetch the signed-in user's notification inbox. */
export const getUserNotificationsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<NotificationsResponse> => {
		const { data } = await api.get<NotificationsResponse>(
			USER_NOTIFICATIONS_ENDPOINT,
		);
		return data;
	},
);

/** Mark one inbox notification as read. */
export const markUserNotificationReadFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => notificationIdSchema.parse(data))
	.handler(async ({ data: id }) => {
		const { data } = await api.post(
			`${USER_NOTIFICATIONS_ENDPOINT}/${encodeURIComponent(id)}/read`,
		);
		return data;
	});

/** Mark every notification in the signed-in user's inbox as read. */
export const markAllUserNotificationsReadFn = createServerFn({
	method: "POST",
}).handler(async () => {
	const { data } = await api.post(`${USER_NOTIFICATIONS_ENDPOINT}/read-all`);
	return data;
});
