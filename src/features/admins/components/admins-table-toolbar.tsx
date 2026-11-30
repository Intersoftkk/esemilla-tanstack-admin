// #/src/features/admins/components/admins-table-toolbar.tsx

import type { Table } from "@tanstack/react-table";
import {
	CalendarClock,
	CheckCircle2,
	Coins,
	Download,
	Hash,
	RefreshCw,
	Repeat,
	Tag,
	X,
} from "lucide-react";

import { DataTableFacetedFilter } from "#/components/datatable/data-table-faceted-filter.tsx";
import {
	DataTableFilterChip,
	DataTableFilterChipGroup,
} from "#/components/datatable/data-table-filter-chip.tsx";
import { DataTableViewOptions } from "#/components/datatable/data-table-view-options.tsx";
import { SearchField } from "#/components/fields/search-field.tsx";
import { Button } from "#/components/ui/button.tsx";
import type { plansTableFeatures } from "#/features/plans/config/plans.config.ts";
import {
	billingIntervalOptions,
	billingPeriodOptions,
	planActiveOptions,
	planCurrencyOptions,
	planPricingOptions,
	planTrialDaysOptions,
} from "#/features/plans/data/plan.constant";
import {
	EMPTY_PLAN_FILTERS,
	hasActivePlanFilters,
	type PlanFilters,
} from "#/features/plans/schema/plans-search.schema.ts";
import type { PlanRecord } from "#/features/plans/types/plans.type.ts";

interface Props {
	table: Table<typeof plansTableFeatures, PlanRecord>;
	filters: PlanFilters;
	onChangeFilters: (filters: Partial<PlanFilters>) => void;
	isFetching?: boolean;
	onRefresh?: () => void;
	onExport?: () => void;
	canExport?: boolean;
}

type ArrayFilterKey = Exclude<keyof PlanFilters, "search">;

/** Search, faceted filters, active chips, and utility controls for the plans table. */
export function PlansTableToolbar({
	table,
	filters,
	onChangeFilters,
	isFetching = false,
	onRefresh,
	onExport,
	canExport = false,
}: Props) {
	const activeFilters = hasActivePlanFilters(filters);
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
		...getFilterChips("is_active", "Active", planActiveOptions),
		...getFilterChips("is_free", "Pricing", planPricingOptions),
		...getFilterChips("billing_period", "Period", billingPeriodOptions),
		...getFilterChips("billing_interval", "Interval", billingIntervalOptions),
		...getFilterChips("currency", "Currency", planCurrencyOptions),
		...getFilterChips("trial_days", "Trial", planTrialDaysOptions),
	];

	return (
		<div className="flex flex-col gap-2.5">
			<div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
				<div className="flex flex-1 flex-wrap items-center gap-2">
					<SearchField
						value={filters.search}
						onChange={(search) => onChangeFilters({ search })}
						placeholder="Search plans..."
						className="w-full sm:w-56 lg:w-64"
					/>

					<DataTableFacetedFilter
						title="Active"
						icon={CheckCircle2}
						options={planActiveOptions}
						selectedValues={filters.is_active}
						onChange={(is_active) => onChangeFilters({ is_active })}
					/>

					<DataTableFacetedFilter
						title="Pricing"
						icon={Tag}
						options={planPricingOptions}
						selectedValues={filters.is_free}
						onChange={(is_free) => onChangeFilters({ is_free })}
					/>

					<DataTableFacetedFilter
						title="Period"
						icon={Repeat}
						options={billingPeriodOptions}
						selectedValues={filters.billing_period}
						onChange={(billing_period) => onChangeFilters({ billing_period })}
					/>

					<DataTableFacetedFilter
						title="Interval"
						icon={Hash}
						options={billingIntervalOptions}
						selectedValues={filters.billing_interval}
						onChange={(billing_interval) =>
							onChangeFilters({ billing_interval })
						}
					/>

					<DataTableFacetedFilter
						title="Currency"
						icon={Coins}
						options={planCurrencyOptions}
						selectedValues={filters.currency}
						onChange={(currency) => onChangeFilters({ currency })}
					/>

					<DataTableFacetedFilter
						title="Trial"
						icon={CalendarClock}
						options={planTrialDaysOptions}
						selectedValues={filters.trial_days}
						onChange={(trial_days) => onChangeFilters({ trial_days })}
					/>

					{showReset && (
						<>
							{activeFilters && (
								<Button
									onClick={() => onChangeFilters(EMPTY_PLAN_FILTERS)}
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
