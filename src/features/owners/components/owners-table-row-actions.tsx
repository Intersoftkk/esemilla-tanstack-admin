// #/features/owners/components/owners-table-row-actions.tsx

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
import type { ownersTableFeatures } from "#/features/owners/config/owners.config.ts";
import { useOwners } from "#/features/owners/context/owners-context.tsx";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";

interface OwnersTableRowActionsProps {
	row: Row<typeof ownersTableFeatures, OwnerRecord>;
}

/** Row action menu with view, edit and delete permissions. */
export function OwnersTableRowActions({ row }: OwnersTableRowActionsProps) {
	const { setOpen, setCurrentRow } = useOwners();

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
				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformOwnerView]}>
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

				<PermissionGuard permissions={[PLATFORM_PERMISSIONS.PlatformOwnerEdit]}>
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
					permissions={[PLATFORM_PERMISSIONS.PlatformOwnerDelete]}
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
