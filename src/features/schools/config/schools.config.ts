import {
	columnVisibilityFeature,
	rowPaginationFeature,
	rowSelectionFeature,
	rowSortingFeature,
	tableFeatures,
} from "@tanstack/react-table";

export const schoolsTableFeatures = tableFeatures({
	rowSelectionFeature,
	rowSortingFeature,
	columnVisibilityFeature,
	rowPaginationFeature,
});
