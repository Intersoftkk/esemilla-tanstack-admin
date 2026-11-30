// #/features/support/types/support.type.ts

export type TicketStatus = "open" | "pending" | "resolved" | "closed";

export type TicketPriority = "low" | "normal" | "high" | "urgent";

/** A support ticket raised by a tenant school. */
export interface SupportRecord {
	id: string;
	subject: string;
	description?: string | null;
	tenant_id?: string | null;
	tenant?: { id: string; name?: string | null } | null;
	priority: TicketPriority;
	status: TicketStatus;
	opened_at?: string | null;
	closed_at?: string | null;
	assignee?: string | null;
}
