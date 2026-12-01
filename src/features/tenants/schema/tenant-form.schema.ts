import { z } from "zod";

import { TENANT_STATUSES } from "#/features/tenants/types/tenants.type.ts";

export const tenantSchema = z.object({
	name: z.string().trim().min(1, "Tenant name is required"),
	slug: z.string().trim().optional(),
	status: z.enum(TENANT_STATUSES),
	ownerId: z.string().trim().optional().nullable(),
});

export type TenantFormData = z.infer<typeof tenantSchema>;
