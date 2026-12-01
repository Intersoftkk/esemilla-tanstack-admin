// #/features/subscriptions/types/subscriptions.type.ts

import type {PlanRecord} from "#/features/plans/types/plans.type.ts";
import type {TenantRecord} from "#/features/tenants/types/tenants.type.ts";

export type SubscriptionStatus = "draft" | "active" | "completed" | "archived";

export interface SubscriptionRecord {
	id: string
	subscribableType: string
	subscribableId: string
	planId: string
	status: string
	startsAt: string
	endsAt: string
	trialEndsAt: any
	cancelledAt: any
	renewedAt: any
	plan: PlanRecord
	subscribable: TenantRecord
	createdAt: string
	updatedAt: string
}
