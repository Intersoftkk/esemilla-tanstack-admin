// #/features/admins/types/admins.type.ts

export type AdminStatus = "active" | "inactive" | "suspended" | (string & {});

export interface AdminRecord {
	id: string;
	name: string | null;
	email: string | null;
	status: AdminStatus;
	roles: Array<string>;
	lastLoginAt: string | null;
	createdAt: string | null;
}
