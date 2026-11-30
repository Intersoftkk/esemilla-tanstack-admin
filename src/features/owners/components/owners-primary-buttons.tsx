// #/features/owners/components/owners-primary-buttons.tsx
import { Plus } from "lucide-react";
import { Button } from "#/components/ui/button";
import { useOwners } from "#/features/owners/context/owners-context.tsx";

/** Primary action button for creating an owner. */
export function OwnersPrimaryButtons() {
	const { setOpen } = useOwners();

	return (
		<div className="flex gap-2">
			<Button className="space-x-1" onClick={() => setOpen("add")}>
				<span>Create Owner</span>
				<Plus size={18} />
			</Button>
		</div>
	);
}
