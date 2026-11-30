// #/features/admins/components/admins-dialogs.tsx

import { useEffect, useRef } from "react";
import { AdminsActionDialog } from "#/features/admins/components/dialogs/admins-action-dialog.tsx";
import { AdminsDeleteDialog } from "#/features/admins/components/dialogs/admins-delete-dialog.tsx";
import { AdminsViewDialog } from "#/features/admins/components/dialogs/admins-view-dialog.tsx";
import { useAdmins } from "#/features/admins/context/admins-context.tsx";

/** Renders all dialogs controlled by the admins context. */
export function AdminsDialogs() {
	const { open, setOpen, currentRow, setCurrentRow } = useAdmins();
	const clearTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

	useEffect(() => {
		if (open && clearTimerRef.current) {
			clearTimeout(clearTimerRef.current);
			clearTimerRef.current = null;
		}
	}, [open]);

	useEffect(() => {
		return () => {
			if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
		};
	}, []);

	const clearRow = () => {
		if (clearTimerRef.current) clearTimeout(clearTimerRef.current);
		clearTimerRef.current = setTimeout(() => {
			setCurrentRow(null);
			clearTimerRef.current = null;
		}, 500);
	};

	return (
		<>
			<AdminsActionDialog
				key="admins-add"
				open={open === "add"}
				onOpenChange={(nextOpen) => setOpen(nextOpen ? "add" : null)}
			/>

			{currentRow && (
				<>
					<AdminsActionDialog
						key={`admins-edit-${currentRow.id}`}
						open={open === "edit"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						currentRow={currentRow}
					/>

					<AdminsViewDialog
						key={`admins-view-${currentRow.id}`}
						open={open === "view"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						onEdit={() => setOpen("edit")}
						currentRow={currentRow}
					/>

					<AdminsDeleteDialog
						key={`admins-delete-${currentRow.id}`}
						open={open === "delete"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						currentRow={currentRow}
					/>
				</>
			)}
		</>
	);
}
