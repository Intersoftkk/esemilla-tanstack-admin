import { Archive, Building2, CheckCircle2, Clock3 } from "lucide-react";
import { Card, CardContent } from "#/components/ui/card.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";
import { countTenantsByStatus } from "#/features/tenants/utils/tenant.utils.ts";

export function TenantsStats({
	tenants,
	total,
	isLoading,
}: {
	tenants: TenantRecord[];
	total: number;
	isLoading: boolean;
}) {
	const counts = countTenantsByStatus(tenants);
	const values = [
		{ label: "Total tenants", count: total, icon: Building2 },
		{ label: "Active", count: counts.active, icon: CheckCircle2 },
		{ label: "Pending", count: counts.pending, icon: Clock3 },
		{
			label: "Suspended / archived",
			count: counts.suspended + counts.archived,
			icon: Archive,
		},
	];
	return (
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{values.map(({ label, count, icon: Icon }) => (
				<Card key={label} size="sm">
					<CardContent className="flex items-center justify-between p-4">
						<div>
							<p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
								{label}
							</p>
							{isLoading ? (
								<Skeleton className="mt-2 h-7 w-12" />
							) : (
								<p className="mt-1 text-2xl font-semibold tabular-nums">
									{count}
								</p>
							)}
						</div>
						<Icon className="h-5 w-5 text-muted-foreground" />
					</CardContent>
				</Card>
			))}
		</div>
	);
}
