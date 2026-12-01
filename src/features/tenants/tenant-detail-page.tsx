// #/features/tenants/tenant-detail-page.tsx
import { Link, useNavigate } from "@tanstack/react-router";
import { AlertCircle, ArrowLeft, Building2, RefreshCw } from "lucide-react";

import { PageHeader } from "#/components/page-header.tsx";
import { Alert, AlertDescription, AlertTitle } from "#/components/ui/alert.tsx";
import { Button } from "#/components/ui/button.tsx";
import { Skeleton } from "#/components/ui/skeleton.tsx";
import {
	Tabs,
	TabsContent,
	TabsList,
	TabsTrigger,
} from "#/components/ui/tabs.tsx";
import { TenantDetailDangerZone } from "#/features/tenants/components/tenant-detail-danger-zone.tsx";
import { TenantDetailOverview } from "#/features/tenants/components/tenant-detail-overview.tsx";
import { TenantDetailSettings } from "#/features/tenants/components/tenant-detail-settings.tsx";
import { TenantStatusBadge } from "#/features/tenants/components/tenant-status-badge.tsx";
import { useTenantQuery } from "#/features/tenants/queries/tenant.queries.ts";

export function TenantDetailPage({ tenantId }: { tenantId: string }) {
	const navigate = useNavigate();
	const tenantQuery = useTenantQuery(tenantId);
	const tenant = tenantQuery.data;

	return (
		<div className="space-y-6">
			<PageHeader
				title={tenant ? tenant.name : "Tenant details"}
				description={
					tenant
						? `${tenant.slug || tenant.id} · Tenant workspace`
						: "Manage workspace configuration, owner, and status."
				}
				icon={Building2}
				badge={tenant ? <TenantStatusBadge status={tenant.status} /> : null}
				actions={
					<div className="flex items-center gap-2">
						<Button asChild variant="outline" size="sm">
							<Link to="/tenants">
								<ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
								All tenants
							</Link>
						</Button>
						<Button
							variant="outline"
							size="sm"
							onClick={() => void tenantQuery.refetch()}
							disabled={tenantQuery.isFetching}
						>
							<RefreshCw
								className={`mr-1.5 h-3.5 w-3.5 ${tenantQuery.isFetching ? "animate-spin" : ""}`}
							/>
							Refresh
						</Button>
					</div>
				}
			/>

			{tenantQuery.isError && (
				<Alert variant="destructive">
					<AlertCircle className="h-4 w-4" />
					<AlertTitle>Unable to load tenant</AlertTitle>
					<AlertDescription>
						{tenantQuery.error instanceof Error
							? tenantQuery.error.message
							: "Could not retrieve tenant workspace details."}
					</AlertDescription>
				</Alert>
			)}

			{tenantQuery.isLoading || !tenant ? (
				<div className="space-y-4">
					<Skeleton className="h-10 w-80" />
					<Skeleton className="h-72 w-full" />
				</div>
			) : (
				<Tabs defaultValue="overview" className="space-y-4">
					<TabsList>
						<TabsTrigger value="overview">Overview</TabsTrigger>
						<TabsTrigger value="settings">Settings</TabsTrigger>
						<TabsTrigger value="danger">Lifecycle</TabsTrigger>
					</TabsList>

					<TabsContent value="overview">
						<TenantDetailOverview tenant={tenant} />
					</TabsContent>

					<TabsContent value="settings">
						<TenantDetailSettings tenant={tenant} />
					</TabsContent>

					<TabsContent value="danger">
						<TenantDetailDangerZone
							tenant={tenant}
							onDeleted={() => void navigate({ to: "/tenants" })}
						/>
					</TabsContent>
				</Tabs>
			)}
		</div>
	);
}
