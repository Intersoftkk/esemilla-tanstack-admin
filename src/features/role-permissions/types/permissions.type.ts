export interface PermissionRecord {
  id: number | string;
  name: string;
  guard_name?: string;
}

export type GroupedPermissions = Record<string, PermissionRecord[]>;
export type RolePermission = PermissionRecord;
export type UserPermission = PermissionRecord;
