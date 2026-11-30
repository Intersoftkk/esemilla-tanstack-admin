// #/features/admins/components/admins-primary-buttons.tsx
import { Plus } from "lucide-react";
import { Button } from "#/components/ui/button";
import { useAdmins } from "#/features/admins/context/admins-context.tsx";

/** Primary action button for creating an admin. */
export function AdminsPrimaryButtons() {
	const { setOpen } = useAdmins();

	return (
		<div className="flex gap-2">
			<Button className="space-x-1" onClick={() => setOpen("add")}>
				<span>Create Admin</span>
				<Plus size={18} />
			</Button>
		</div>
	);
}
