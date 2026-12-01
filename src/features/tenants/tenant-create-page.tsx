// #/features/tenants/tenant-create-page.tsx
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, Building2 } from "lucide-react";

import { PageHeader } from "#/components/page-header.tsx";
import { Button } from "#/components/ui/button.tsx";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "#/components/ui/card.tsx";
import { TenantForm } from "#/features/tenants/components/tenant-form.tsx";
import { useCreateTenantMutation } from "#/features/tenants/queries/tenant.queries.ts";

export function TenantCreatePage() {
	const navigate = useNavigate();
	const create = useCreateTenantMutation();

	return (
		<div className="space-y-6">
			<PageHeader
				title="Create a tenant"
				description="Provision a new tenant workspace, choose its slug, and configure access."
				icon={Building2}
				actions={
					<Button asChild variant="outline" size="sm">
						<Link to="/tenants">
							<ArrowLeft className="mr-1.5 h-3.5 w-3.5" />
							Back to tenants
						</Link>
					</Button>
				}
			/>

			<Card className="max-w-2xl shadow-xs">
				<CardHeader>
					<CardTitle className="text-base">Workspace details</CardTitle>
					<CardDescription>
						The slug is optional — the server generates one when left empty.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<TenantForm
						submitLabel="Create tenant"
						busy={create.isPending}
						onSubmit={(payload) =>
							create.mutate(payload, {
								onSuccess: (tenant) => {
									if (tenant?.id) {
										void navigate({
											to: "/tenants/$tenantId",
											params: { tenantId: tenant.id },
										});
									} else {
										void navigate({ to: "/tenants" });
									}
								},
							})
						}
					/>
				</CardContent>
			</Card>
		</div>
	);
}
