import {
	columnVisibilityFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	tableFeatures,
} from "@tanstack/react-table";

export const tenantsTableFeatures = tableFeatures({
	rowSelectionFeature,
	rowSortingFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
});
