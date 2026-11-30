import type { PermissionRecord } from "#/features/role-permissions/types/permissions.type.ts";
import type { Role } from "#/features/role-permissions/types/role.type.ts";

// #/features/auth/types/user.type.ts

export interface User {
	id: string;
	name: string;
	email: string;
	mobile: string | null;
	avatar: string | null;
	twoFactorEnabled?: boolean;
	emailVerifiedAt: string | null;
	mobileVerifiedAt: string | null;

	/** Assigned roles to the user */
	roles?: (Role | string)[];

	/** Direct or aggregated permissions assigned to the user */
	permissions?: (PermissionRecord | string)[];
}
