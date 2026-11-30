// #/features/owners/context/owners-context.tsx
import React, { useState } from "react";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";
import useDialogState from "#/hooks/use-dialog-state";

type OwnersDialogType = "add" | "view" | "edit" | "delete";

interface OwnersContextType {
	open: OwnersDialogType | null;
	setOpen: (type: OwnersDialogType | null) => void;
	currentRow: OwnerRecord | null;
	setCurrentRow: React.Dispatch<React.SetStateAction<OwnerRecord | null>>;
}

const OwnersContext = React.createContext<OwnersContextType | null>(null);

interface Props {
	children: React.ReactNode;
}

/** Provides the dialog state shared by the owners page components. */
export default function OwnersProvider({ children }: Props) {
	const [open, setOpen] = useDialogState<OwnersDialogType>(null);
	const [currentRow, setCurrentRow] = useState<OwnerRecord | null>(null);

	return (
		<OwnersContext.Provider value={{ open, setOpen, currentRow, setCurrentRow }}>
			{children}
		</OwnersContext.Provider>
	);
}

/** Accesses the owners dialog context. */
export const useOwners = () => {
	const context = React.useContext(OwnersContext);
	if (!context) {
		throw new Error("useOwners must be used within a OwnersProvider");
	}
	return context;
};
