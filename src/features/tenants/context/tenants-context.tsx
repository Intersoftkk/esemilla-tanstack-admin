import React, { useState } from "react";
import useDialogState from "#/hooks/use-dialog-state";
import type { TenantRecord } from "#/features/tenants/types/tenants.type.ts";

type TenantDialog = "add" | "edit" | "view" | "delete";
interface TenantsContextValue {
	open: TenantDialog | null;
	setOpen: (value: TenantDialog | null) => void;
	currentRow: TenantRecord | null;
	setCurrentRow: React.Dispatch<React.SetStateAction<TenantRecord | null>>;
}
const TenantsContext = React.createContext<TenantsContextValue | null>(null);

export default function TenantsProvider({
	children,
}: {
	children: React.ReactNode;
}) {
	const [open, setOpen] = useDialogState<TenantDialog>(null);
	const [currentRow, setCurrentRow] = useState<TenantRecord | null>(null);
	return (
		<TenantsContext.Provider
			value={{ open, setOpen, currentRow, setCurrentRow }}
		>
			{children}
		</TenantsContext.Provider>
	);
}

export function useTenants() {
	const context = React.useContext(TenantsContext);
	if (!context)
		throw new Error("useTenants must be used within a TenantsProvider");
	return context;
}
