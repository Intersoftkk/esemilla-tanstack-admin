// #/features/payments/types/payments.type.ts

export type PaymentStatus = "draft" | "active" | "completed" | "archived";

export interface PaymentRecord {
	id: string;
	tenant_id: string;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: PaymentStatus;
}
