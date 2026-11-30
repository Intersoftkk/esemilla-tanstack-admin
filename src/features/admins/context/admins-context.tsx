// #/features/admins/context/admins-context.tsx
import React, { useState } from "react";
import type { AdminRecord } from "#/features/admins/types/admins.type.ts";
import useDialogState from "#/hooks/use-dialog-state";

type AdminsDialogType = "add" | "view" | "edit" | "delete";

interface AdminsContextType {
	open: AdminsDialogType | null;
	setOpen: (type: AdminsDialogType | null) => void;
	currentRow: AdminRecord | null;
	setCurrentRow: React.Dispatch<React.SetStateAction<AdminRecord | null>>;
}

const AdminsContext = React.createContext<AdminsContextType | null>(null);

interface Props {
	children: React.ReactNode;
}

/** Provides the dialog state shared by the admins page components. */
export default function AdminsProvider({ children }: Props) {
	const [open, setOpen] = useDialogState<AdminsDialogType>(null);
	const [currentRow, setCurrentRow] = useState<AdminRecord | null>(null);

	return (
		<AdminsContext.Provider value={{ open, setOpen, currentRow, setCurrentRow }}>
			{children}
		</AdminsContext.Provider>
	);
}

/** Accesses the admins dialog context. */
export const useAdmins = () => {
	const context = React.useContext(AdminsContext);
	if (!context) {
		throw new Error("useAdmins must be used within a AdminsProvider");
	}
	return context;
};
