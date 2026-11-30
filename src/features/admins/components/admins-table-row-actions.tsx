// #/features/admins/components/admins-table-row-actions.tsx

import type { Row } from "@tanstack/react-table";
import { Edit, EllipsisVertical, Eye, Trash2 } from "lucide-react";

import { Button } from "#/components/ui/button";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuItem,
	DropdownMenuShortcut,
	DropdownMenuTrigger,
} from "#/components/ui/dropdown-menu";
import { PLATFORM_PERMISSIONS } from "#/config/permissions.config";
import { PermissionGuard } from "#/features/auth/components/permission-guard";
import type { adminsTableFeatures } from "#/features/admins/config/admins.config.ts";
import { useAdmins } from "#/features/admins/context/admins-context.tsx";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";

interface AdminsTableRowActionsProps {
	row: Row<typeof adminsTableFeatures, AdminRecord>;
}

/** Row action menu with view, edit and delete permissions. */
export function AdminsTableRowActions({ row }: AdminsTableRowActionsProps) {
	const { setOpen, setCurrentRow } = useAdmins();

	return (
		<DropdownMenu modal={false}>
			<DropdownMenuTrigger asChild>
				<Button
					variant="ghost"
					className="flex w-8 p-0 data-[state=open]:bg-muted"
				>
					<EllipsisVertical className="h-4 w-4" />
					<span className="sr-only">Open menu</span>
				</Button>
			</DropdownMenuTrigger>

			<DropdownMenuContent align="end" className="w-44">
				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformAdminView]}>
					<DropdownMenuItem
						className="w-full cursor-pointer"
						onClick={() => {
							setCurrentRow(row.original);
							setOpen("view");
						}}
					>
						View
						<DropdownMenuShortcut>
							<Eye size={16} />
						</DropdownMenuShortcut>
					</DropdownMenuItem>
				</PermissionGuard>

				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformAdminEdit]}>
					<DropdownMenuItem
						className="w-full cursor-pointer"
						onClick={() => {
							setCurrentRow(row.original);
							setOpen("edit");
						}}
					>
						Edit
						<DropdownMenuShortcut>
							<Edit size={16} />
						</DropdownMenuShortcut>
					</DropdownMenuItem>
				</PermissionGuard>

				<PermissionGuard
					permissions={[PLATFORM_PERMISSIONS.PlatformAdminDelete]}
				>
					<DropdownMenuItem
						className="w-full cursor-pointer text-destructive focus:text-destructive"
						onClick={() => {
							setCurrentRow(row.original);
							setOpen("delete");
						}}
					>
						Delete
						<DropdownMenuShortcut>
							<Trash2 size={16} />
						</DropdownMenuShortcut>
					</DropdownMenuItem>
				</PermissionGuard>
			</DropdownMenuContent>
		</DropdownMenu>
	);
}
