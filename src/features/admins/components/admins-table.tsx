// #/features/admins/components/admins-table.tsx

import {
	type Column,
	type ColumnVisibilityState,
	type PaginationState,
	type SortingState,
	type Table as TableInstance,
	useTable,
} from "@tanstack/react-table";
import { AlertCircle, Plus, UserCog } from "lucide-react";
import { useState } from "react";

import { DataTablePagination } from "#/components/datatable/data-table-pagination.tsx";
import { DataTablePaginationSkeleton } from "#/components/datatable/data-table-pagination-skeleton.tsx";
import DataTableSkeleton from "#/components/datatable/data-table-skeleton.tsx";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Empty,
	EmptyContent,
	EmptyDescription,
	EmptyHeader,
	EmptyMedia,
	EmptyTitle,
} from "#/components/ui/empty.tsx";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import { AdminsBulkActions } from "#/features/admins/components/admins-bulk-actions.tsx";
import { AdminsStats } from "#/features/admins/components/admins-stats.tsx";
import { columns } from "#/features/admins/components/admins-table-columns.tsx";
import { AdminsTableToolbar } from "#/features/admins/components/admins-table-toolbar.tsx";
import { adminsTableFeatures } from "#/features/admins/config/admins.config.ts";
import { useAdmins } from "#/features/admins/context/admins-context.tsx";
import { useAdminsPaginateQuery } from "#/features/admins/queries/admin.queries.ts";
import {
	EMPTY_ADMIN_FILTERS,
	hasActiveAdminFilters,
	type AdminFilters,
	type AdminSearch,
} from "#/features/admins/schema/admins-search.schema.ts";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import { downloadAdminsCsv } from "#/features/admins/utils/admins.utils.ts";
import { useDebounce } from "#/hooks/use-debounce";
import type { NavigateFn } from "#/hooks/use-table-url-state";
import { parseAsSpatieSort } from "#/lib/nuqs-parsers";

interface Props {
	search: AdminSearch;
	navigate: NavigateFn;
}

const EMPTY_DATA: AdminRecord[] = [];

/** Converts Spatie-style sort strings into table sorting state. */
function sortToState(sort: string[]): SortingState {
	const value = Array.isArray(sort) ? sort.join(",") : "";
	return value ? (parseAsSpatieSort.parse(value) ?? []) : [];
}

/** Converts table sorting state back into search params. */
function stateToSort(state: SortingState): string[] {
	const value = parseAsSpatieSort.serialize(state);
	return value ? [value] : [];
}

/** Server-driven admins table with URL-synced state and summary actions. */
export function AdminsTable({ search, navigate }: Props) {
	const { setOpen, setCurrentRow } = useAdmins();
	const [rowSelection, setRowSelection] = useState({});
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>({});

	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: Math.max(0, (search.pageIndex ?? 1) - 1),
		pageSize: search.pageSize ?? 10,
	});

	const [sorting, setSorting] = useState<SortingState>(
		sortToState(search.sort ?? []),
	);

	const [filters, setFilters] = useState<AdminFilters>({
		...EMPTY_ADMIN_FILTERS,
		search: search.search ?? "",
		status: search.status ?? [],
		roles: search.roles ?? [],
	});

	const debouncedFilters = useDebounce(filters, 500);

	const {
		data: tableData,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
	} = useAdminsPaginateQuery({
		sorting,
		filters: debouncedFilters,
		pagination,
	});

	const admins = tableData?.data ?? EMPTY_DATA;

	const syncSearch = (patch: Partial<AdminSearch>) =>
		navigate({
			search: (prev) => ({ ...prev, ...patch }),
		});

	const onChangeFilters = (patch: Partial<AdminFilters>) => {
		const next = { ...filters, ...patch };
		setFilters(next);
		setPagination((current) => ({ ...current, pageIndex: 0 }));
		syncSearch({ ...next, pageIndex: 1 });
	};

	const onPaginationChange = (next: PaginationState) => {
		setPagination(next);
		syncSearch({
			pageIndex: next.pageIndex + 1,
			pageSize: next.pageSize,
		});
	};

	const onSortingChange = (next: SortingState) => {
		setSorting(next);
		syncSearch({ sort: stateToSort(next) });
	};

	const table = useTable({
		features: adminsTableFeatures,
		columns,
		data: admins,
		state: { sorting, columnVisibility, rowSelection, pagination },
		onSortingChange: (updater) => {
			const next = typeof updater === "function" ? updater(sorting) : updater;
			onSortingChange(next);
		},
		onPaginationChange: (updater) => {
			const next =
				typeof updater === "function" ? updater(pagination) : updater;
			onPaginationChange(next);
		},
		onRowSelectionChange: setRowSelection,
		onColumnVisibilityChange: setColumnVisibility,
		manualSorting: true,
		manualPagination: true,
		enableMultiSort: true,
		sortDescFirst: true,
		pageCount:
			tableData?.last_page ??
			Math.ceil((tableData?.total ?? 0) / (tableData?.per_page || 1)),
		rowCount: tableData?.total ?? 0,
	});

	const activeFilters = hasActiveAdminFilters(filters);

	return (
		<div className="space-y-4">
			<AdminsStats
				admins={admins}
				total={tableData?.total ?? 0}
				isLoading={isLoading}
			/>

			<AdminsTableToolbar
				table={table}
				filters={filters}
				onChangeFilters={onChangeFilters}
				isFetching={isFetching}
				onRefresh={() => void refetch()}
				onExport={() => downloadAdminsCsv(admins)}
				canExport={admins.length > 0}
			/>

			{isError ? (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Could not load admins</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center gap-3">
						<span>
							{error instanceof Error
								? error.message
								: "Please try again in a moment."}
						</span>
						<Button variant="outline" size="sm" onClick={() => void refetch()}>
							Try again
						</Button>
					</AlertDescription>
				</Alert>
			) : isLoading ? (
				<DataTableSkeleton
					columns={table.getAllColumns() as unknown as Array<Column<any, any>>}
					rowCount={pagination.pageSize}
				/>
			) : admins.length === 0 ? (
				<Empty className="rounded-2xl border border-dashed bg-linear-to-b from-muted/25 to-background py-14">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<UserCog />
						</EmptyMedia>
						<EmptyTitle>No admins found</EmptyTitle>
						<EmptyDescription>
							{activeFilters
								? "Try adjusting your search or filters."
								: "Create an admin to grant console access."}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						{activeFilters ? (
							<Button
								variant="outline"
								size="sm"
								onClick={() => onChangeFilters(EMPTY_ADMIN_FILTERS)}
							>
								Clear filters
							</Button>
						) : (
							<PermissionGuard
								permissions={[PLATFORM_PERMISSIONS.PlatformAdminCreate]}
							>
								<Button size="sm" onClick={() => setOpen("add")}>
									<Plus className="mr-1.5 h-3.5 w-3.5" />
									Create admin
								</Button>
							</PermissionGuard>
						)}
					</EmptyContent>
				</Empty>
			) : (
				<div className="overflow-hidden rounded-xl border bg-card shadow-xs">
					<Table>
						<TableHeader className="[&_th]:h-11 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-muted-foreground [&_th]:uppercase">
							{table.getHeaderGroups().map((headerGroup) => (
								<TableRow key={headerGroup.id} className="group/row">
									{headerGroup.headers.map((header) => (
										<TableHead
											key={header.id}
											colSpan={header.colSpan}
											className={header.column.columnDef.meta?.className ?? ""}
										>
											{header.isPlaceholder ? null : (
												<table.FlexRender header={header} />
											)}
										</TableHead>
									))}
								</TableRow>
							))}
						</TableHeader>

						<TableBody>
							{table.getRowModel().rows.map((row) => (
								<TableRow
									key={row.id}
									data-state={row.getIsSelected() && "selected"}
									className="group/row cursor-pointer"
									onClick={(event) => {
										const target = event.target as HTMLElement | null;
										if (
											target?.closest(
												'button, a, input, [role="checkbox"], [role="menuitem"], [data-slot="checkbox"], [data-slot="dropdown-menu-content"]',
											)
										) {
											return;
										}
										setCurrentRow(row.original);
										setOpen("view");
									}}
								>
									{row.getAllCells().map((cell) => (
										<TableCell
											key={cell.id}
											className={cell.column.columnDef.meta?.className ?? ""}
											onClick={
												cell.column.id === "select" ||
												cell.column.id === "actions"
													? (event) => event.stopPropagation()
													: undefined
											}
										>
											<table.FlexRender cell={cell} />
										</TableCell>
									))}
								</TableRow>
							))}
						</TableBody>
					</Table>
				</div>
			)}

			{isLoading ? (
				<DataTablePaginationSkeleton />
			) : !isError && admins.length > 0 ? (
				<DataTablePagination
					table={table as unknown as TableInstance<any, any>}
				/>
			) : null}

			<AdminsBulkActions table={table} />
		</div>
	);
}
