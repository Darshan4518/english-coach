"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useAuthStore } from "@/features/auth/store";
import { login as loginRequest } from "@/features/auth/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const schema = z.object({
  email: z.string().email(),
  password: z.string().min(1, "Password is required"),
});
type FormValues = z.infer<typeof schema>;

export default function LoginPage() {
  const router = useRouter();
  const setSession = useAuthStore((s) => s.setSession);
  const [error, setError] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({ resolver: zodResolver(schema) });

  const onSubmit = async (values: FormValues) => {
    setError(null);
    try {
      const { token, user } = await loginRequest(values);
      setSession(token, user);
      router.replace("/home");
    } catch {
      setError("Invalid email or password.");
    }
  };

  return (
    <div className="safe-top safe-bottom flex min-h-[100dvh] flex-col justify-center px-6">
      <div className="mx-auto w-full max-w-sm">
        <h1 className="text-center text-2xl font-semibold">Welcome back, Darshan</h1>
        <p className="mt-1 text-center text-sm text-[var(--color-text-muted)]">
          Sign in to continue your English coaching
        </p>
        <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-4">
          <Input placeholder="Email" type="email" {...register("email")} />
          {errors.email && <p className="text-xs text-[var(--color-signal-down)]">{errors.email.message}</p>}
          <Input placeholder="Password" type="password" {...register("password")} />
          {errors.password && (
            <p className="text-xs text-[var(--color-signal-down)]">{errors.password.message}</p>
          )}
          {error && <p className="text-xs text-[var(--color-signal-down)]">{error}</p>}
          <Button type="submit" className="w-full" disabled={isSubmitting}>
            {isSubmitting ? "Signing in..." : "Sign in"}
          </Button>
        </form>
      </div>
    </div>
  );
}
