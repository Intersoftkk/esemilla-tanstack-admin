// #/features/role-permissions/types/role-permissions.type.ts

export type RolePermissionStatus =
	| "draft"
	| "active"
	| "completed"
	| "archived";

export interface RolePermissionRecord {
	id: string;
	tenant_id: string;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: RolePermissionStatus;
}
