// #/features/plans/components/dialogs/plans-view-dialog.tsx
import {
	CheckCircle2,
	Clock3,
	CreditCard,
	Edit,
	Eye,
	Hash,
	Repeat,
	Settings2,
	Sparkles,
} from "lucide-react";

import { Badge } from "#/components/ui/badge";
import { Button } from "#/components/ui/button";
import {
	Dialog,
	DialogClose,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogTitle,
} from "#/components/ui/dialog";
import { Skeleton } from "#/components/ui/skeleton";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config";
import { PermissionGuard } from "#/features/auth/components/permission-guard";
import { planStatusOptions } from "#/features/plans/data/plan.constant";
import { usePlanFeaturesQuery } from "#/features/plans/queries/plan.queries.ts";
import type { PlanRecord } from "#/features/plans/types/plans.type.ts";
import { formatCurrency, titleCase } from "#/lib/format.ts";
import { cn } from "#/lib/utils";

interface Props {
	currentRow: PlanRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onEdit?: () => void;
	onManageFeatures?: () => void;
}

/** Formats a nullable integer while preserving zero values. */
function formatCount(value?: number | null, suffix?: string): string {
	if (value === null || value === undefined) return "—";
	return suffix ? `${value} ${suffix}` : String(value);
}

/** Formats the billing interval and period for display. */
function formatBillingCycle(
	interval?: number | null,
	period?: string | null,
): string {
	if (!period) return "—";
	const cleanPeriod = titleCase(String(period));
	if (!interval || interval <= 1) return `Every ${cleanPeriod}`;
	return `Every ${interval} ${cleanPeriod}s`;
}

/** Renders the active / status badge for the plan header. */
function PlanStatusBadge({ plan }: { plan: PlanRecord }) {
	if (plan.is_active !== null && plan.is_active !== undefined) {
		const active = Boolean(plan.is_active);
		return (
			<Badge
				variant="outline"
				className={cn(
					"gap-1.5 border-transparent",
					active
						? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
						: "bg-muted text-muted-foreground",
				)}
			>
				<span className="h-1.5 w-1.5 rounded-full bg-current" />
				{active ? "Active" : "Inactive"}
			</Badge>
		);
	}

	if (!plan.status) return null;

	if (plan.status === "active") {
		return (
			<Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400">
				Active
			</Badge>
		);
	}

	const label =
		planStatusOptions.find((option) => option.value === plan.status)?.label ??
		plan.status;

	if (plan.status === "archived") {
		return <Badge variant="secondary">{label}</Badge>;
	}
	return <Badge variant="outline">{label}</Badge>;
}

/** Read-only dialog showing the full plan record and attached features. */
export function PlansViewDialog({
	currentRow,
	open,
	onOpenChange,
	onEdit,
	onManageFeatures,
}: Props) {
	const featuresQuery = usePlanFeaturesQuery(currentRow?.id, open);
	const features = featuresQuery.data ?? currentRow?.features ?? [];

	if (!currentRow) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-xl font-semibold">
						<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-inset ring-primary/15">
							<Eye className="h-4 w-4 text-primary" />
						</span>
						Plan Details
					</DialogTitle>
					<DialogDescription>
						View complete information and attached features for this plan.
					</DialogDescription>
				</DialogHeader>

				<div className="max-h-[70vh] space-y-4 overflow-y-auto py-1 pr-1">
					<div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/10 via-background to-background p-4">
						<div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
						<div className="relative flex flex-wrap items-start justify-between gap-3">
							<div className="min-w-0">
								<p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
									Plan name
								</p>
								<p className="mt-1 truncate text-lg font-semibold">
									{currentRow.name}
								</p>
								{currentRow.slug && (
									<code className="mt-1.5 inline-block rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground">
										{currentRow.slug}
									</code>
								)}
							</div>

							<div className="flex flex-wrap items-center gap-1.5">
								{currentRow.is_free && (
									<Badge
										variant="outline"
										className="border-transparent bg-sky-500/10 text-sky-700 dark:text-sky-400"
									>
										Free
									</Badge>
								)}
								<PlanStatusBadge plan={currentRow} />
							</div>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<CreditCard className="h-3 w-3" />
								Price
							</p>
							<p className="font-semibold tabular-nums">
								{currentRow.is_free
									? "Free"
									: formatCurrency(currentRow.price, currentRow.currency)}
							</p>
							{currentRow.currency && (
								<p className="mt-0.5 font-mono text-[11px] text-muted-foreground uppercase">
									{currentRow.currency}
								</p>
							)}
						</div>

						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Repeat className="h-3 w-3" />
								Billing cycle
							</p>
							<p className="font-medium">
								{formatBillingCycle(
									currentRow.billing_interval,
									currentRow.billing_period,
								)}
							</p>
						</div>

						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Clock3 className="h-3 w-3" />
								Trial / Grace
							</p>
							<p className="font-medium tabular-nums">
								{formatCount(currentRow.trial_days, "d")} /{" "}
								{formatCount(currentRow.grace_days, "d")}
							</p>
						</div>

						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Hash className="h-3 w-3" />
								Sort order
							</p>
							<p className="font-medium tabular-nums">
								{formatCount(currentRow.sort_order)}
							</p>
						</div>
					</div>

					{currentRow.description && (
						<div className="rounded-lg border p-3">
							<p className="mb-1 text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
								Description
							</p>
							<p className="text-sm leading-relaxed text-foreground">
								{currentRow.description}
							</p>
						</div>
					)}

					<div className="rounded-lg border p-3">
						<div className="mb-2.5 flex items-center justify-between gap-2">
							<div className="flex items-center gap-1.5">
								<Sparkles className="h-3.5 w-3.5 text-primary" />
								<p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
									Features
								</p>
								{!featuresQuery.isLoading && (
									<Badge
										variant="secondary"
										className="h-5 px-1.5 text-[10px] tabular-nums"
									>
										{features.length}
									</Badge>
								)}
							</div>

							{onManageFeatures && (
								<PermissionGuard
									permissions={[PLATFORM_PERMISSIONS.PlatformPlanEdit]}
								>
									<Button
										type="button"
										variant="ghost"
										size="sm"
										className="h-7 px-2 text-xs"
										onClick={onManageFeatures}
									>
										<Settings2 className="mr-1 h-3 w-3" />
										Manage
									</Button>
								</PermissionGuard>
							)}
						</div>

						{featuresQuery.isLoading && features.length === 0 ? (
							<div className="space-y-2">
								{[1, 2, 3].map((slot) => (
									<Skeleton
										key={`view-feature-skeleton-${slot}`}
										className="h-10 w-full rounded-md"
									/>
								))}
							</div>
						) : features.length > 0 ? (
							<ul className="max-h-52 divide-y overflow-y-auto rounded-md border bg-muted/10">
								{features.map((feature) => (
									<li
										key={feature.id}
										className="flex items-start gap-2.5 px-3 py-2"
									>
										<CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
										<div className="min-w-0 flex-1">
											<div className="flex flex-wrap items-center gap-2">
												<span className="text-sm font-medium text-foreground">
													{feature.name}
												</span>
												{feature.code && (
													<code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[11px] text-muted-foreground">
														{feature.code}
													</code>
												)}
											</div>
											{feature.description && (
												<p className="mt-0.5 text-xs text-muted-foreground">
													{feature.description}
												</p>
											)}
										</div>
									</li>
								))}
							</ul>
						) : (
							<p className="text-sm text-muted-foreground">
								No features attached to this plan.
							</p>
						)}
					</div>
				</div>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline" type="button">
							Close
						</Button>
					</DialogClose>

					{onEdit && (
						<PermissionGuard
							permissions={[PLATFORM_PERMISSIONS.PlatformPlanEdit]}
						>
							<Button type="button" onClick={onEdit}>
								<Edit className="mr-1.5 h-4 w-4" />
								Edit Plan
							</Button>
						</PermissionGuard>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
