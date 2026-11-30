import { z } from "zod";
import { permissionSearchSchema } from "#/features/role-permissions/schema/permission.schema.ts";

export const roleSchema = z.object({
  name: z.string().min(1),
  guard_name: z.string().optional(),
});
export type RoleFormData = z.infer<typeof roleSchema>;
export const roleSearchSchema = permissionSearchSchema;
export const getRoleByIdSchema = z.object({
  id: z.union([z.string().min(1), z.number()]),
  include: z.array(z.string()).optional(),
});
export const updateRoleSchema = z.object({
  id: z.union([z.string().min(1), z.number()]),
  payload: roleSchema.partial(),
});
