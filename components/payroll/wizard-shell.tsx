"use client";

import React, { useEffect } from "react";
import { useRouter } from "next/navigation";
import AppShell from "@/components/app-shell";
import Toast from "@/components/organisation/toast";
import WizardStepper from "./wizard-stepper";
import WizardFooter from "./wizard-footer";
import { usePayroll } from "./payroll-context";
import { useToast } from "./use-toast";
import { PAYROLL_HOME, STEP_PATHS } from "./routes";

interface WizardShellProps {
  /** Current step, 1–5. */
  step: number;
  children: React.ReactNode;
  /** Return false to stay on the step (e.g. validation failed). */
  onNext?: () => boolean | void;
  nextLabel?: string;
  nextDisabled?: boolean;
  nextDisabledReason?: string;
  footerSummary?: React.ReactNode;
  /** Step 1 has no page title in the design. */
  hideTitle?: boolean;
}

/**
 * Common frame for every wizard step: app layout, title, stepper, footer,
 * step-gating (can't skip ahead) and draft saving.
 */
export default function WizardShell({
  step,
  children,
  onNext,
  nextLabel = "Next",
  nextDisabled,
  nextDisabledReason,
  footerSummary,
  hideTitle = false,
}: WizardShellProps) {
  const router = useRouter();
  const { hydrated, run, advanceTo, saveDraft } = usePayroll();
  const { toast, show, close } = useToast();

  const locked = hydrated && step > run.furthestStep;

  // Steps can't be skipped: send the user back to the furthest step they have reached.
  useEffect(() => {
    if (locked) router.replace(STEP_PATHS[run.furthestStep - 1]);
  }, [locked, run.furthestStep, router]);

  const handleNext = () => {
    if (onNext?.() === false) return;
    if (step < STEP_PATHS.length) {
      advanceTo(step + 1);
      router.push(STEP_PATHS[step]);
    }
  };

  const handleBack = () => router.push(step > 1 ? STEP_PATHS[step - 2] : PAYROLL_HOME);

  const handleSaveDraft = () => {
    saveDraft();
    show("Draft saved");
  };

  return (
    <AppShell activePath="/payroll">
      <div className="font-sans px-8 py-6 max-w-[1280px] mx-auto">
        {!hideTitle && (
          <h1 className="text-[28px] leading-tight font-semibold text-gray-900 mb-5">
            {run.setup.payPeriodMonth} Payroll Run
          </h1>
        )}
        <WizardStepper
          current={step}
          furthest={run.furthestStep}
          onStepClick={(n) => router.push(STEP_PATHS[n - 1])}
        />

        {hydrated && !locked ? (
          <>
            <div className="mt-6">{children}</div>
            <WizardFooter
              onSaveDraft={handleSaveDraft}
              onBack={step > 1 ? handleBack : undefined}
              onNext={handleNext}
              nextLabel={nextLabel}
              nextDisabled={nextDisabled}
              nextDisabledReason={nextDisabledReason}
              summary={footerSummary}
            />
          </>
        ) : (
          <div className="mt-6 h-64 rounded-2xl bg-white/60 animate-pulse" />
        )}
      </div>
      <Toast message={toast.message} type={toast.type} visible={toast.visible} onClose={close} />
    </AppShell>
  );
}
