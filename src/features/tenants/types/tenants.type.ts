// #/features/tenants/types/tenants.type.ts

/** A tenant (school/business workspace) attached to plans and subscriptions. */
export interface TenantRecord {
	id: string;
	name: string;
	slug?: string | null;
	status: string;
	ownerId?: string | null;
	createdAt?: string | null;
}

/** Option shape used by the tenant pickers. */
export interface TenantOption {
	id: string;
	name?: string | null;
}
