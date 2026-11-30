// #/features/owners/components/owners-dialogs.tsx

import { useEffect, useRef } from "react";
import { OwnersActionDialog } from "#/features/owners/components/dialogs/owners-action-dialog.tsx";
import { OwnersDeleteDialog } from "#/features/owners/components/dialogs/owners-delete-dialog.tsx";
import { OwnersViewDialog } from "#/features/owners/components/dialogs/owners-view-dialog.tsx";
import { useOwners } from "#/features/owners/context/owners-context.tsx";

/** Renders all dialogs controlled by the owners context. */
export function OwnersDialogs() {
	const { open, setOpen, currentRow, setCurrentRow } = useOwners();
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
			<OwnersActionDialog
				key="owners-add"
				open={open === "add"}
				onOpenChange={(nextOpen) => setOpen(nextOpen ? "add" : null)}
			/>

			{currentRow && (
				<>
					<OwnersActionDialog
						key={`owners-edit-${currentRow.id}`}
						open={open === "edit"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						currentRow={currentRow}
					/>

					<OwnersViewDialog
						key={`owners-view-${currentRow.id}`}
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

					<OwnersDeleteDialog
						key={`owners-delete-${currentRow.id}`}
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
