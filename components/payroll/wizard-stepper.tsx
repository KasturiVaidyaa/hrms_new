import React from "react";
import { CheckIcon } from "./payroll-icons";

export const WIZARD_STEPS = [
  { key: "setup", label: "Setup" },
  { key: "select", label: "Select employees" },
  { key: "calculate", label: "Calculate" },
  { key: "review", label: "Review" },
  { key: "execute", label: "Execute" },
] as const;

interface WizardStepperProps {
  /** Active step, 1–5. */
  current: number;
  /** Highest step the user may navigate to (completed steps and the active one). */
  furthest: number;
  onStepClick?: (step: number) => void;
}

export default function WizardStepper({ current, furthest, onStepClick }: WizardStepperProps) {
  return (
    <nav
      aria-label="Payroll run steps"
      className="bg-white rounded-2xl border border-gray-100 shadow-[0_1px_2px_rgba(16,24,40,0.04)] px-6 py-4 overflow-x-auto"
    >
      <ol className="flex items-center min-w-[720px]">
        {WIZARD_STEPS.map((step, i) => {
          const n = i + 1;
          const state = n < current ? "completed" : n === current ? "active" : "upcoming";
          const reachable = n <= furthest && n !== current;
          return (
            <React.Fragment key={step.key}>
              <li className="flex items-center gap-3 shrink-0" aria-current={state === "active" ? "step" : undefined}>
                <button
                  type="button"
                  disabled={!reachable}
                  onClick={() => onStepClick?.(n)}
                  className={`flex items-center gap-3 text-left ${reachable ? "cursor-pointer" : "cursor-default"}`}
                >
                  <span
                    className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-semibold shrink-0 ${
                      state === "upcoming"
                        ? "bg-white border border-gray-300 text-gray-400"
                        : "bg-brand-600 text-white"
                    } ${state === "active" ? "ring-4 ring-brand-100" : ""}`}
                  >
                    {state === "completed" ? <CheckIcon size={14} /> : n}
                  </span>
                  <span className="leading-tight">
                    <span className="block text-[10px] uppercase tracking-wider text-gray-400">Step {n}</span>
                    <span
                      className={`block text-base font-semibold ${
                        state === "upcoming" ? "text-gray-400" : "text-brand-700"
                      }`}
                    >
                      {step.label}
                    </span>
                  </span>
                </button>
              </li>
              {n < WIZARD_STEPS.length && (
                <li aria-hidden="true" className="flex-1 mx-4">
                  <div className={`h-px ${n < current ? "bg-brand-300" : "bg-gray-200"}`} />
                </li>
              )}
            </React.Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
