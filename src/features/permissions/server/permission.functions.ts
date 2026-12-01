import { createServerFn } from "@tanstack/react-start";

import {
	getPermissionByIdSchema,
	permissionSearchSchema,
} from "#/features/permissions/schema/permission.schema.ts";
import {
	fetchPermissionById,
	fetchPermissions,
} from "#/features/permissions/server/permission.server.ts";
import type {
	GroupedPermissions,
	PermissionRecord,
} from "#/features/permissions/types/permissions.type.ts";

export const getPermissionsFn = createServerFn({ method: "GET" })
	.validator((data?: unknown) => permissionSearchSchema.parse(data ?? {}))
	.handler(async ({ data }): Promise<GroupedPermissions> =>
		fetchPermissions(data),
	);

export const getPermissionByIdFn = createServerFn({ method: "GET" })
	.validator((data: unknown) => getPermissionByIdSchema.parse(data))
	.handler(async ({ data }): Promise<PermissionRecord> =>
		fetchPermissionById(data.id, { include: data.include }),
	);
