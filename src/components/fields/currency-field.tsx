"use client";

import * as countryInfo from "country-js";
import {
	Check,
	ChevronsUpDown,
	Coins,
	Loader2,
	Search,
	X,
} from "lucide-react";
import { useMemo, useState } from "react";
import type { Control, FieldPath, FieldValues } from "react-hook-form";
import { Controller } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
	Command,
	CommandEmpty,
	CommandGroup,
	CommandInput,
	CommandItem,
	CommandList,
	CommandSeparator,
} from "@/components/ui/command";
import {
	Field,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@/components/ui/field";
import {
	Popover,
	PopoverContent,
	PopoverTrigger,
} from "@/components/ui/popover";
import { cn } from "@/lib/utils";

export interface CurrencyComboboxFieldProps<
	T extends FieldValues = FieldValues,
	TOutput = T,
> {
	name: FieldPath<T>;
	label: string;
	description?: string;
	placeholder?: string;
	control: Control<T, any, TOutput>;
	required?: boolean;
	isLoading?: boolean;
	disabled?: boolean;
}

export interface FormattedCurrency {
	/** ISO 4217 currency code, e.g. `USD`. */
	code: string;
	/** Human-readable currency name, e.g. `Us Dollar`. */
	name: string;
	/** Currency symbol, e.g. `$`. */
	symbol: string;
}

function toTitleCase(str: string): string {
	if (!str) return "";
	return str
		.toLowerCase()
		.split(" ")
		.map((word) => word.charAt(0).toUpperCase() + word.slice(1))
		.join(" ");
}

/**
 * Builds a de-duplicated list of currencies from the `country-js` database.
 * The first occurrence of each ISO 4217 code wins (the data is consistent
 * enough for symbols/names across countries using the same currency).
 */
function buildCurrencyList(): FormattedCurrency[] {
	try {
		const list = countryInfo.getAll();
		if (!Array.isArray(list)) return [];

		const byCode = new Map<string, FormattedCurrency>();

		for (const item of list) {
			const currency = item?.currency;
			const code = currency?.currencyCode?.trim().toUpperCase();
			if (!code || byCode.has(code)) continue;

			byCode.set(code, {
				code,
				name: toTitleCase(currency.currencyName ?? "") || code,
				symbol: currency.currencySymbol ?? "",
			});
		}

		return [...byCode.values()].sort((a, b) => a.name.localeCompare(b.name));
	} catch {
		return [];
	}
}

export function CurrencyField<
	T extends FieldValues = FieldValues,
	TOutput = T,
>({
	name,
	label,
	description,
	placeholder = "Select currency...",
	control,
	required = false,
	isLoading = false,
	disabled = false,
}: CurrencyComboboxFieldProps<T, TOutput>) {
	const [open, setOpen] = useState(false);
	const currencies = useMemo<FormattedCurrency[]>(buildCurrencyList, []);

	return (
		<Controller
			control={control}
			name={name}
			render={({ field, fieldState }) => {
				const selectedCurrency = currencies.find(
					(currency) =>
						currency.code ===
						String(field.value ?? "")
							.trim()
							.toUpperCase(),
				);

				const handleSelect = (currencyCode: string) => {
					field.onChange(currencyCode);
					setOpen(false);
				};

				const handleClear = () => {
					field.onChange("");
					setOpen(false);
				};

				return (
					<Field data-invalid={fieldState.invalid ? "true" : undefined}>
						{label && (
							<FieldLabel>
								{label}
								{required && (
									<span className="ml-1 text-destructive">*</span>
								)}
							</FieldLabel>
						)}

						{description && <FieldDescription>{description}</FieldDescription>}

						<Popover open={open} onOpenChange={setOpen}>
							<PopoverTrigger asChild>
								<Button
									type="button"
									variant="outline"
									role="combobox"
									aria-expanded={open}
									disabled={disabled || isLoading}
									className={cn(
										"w-full justify-between font-normal",
										!field.value && "text-muted-foreground",
									)}
								>
									{isLoading ? (
										<span className="flex items-center gap-2 text-muted-foreground">
											<Loader2 className="h-4 w-4 animate-spin" />
											Loading currencies...
										</span>
									) : selectedCurrency ? (
										<SelectedDisplay currency={selectedCurrency} />
									) : (
										<span className="truncate">
											{field.value ? String(field.value) : placeholder}
										</span>
									)}

									<ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
								</Button>
							</PopoverTrigger>

							<PopoverContent
								className="w-(--radix-popover-trigger-width) p-0"
								align="start"
							>
								<Command>
									<div className="flex w-full items-center border-b px-3">
										<Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
										<CommandInput
											placeholder={`Search ${label.toLowerCase()}...`}
											className="h-9 w-full border-0 bg-transparent focus:ring-0"
										/>
									</div>

									<CommandList className="max-h-64">
										{/* Loading State */}
										{isLoading && (
											<div className="flex items-center justify-center gap-2 py-6 text-sm text-muted-foreground">
												<Loader2 className="h-4 w-4 animate-spin" />
												Loading currencies...
											</div>
										)}

										{/* Empty State */}
										{!isLoading && (
											<CommandEmpty>
												<div className="flex flex-col items-center gap-1.5 py-2">
													<Coins className="h-5 w-5 text-muted-foreground/50" />
													<span className="text-xs">
														No currencies found
													</span>
												</div>
											</CommandEmpty>
										)}

										{/* Currency List */}
										{!isLoading && currencies.length > 0 && (
											<CommandGroup>
												{currencies.map((currency) => (
													<CurrencyItem
														key={currency.code}
														currency={currency}
														isSelected={
															currency.code ===
															String(field.value ?? "")
																.trim()
																.toUpperCase()
														}
														onSelect={() => handleSelect(currency.code)}
													/>
												))}
											</CommandGroup>
										)}
									</CommandList>

									{/* Clear Selection */}
									{field.value && !isLoading && (
										<>
											<CommandSeparator />
											<CommandGroup>
												<CommandItem
													value="__clear_selection__"
													onSelect={handleClear}
													className="justify-center text-center text-destructive cursor-pointer"
												>
													<X className="mr-1.5 h-3.5 w-3.5" />
													Clear selection
												</CommandItem>
											</CommandGroup>
										</>
									)}
								</Command>
							</PopoverContent>
						</Popover>

						{fieldState.error && (
							<FieldError>{fieldState.error.message}</FieldError>
						)}
					</Field>
				);
			}}
		/>
	);
}

function SymbolBadge({
	symbol,
	code,
	className,
}: {
	symbol: string;
	code: string;
	className?: string;
}) {
	if (!symbol) {
		return (
			<Coins
				className={cn(
					"h-3.5 w-3.5 shrink-0 text-muted-foreground",
					className,
				)}
			/>
		);
	}

	return (
		<span
			aria-hidden="true"
			title={code}
			className={cn(
				"flex h-6 w-7 shrink-0 items-center justify-center rounded bg-muted text-[11px] font-semibold leading-none text-foreground",
				className,
			)}
		>
			{symbol}
		</span>
	);
}

function SelectedDisplay({ currency }: { currency: FormattedCurrency }) {
	return (
		<span className="flex items-center gap-2 truncate">
			<SymbolBadge symbol={currency.symbol} code={currency.code} />

			<span className="truncate font-medium">{currency.name}</span>

			{currency.code && (
				<span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
					{currency.code}
				</span>
			)}
		</span>
	);
}

function CurrencyItem({
	currency,
	isSelected,
	onSelect,
}: {
	currency: FormattedCurrency;
	isSelected: boolean;
	onSelect: () => void;
}) {
	const searchValue = `${currency.name} ${currency.code} ${currency.symbol}`;

	return (
		<CommandItem
			value={searchValue}
			onSelect={onSelect}
			className="flex items-center gap-2.5 px-3 py-2.5 cursor-pointer"
		>
			{/* Symbol badge */}
			<SymbolBadge
				symbol={currency.symbol}
				code={currency.code}
				className="h-7 w-8"
			/>

			{/* Info */}
			<div className="min-w-0 flex-1">
				<div className="flex items-center gap-2">
					<span
						className={cn(
							"truncate text-sm",
							isSelected ? "font-semibold" : "font-medium",
						)}
					>
						{currency.name}
					</span>

					{currency.code && (
						<span className="shrink-0 rounded bg-muted px-1.5 py-0.5 text-[10px] font-medium text-muted-foreground">
							{currency.code}
						</span>
					)}
				</div>

				{currency.symbol && (
					<p className="mt-0.5 truncate text-[11px] text-muted-foreground">
						Symbol: {currency.symbol}
					</p>
				)}
			</div>

			{/* Check mark */}
			<Check
				className={cn(
					"h-4 w-4 shrink-0",
					isSelected ? "opacity-100" : "opacity-0",
				)}
			/>
		</CommandItem>
	);
}
