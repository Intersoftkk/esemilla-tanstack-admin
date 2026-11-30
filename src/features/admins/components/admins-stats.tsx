// #/features/admins/components/admins-stats.tsx
import { Archive, CheckCircle2, CircleOff, UserCog } from "lucide-react";

import { Card, CardContent } from "#/components/ui/card.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import { countAdminsByStatus } from "#/features/admins/utils/admins.utils.ts";
import { cn } from "#/lib/utils.ts";

interface AdminsStatsProps {
	admins: AdminRecord[];
	total: number;
	isLoading: boolean;
}

/** Stat cards give a quick overview of the admins list. */
export function AdminsStats({ admins, total, isLoading }: AdminsStatsProps) {
	if (isLoading) {
		return (
			<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
				{[1, 2, 3, 4].map((slot) => (
					<Card key={`admin-stat-${slot}`} size="sm">
						<CardContent className="flex items-center justify-between p-4">
							<div className="space-y-2">
								<Skeleton className="h-3 w-20" />
								<Skeleton className="h-7 w-12" />
							</div>
							<Skeleton className="h-10 w-10 rounded-xl" />
						</CardContent>
					</Card>
				))}
			</div>
		);
	}

	const counts = countAdminsByStatus(admins);
	const items = [
		{
			label: "Total admins",
			value: total,
			icon: UserCog,
		},
		{
			label: "Active",
			value: counts.active,
			icon: CheckCircle2,
		},
		{
			label: "Inactive",
			value: counts.inactive,
			icon: CircleOff,
		},
		{
			label: "Suspended",
			value: counts.suspended,
			icon: Archive,
		},
	];

	return (
		<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
			{items.map((item) => (
				<Card
					key={item.label}
					size="sm"
					className="relative overflow-hidden shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md"
				>
					<div
						className={cn("absolute inset-x-0 top-0 h-0.5 bg-linear-to-r")}
					/>
					<CardContent className="flex items-center justify-between gap-3 p-4">
						<div className="min-w-0">
							<p className="truncate text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
								{item.label}
							</p>
							<p className="mt-1 text-2xl leading-none font-semibold tracking-tight tabular-nums">
								{item.value}
							</p>
						</div>
						<div
							className={cn(
								"flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ring-1 ring-inset ring-foreground/5",
							)}
						>
							<item.icon className={cn("h-4 w-4")} />
						</div>
					</CardContent>
				</Card>
			))}
		</div>
	);
}
