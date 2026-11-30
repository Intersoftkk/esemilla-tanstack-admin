// #/features/plans/components/plans-dialogs.tsx

import { useEffect, useRef } from "react";

import { FeaturesManagerDialog } from "#/features/plans/components/dialogs/features-manager-dialog.tsx";
import { PlansActionDialog } from "#/features/plans/components/dialogs/plans-action-dialog.tsx";
import { PlansDeleteDialog } from "#/features/plans/components/dialogs/plans-delete-dialog.tsx";
import { PlansFeaturesDialog } from "#/features/plans/components/dialogs/plans-features-dialog.tsx";
import { PlansViewDialog } from "#/features/plans/components/dialogs/plans-view-dialog.tsx";
import { usePlans } from "#/features/plans/context/plans-context.tsx";

/** Renders all dialogs controlled by the plans context. */
export function PlansDialogs() {
	const { open, setOpen, currentRow, setCurrentRow } = usePlans();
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
			<FeaturesManagerDialog
				open={open === "feature-manager"}
				onOpenChange={(nextOpen) =>
					setOpen(nextOpen ? "feature-manager" : null)
				}
			/>

			<PlansActionDialog
				key="plans-add"
				open={open === "add"}
				onOpenChange={(nextOpen) => setOpen(nextOpen ? "add" : null)}
			/>

			{currentRow && (
				<>
					<PlansActionDialog
						key={`plans-edit-${currentRow.id}`}
						open={open === "edit"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						currentRow={currentRow}
					/>

					<PlansViewDialog
						key={`plans-view-${currentRow.id}`}
						open={open === "view"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						onEdit={() => setOpen("edit")}
						onManageFeatures={() => setOpen("features")}
						currentRow={currentRow}
					/>

					<PlansDeleteDialog
						key={`plans-delete-${currentRow.id}`}
						open={open === "delete"}
						onOpenChange={(nextOpen) => {
							if (!nextOpen) {
								setOpen(null);
								clearRow();
							}
						}}
						currentRow={currentRow}
					/>

					<PlansFeaturesDialog
						key={`plans-features-${currentRow.id}`}
						open={open === "features"}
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
