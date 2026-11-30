import { z } from "zod";
import { permissionSearchSchema } from "#/features/role-permissions/schema/permission.schema.ts";
const id = z.union([z.string().min(1), z.number()]);
export const roleAssignmentSearchSchema = permissionSearchSchema.extend({
  role_id: id,
});
export const userPermissionSearchSchema = permissionSearchSchema.extend({
  user_id: id,
});
export const getRolePermissionByIdSchema = z.object({
  role_id: id,
  id,
  include: z.array(z.string()).optional(),
});
export const getUserPermissionByIdSchema = z.object({
  user_id: id,
  id,
  include: z.array(z.string()).optional(),
});
export const syncRolePermissionsSchema = z.object({
  role_id: id,
  permissions: z.array(z.string()),
});
export const syncUserPermissionsSchema = z.object({
  user_id: id,
  permissions: z.array(z.string()),
});
export type AssignmentFormData = { permissions: string[] };
