// #/features/users/types/users.type.ts

export type UserStatus = "draft" | "active" | "completed" | "archived";

export interface UserRecord {
	id: string;
	tenant_id: string;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: UserStatus;
}
