"use client";

import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { CheckCircle2, Lock, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FieldError, HoneypotField, Input, Label, Select } from "@/components/ui/field";
import { services } from "@/lib/site";
import { encryptForServer } from "@/lib/security/client-encrypt";
import { quoteFormSchema, type QuoteFormInput } from "@/lib/validation/schemas";
import { submitQuoteForm } from "@/server/actions/forms";

const steps = ["Coverage", "Your info", "A few details", "Review"] as const;

export function QuoteForm({
  defaultType,
  publicKeyPem,
}: {
  defaultType?: QuoteFormInput["type"];
  publicKeyPem: string | null;
}) {
  const [step, setStep] = useState(0);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    watch,
    trigger,
    setValue,
    formState: { errors },
  } = useForm<QuoteFormInput>({
    resolver: zodResolver(quoteFormSchema),
    defaultValues: {
      type: defaultType ?? "AUTO",
      details: {},
      consent: false as unknown as true,
      renderedAt: 0,
      company: "",
    },
  });

  useEffect(() => {
    setValue("renderedAt", Date.now());
  }, [setValue]);

  const type = watch("type");
  const needsSsn = type === "LIFE";
  const currentService = useMemo(() => services.find((s) => s.policyType === type), [type]);

  async function goNext() {
    const fieldsByStep: Array<Array<keyof QuoteFormInput>> = [
      ["type"],
      ["firstName", "lastName", "email", "phone", "zipCode"],
      [],
      ["consent"],
    ];
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((s) => Math.min(s + 1, steps.length - 1));
  }

  async function onSubmit(values: QuoteFormInput) {
    setStatus("submitting");
    setServerError(null);

    let ssnCiphertext: string | undefined;
    const ssnRaw = (values.details.ssn as string | undefined)?.trim();
    if (needsSsn && ssnRaw) {
      if (!publicKeyPem) {
        setStatus("error");
        setServerError("Secure submission isn't available right now. Please call us instead.");
        return;
      }
      ssnCiphertext = await encryptForServer(publicKeyPem, ssnRaw);
    }

    const { ssn: _ssn, ...restDetails } = values.details as Record<string, unknown>;
    void _ssn;

    const result = await submitQuoteForm({
      ...values,
      details: restDetails,
      ssnCiphertext,
    });

    if (result.ok) {
      setStatus("success");
    } else {
      setStatus("error");
      setServerError(result.message);
    }
  }

  if (status === "success") {
    return (
      <div className="flex flex-col items-center gap-3 rounded-2xl border border-brand-100 bg-brand-50 p-12 text-center">
        <CheckCircle2 className="h-12 w-12 text-brand-600" />
        <p className="font-serif text-xl font-semibold text-navy-950">Quote request received</p>
        <p className="max-w-sm text-sm text-navy-600">
          Thanks! A licensed agent will follow up shortly with options. If it&apos;s urgent, feel free to
          call us directly.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-8">
      <HoneypotField />

      <ol className="flex flex-wrap items-center gap-2 text-xs font-medium">
        {steps.map((label, i) => (
          <li
            key={label}
            className={`flex items-center gap-2 rounded-full px-3 py-1.5 ${
              i === step ? "bg-navy-950 text-white" : i < step ? "bg-brand-50 text-brand-700" : "bg-navy-50 text-navy-400"
            }`}
          >
            <span>{i + 1}</span>
            {label}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <div>
          <Label htmlFor="type">What are you looking to insure?</Label>
          <Select id="type" {...register("type")}>
            {services.map((s) => (
              <option key={s.policyType} value={s.policyType}>
                {s.name}
              </option>
            ))}
          </Select>
          <FieldError>{errors.type?.message}</FieldError>
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="firstName">First name</Label>
              <Input id="firstName" autoComplete="given-name" {...register("firstName")} />
              <FieldError>{errors.firstName?.message}</FieldError>
            </div>
            <div>
              <Label htmlFor="lastName">Last name</Label>
              <Input id="lastName" autoComplete="family-name" {...register("lastName")} />
              <FieldError>{errors.lastName?.message}</FieldError>
            </div>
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
          <div className="max-w-xs">
            <Label htmlFor="zipCode">ZIP code</Label>
            <Input id="zipCode" autoComplete="postal-code" {...register("zipCode")} />
            <FieldError>{errors.zipCode?.message}</FieldError>
          </div>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <p className="text-sm text-navy-600">
            A couple quick questions about your {currentService?.name.toLowerCase()} so we can start
            shopping the right coverage.
          </p>
          <div>
            <Label htmlFor="details.notes">Anything specific we should know?</Label>
            <textarea
              id="details.notes"
              rows={4}
              className="block w-full rounded-lg border border-navy-200 bg-white px-3.5 py-2.5 text-sm shadow-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              placeholder="Current carrier, vehicle/home details, coverage start date, etc."
              {...register("details.notes")}
            />
          </div>

          {needsSsn && (
            <div className="rounded-xl border border-gold-500/30 bg-gold-500/5 p-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-navy-900">
                <Lock className="h-4 w-4 text-gold-600" />
                Social Security Number (optional, encrypted end-to-end)
              </div>
              <p className="mt-1.5 text-xs text-navy-600">
                Providing your SSN lets us pull preliminary life insurance rates faster. It&apos;s
                encrypted in your browser before it ever leaves your device — our servers can only
                decrypt it with a private key that never touches the network.
              </p>
              <Input
                id="details.ssn"
                inputMode="numeric"
                placeholder="XXX-XX-XXXX"
                className="mt-3 max-w-xs"
                {...register("details.ssn")}
              />
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className="space-y-5">
          <div className="rounded-xl border border-navy-100 bg-navy-50 p-5 text-sm text-navy-700">
            <p>
              <strong>{currentService?.name}</strong> quote for the ZIP code and contact info you
              provided. A licensed agent will follow up by phone or email.
            </p>
          </div>
          <label className="flex items-start gap-3 text-sm text-navy-700">
            <input type="checkbox" className="mt-0.5 h-4 w-4 rounded border-navy-300" {...register("consent")} />
            <span>
              I agree to be contacted about this quote request and accept the{" "}
              <a href="/privacy" className="text-brand-600 underline">
                Privacy Policy
              </a>
              .
            </span>
          </label>
          <FieldError>{errors.consent?.message}</FieldError>
        </div>
      )}

      {serverError && <p className="text-sm text-red-600">{serverError}</p>}

      <div className="flex items-center justify-between border-t border-navy-100 pt-6">
        <Button
          type="button"
          variant="secondary"
          onClick={() => setStep((s) => Math.max(s - 1, 0))}
          disabled={step === 0}
        >
          Back
        </Button>
        {step < steps.length - 1 ? (
          <Button type="button" onClick={goNext}>
            Continue
          </Button>
        ) : (
          <Button type="submit" disabled={status === "submitting"}>
            {status === "submitting" && <Loader2 className="h-4 w-4 animate-spin" />}
            Submit Quote Request
          </Button>
        )}
      </div>
    </form>
  );
}
