import { z } from "zod";

const filterValueSchema = z.union([
	z.string(),
	z.number(),
	z.boolean(),
	z.array(z.union([z.string(), z.number(), z.boolean()])),
]);

/** Query parameters accepted by the roles list endpoint. */
export const roleSearchSchema = z.object({
	page: z.coerce.number().int().positive().optional(),
	perPage: z.coerce.number().int().positive().optional(),
	sort: z.union([z.string(), z.array(z.string())]).optional(),
	filters: z.record(z.string(), filterValueSchema.optional()).optional(),
	include: z.array(z.string()).optional(),
	fields: z.record(z.string(), z.array(z.string())).optional(),
});

export const roleSchema = z.object({
	name: z.string().trim().min(1, "Role name is required"),
	description: z.string().optional(),
	guardName: z.string().trim().min(1, "Guard name is required"),
	permissions: z.array(z.string()).optional(),
});

export const updateRoleSchema = z.object({
	id: z.number().int().positive(),
	payload: roleSchema.partial(),
});

export const getRoleByIdSchema = z.object({
	id: z.number().int().positive(),
	include: z.array(z.string()).optional(),
	fields: z.record(z.string(), z.array(z.string())).optional(),
});

export type RoleFormData = z.infer<typeof roleSchema>;
