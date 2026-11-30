// #/features/invoices/types/invoices.type.ts
import type { FeatureRecord } from "#/features/invoices/types/features.type.ts";

export type InvoiceStatus = "draft" | "active" | "completed" | "archived";

export interface InvoiceRecord {
	id: string;
	tenant_id: string;
	tenant?: { id: string; name?: string | null } | null;
	name: string;
	description?: string | null;
	start_date?: string | null;
	end_date?: string | null;
	status: InvoiceStatus;
	features?: FeatureRecord[];
}
