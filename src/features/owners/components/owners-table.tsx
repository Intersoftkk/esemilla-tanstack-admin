// #/features/owners/components/owners-table.tsx

import {
	type Column,
	type ColumnVisibilityState,
	type PaginationState,
	type SortingState,
	type Table as TableInstance,
	useTable,
} from "@tanstack/react-table";
import { AlertCircle, Crown, Plus } from "lucide-react";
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
import { OwnersBulkActions } from "#/features/owners/components/owners-bulk-actions.tsx";
import { OwnersStats } from "#/features/owners/components/owners-stats.tsx";
import { columns } from "#/features/owners/components/owners-table-columns.tsx";
import { OwnersTableToolbar } from "#/features/owners/components/owners-table-toolbar.tsx";
import { ownersTableFeatures } from "#/features/owners/config/owners.config.ts";
import { useOwners } from "#/features/owners/context/owners-context.tsx";
import { useOwnersPaginateQuery } from "#/features/owners/queries/owner.queries.ts";
import {
	EMPTY_OWNER_FILTERS,
	hasActiveOwnerFilters,
	type OwnerFilters,
	type OwnerSearch,
} from "#/features/owners/schema/owners-search.schema.ts";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";
import { downloadOwnersCsv } from "#/features/owners/utils/owners.utils.ts";
import { useDebounce } from "#/hooks/use-debounce";
import type { NavigateFn } from "#/hooks/use-table-url-state";
import { parseAsSpatieSort } from "#/lib/nuqs-parsers";

interface Props {
	search: OwnerSearch;
	navigate: NavigateFn;
}

const EMPTY_DATA: OwnerRecord[] = [];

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

/** Server-driven owners table with URL-synced state and summary actions. */
export function OwnersTable({ search, navigate }: Props) {
	const { setOpen, setCurrentRow } = useOwners();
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

	const [filters, setFilters] = useState<OwnerFilters>({
		...EMPTY_OWNER_FILTERS,
		search: search.search ?? "",
		status: search.status ?? [],
	});

	const debouncedFilters = useDebounce(filters, 500);

	const {
		data: tableData,
		isLoading,
		isFetching,
		isError,
		error,
		refetch,
	} = useOwnersPaginateQuery({
		sorting,
		filters: debouncedFilters,
		pagination,
	});

	const owners = tableData?.data ?? EMPTY_DATA;

	const syncSearch = (patch: Partial<OwnerSearch>) =>
		navigate({
			search: (prev) => ({ ...prev, ...patch }),
		});

	const onChangeFilters = (patch: Partial<OwnerFilters>) => {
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
		features: ownersTableFeatures,
		columns,
		data: owners,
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

	const activeFilters = hasActiveOwnerFilters(filters);

	return (
		<div className="space-y-4">
			<OwnersStats
				owners={owners}
				total={tableData?.total ?? 0}
				isLoading={isLoading}
			/>

			<OwnersTableToolbar
				table={table}
				filters={filters}
				onChangeFilters={onChangeFilters}
				isFetching={isFetching}
				onRefresh={() => void refetch()}
				onExport={() => downloadOwnersCsv(owners)}
				canExport={owners.length > 0}
			/>

			{isError ? (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Could not load owners</AlertTitle>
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
			) : owners.length === 0 ? (
				<Empty className="rounded-2xl border border-dashed bg-linear-to-b from-muted/25 to-background py-14">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Crown />
						</EmptyMedia>
						<EmptyTitle>No owners found</EmptyTitle>
						<EmptyDescription>
							{activeFilters
								? "Try adjusting your search or filters."
								: "Create an owner to start tracking tenants."}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						{activeFilters ? (
							<Button
								variant="outline"
								size="sm"
								onClick={() => onChangeFilters(EMPTY_OWNER_FILTERS)}
							>
								Clear filters
							</Button>
						) : (
							<PermissionGuard
								permissions={[PLATFORM_PERMISSIONS.PlatformOwnerCreate]}
							>
								<Button size="sm" onClick={() => setOpen("add")}>
									<Plus className="mr-1.5 h-3.5 w-3.5" />
									Create owner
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
			) : !isError && owners.length > 0 ? (
				<DataTablePagination
					table={table as unknown as TableInstance<any, any>}
				/>
			) : null}

			<OwnersBulkActions table={table} />
		</div>
	);
}
