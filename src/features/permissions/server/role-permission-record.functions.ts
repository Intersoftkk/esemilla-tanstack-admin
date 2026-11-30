import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { rolePermissionSchema } from "#/features/permissions/schema/role-form.schema.ts";
import { rolePermissionsListParamsSchema } from "#/features/permissions/schema/role-search.schema.ts";
import {
	createRolePermissionRequest,
	deleteRolePermissionRecordRequest,
	fetchRolePermissionRecords,
	updateRolePermissionRequest,
} from "#/features/permissions/server/role-permission-record.server.ts";
import type { RolePermissionRecord } from "#/features/permissions/types/role-permissions.type.ts";
import type { PaginatedResponse } from "#/types";
import { toQueryBuilderInput } from "#/utils/query-builder.ts";

const idSchema = z.union([z.string().min(1), z.number()]).transform(String);
const updateSchema = z.object({
	id: idSchema,
	payload: rolePermissionSchema,
});
const deleteManySchema = z.array(idSchema).min(1);

export const getRolePermissionRecordsFn = createServerFn({ method: "GET" })
	.validator((data: unknown) =>
		rolePermissionsListParamsSchema.parse(data ?? {}),
	)
	.handler(async ({ data }): Promise<PaginatedResponse<RolePermissionRecord>> =>
		fetchRolePermissionRecords(toQueryBuilderInput(data)),
	);

export const createRolePermissionRecordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => rolePermissionSchema.parse(data))
	.handler(async ({ data }): Promise<RolePermissionRecord> =>
		createRolePermissionRequest(data),
	);

export const updateRolePermissionRecordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => updateSchema.parse(data))
	.handler(async ({ data }): Promise<RolePermissionRecord> =>
		updateRolePermissionRequest(data.id, data.payload),
	);

export const deleteRolePermissionRecordFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => idSchema.parse(data))
	.handler(async ({ data }): Promise<{ success: boolean }> =>
		deleteRolePermissionRecordRequest(data),
	);

export const deleteRolePermissionRecordsFn = createServerFn({ method: "POST" })
	.validator((data: unknown) => deleteManySchema.parse(data))
	.handler(async ({ data }) => {
		await Promise.all(data.map(deleteRolePermissionRecordRequest));
		return { deleted: data.length };
	});
