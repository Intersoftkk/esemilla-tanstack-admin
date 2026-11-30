// #/features/tenants/types/tenants.type.ts

export const TENANT_STATUSES = [
	"pending",
	"active",
	"suspended",
	"archived",
] as const;

export type TenantStatus = (typeof TENANT_STATUSES)[number] | (string & {});

/** A tenant (school/business workspace) attached to plans and subscriptions. */
export interface TenantRecord {
	id: string;
	name: string;
	slug?: string | null;
	status: TenantStatus;
	ownerId?: string | null;
	createdAt?: string | null;
}

/** Option shape used by the tenant pickers. */
export interface TenantOption {
	id: string;
	name?: string | null;
}

/** Payload sent to `POST /admin/tenants`. */
export interface CreateTenantPayload {
	name: string;
	slug?: string;
	status?: TenantStatus;
	ownerId?: string | null;
	[key: string]: unknown;
}

/** Payload accepted by `PUT /admin/tenants/{id}` — every field is optional. */
export interface UpdateTenantPayload {
	name?: string;
	slug?: string;
	status?: TenantStatus;
	ownerId?: string | null;
	[key: string]: unknown;
}

export interface SlugAvailability {
	available: boolean;
	suggestions: string[];
}
