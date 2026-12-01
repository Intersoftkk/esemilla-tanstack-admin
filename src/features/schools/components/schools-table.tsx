import { Link } from "@tanstack/react-router";
import {
	createColumnHelper,
	type Column,
	type ColumnVisibilityState,
	type PaginationState,
	type SortingState,
	type Table as TableInstance,
	useTable,
} from "@tanstack/react-table";
import {
	AlertCircle,
	ExternalLink,
	Eye,
	Plus,
	RefreshCw,
	Search,
	Trash2,
} from "lucide-react";
import { useState } from "react";

import { DataTableColumnHeader } from "#/components/datatable/data-table-column-header.tsx";
import { DataTablePagination } from "#/components/datatable/data-table-pagination.tsx";
import { DataTablePaginationSkeleton } from "#/components/datatable/data-table-pagination-skeleton.tsx";
import DataTableSkeleton from "#/components/datatable/data-table-skeleton.tsx";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert.tsx";
import { Badge } from "#/components/ui/badge.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "#/components/ui/select.tsx";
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
import { SchoolStatusBadge } from "#/features/schools/components/school-status-badge.tsx";
import { SchoolsStats } from "#/features/schools/components/schools-stats.tsx";
import { getSchoolTypeMeta } from "#/features/schools/config/school.config.ts";
import { schoolsTableFeatures } from "#/features/schools/config/schools.config.ts";
import { usePaginatedSchoolsQuery } from "#/features/schools/queries/school.queries.ts";
import type { SchoolsSearch } from "#/features/schools/schema/schools-search.schema.ts";
import type { School } from "#/features/schools/types/schools.type.ts";
import {
	formatCompactNumber,
	formatSchoolDate,
	portalHost,
	portalUrl,
	schoolsToCsv,
	downloadCsv,
} from "#/features/schools/utils/school.utils.ts";
import { useDebounce } from "#/hooks/use-debounce";
import { parseAsSpatieSort } from "#/lib/nuqs-parsers";

interface Props {
	searchState: SchoolsSearch;
	onSearchChange: (patch: Partial<SchoolsSearch>) => void;
	onDelete: (school: School) => void;
}

const EMPTY_SCHOOLS: School[] = [];
const columnHelper = createColumnHelper<typeof schoolsTableFeatures, School>();

function sortToState(sort: string[] | undefined): SortingState {
	const value = sort?.join(",") ?? "";
	if (!value) return [{ id: "created_at", desc: true }];
	return parseAsSpatieSort.parse(value) ?? [];
}
function stateToSort(state: SortingState): string[] {
	const value = parseAsSpatieSort.serialize(state);
	return value ? [value] : [];
}

export function SchoolsTable({ searchState, onSearchChange, onDelete }: Props) {
	const [rowSelection, setRowSelection] = useState({});
	const [columnVisibility, setColumnVisibility] =
		useState<ColumnVisibilityState>({});
	const [pagination, setPagination] = useState<PaginationState>({
		pageIndex: Math.max(0, searchState.pageIndex - 1),
		pageSize: searchState.pageSize,
	});
	const [sorting, setSorting] = useState<SortingState>(
		sortToState(searchState.sort),
	);
	const [filters, setFilters] = useState({
		search: searchState.search,
		status: searchState.status,
	});
	const debouncedFilters = useDebounce(filters, 400);

	const query = usePaginatedSchoolsQuery({
		sorting,
		filters: debouncedFilters,
		pagination,
	});
	const pageData = query.data;
	const schools = pageData?.data ?? EMPTY_SCHOOLS;

	const changeFilters = (patch: Partial<typeof filters>) => {
		const next = { ...filters, ...patch };
		setFilters(next);
		setPagination((current) => ({ ...current, pageIndex: 0 }));
		onSearchChange({ ...next, pageIndex: 1 });
	};
	const changePagination = (next: PaginationState) => {
		setPagination(next);
		onSearchChange({ pageIndex: next.pageIndex + 1, pageSize: next.pageSize });
	};
	const changeSorting = (next: SortingState) => {
		setSorting(next);
		onSearchChange({ sort: stateToSort(next) });
	};

	const columns = columnHelper.columns([
		columnHelper.accessor("name", {
			header: ({ column }) => (
				<DataTableColumnHeader
					column={column as unknown as Column<any, any>}
					title="School"
				/>
			),
			cell: ({ row }) => {
				const school = row.original;
				const typeMeta = getSchoolTypeMeta(school.type);
				return (
					<div className="min-w-48">
						<Link
							to="/schools/$schoolId"
							params={{ schoolId: school.id }}
							className="font-semibold text-foreground hover:text-primary hover:underline"
						>
							{school.name}
						</Link>
						<div className="text-[11px] text-muted-foreground">
							{typeMeta.label} ·{" "}
							{school.address.city || school.address.country || "—"}
						</div>
					</div>
				);
			},
		}),
		columnHelper.accessor("subdomain", {
			header: "Portal",
			cell: ({ row }) => {
				const host = portalHost(row.original);
				const url = portalUrl(row.original);
				return host && url ? (
					<a
						href={url}
						target="_blank"
						rel="noreferrer"
						className="inline-flex items-center gap-1 text-primary hover:underline"
					>
						{host}
						<ExternalLink className="h-3 w-3" />
					</a>
				) : (
					<span className="text-muted-foreground">—</span>
				);
			},
			enableSorting: false,
		}),
		columnHelper.accessor((school) => school.plan?.name ?? "", {
			id: "plan",
			header: "Plan",
			enableSorting: false,
			cell: ({ row }) => (
				<Badge variant="secondary" className="text-[11px]">
					{row.original.plan?.name ?? "—"}
				</Badge>
			),
		}),
		columnHelper.accessor("status", {
			header: ({ column }) => (
				<DataTableColumnHeader
					column={column as unknown as Column<any, any>}
					title="Status"
				/>
			),
			cell: ({ row }) => <SchoolStatusBadge status={row.original.status} />,
		}),
		columnHelper.accessor((school) => school.usage.students, {
			id: "students",
			header: ({ column }) => (
				<DataTableColumnHeader
					column={column as unknown as Column<any, any>}
					title="Students"
				/>
			),
			cell: ({ row }) => (
				<div className="text-right tabular-nums">
					{formatCompactNumber(row.original.usage.students)}
				</div>
			),
		}),
		columnHelper.accessor("createdAt", {
			id: "created_at",
			header: ({ column }) => (
				<DataTableColumnHeader
					column={column as unknown as Column<any, any>}
					title="Created"
				/>
			),
			cell: ({ row }) => (
				<span className="text-muted-foreground">
					{formatSchoolDate(row.original.createdAt)}
				</span>
			),
		}),
		columnHelper.display({
			id: "actions",
			header: () => <div className="text-right">Actions</div>,
			enableSorting: false,
			enableHiding: false,
			cell: ({ row }) => (
				<div className="inline-flex items-center gap-1">
					<Button asChild variant="ghost" size="icon-sm" title="View details">
						<Link
							to="/schools/$schoolId"
							params={{ schoolId: row.original.id }}
						>
							<Eye className="h-3.5 w-3.5" />
						</Link>
					</Button>
					<Button
						type="button"
						variant="ghost"
						size="icon-sm"
						onClick={() => onDelete(row.original)}
						title="Delete school"
						className="text-muted-foreground hover:text-destructive"
					>
						<Trash2 className="h-3.5 w-3.5" />
					</Button>
				</div>
			),
		}),
	]);

	const table = useTable({
		features: schoolsTableFeatures,
		columns,
		data: schools,
		state: { sorting, columnVisibility, rowSelection, pagination },
		onSortingChange: (updater) =>
			changeSorting(typeof updater === "function" ? updater(sorting) : updater),
		onPaginationChange: (updater) =>
			changePagination(
				typeof updater === "function" ? updater(pagination) : updater,
			),
		onRowSelectionChange: setRowSelection,
		onColumnVisibilityChange: setColumnVisibility,
		manualSorting: true,
		manualPagination: true,
		enableMultiSort: true,
		sortDescFirst: true,
		pageCount:
			pageData?.last_page ??
			Math.ceil((pageData?.total ?? 0) / (pageData?.per_page || 1)),
		rowCount: pageData?.total ?? 0,
	});

	const filtersActive = Boolean(
		filters.search.trim() || filters.status !== "all",
	);
	const total = pageData?.total ?? 0;

	return (
		<div className="space-y-4">
			<SchoolsStats
				schools={schools}
				total={total}
				isLoading={query.isLoading}
			/>
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="flex flex-1 flex-wrap items-center gap-2">
					<div className="relative w-full sm:w-64">
						<Search className="absolute top-1/2 left-3 h-4 w-4 text-muted-foreground" />
						<Input
							className="h-9 pl-9"
							value={filters.search}
							placeholder="Search schools…"
							onChange={(event) =>
								changeFilters({ search: event.target.value })
							}
						/>
					</div>
					<Select
						value={filters.status}
						onValueChange={(status) =>
							changeFilters({ status: status as typeof filters.status })
						}
					>
						<SelectTrigger className="h-9 w-44">
							<SelectValue placeholder="Filter status" />
						</SelectTrigger>
						<SelectContent>
							<SelectItem value="all">All statuses</SelectItem>
							<SelectItem value="active">Active</SelectItem>
							<SelectItem value="pending">Pending review</SelectItem>
							<SelectItem value="suspended">Suspended</SelectItem>
							<SelectItem value="archived">Archived</SelectItem>
						</SelectContent>
					</Select>
					{filtersActive && (
						<Button
							variant="ghost"
							size="sm"
							onClick={() => changeFilters({ search: "", status: "all" })}
						>
							Clear filters
						</Button>
					)}
				</div>
				<div className="flex flex-wrap items-center gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => void query.refetch()}
						disabled={query.isFetching}
					>
						<RefreshCw
							className={`mr-1.5 h-3.5 w-3.5 ${query.isFetching ? "animate-spin" : ""}`}
						/>
						Refresh
					</Button>
					<Button
						variant="outline"
						size="sm"
						disabled={!schools.length}
						onClick={() =>
							downloadCsv(
								`schools-${new Date().toISOString().slice(0, 10)}.csv`,
								schoolsToCsv(schools),
							)
						}
					>
						Export CSV
					</Button>
				</div>
			</div>
			{query.isError ? (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Unable to load schools</AlertTitle>
					<AlertDescription className="flex flex-wrap items-center gap-3">
						<span>
							{query.error instanceof Error
								? query.error.message
								: "Could not retrieve school workspaces."}
						</span>
						<Button
							variant="outline"
							size="sm"
							onClick={() => void query.refetch()}
						>
							Try again
						</Button>
					</AlertDescription>
				</Alert>
			) : query.isLoading ? (
				<DataTableSkeleton
					columns={table.getAllColumns() as unknown as Array<Column<any, any>>}
					rowCount={pagination.pageSize}
				/>
			) : schools.length === 0 ? (
				<Empty className="rounded-2xl border border-dashed bg-linear-to-b from-muted/25 to-background py-14">
					<EmptyHeader>
						<EmptyMedia variant="icon">
							<Search />
						</EmptyMedia>
						<EmptyTitle>No schools found</EmptyTitle>
						<EmptyDescription>
							{filtersActive
								? "Try adjusting the search or status filter."
								: "Onboard your first school to get started."}
						</EmptyDescription>
					</EmptyHeader>
					<EmptyContent>
						{filtersActive ? (
							<Button
								variant="outline"
								size="sm"
								onClick={() => changeFilters({ search: "", status: "all" })}
							>
								Clear filters
							</Button>
						) : (
							<Button asChild size="sm">
								<Link to="/schools/new">
									<Plus className="mr-1.5 h-3.5 w-3.5" />
									Onboard school
								</Link>
							</Button>
						)}
					</EmptyContent>
				</Empty>
			) : (
				<div className="overflow-hidden rounded-xl border bg-card shadow-xs">
					<Table>
						<TableHeader className="[&_th]:h-11 [&_th]:text-[11px] [&_th]:font-semibold [&_th]:tracking-wider [&_th]:text-muted-foreground [&_th]:uppercase">
							{table.getHeaderGroups().map((group) => (
								<TableRow key={group.id}>
									{group.headers.map((header) => (
										<TableHead
											key={header.id}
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
								<TableRow key={row.id}>
									{row.getAllCells().map((cell) => (
										<TableCell
											key={cell.id}
											className={cell.column.columnDef.meta?.className ?? ""}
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
			{query.isLoading ? (
				<DataTablePaginationSkeleton />
			) : !query.isError && schools.length > 0 ? (
				<DataTablePagination
					table={table as unknown as TableInstance<any, any>}
				/>
			) : null}
		</div>
	);
}
