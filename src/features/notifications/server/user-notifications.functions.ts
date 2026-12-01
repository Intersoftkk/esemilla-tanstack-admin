import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { api } from "#/server/api.server.ts";
import type { NotificationsResponse } from "#/types/notification.d.ts";

const notificationIdSchema = z.string().min(1);

/** Fetch the signed-in user's notification inbox. */
export const getUserNotificationsFn = createServerFn({ method: "GET" }).handler(
	async (): Promise<NotificationsResponse> => {
		const { data } = await api.get<NotificationsResponse>("/user/notifications");
		return data;
	},
);

/** Mark one inbox notification as read. */
export const markUserNotificationReadFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => notificationIdSchema.parse(data))
	.handler(async ({ data: id }) => {
		const { data } = await api.post(
			`/user/notifications/${encodeURIComponent(id)}/read`,
		);
		return data;
	});

/** Mark every notification in the signed-in user's inbox as read. */
export const markAllUserNotificationsReadFn = createServerFn({
	method: "POST",
}).handler(async () => {
	const { data } = await api.post("/user/notifications/read-all");
	return data;
});
