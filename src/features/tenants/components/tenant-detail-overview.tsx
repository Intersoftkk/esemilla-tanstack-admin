// #/features/tenants/components/tenant-detail-overview.tsx
import { format, isValid, parseISO } from "date-fns";

import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card.tsx";
import { TenantStatusBadge } from "#/features/tenants/components/tenant-status-badge.tsx";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";

/** Formats a date string for display, falling back to the raw value. */
function formatDate(value?: string | null): string {
	if (!value) return "—";
	const date = parseISO(value);
	return isValid(date) ? format(date, "dd MMM yyyy, HH:mm") : value;
}

export function TenantDetailOverview({ tenant }: { tenant: TenantRecord }) {
	return (
		<Card className="shadow-xs">
			<CardHeader>
				<CardTitle className="text-base">Workspace overview</CardTitle>
				<CardDescription>
					Identification and access details for this tenant workspace.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<div className="grid gap-3 sm:grid-cols-2">
					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-1 text-[11px] font-medium text-muted-foreground">
							Workspace ID
						</p>
						<p className="truncate font-medium tabular-nums">{tenant.id}</p>
					</div>
					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-1 text-[11px] font-medium text-muted-foreground">
							Status
						</p>
						<TenantStatusBadge status={tenant.status} />
					</div>
					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-1 text-[11px] font-medium text-muted-foreground">
							Slug
						</p>
						<p className="truncate font-medium">{tenant.slug || "—"}</p>
					</div>
					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-1 text-[11px] font-medium text-muted-foreground">
							Owner ID
						</p>
						<p className="truncate font-medium tabular-nums">
							{tenant.ownerId || "Unassigned"}
						</p>
					</div>
					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-1 text-[11px] font-medium text-muted-foreground">
							Created
						</p>
						<p className="font-medium tabular-nums">
							{formatDate(tenant.createdAt)}
						</p>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
