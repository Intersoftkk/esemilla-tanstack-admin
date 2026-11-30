// #/src/features/owners/components/owners-table-columns.tsx

import { type Column, createColumnHelper } from "@tanstack/react-table";

import { DataTableColumnHeader } from "#/components/datatable/data-table-column-header.tsx";
import { Badge } from "#/components/ui/badge";
import { Checkbox } from "#/components/ui/checkbox";
import { PlansTableRowActions } from "#/features/plans/components/plans-table-row-actions.tsx";
import type { plansTableFeatures } from "#/features/plans/config/plans.config.ts";
import type { PlanRecord } from "#/features/plans/types/plans.type.ts";
import { formatCurrency, titleCase } from "#/lib/format.ts";
import { cn } from "#/lib/utils";

type AnyColumn = Column<any, any, any>;

/** Relaxes the column type for the shared datatable helpers. */
const asAnyColumn = (column: unknown): AnyColumn => column as AnyColumn;

const columnHelper = createColumnHelper<
	typeof plansTableFeatures,
	PlanRecord
>();

/** Formats a nullable integer cell while preserving zero values. */
function formatCount(value?: number | null): string {
	if (value === null || value === undefined) return "—";
	return String(value);
}

/** Renders a compact badge indicating whether the plan is free. */
function FreeBadge({ isFree }: { isFree?: boolean | null }) {
	if (isFree === null || isFree === undefined) {
		return <span className="text-muted-foreground">—</span>;
	}

	const free = Boolean(isFree);

	return (
		<Badge
			variant="outline"
			className={cn(
				"border-transparent",
				free
					? "bg-sky-500/10 text-sky-700 dark:text-sky-400"
					: "bg-muted text-muted-foreground",
			)}
		>
			{free ? "Yes" : "No"}
		</Badge>
	);
}

/** Renders a compact, colour-coded active status badge. */
function ActiveBadge({ isActive }: { isActive?: boolean | null }) {
	if (isActive === null || isActive === undefined) {
		return <span className="text-muted-foreground">—</span>;
	}

	const active = Boolean(isActive);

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

export const columns = columnHelper.columns([
	columnHelper.display({
		id: "select",
		header: ({ table }) => (
			<Checkbox
				checked={
					table.getIsAllPageRowsSelected() ||
					(table.getIsSomePageRowsSelected() &&
						!table.getIsAllPageRowsSelected() &&
						"indeterminate")
				}
				onCheckedChange={(value) =>
					table.toggleAllPageRowsSelected(Boolean(value))
				}
				aria-label="Select all"
				className="translate-y-[2px]"
			/>
		),
		cell: ({ row }) => (
			<Checkbox
				checked={row.getIsSelected()}
				onCheckedChange={(value) => row.toggleSelected(Boolean(value))}
				aria-label="Select row"
				className="translate-y-[2px]"
			/>
		),
		enableSorting: false,
		enableHiding: false,
		meta: {
			className: cn(
				"sticky left-0 z-10 rounded-tl",
				"bg-background transition-colors duration-200 group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted",
			),
		},
	}),

	columnHelper.accessor("name", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Plan Name" />
		),
		cell: ({ row }) => (
			<div className="flex min-w-[240px] items-center gap-3">
				<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary ring-1 ring-inset ring-primary/10">
					{(row.original.name?.charAt(0) || "?").toUpperCase()}
				</div>
				<div
					className="max-w-xs truncate font-medium"
					title={row.original.name}
				>
					{row.original.name || "—"}
				</div>
			</div>
		),
		meta: {
			className: cn(
				"sticky left-6 z-10",
				"bg-background transition-colors duration-200 group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted",
			),
		},
	}),

	columnHelper.accessor("slug", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Slug" />
		),
		cell: ({ row }) =>
			row.original.slug ? (
				<code
					className="inline-block max-w-44 truncate rounded bg-muted px-1.5 py-0.5 font-mono text-xs text-muted-foreground"
					title={row.original.slug}
				>
					{row.original.slug}
				</code>
			) : (
				<span className="text-muted-foreground">—</span>
			),
	}),

	columnHelper.accessor("description", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Description" />
		),
		cell: ({ row }) => (
			<div
				className="max-w-xs truncate text-muted-foreground"
				title={row.original.description ?? ""}
			>
				{row.original.description || "—"}
			</div>
		),
	}),

	columnHelper.accessor("price", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Price" />
		),
		cell: ({ row }) => (
			<div className="font-medium tabular-nums">
				{formatCurrency(row.original.price, row.original.currency)}
			</div>
		),
	}),

	columnHelper.accessor("currency", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Currency" />
		),
		cell: ({ row }) => (
			<div className="font-mono text-xs text-muted-foreground uppercase">
				{row.original.currency || "—"}
			</div>
		),
	}),

	columnHelper.accessor("is_free", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Free" />
		),
		cell: ({ row }) => <FreeBadge isFree={row.original.is_free} />,
	}),

	columnHelper.accessor("is_active", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Active" />
		),
		cell: ({ row }) => <ActiveBadge isActive={row.original.is_active} />,
	}),

	columnHelper.accessor("billing_period", {
		header: ({ column }) => (
			<DataTableColumnHeader
				column={asAnyColumn(column)}
				title="Billing Period"
			/>
		),
		cell: ({ row }) => (
			<div className="text-muted-foreground">
				{row.original.billing_period
					? titleCase(String(row.original.billing_period))
					: "—"}
			</div>
		),
	}),

	columnHelper.accessor("billing_interval", {
		header: ({ column }) => (
			<DataTableColumnHeader
				column={asAnyColumn(column)}
				title="Billing Interval"
			/>
		),
		cell: ({ row }) => (
			<div className="text-muted-foreground tabular-nums">
				{formatCount(row.original.billing_interval)}
			</div>
		),
	}),

	columnHelper.accessor("trial_days", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Trial Days" />
		),
		cell: ({ row }) => (
			<div className="text-muted-foreground tabular-nums">
				{formatCount(row.original.trial_days)}
			</div>
		),
	}),

	columnHelper.accessor("grace_days", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Grace Days" />
		),
		cell: ({ row }) => (
			<div className="text-muted-foreground tabular-nums">
				{formatCount(row.original.grace_days)}
			</div>
		),
	}),

	columnHelper.accessor("sort_order", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Sort Order" />
		),
		cell: ({ row }) => (
			<div className="text-muted-foreground tabular-nums">
				{formatCount(row.original.sort_order)}
			</div>
		),
	}),

	columnHelper.display({
		id: "actions",
		cell: ({ row }) => <PlansTableRowActions row={row} />,
		enableSorting: false,
		enableHiding: false,
		meta: {
			className: cn(
				"sticky right-0 z-10",
				"bg-background transition-colors duration-200 group-hover/row:bg-muted group-data-[state=selected]/row:bg-muted",
			),
		},
	}),
]);
