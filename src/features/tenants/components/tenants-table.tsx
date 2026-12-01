import { useState } from "react";
import {
	AlertCircle,
	Building2,
	Download,
	Plus,
	RefreshCw,
	Search,
} from "lucide-react";
import { Button } from "#/components/ui/button.tsx";
import { Input } from "#/components/ui/input.tsx";
import { Badge } from "#/components/ui/badge.tsx";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config.ts";
import { PermissionGuard } from "#/features/auth/components/permission-guard.tsx";
import { useTenantsPaginateQuery } from "#/features/tenants/queries/tenant.queries.ts";
import { useTenants } from "#/features/tenants/context/tenants-context.tsx";
import { downloadTenantsCsv } from "#/features/tenants/utils/tenant.utils.ts";
import { TenantsStats } from "#/features/tenants/components/tenants-stats.tsx";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert.tsx";
import {
	Table,
	TableBody,
	TableCell,
	TableHead,
	TableHeader,
	TableRow,
} from "#/components/ui/table.tsx";

const statusClass: Record<string, string> = {
	active: "bg-emerald-500/10 text-emerald-700 dark:text-emerald-400",
	pending: "bg-amber-500/10 text-amber-700 dark:text-amber-400",
	suspended: "bg-destructive/10 text-destructive",
	archived: "bg-muted text-muted-foreground",
};

export function TenantsTable() {
	const { setOpen, setCurrentRow } = useTenants();
	const [search, setSearch] = useState("");
	const [page, setPage] = useState(1);
	const result = useTenantsPaginateQuery({
		page,
		perPage: 10,
		search: search || undefined,
	});
	const tenants: TenantRecord[] = result.data?.data ?? [];
	const total = result.data?.total ?? 0;
	return (
		<section className="space-y-4">
			<TenantsStats
				tenants={tenants}
				total={total}
				isLoading={result.isLoading}
			/>
			<div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
				<div className="relative w-full sm:max-w-sm">
					<Search className="absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
					<Input
						className="pl-9"
						value={search}
						placeholder="Search tenants…"
						onChange={(event) => {
							setSearch(event.target.value);
							setPage(1);
						}}
					/>
				</div>
				<div className="flex gap-2">
					<Button
						variant="outline"
						size="sm"
						onClick={() => void result.refetch()}
						disabled={result.isFetching}
					>
						<RefreshCw
							className={`mr-1.5 h-4 w-4 ${result.isFetching ? "animate-spin" : ""}`}
						/>
						Refresh
					</Button>
					<Button
						variant="outline"
						size="sm"
						disabled={!tenants.length}
						onClick={() => downloadTenantsCsv(tenants)}
					>
						<Download className="mr-1.5 h-4 w-4" />
						Export
					</Button>
					<PermissionGuard
						permissions={[PLATFORM_PERMISSIONS.PlatformTenantCreate]}
					>
						<Button
							size="sm"
							onClick={() => {
								setCurrentRow(null);
								setOpen("add");
							}}
						>
							<Plus className="mr-1.5 h-4 w-4" />
							Create tenant
						</Button>
					</PermissionGuard>
				</div>
			</div>
			{result.isError ? (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Could not load tenants</AlertTitle>
					<AlertDescription className="flex items-center gap-3">
						{result.error instanceof Error
							? result.error.message
							: "Please try again."}
						<Button
							variant="outline"
							size="sm"
							onClick={() => void result.refetch()}
						>
							Try again
						</Button>
					</AlertDescription>
				</Alert>
			) : (
				<div className="overflow-hidden rounded-xl border bg-card">
					<Table>
						<TableHeader>
							<TableRow>
								<TableHead>Tenant</TableHead>
								<TableHead>Slug</TableHead>
								<TableHead>Status</TableHead>
								<TableHead>Owner ID</TableHead>
								<TableHead>Created</TableHead>
								<TableHead className="text-right">Actions</TableHead>
							</TableRow>
						</TableHeader>
						<TableBody>
							{result.isLoading ? (
								<TableRow>
									<TableCell
										colSpan={6}
										className="h-24 text-center text-muted-foreground"
									>
										Loading tenants…
									</TableCell>
								</TableRow>
							) : tenants.length === 0 ? (
								<TableRow>
									<TableCell
										colSpan={6}
										className="h-24 text-center text-muted-foreground"
									>
										<Building2 className="mr-2 inline h-4 w-4" />
										No tenants found.
									</TableCell>
								</TableRow>
							) : (
								tenants.map((tenant) => (
									<TableRow
										key={tenant.id}
										className="cursor-pointer"
										onClick={() => {
											setCurrentRow(tenant);
											setOpen("view");
										}}
									>
										<TableCell className="font-medium">{tenant.name}</TableCell>
										<TableCell className="font-mono text-xs text-muted-foreground">
											{tenant.slug || "—"}
										</TableCell>
										<TableCell>
											<Badge
												variant="outline"
												className={`border-transparent capitalize ${statusClass[tenant.status] ?? "bg-muted text-muted-foreground"}`}
											>
												{tenant.status}
											</Badge>
										</TableCell>
										<TableCell className="text-muted-foreground">
											{tenant.ownerId || "—"}
										</TableCell>
										<TableCell className="text-muted-foreground">
											{tenant.createdAt
												? new Date(tenant.createdAt).toLocaleDateString()
												: "—"}
										</TableCell>
										<TableCell className="text-right">
											<PermissionGuard
												permissions={[PLATFORM_PERMISSIONS.PlatformTenantEdit]}
											>
												<Button
													variant="ghost"
													size="sm"
													onClick={(event) => {
														event.stopPropagation();
														setCurrentRow(tenant);
														setOpen("edit");
													}}
												>
													Edit
												</Button>
											</PermissionGuard>
											<PermissionGuard
												permissions={[
													PLATFORM_PERMISSIONS.PlatformTenantDelete,
												]}
											>
												<Button
													variant="ghost"
													size="sm"
													className="text-destructive"
													onClick={(event) => {
														event.stopPropagation();
														setCurrentRow(tenant);
														setOpen("delete");
													}}
												>
													Delete
												</Button>
											</PermissionGuard>
										</TableCell>
									</TableRow>
								))
							)}
						</TableBody>
					</Table>
				</div>
			)}
			<div className="flex items-center justify-between text-sm text-muted-foreground">
				<span>
					{total} tenant{total === 1 ? "" : "s"}
				</span>
				<div className="flex gap-2">
					<Button
						size="sm"
						variant="outline"
						disabled={page <= 1 || result.isFetching}
						onClick={() => setPage((value) => value - 1)}
					>
						Previous
					</Button>
					<span className="flex items-center px-2">
						Page {page}
						{result.data?.last_page ? ` of ${result.data.last_page}` : ""}
					</span>
					<Button
						size="sm"
						variant="outline"
						disabled={
							result.isFetching ||
							(result.data?.last_page
								? page >= result.data.last_page
								: tenants.length < 10)
						}
						onClick={() => setPage((value) => value + 1)}
					>
						Next
					</Button>
				</div>
			</div>
		</section>
	);
}
