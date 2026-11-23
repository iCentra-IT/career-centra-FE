"use client";

import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { toast } from "sonner";
import { useLogin } from "@/hooks/mutations/auth";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { TURNSTILE_ENABLED, TurnstileWidget } from "@/components/ui/turnstile-widget";

const loginSchema = z.object({
  email: z.string().min(1, "Email is required").email("Enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const LoginForm = () => {
  const next = useSearchParams().get("next");

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<LoginFormValues>({ resolver: zodResolver(loginSchema) });

  const { mutate, isPending, error } = useLogin(next);
  const [captchaToken, setCaptchaToken] = useState<string | null>(null);

  useEffect(() => {
    if (!error) return;
    const fieldErrors = error.errors ?? {};

    // Show inline errors for fields the form actually has, but not every failure is field-shaped
    // (e.g. non_field_errors, account-locked/rate-limited messages) — those were previously
    // dropped entirely (no toast, no inline error) since they don't match "email"/"password".
    // Toast a fallback whenever nothing on the form ends up carrying the error — normalizeError
    // already picks the most relevant real backend message for error.message in that case.
    let matchedField = false;
    for (const [field, messages] of Object.entries(fieldErrors)) {
      if (field === "email" || field === "password") {
        matchedField = true;
        setError(field, { message: messages[0] });
      }
    }
    if (!matchedField) {
      toast.error(error.message);
    }
  }, [error, setError]);

  const onSubmit = (values: LoginFormValues) => {
    if (TURNSTILE_ENABLED && !captchaToken) {
      toast.error("Please complete the verification check.");
      return;
    }
    mutate({ ...values, cf_turnstile_response: captchaToken ?? "" });
  };

  return (
    <div>
      <Link
        href="/"
        className="mb-4 inline-flex items-center gap-1 text-sm font-medium text-secondary hover:underline"
      >
        ← Back to Home
      </Link>

      <h1 className="text-2xl font-semibold text-gray-900">
        Login to your account
      </h1>
      <p className="mt-1 text-sm text-gray-500">
        Welcome back! Please enter your details.
      </p>

      <form onSubmit={handleSubmit(onSubmit)} className="mt-8 flex flex-col gap-5">
        <Input
          label="Email Address"
          type="email"
          required
          placeholder="Enter your email address"
          error={errors.email?.message}
          {...register("email")}
        />

        <div className="flex flex-col gap-2">
          <Input
            label="Password"
            type="password"
            required
            placeholder="Enter your password"
            error={errors.password?.message}
            {...register("password")}
          />
          <Link
            href="/forgot-password"
            className="self-end text-sm text-secondary hover:underline"
          >
            Forget Password?
          </Link>
        </div>

        <TurnstileWidget onVerify={setCaptchaToken} onExpire={() => setCaptchaToken(null)} />

        <Button type="submit" loading={isPending}>
          Login
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-gray-600">
        Don&apos;t have an account?{" "}
        <Link href="/registration" className="font-medium text-secondary hover:underline">
          Create an account
        </Link>
      </p>

      <p className="mt-6 text-center text-xs text-gray-400">
        By clicking sign in, you agree to our{" "}
        <span className="font-medium text-secondary">Terms and Conditions</span> and{" "}
        <span className="font-medium text-secondary">Privacy Statement</span>
      </p>
    </div>
  );
};

const LoginPage = () => (
  <Suspense fallback={null}>
    <LoginForm />
  </Suspense>
);

export default LoginPage;
