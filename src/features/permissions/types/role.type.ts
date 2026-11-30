import type { PermissionRecord } from "#/features/permissions/types/permissions.type.ts";

export interface Role {
  id: number | string;
  name: string;
  guard_name?: string;
  permissions?: (PermissionRecord | string)[];
}
