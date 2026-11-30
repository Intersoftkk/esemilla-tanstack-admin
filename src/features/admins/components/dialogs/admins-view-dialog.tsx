// #/features/admins/components/dialogs/admins-view-dialog.tsx
import {
	CalendarDays,
	Clock,
	Edit,
	Eye,
	Mail,
	Shield,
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
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config";
import { PermissionGuard } from "#/features/auth/components/permission-guard";
import { adminStatusOptions } from "#/features/admins/data/admin.constant.ts";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import { formatDate, formatRelative } from "#/lib/format.ts";

interface Props {
	currentRow: AdminRecord | null;
	open: boolean;
	onOpenChange: (open: boolean) => void;
	onEdit?: () => void;
}

/** Renders the status badge for the admin header. */
function AdminStatusBadge({ admin }: { admin: AdminRecord }) {
	if (!admin.status) return null;

	const normalized = String(admin.status).toLowerCase();
	const label =
		adminStatusOptions.find((option) => option.value === normalized)?.label ??
		String(admin.status);

	if (normalized === "active") {
		return (
			<Badge className="bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/10 dark:text-emerald-400">
				{label}
			</Badge>
		);
	}

	if (normalized === "suspended") {
		return (
			<Badge
				variant="outline"
				className="border-transparent bg-amber-500/10 text-amber-700 dark:text-amber-400"
			>
				{label}
			</Badge>
		);
	}

	return <Badge variant="secondary">{label}</Badge>;
}

/** Read-only dialog showing the full admin record. */
export function AdminsViewDialog({
	currentRow,
	open,
	onOpenChange,
	onEdit,
}: Props) {
	if (!currentRow) return null;

	return (
		<Dialog open={open} onOpenChange={onOpenChange}>
			<DialogContent className="sm:max-w-xl">
				<DialogHeader>
					<DialogTitle className="flex items-center gap-2 text-xl font-semibold">
						<span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/10 ring-1 ring-inset ring-primary/15">
							<Eye className="h-4 w-4 text-primary" />
						</span>
						Admin Details
					</DialogTitle>
					<DialogDescription>
						View complete information for this admin account.
					</DialogDescription>
				</DialogHeader>

				<div className="max-h-[70vh] space-y-4 overflow-y-auto py-1 pr-1">
					<div className="relative overflow-hidden rounded-xl border bg-gradient-to-br from-primary/10 via-background to-background p-4">
						<div className="absolute -top-10 -right-10 h-28 w-28 rounded-full bg-primary/10 blur-2xl" />
						<div className="relative flex flex-wrap items-start justify-between gap-3">
							<div className="flex min-w-0 items-center gap-3">
								<div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-primary/10 text-base font-semibold text-primary ring-1 ring-inset ring-primary/10">
									{(currentRow.name?.charAt(0) || "?").toUpperCase()}
								</div>
								<div className="min-w-0">
									<p className="text-[11px] font-semibold tracking-[0.08em] text-muted-foreground uppercase">
										Admin name
									</p>
									<p className="mt-1 truncate text-lg font-semibold">
										{currentRow.name || "Unnamed admin"}
									</p>
									{currentRow.email && (
										<p className="mt-0.5 truncate text-xs text-muted-foreground">
											{currentRow.email}
										</p>
									)}
								</div>
							</div>

							<div className="flex flex-wrap items-center gap-1.5">
								<AdminStatusBadge admin={currentRow} />
							</div>
						</div>
					</div>

					<div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Mail className="h-3 w-3" />
								Email
							</p>
							<p
								className="truncate font-medium"
								title={currentRow.email ?? ""}
							>
								{currentRow.email || "—"}
							</p>
						</div>

						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<Clock className="h-3 w-3" />
								Last sign-in
							</p>
							<p className="font-medium">
								{currentRow.lastLoginAt
									? formatRelative(currentRow.lastLoginAt)
									: "Never"}
							</p>
						</div>

						<div className="rounded-lg border bg-muted/20 p-3">
							<p className="mb-1 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
								<CalendarDays className="h-3 w-3" />
								Created
							</p>
							<p className="font-medium">{formatDate(currentRow.createdAt)}</p>
						</div>
					</div>

					<div className="rounded-lg border bg-muted/20 p-3">
						<p className="mb-2 flex items-center gap-1.5 text-[11px] font-medium text-muted-foreground">
							<Shield className="h-3 w-3" />
							Roles
						</p>
						{(currentRow.roles ?? []).length === 0 ? (
							<p className="text-sm text-muted-foreground">
								No roles assigned.
							</p>
						) : (
							<div className="flex flex-wrap gap-1.5">
								{(currentRow.roles ?? []).map((role) => (
									<Badge key={role} variant="secondary" className="capitalize">
										{role}
									</Badge>
								))}
							</div>
						)}
					</div>

					{currentRow.lastLoginAt && (
						<p className="text-xs text-muted-foreground">
							Last signed in on {formatDate(currentRow.lastLoginAt)}.
						</p>
					)}
				</div>

				<DialogFooter className="gap-y-2">
					<DialogClose asChild>
						<Button variant="outline" type="button">
							Close
						</Button>
					</DialogClose>

					{onEdit && (
						<PermissionGuard
							permissions={[PLATFORM_PERMISSIONS.PlatformAdminEdit]}
						>
							<Button type="button" onClick={onEdit}>
								<Edit className="mr-1.5 h-4 w-4" />
								Edit Admin
							</Button>
						</PermissionGuard>
					)}
				</DialogFooter>
			</DialogContent>
		</Dialog>
	);
}
