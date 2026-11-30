// #/features/subscriptions/types/subscriptions.type.ts
import type { FeatureRecord } from "#/features/subscriptions/types/features.type.ts";

export type SubscriptionStatus = "draft" | "active" | "completed" | "archived";

/** Owner profile attached to a subscription (from the owners feature). */
export interface OwnerRecord {
	id: string;
	name?: string | null;
}

export interface SubscriptionRecord {
	id: string;
	/** Owning profile from the owners feature. */
	owner_id: string;
	owner?: OwnerRecord | null;
	/** Tenant (school/business) the subscription applies to. */
	tenant_id?: string | null;
	/** Plan bought by the subscription. */
	plan_id?: string | null;
	plan?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: SubscriptionStatus;
	features?: FeatureRecord[];
}

/** Option shape used by the owner and tenant pickers. */
export interface OwnerOption {
	id: string;
	name?: string | null;
}
