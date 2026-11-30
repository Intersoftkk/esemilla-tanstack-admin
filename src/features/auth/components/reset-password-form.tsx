// #/features/auth/components/reset-password-form.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	ArrowLeft,
	Check,
	Eye,
	EyeOff,
	KeyRound,
	Loader,
	Lock,
	ShieldAlert,
} from "lucide-react";
import { useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { toast } from "sonner";

import { InputField } from "#/components/fields/input-field.tsx";
import { Button } from "#/components/ui/button";
import { PasswordStrength } from "#/features/auth/components/password-strength.tsx";
import {
	resetPasswordSchema,
	type ResetPasswordFormData,
} from "#/features/auth/schema/reset-password.schema";
import { resetPasswordFn } from "#/features/auth/server/auth.functions";
import { cn } from "#/lib/utils";

export function ResetPasswordForm() {
	const navigate = useNavigate();
	const resetPassword = useServerFn(resetPasswordFn);
	const search = useSearch({ strict: false }) as {
		token?: string;
		email?: string;
	};
	const [showPassword, setShowPassword] = useState(false);
	const [showConfirm, setShowConfirm] = useState(false);

	const token = search.token ?? "";
	const email = search.email ?? "";
	const form = useForm<ResetPasswordFormData>({
		defaultValues: { token, email, password: "", confirmPassword: "" },
		resolver: zodResolver(resetPasswordSchema),
	});
	const password = useWatch({ control: form.control, name: "password" });
	const confirmPassword = useWatch({
		control: form.control,
		name: "confirmPassword",
	});

	const onSubmit = form.handleSubmit(async (value) => {
		try {
			await resetPassword({ data: value });
			toast.success("Password updated — sign in with your new password.");
			await navigate({ to: "/sign-in" });
		} catch (error: unknown) {
			const err = error as {
				message?: string;
				errors?: Record<string, Array<string>>;
			};
			for (const field of ["password", "confirmPassword"] as const) {
				const message = err.errors?.[field]?.[0];
				if (message) form.setError(field, { type: "server", message });
			}
			form.setError("root.server", {
				type: "server",
				message:
					err.message ||
					"This reset link is invalid or has expired. Request a new one.",
			});
		}
	});

	// A reset link without a token/email cannot work — explain instead of
	// letting the user fill a form that can only fail.
	if (!token || !email) {
		return (
			<div className="flex flex-col justify-center">
				<div className="mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
					<ShieldAlert
						className="h-6 w-6 text-destructive"
						aria-hidden="true"
					/>
				</div>
				<h1 className="text-2xl font-bold tracking-tight text-card-foreground">
					Link no longer valid
				</h1>
				<p className="mt-1.5 text-[14px] text-muted-foreground">
					This password reset link is missing its token or has expired. Request
					a fresh one to continue.
				</p>

				<Button asChild className="mt-6 w-full">
					<Link to="/forgot-password">Request a new link</Link>
				</Button>

				<Link
					to="/sign-in"
					className="mx-auto mt-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
				>
					<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
					Back to sign in
				</Link>
			</div>
		);
	}

	return (
		<div className="flex flex-col justify-center">
			<div className="mb-6">
				<div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-primary/10">
					<KeyRound className="h-6 w-6 text-primary" aria-hidden="true" />
				</div>
				<h1 className="text-2xl font-bold tracking-tight text-card-foreground">
					Set a new password
				</h1>
				<p className="mt-1.5 text-[14px] text-muted-foreground">
					Resetting the password for{" "}
					<span className="font-medium text-foreground">{email}</span>.
				</p>
			</div>

			<form className="space-y-5" onSubmit={onSubmit}>
				<input type="hidden" {...form.register("token")} />
				<input type="hidden" {...form.register("email")} />

				{form.formState.errors.root?.server?.message ? (
					<div
						role="alert"
						className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
					>
						{form.formState.errors.root.server.message}
					</div>
				) : null}

				<div className="space-y-2">
					<label htmlFor="password" className="text-sm font-medium">
						New password <span className="ml-1 text-destructive">*</span>
					</label>
					<InputField
						control={form.control}
						name="password"
						aria-label="New password"
						type={showPassword ? "text" : "password"}
						autoComplete="new-password"
						placeholder="Create a strong password"
						leftIcon={Lock}
						inputClassName="pr-10"
						rightElement={
							<button
								type="button"
								tabIndex={-1}
								className={cn(
									"absolute right-0 top-0 flex h-full items-center px-3 text-muted-foreground",
									"hover:text-foreground",
								)}
								aria-label={showPassword ? "Hide password" : "Show password"}
								onClick={() => setShowPassword((value) => !value)}
							>
								{showPassword ? (
									<EyeOff className="h-4 w-4" aria-hidden="true" />
								) : (
									<Eye className="h-4 w-4" aria-hidden="true" />
								)}
							</button>
						}
						required
					/>
					<PasswordStrength password={password ?? ""} />
				</div>

				<div className="space-y-2">
					<label htmlFor="confirmPassword" className="text-sm font-medium">
						Confirm new password{" "}
						<span className="ml-1 text-destructive">*</span>
					</label>
					<InputField
						control={form.control}
						name="confirmPassword"
						aria-label="Confirm new password"
						type={showConfirm ? "text" : "password"}
						autoComplete="new-password"
						placeholder="Repeat your password"
						leftIcon={Lock}
						inputClassName="pr-10"
						rightElement={
							<button
								type="button"
								tabIndex={-1}
								className={cn(
									"absolute right-0 top-0 flex h-full items-center px-3 text-muted-foreground",
									"hover:text-foreground",
								)}
								aria-label={showConfirm ? "Hide password" : "Show password"}
								onClick={() => setShowConfirm((value) => !value)}
							>
								{showConfirm ? (
									<EyeOff className="h-4 w-4" aria-hidden="true" />
								) : (
									<Eye className="h-4 w-4" aria-hidden="true" />
								)}
							</button>
						}
						required
					/>
					{confirmPassword && confirmPassword === password ? (
						<p className="flex items-center gap-1.5 text-[11px] text-emerald-600 dark:text-emerald-400">
							<Check className="h-3 w-3" aria-hidden="true" />
							Passwords match
						</p>
					) : null}
				</div>

				<Button
					type="submit"
					className="w-full"
					disabled={form.formState.isSubmitting}
				>
					{form.formState.isSubmitting ? (
						<>
							<Loader
								className="mr-2 h-4 w-4 animate-spin"
								aria-hidden="true"
							/>
							Updating password...
						</>
					) : (
						"Update password"
					)}
				</Button>
			</form>

			<Link
				to="/sign-in"
				className="mx-auto mt-6 inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
			>
				<ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
				Back to sign in
			</Link>
		</div>
	);
}
