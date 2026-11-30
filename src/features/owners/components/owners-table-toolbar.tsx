// #/features/owners/components/owners-table-toolbar.tsx

import type { Table } from "@tanstack/react-table";
import { CheckCircle2, Download, RefreshCw, X } from "lucide-react";

import { DataTableFacetedFilter } from "#/components/datatable/data-table-faceted-filter.tsx";
import {
	DataTableFilterChip,
	DataTableFilterChipGroup,
} from "#/components/datatable/data-table-filter-chip.tsx";
import { DataTableViewOptions } from "#/components/datatable/data-table-view-options.tsx";
import { SearchField } from "#/components/fields/search-field.tsx";
import { Button } from "#/components/ui/button.tsx";
import type { ownersTableFeatures } from "#/features/owners/config/owners.config.ts";
import { ownerStatusOptions } from "#/features/owners/data/owner.constant.ts";
import {
	EMPTY_OWNER_FILTERS,
	hasActiveOwnerFilters,
	type OwnerFilters,
} from "#/features/owners/schema/owners-search.schema.ts";
import type { OwnerRecord } from "#/features/owners/types/owners.type.ts";

interface Props {
	table: Table<typeof ownersTableFeatures, OwnerRecord>;
	filters: OwnerFilters;
	onChangeFilters: (filters: Partial<OwnerFilters>) => void;
	isFetching?: boolean;
	onRefresh?: () => void;
	onExport?: () => void;
	canExport?: boolean;
}

type ArrayFilterKey = Exclude<keyof OwnerFilters, "search">;

/** Search, faceted filters, active chips, and utility controls for the owners table. */
export function OwnersTableToolbar({
	table,
	filters,
	onChangeFilters,
	isFetching = false,
	onRefresh,
	onExport,
	canExport = false,
}: Props) {
	const activeFilters = hasActiveOwnerFilters(filters);
	const hasSorting = table.store.state.sorting.length > 0;
	const showReset = activeFilters || hasSorting;

	const removeFilterValue = (key: ArrayFilterKey, value: string) => {
		onChangeFilters({
			[key]: filters[key].filter((item) => item !== value),
		});
	};

	const getFilterChips = (
		key: ArrayFilterKey,
		label: string,
		options: ReadonlyArray<{ label: string; value: string }>,
	) =>
		filters[key].map((rawValue) => ({
			id: `${key}-${rawValue}`,
			key,
			rawValue,
			label,
			displayValue:
				options.find((option) => option.value === rawValue)?.label ?? rawValue,
		}));

	const activeChips = [
		...getFilterChips("status", "Status", ownerStatusOptions),
	];

	return (
		<div className="flex flex-col gap-2.5">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="flex flex-1 flex-wrap items-center gap-2">
					<SearchField
						value={filters.search}
						onChange={(search) => onChangeFilters({ search })}
						placeholder="Search owners..."
						className="w-full sm:w-56 lg:w-64"
					/>

					<DataTableFacetedFilter
						title="Status"
						icon={CheckCircle2}
						options={ownerStatusOptions}
						selectedValues={filters.status}
						onChange={(status) => onChangeFilters({ status })}
					/>

					{showReset && (
						<>
							{activeFilters && (
								<Button
									onClick={() => onChangeFilters(EMPTY_OWNER_FILTERS)}
									variant="ghost"
									size="sm"
									className="h-8 px-2"
								>
									Reset filters
									<X className="ml-1.5 h-3.5 w-3.5" />
								</Button>
							)}

							{hasSorting && (
								<Button
									variant="ghost"
									size="sm"
									className="h-8 px-2"
									onClick={() => table.resetSorting()}
								>
									Reset sort
								</Button>
							)}
						</>
					)}
				</div>

				<div className="flex flex-wrap items-center gap-2">
					<DataTableViewOptions table={table as unknown as Table<any, any>} />

					{onRefresh && (
						<Button
							variant="outline"
							size="sm"
							className="h-8"
							onClick={onRefresh}
							disabled={isFetching}
						>
							<RefreshCw
								className={`mr-1.5 h-3.5 w-3.5 ${isFetching ? "animate-spin" : ""}`}
							/>
							Refresh
						</Button>
					)}

					{onExport && (
						<Button
							variant="outline"
							size="sm"
							className="h-8"
							onClick={onExport}
							disabled={!canExport}
						>
							<Download className="mr-1.5 h-3.5 w-3.5" />
							Export
						</Button>
					)}
				</div>
			</div>

			{(filters.search.trim() || activeChips.length > 0) && (
				<DataTableFilterChipGroup className="border-t pt-2.5">
					{filters.search.trim() && (
						<DataTableFilterChip
							label="Search"
							value={filters.search.trim()}
							onRemove={() => onChangeFilters({ search: "" })}
						/>
					)}
					{activeChips.map((chip) => (
						<DataTableFilterChip
							key={chip.id}
							label={chip.label}
							value={chip.displayValue}
							onRemove={() => removeFilterValue(chip.key, chip.rawValue)}
						/>
					))}
				</DataTableFilterChipGroup>
			)}
		</div>
	);
}
