import { Link } from "@tanstack/react-router";
import { Building2, Plus } from "lucide-react";
import { useState } from "react";

import { ConfirmDialog } from "#/components/confirm-dialog.tsx";
import { PageHeader } from "#/components/page-header.tsx";
import { Button } from "#/components/ui/button.tsx";
import { SchoolsTable } from "#/features/schools/components/schools-table.tsx";
import { useDeleteSchoolMutation } from "#/features/schools/queries/school.queries.ts";
import type { SchoolsSearch } from "#/features/schools/schema/schools-search.schema.ts";
import type { School } from "#/features/schools/types/schools.type.ts";

export function SchoolsPage({
	searchState,
	onSearchChange,
}: {
	searchState: SchoolsSearch;
	onSearchChange: (patch: Partial<SchoolsSearch>) => void;
}) {
	const [deleteTarget, setDeleteTarget] = useState<School | null>(null);
	const deleteMutation = useDeleteSchoolMutation();

	return (
		<div className="space-y-6">
			<PageHeader
				title="Schools"
				description="Manage onboarded institutions, portal domains, plans, and lifecycle status."
				icon={Building2}
				iconBgClassName="bg-gradient-to-br from-primary/20 via-primary/10 to-primary/5 ring-1 ring-primary/15"
				actions={
					<Button asChild size="sm">
						<Link to="/schools/new">
							<Plus className="mr-1.5 h-3.5 w-3.5" />
							Onboard school
						</Link>
					</Button>
				}
			/>

			<SchoolsTable
				searchState={searchState}
				onSearchChange={onSearchChange}
				onDelete={setDeleteTarget}
			/>

			<ConfirmDialog
				open={Boolean(deleteTarget)}
				onOpenChange={(open) => {
					if (!open) setDeleteTarget(null);
				}}
				title="Delete school workspace?"
				desc={`"${deleteTarget?.name ?? ""}" and its portal configuration will be removed permanently.`}
				confirmText="Delete workspace"
				destructive
				isLoading={deleteMutation.isPending}
				handleConfirm={() => {
					if (!deleteTarget) return;
					deleteMutation.mutate(deleteTarget.id, {
						onSuccess: () => setDeleteTarget(null),
					});
				}}
			/>
		</div>
	);
}
