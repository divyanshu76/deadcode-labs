"use client";

import Link from "next/link";
import React, { useReducer, useCallback, useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Container } from "@/components/ui/Container";
import { Button } from "@/components/ui/Button";
import { ClayIcon } from "@/components/ui/ClayIcon";
import { Reveal, Words } from "@/components/ui/Reveal";
import { Section, type Tone } from "@/components/ui/Section";
import { ArrowRight, ArrowLeft, Check, CircleAlert, XCircle, Loader2 } from "lucide-react";
import { REFUND_POLICY } from "@/data/business";
import { cn } from "@/lib/utils";
import type { ProjectInquiry, ProjectInquiryResponse } from "@/types/project-inquiry";
import { BUDGET_OPTIONS, CONTACT_METHODS, EMPTY_INQUIRY, PROJECT_TYPES } from "@/types/project-inquiry";

// ─── Constants ───────────────────────────────────────────────────────────────

const TOTAL_STEPS = 5;
const STEP_LABELS = ["Type", "Details", "Budget", "Contact", "Review"];

// ─── State & Reducer ─────────────────────────────────────────────────────────

type SubmissionState = "idle" | "submitting" | "success" | "error";

interface FormState {
  step: number;
  data: ProjectInquiry;
  errors: Partial<Record<keyof ProjectInquiry, string>>;
  submissionState: SubmissionState;
}

type FormAction =
  | { type: "SET_FIELD"; field: keyof ProjectInquiry; value: string }
  | { type: "SET_ERRORS"; errors: Partial<Record<keyof ProjectInquiry, string>> }
  | { type: "NEXT_STEP" }
  | { type: "PREV_STEP" }
  | { type: "GOTO_STEP"; step: number }
  | { type: "SET_SUBMISSION_STATE"; state: SubmissionState }
  | { type: "RESET" };

function formReducer(state: FormState, action: FormAction): FormState {
  switch (action.type) {
    case "SET_FIELD":
      return {
        ...state,
        data: { ...state.data, [action.field]: action.value },
        errors: { ...state.errors, [action.field]: undefined },
      };
    case "SET_ERRORS":
      return { ...state, errors: action.errors };
    case "NEXT_STEP":
      return { ...state, step: Math.min(state.step + 1, TOTAL_STEPS - 1), errors: {} };
    case "PREV_STEP":
      return { ...state, step: Math.max(state.step - 1, 0), errors: {} };
    case "GOTO_STEP":
      return { ...state, step: action.step, errors: {} };
    case "SET_SUBMISSION_STATE":
      return { ...state, submissionState: action.state };
    case "RESET":
      return { step: 0, data: EMPTY_INQUIRY, errors: {}, submissionState: "idle" };
    default:
      return state;
  }
}

// ─── Validation ──────────────────────────────────────────────────────────────

function validateStep(
  step: number,
  data: ProjectInquiry
): Partial<Record<keyof ProjectInquiry, string>> {
  const errors: Partial<Record<keyof ProjectInquiry, string>> = {};

  if (step === 0) {
    if (!data.projectType) errors.projectType = "Please select a project type.";
  }
  if (step === 1) {
    if (!data.projectDescription.trim()) {
      errors.projectDescription = "Please tell us about your project.";
    } else if (data.projectDescription.trim().length < 20) {
      errors.projectDescription = "Please add a bit more detail (at least 20 characters).";
    }
    if (data.websiteUrl && !/^https?:\/\/.+/.test(data.websiteUrl.trim())) {
      errors.websiteUrl = "Enter a valid URL starting with http:// or https://";
    }
  }
  if (step === 2) {
    if (!data.budget) errors.budget = "Please select a budget range.";
  }
  if (step === 3) {
    if (!data.name.trim() || data.name.trim().length < 2) {
      errors.name = "Please enter your full name (at least 2 characters).";
    }
    if (!data.email.trim()) {
      errors.email = "Email address is required.";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email.trim())) {
      errors.email = "Please enter a valid email address.";
    }
  }
  return errors;
}

// ─── Transition variants ─────────────────────────────────────────────────────

const easeOut: [number, number, number, number] = [0.25, 1, 0.5, 1];

const stepVariants = {
  enter: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? 14 : -14,
  }),
  center: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.3, ease: easeOut },
  },
  exit: (direction: number) => ({
    opacity: 0,
    x: direction > 0 ? -14 : 14,
    transition: { duration: 0.22, ease: easeOut },
  }),
};

// ─── SelectCard ───────────────────────────────────────────────────────────────

interface SelectCardProps {
  label: string;
  selected: boolean;
  onClick: () => void;
}

function SelectCard({ label, selected, onClick }: SelectCardProps) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onClick}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") onClick();
      }}
      className={cn(
        "group flex min-h-[58px] items-center justify-between gap-3 rounded-[20px] px-4 py-3 text-left text-base font-medium transition-[box-shadow,background-color,translate] duration-300 md:px-5",
        selected ? "clay-well text-ink" : "clay-btn-soft text-ink"
      )}
    >
      {label}
      <span
        aria-hidden="true"
        className={cn(
          "flex h-6 w-6 shrink-0 items-center justify-center rounded-full transition-colors duration-300",
          selected ? "clay-btn" : "clay-well"
        )}
      >
        {selected && <Check className="h-3.5 w-3.5" strokeWidth={3} />}
      </span>
    </button>
  );
}

// ─── Field ────────────────────────────────────────────────────────────────────

interface FieldProps {
  id: string;
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}

function Field({ id, label, required, error, children }: FieldProps) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={id} className="text-[15px] font-medium text-ink">
        {label}
        {required && (
          <span className="ml-1 text-accent" aria-label="required">
            *
          </span>
        )}
      </label>
      {children}
      {error && (
        <p role="alert" id={`${id}-error`} className="mt-0.5 flex items-start gap-1.5 text-[15px] font-medium text-accent">
          <CircleAlert className="mt-[3px] h-4 w-4 shrink-0" aria-hidden="true" />
          {error}
        </p>
      )}
    </div>
  );
}

const inputCls = "clay-input min-h-[52px] w-full px-4 py-3 text-base";

// ─── Steps ────────────────────────────────────────────────────────────────────

interface StepProps {
  data: ProjectInquiry;
  errors: Partial<Record<keyof ProjectInquiry, string>>;
  dispatch: React.Dispatch<FormAction>;
}

function Step1Type({ data, errors, dispatch }: StepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="title mb-1 text-[26px] md:text-[32px]">
          What do you need?
        </h3>
        {errors.projectType && (
          <p role="alert" className="mt-1 text-[15px] font-medium text-accent">
            {errors.projectType}
          </p>
        )}
      </div>
      <div
        className="grid grid-cols-1 gap-3 min-[420px]:grid-cols-2"
        role="radiogroup"
        aria-label="Project type"
      >
        {PROJECT_TYPES.map((type) => (
          <SelectCard
            key={type}
            label={type}
            selected={data.projectType === type}
            onClick={() =>
              dispatch({ type: "SET_FIELD", field: "projectType", value: type })
            }
          />
        ))}
      </div>
    </div>
  );
}

function Step2Details({ data, errors, dispatch }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <h3 className="title text-[26px] md:text-[32px]">
        Tell us about the project.
      </h3>

      <Field id="projectTitle" label="Project name / working title">
        <input
          id="projectTitle"
          type="text"
          value={data.projectTitle}
          onChange={(e) =>
            dispatch({ type: "SET_FIELD", field: "projectTitle", value: e.target.value })
          }
          placeholder="e.g. Aura — Brand Refresh"
          className={inputCls}
          autoComplete="off"
        />
      </Field>

      <Field
        id="projectDescription"
        label="Project description"
        required
        error={errors.projectDescription}
      >
        <textarea
          id="projectDescription"
          aria-invalid={Boolean(errors.projectDescription)}
          value={data.projectDescription}
          onChange={(e) =>
            dispatch({
              type: "SET_FIELD",
              field: "projectDescription",
              value: e.target.value,
            })
          }
          placeholder="Tell us what you're looking to build, improve, or automate..."
          rows={5}
          className={cn(inputCls, "resize-none min-h-[120px]")}
          aria-describedby={errors.projectDescription ? "projectDescription-error" : undefined}
        />
      </Field>

      <Field
        id="websiteUrl"
        label="Existing website / app URL"
        error={errors.websiteUrl}
      >
        <input
          id="websiteUrl"
          aria-invalid={Boolean(errors.websiteUrl)}
          type="url"
          value={data.websiteUrl}
          onChange={(e) =>
            dispatch({ type: "SET_FIELD", field: "websiteUrl", value: e.target.value })
          }
          placeholder="https://yourwebsite.com"
          className={inputCls}
          autoComplete="url"
        />
      </Field>
    </div>
  );
}

function Step3Budget({ data, errors, dispatch }: StepProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h3 className="title mb-1 text-[26px] md:text-[32px]">
          What&apos;s your expected budget?
        </h3>
        <p className="text-base text-ink-soft">
          Not sure? That&apos;s completely fine. We&apos;ll help define the scope first. These ranges follow our{" "}
          <Link href="/#pricing" className="font-semibold text-ink underline underline-offset-4">starting prices in India</Link>.
        </p>
        {errors.budget && (
          <p role="alert" className="mt-1 text-[15px] font-medium text-accent">
            {errors.budget}
          </p>
        )}
      </div>
      <div
        className="grid grid-cols-1 gap-3 sm:grid-cols-2"
        role="radiogroup"
        aria-label="Budget range"
      >
        {BUDGET_OPTIONS.map((option) => (
          <SelectCard
            key={option}
            label={option}
            selected={data.budget === option}
            onClick={() =>
              dispatch({ type: "SET_FIELD", field: "budget", value: option })
            }
          />
        ))}
      </div>
    </div>
  );
}

function Step4Contact({ data, errors, dispatch }: StepProps) {
  return (
    <div className="flex flex-col gap-5">
      <h3 className="title text-[26px] md:text-[32px]">
        How can we reach you?
      </h3>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <Field id="name" label="Full name" required error={errors.name}>
          <input
            id="name"
            aria-invalid={Boolean(errors.name)}
            type="text"
            value={data.name}
            onChange={(e) =>
              dispatch({ type: "SET_FIELD", field: "name", value: e.target.value })
            }
            placeholder="Your name"
            className={inputCls}
            autoComplete="name"
          />
        </Field>

        <Field id="business" label="Business / Brand">
          <input
            id="business"
            type="text"
            value={data.business}
            onChange={(e) =>
              dispatch({ type: "SET_FIELD", field: "business", value: e.target.value })
            }
            placeholder="Your company or brand"
            className={inputCls}
            autoComplete="organization"
          />
        </Field>
      </div>

      <Field id="email" label="Email address" required error={errors.email}>
        <input
          id="email"
          aria-invalid={Boolean(errors.email)}
          type="email"
          value={data.email}
          onChange={(e) =>
            dispatch({ type: "SET_FIELD", field: "email", value: e.target.value })
          }
          placeholder="you@example.com"
          className={inputCls}
          autoComplete="email"
        />
      </Field>

      <Field id="phone" label="Phone / WhatsApp">
        <input
          id="phone"
          type="tel"
          value={data.phone}
          onChange={(e) =>
            dispatch({ type: "SET_FIELD", field: "phone", value: e.target.value })
          }
          placeholder="+91 98765 43210"
          className={inputCls}
          autoComplete="tel"
        />
      </Field>

      <Field id="preferredContact" label="Preferred contact method">
        <div
          className="flex flex-wrap gap-2"
          role="radiogroup"
          aria-label="Preferred contact method"
        >
          {CONTACT_METHODS.map((method) => (
            <button
              key={method}
              type="button"
              role="radio"
              aria-checked={data.preferredContact === method}
              onClick={() =>
                dispatch({
                  type: "SET_FIELD",
                  field: "preferredContact",
                  value: data.preferredContact === method ? "" : method,
                })
              }
              className={cn(
                "min-h-11 rounded-full px-5 text-[15px] font-medium",
                data.preferredContact === method ? "clay-btn" : "clay-btn-soft"
              )}
            >
              {method}
            </button>
          ))}
        </div>
      </Field>
    </div>
  );
}

// ─── Review Row ───────────────────────────────────────────────────────────────

interface ReviewRowProps {
  label: string;
  value: string;
  onEdit: () => void;
}

function ReviewRow({ label, value, onEdit }: ReviewRowProps) {
  if (!value) return null;
  return (
    <div className="flex items-start justify-between py-3 border-b border-line last:border-0 gap-4">
      <div className="flex-1 min-w-0">
        <p className="mb-0.5 text-sm text-ink-muted">
          {label}
        </p>
        <p className="break-words text-base font-medium leading-relaxed text-ink">
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={onEdit}
        className="shrink-0 rounded px-2 py-1 text-[15px] font-semibold text-accent underline underline-offset-4"
        aria-label={`Edit ${label}`}
      >
        Edit
      </button>
    </div>
  );
}

// ─── Step 5 Review ────────────────────────────────────────────────────────────

interface Step5ReviewProps {
  data: ProjectInquiry;
  onGotoStep: (step: number) => void;
  isSubmitting: boolean;
  onSubmit: () => void;
}

function Step5Review({ data, onGotoStep, isSubmitting, onSubmit }: Step5ReviewProps) {
  return (
    <div className="flex flex-col gap-5">
      <h3 className="title text-[26px] md:text-[32px]">
        Review your project brief.
      </h3>

      <div className="clay-well rounded-[22px] px-5 py-2 md:px-6">
        <ReviewRow
          label="Project type"
          value={data.projectType}
          onEdit={() => onGotoStep(0)}
        />
        {data.projectTitle && (
          <ReviewRow
            label="Working title"
            value={data.projectTitle}
            onEdit={() => onGotoStep(1)}
          />
        )}
        <ReviewRow
          label="Description"
          value={data.projectDescription}
          onEdit={() => onGotoStep(1)}
        />
        {data.websiteUrl && (
          <ReviewRow
            label="Website"
            value={data.websiteUrl}
            onEdit={() => onGotoStep(1)}
          />
        )}
        <ReviewRow label="Budget" value={data.budget} onEdit={() => onGotoStep(2)} />
        <ReviewRow label="Name" value={data.name} onEdit={() => onGotoStep(3)} />
        {data.business && (
          <ReviewRow
            label="Business / Brand"
            value={data.business}
            onEdit={() => onGotoStep(3)}
          />
        )}
        <ReviewRow label="Email" value={data.email} onEdit={() => onGotoStep(3)} />
        {data.phone && (
          <ReviewRow
            label="Phone / WhatsApp"
            value={data.phone}
            onEdit={() => onGotoStep(3)}
          />
        )}
        {data.preferredContact && (
          <ReviewRow
            label="Preferred contact"
            value={data.preferredContact}
            onEdit={() => onGotoStep(3)}
          />
        )}
      </div>

      <Button
        type="button"
        onClick={onSubmit}
        disabled={isSubmitting}
        className={cn(
          "h-14 w-full",
          isSubmitting && "opacity-70 pointer-events-none"
        )}
      >
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
            Sending brief...
          </>
        ) : (
          <>
            Send Project Brief{" "}
            <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </>
        )}
      </Button>
      <p className="text-center text-sm leading-relaxed text-ink-soft">
        Sending a brief isn&apos;t a payment. If we work together, {REFUND_POLICY.short.charAt(0).toLowerCase() + REFUND_POLICY.short.slice(1)}{" "}
        <Link href={REFUND_POLICY.path} className="font-semibold underline underline-offset-4">Refund policy</Link>
      </p>
    </div>
  );
}

// ─── Success State ────────────────────────────────────────────────────────────

function SuccessState({ confirmationSent, onReset }: { confirmationSent: boolean; onReset: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4, ease: easeOut }}
      className="flex flex-col items-center text-center py-10 md:py-14 gap-5"
    >
      <ClayIcon name="launch" size={220} className="h-[150px] w-[150px]" />
      <div>
        <p className="mb-2 text-base font-semibold text-accent">Brief received</p>
        <h3 className="display mb-4 text-[34px] md:text-[44px]">
          You&apos;re on our radar.
        </h3>
        <p className="mx-auto max-w-sm text-[17px] text-ink-soft leading-relaxed">
          Thanks for sharing your project. We&apos;ll review the brief and get back to you with
          next steps.
          {confirmationSent && " A confirmation is on its way to your inbox."}
        </p>
      </div>
      <button
        type="button"
        onClick={onReset}
        className="mt-2 rounded px-2 py-1 text-base font-medium underline underline-offset-4"
      >
        Back to site
      </button>
    </motion.div>
  );
}

// ─── Error State ──────────────────────────────────────────────────────────────

function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3, ease: easeOut }}
      className="flex flex-col items-center text-center py-10 md:py-14 gap-5"
    >
      <div className="clay-well flex h-20 w-20 items-center justify-center rounded-full">
        <XCircle className="h-9 w-9 text-accent" aria-hidden="true" />
      </div>
      <div>
        <h3 className="title mb-2 text-[26px] md:text-[32px]">
          Something went wrong.
        </h3>
        <p className="mx-auto max-w-sm text-[17px] text-ink-soft leading-relaxed">
          We couldn&apos;t send your project brief right now. Please try again or reach out
          directly.
        </p>
      </div>
      <div className="flex flex-col sm:flex-row items-center gap-3 mt-2">
        <Button type="button" onClick={onRetry} >
          Try Again
        </Button>
        <a
          href="mailto:contact@deadcode.space"
          className="px-2 py-1 text-base font-medium text-accent underline underline-offset-4"
        >
          Email us directly
        </a>
      </div>
    </motion.div>
  );
}

// ─── Progress Bar ─────────────────────────────────────────────────────────────

function ProgressBar({ step }: { step: number }) {
  return (
    <div
      className="mb-9 md:mb-11"
      role="progressbar"
      aria-valuenow={step + 1}
      aria-valuemin={1}
      aria-valuemax={TOTAL_STEPS}
      aria-label={`Step ${step + 1} of ${TOTAL_STEPS}: ${STEP_LABELS[step]}`}
    >
      <div className="clay-well h-4 overflow-hidden rounded-full p-1">
        <div
          className="clay-btn h-full rounded-full transition-[width] duration-700 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ width: `${((step + 1) / TOTAL_STEPS) * 100}%` }}
        />
      </div>
      <div className="mt-3 flex text-sm">
        {STEP_LABELS.map((label, i) => (
          <span key={label} className={cn("flex-1 text-center", i === step ? "font-semibold text-ink" : "text-ink-muted max-sm:invisible")}>
            {label}
          </span>
        ))}
      </div>
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────

/** On the standalone /start-a-project page the section heading is the page's h1. */
export function ProjectEstimator({ headingLevel = "h2", from = "ivory", to }: { headingLevel?: "h1" | "h2"; from?: Tone; to?: Tone }) {
  const Heading = headingLevel;
  const [state, dispatch] = useReducer(formReducer, {
    step: 0,
    data: EMPTY_INQUIRY,
    errors: {},
    submissionState: "idle",
  });

  const [direction, setDirection] = useState(1);
  const [confirmationSent, setConfirmationSent] = useState(false);

  const handleNext = useCallback(() => {
    const errors = validateStep(state.step, state.data);
    if (Object.keys(errors).length > 0) {
      dispatch({ type: "SET_ERRORS", errors });
      return;
    }
    setDirection(1);
    dispatch({ type: "NEXT_STEP" });
  }, [state.step, state.data]);

  const handleBack = useCallback(() => {
    setDirection(-1);
    dispatch({ type: "PREV_STEP" });
  }, []);

  const handleGotoStep = useCallback(
    (step: number) => {
      setDirection(step > state.step ? 1 : -1);
      dispatch({ type: "GOTO_STEP", step });
    },
    [state.step]
  );

  const handleSubmit = useCallback(async () => {
    if (state.submissionState === "submitting") return;
    dispatch({ type: "SET_SUBMISSION_STATE", state: "submitting" });

    const payload: ProjectInquiry = {
      ...state.data,
      submittedAt: new Date().toISOString(),
    };

    try {
      const res = await fetch("/api/project-inquiry", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const result: ProjectInquiryResponse = await res.json();

      if (res.ok && result.success) {
        setConfirmationSent(result.confirmationSent === true);
        dispatch({ type: "SET_SUBMISSION_STATE", state: "success" });
      } else {
        dispatch({ type: "SET_SUBMISSION_STATE", state: "error" });
      }
    } catch {
      dispatch({ type: "SET_SUBMISSION_STATE", state: "error" });
    }
  }, [state.data, state.submissionState]);

  const handleReset = useCallback(() => {
    dispatch({ type: "RESET" });
    setDirection(1);
  }, []);

  const handleRetry = useCallback(() => {
    dispatch({ type: "SET_SUBMISSION_STATE", state: "idle" });
  }, []);

  const isSubmitting = state.submissionState === "submitting";

  // Soft "can continue" gate (button enabled/disabled)
  const canContinue = (() => {
    if (state.step === 0) return !!state.data.projectType;
    if (state.step === 1) return state.data.projectDescription.trim().length >= 1;
    if (state.step === 2) return !!state.data.budget;
    if (state.step === 3) return !!(state.data.name.trim() && state.data.email.trim());
    return true;
  })();

  const isTerminalState =
    state.submissionState === "success" || state.submissionState === "error";

  return (
    <>
      {/* Anchor alias so Final CTA "Start a Project" button also works */}
      <div id="start-a-project" className="sr-only" aria-hidden="true" />

      <Section id="start-project" tone="dusty" from={from} to={to} aria-labelledby="estimator-heading">
        <Container>
          <div className="mx-auto max-w-[860px]">
            <div className="mb-12 text-center md:mb-16">
              <Reveal>
                <span className="label">06 — Project Estimator</span>
              </Reveal>
              <Heading id="estimator-heading" className="display mt-6 text-[length:clamp(42px,6.6vw,92px)]">
                <Words text="Start a project." />
              </Heading>
              <Reveal delay={0.15}>
                <p className="mx-auto mt-6 max-w-lg text-[17px] leading-relaxed text-ink-soft">
                  Tell us what you&apos;re building. We&apos;ll help shape the scope, estimate the
                  effort, and define the right technical direction.
                </p>
              </Reveal>
            </div>

            <Reveal y={56} className="tone-ivory clay overflow-hidden rounded-[34px] p-5 sm:p-8 md:rounded-[48px] md:p-12">
              <AnimatePresence mode="wait" initial={false} custom={direction}>
                {state.submissionState === "success" ? (
                  <motion.div key="success">
                    <SuccessState confirmationSent={confirmationSent} onReset={handleReset} />
                  </motion.div>
                ) : state.submissionState === "error" ? (
                  <motion.div key="error">
                    <ErrorState onRetry={handleRetry} />
                  </motion.div>
                ) : (
                  <motion.div
                    key={`step-${state.step}`}
                    custom={direction}
                    variants={stepVariants}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    className="flex flex-col max-w-2xl mx-auto w-full"
                  >
                    {/* Progress */}
                    <ProgressBar step={state.step} />

                    {/* Step Content */}
                    <div>
                      {state.step === 0 && (
                        <Step1Type
                          data={state.data}
                          errors={state.errors}
                          dispatch={dispatch}
                        />
                      )}
                      {state.step === 1 && (
                        <Step2Details
                          data={state.data}
                          errors={state.errors}
                          dispatch={dispatch}
                        />
                      )}
                      {state.step === 2 && (
                        <Step3Budget
                          data={state.data}
                          errors={state.errors}
                          dispatch={dispatch}
                        />
                      )}
                      {state.step === 3 && (
                        <Step4Contact
                          data={state.data}
                          errors={state.errors}
                          dispatch={dispatch}
                        />
                      )}
                      {state.step === 4 && (
                        <Step5Review
                          data={state.data}
                          onGotoStep={handleGotoStep}
                          isSubmitting={isSubmitting}
                          onSubmit={handleSubmit}
                        />
                      )}
                    </div>

                    {/* ── Navigation footer (all steps except review) ── */}
                    {!isTerminalState && state.step < TOTAL_STEPS - 1 && (
                      <div className="mt-9 flex items-center justify-between border-t border-line pt-6">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleBack}
                          disabled={state.step === 0}
                          className={cn(state.step === 0 && "invisible")}
                          aria-hidden={state.step === 0}
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          Back
                        </Button>
                        <Button
                          type="button"
                          onClick={handleNext}
                          disabled={!canContinue}
                        >
                          Continue
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </Button>
                      </div>
                    )}

                    {/* ── Back button on review step ── */}
                    {!isTerminalState && state.step === TOTAL_STEPS - 1 && !isSubmitting && (
                      <div className="mt-6 border-t border-line pt-5">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={handleBack}
                        >
                          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                          Back
                        </Button>
                      </div>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </Reveal>
          </div>
        </Container>
      </Section>
    </>
  );
}
