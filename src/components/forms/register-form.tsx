"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, HoneypotField, Input, Label } from "@/components/ui/field";
import { registerSchema, type RegisterInput } from "@/lib/validation/schemas";
import { registerAction } from "@/server/actions/auth";

export function RegisterForm() {
  const router = useRouter();
  const [status, setStatus] = useState<"idle" | "submitting" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<RegisterInput>({
    resolver: zodResolver(registerSchema),
    defaultValues: { renderedAt: 0, company: "", consent: false as unknown as true },
  });

  useEffect(() => {
    setValue("renderedAt", Date.now());
  }, [setValue]);

  async function onSubmit(values: RegisterInput) {
    setStatus("submitting");
    setServerError(null);
    const result = await registerAction(values);
    if (result.ok) {
      router.push("/login?registered=1");
    } else {
      setStatus("error");
      setServerError(result.message);
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <HoneypotField />

      <div>
        <Label htmlFor="name">Full name</Label>
        <Input id="name" autoComplete="name" {...register("name")} />
        <FieldError>{errors.name?.message}</FieldError>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" autoComplete="email" {...register("email")} />
          <FieldError>{errors.email?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="phone">Phone</Label>
          <Input id="phone" type="tel" autoComplete="tel" {...register("phone")} />
          <FieldError>{errors.phone?.message}</FieldError>
        </div>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <Label htmlFor="password">Password</Label>
          <Input id="password" type="password" autoComplete="new-password" {...register("password")} />
          <FieldError>{errors.password?.message}</FieldError>
        </div>
        <div>
          <Label htmlFor="confirmPassword">Confirm password</Label>
          <Input
            id="confirmPassword"
            type="password"
            autoComplete="new-password"
            {...register("confirmPassword")}
          />
          <FieldError>{errors.confirmPassword?.message}</FieldError>
        </div>
      </div>
      <p className="text-xs text-navy-500">
        Use at least 12 characters with an uppercase letter, lowercase letter, number, and symbol.
      </p>

      <label className="flex items-start gap-3 text-sm text-navy-700">
        <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-navy-300" {...register("consent")} />
        <span>
          I agree to the{" "}
          <a href="/privacy" className="text-brand-600 underline">
            Privacy Policy
          </a>{" "}
          and Terms of Service.
        </span>
      </label>
      <FieldError>{errors.consent?.message}</FieldError>

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <Button type="submit" disabled={status === "submitting"} className="w-full">
        {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
        Create account
      </Button>
    </form>
  );
}
