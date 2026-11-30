// #/features/auth/components/sign-in-form.tsx
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import {
	AlertTriangle,
	Clock,
	Eye,
	EyeOff,
	Loader,
	Lock,
	Mail,
} from "lucide-react";
import type { ComponentProps, KeyboardEvent } from "react";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

import { InputField } from "#/components/fields/input-field.tsx";
import { Button } from "#/components/ui/button";
import {
	signInSchema,
	type SignInFormData,
} from "#/features/auth/schema/sign-in.schema";
import { signInFn } from "#/features/auth/server/auth.functions";
import { cn } from "#/lib/utils";

interface SignInFormProps extends ComponentProps<"div"> {
	search?: { redirect?: string; reason?: "session_expired" };
}

function getSafeRedirectPath(redirect?: string) {
	if (
		!redirect ||
		!redirect.startsWith("/") ||
		redirect.startsWith("//") ||
		redirect.includes("\\")
	) {
		return "/dashboard";
	}

	return redirect;
}

export function SignInForm({ search }: SignInFormProps) {
	const navigate = useNavigate();
	const router = useRouter();
	const login = useServerFn(signInFn);
	const queryClient = useQueryClient();
	const [showPassword, setShowPassword] = useState(false);
	const [capsLock, setCapsLock] = useState(false);

	const form = useForm<SignInFormData>({
		defaultValues: { email: "", password: "", remember: false },
		resolver: zodResolver(signInSchema),
	});
	const sessionExpired = search?.reason === "session_expired";

	const onSubmit = form.handleSubmit(async (value) => {
		try {
			const user = await login({ data: value });
			if (!user) {
				throw new Error("Login succeeded, but no user session was returned.");
			}

			queryClient.setQueryData(["auth", "session"], user);
			toast.success(`Welcome back${user.name ? `, ${user.name}` : ""}!`);
			await router.invalidate();
			await navigate({ to: getSafeRedirectPath(search?.redirect) });
		} catch (error: unknown) {
			const err = error as {
				message?: string;
				errors?: Record<string, Array<string>>;
			};
			for (const field of ["email", "password"] as const) {
				const message = err.errors?.[field]?.[0];
				if (message) form.setError(field, { type: "server", message });
			}
			form.setError("root.server", {
				type: "server",
				message: err.message || "Login failed. Please check your credentials.",
			});
		}
	});

	const handleCapsLock = (event: KeyboardEvent<HTMLInputElement>) => {
		if (typeof event.getModifierState === "function") {
			setCapsLock(event.getModifierState("CapsLock"));
		}
	};

	return (
		<div className="flex flex-col justify-center">
			<div className="mb-6">
				<h1 className="text-2xl font-bold tracking-tight text-card-foreground">
					Welcome back
				</h1>
				<p className="mt-1.5 text-[14px] text-muted-foreground">
					Sign in to manage your tenants, billing and support queue.
				</p>
			</div>

			{sessionExpired ? (
				<output className="mb-5 flex items-start gap-2.5 rounded-lg border border-amber-500/25 bg-amber-500/10 p-3 text-sm text-amber-800 dark:text-amber-300">
					<Clock className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
					<p>
						Your session expired. Sign in again to pick up where you left off.
					</p>
				</output>
			) : null}

			<form className="space-y-5" onSubmit={onSubmit}>
				{form.formState.errors.root?.server?.message ? (
					<div
						role="alert"
						className="rounded-md border border-destructive/20 bg-destructive/10 p-3 text-sm text-destructive"
					>
						{form.formState.errors.root.server.message}
					</div>
				) : null}

				<InputField
					control={form.control}
					name="email"
					label="Email"
					type="email"
					autoComplete="username"
					placeholder="you@intersoftkk.com"
					leftIcon={Mail}
					required
				/>

				<div className="space-y-2">
					<div className="flex items-center justify-between gap-2">
						<label htmlFor="password" className="text-sm font-medium">
							Password <span className="ml-1 text-destructive">*</span>
						</label>
						<Link
							to="/forgot-password"
							className="text-xs font-medium text-primary underline-offset-2 hover:underline"
						>
							Forgot password?
						</Link>
					</div>
					<InputField
						control={form.control}
						name="password"
						aria-label="Password"
						type={showPassword ? "text" : "password"}
						autoComplete="current-password"
						placeholder="Your password"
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
						onKeyDown={handleCapsLock}
						onKeyUp={handleCapsLock}
						onBlur={() => setCapsLock(false)}
						aria-describedby={capsLock ? "caps-lock-hint" : undefined}
						required
					/>
					{capsLock ? (
						<p
							id="caps-lock-hint"
							className="flex items-center gap-1.5 text-[11px] font-medium text-amber-600 dark:text-amber-400"
						>
							<AlertTriangle className="h-3 w-3" aria-hidden="true" />
							Caps Lock is on
						</p>
					) : null}
				</div>

				<label className="flex w-fit cursor-pointer select-none items-center gap-2 text-sm text-muted-foreground">
					<input
						type="checkbox"
						className="h-4 w-4 rounded border-input accent-primary"
						{...form.register("remember")}
					/>
					Keep me signed in for 7 days
				</label>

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
							Signing in...
						</>
					) : (
						"Sign in"
					)}
				</Button>
			</form>
		</div>
	);
}
