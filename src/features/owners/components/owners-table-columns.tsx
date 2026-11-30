// #/features/owners/components/owners-table-columns.tsx

import { type Column, createColumnHelper } from "@tanstack/react-table";

import { DataTableColumnHeader } from "#/components/datatable/data-table-column-header.tsx";
import { Badge } from "#/components/ui/badge";
import { Checkbox } from "#/components/ui/checkbox";
import { OwnersTableRowActions } from "#/features/owners/components/owners-table-row-actions.tsx";
import type { ownersTableFeatures } from "#/features/owners/config/owners.config.ts";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";
import { formatDate, formatNumber } from "#/lib/format.ts";
import { cn } from "#/lib/utils";

type AnyColumn = Column<any, any, any>;

/** Relaxes the column type for the shared datatable helpers. */
const asAnyColumn = (column: unknown): AnyColumn => column as AnyColumn;

const columnHelper = createColumnHelper<
	typeof ownersTableFeatures,
	OwnerRecord
>();

/** Renders a compact, colour-coded status badge for an owner. */
function StatusBadge({ status }: { status?: string | null }) {
	if (!status) {
		return <span className="text-muted-foreground">—</span>;
	}

	const normalized = String(status).toLowerCase();

	return (
		<Badge
			variant="outline"
			className={cn(
				"gap-1.5 border-transparent capitalize",
				normalized === "active"
					? "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400"
					: normalized === "suspended"
						? "bg-amber-500/10 text-amber-700 dark:text-amber-400"
						: "bg-muted text-muted-foreground",
			)}
		>
			<span className="h-1.5 w-1.5 rounded-full bg-current" />
			{status}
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
			<DataTableColumnHeader column={asAnyColumn(column)} title="Owner" />
		),
		cell: ({ row }) => (
			<div className="flex min-w-[240px] items-center gap-3">
				<div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-xs font-semibold text-primary ring-1 ring-inset ring-primary/10">
					{(row.original.name?.charAt(0) || "?").toUpperCase()}
				</div>
				<div className="min-w-0">
					<div
						className="max-w-xs truncate font-medium"
						title={row.original.name ?? ""}
					>
						{row.original.name || "Unnamed owner"}
					</div>
					<div
						className="max-w-xs truncate text-[11px] text-muted-foreground"
						title={row.original.email ?? row.original.phone ?? ""}
					>
						{row.original.email ?? row.original.phone ?? "—"}
					</div>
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

	columnHelper.accessor("phone", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Phone" />
		),
		cell: ({ row }) => (
			<div className="whitespace-nowrap text-muted-foreground">
				{row.original.phone || "—"}
			</div>
		),
	}),

	columnHelper.accessor("tenantsCount", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Tenants" />
		),
		cell: ({ row }) => (
			<div className="font-medium tabular-nums">
				{formatNumber(row.original.tenantsCount ?? 0)}
			</div>
		),
	}),

	columnHelper.accessor("status", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Status" />
		),
		cell: ({ row }) => <StatusBadge status={row.original.status} />,
	}),

	columnHelper.accessor("createdAt", {
		header: ({ column }) => (
			<DataTableColumnHeader column={asAnyColumn(column)} title="Created" />
		),
		cell: ({ row }) => (
			<div className="whitespace-nowrap text-xs text-muted-foreground">
				{formatDate(row.original.createdAt)}
			</div>
		),
	}),

	columnHelper.display({
		id: "actions",
		cell: ({ row }) => <OwnersTableRowActions row={row} />,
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
