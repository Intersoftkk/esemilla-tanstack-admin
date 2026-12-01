// #/features/tenants/components/tenant-status-badge.tsx
import { Badge } from "#/components/ui/badge.tsx";
import type { TenantStatus } from "#/features/tenants/types/tenants.type.ts";
import { cn } from "#/lib/utils.ts";

const STATUS_META: Record<string, { label: string; className: string }> = {
	active: {
		label: "Active",
		className: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
	},
	pending: {
		label: "Pending",
		className: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	},
	suspended: {
		label: "Suspended",
		className: "bg-destructive/10 text-destructive",
	},
	archived: {
		label: "Archived",
		className: "bg-muted text-muted-foreground",
	},
};

export function TenantStatusBadge({ status }: { status: TenantStatus }) {
	const meta = STATUS_META[status] ?? {
		label: status || "Unknown",
		className: "bg-muted text-muted-foreground",
	};

	return (
		<Badge
			variant="outline"
			className={cn(
				"inline-flex items-center gap-1.5 font-medium",
				meta.className,
			)}
		>
			<span className="h-1.5 w-1.5 rounded-full bg-current" />
			{meta.label}
		</Badge>
	);
}
