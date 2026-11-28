import React from "react";
import { ArrowRightIcon, CheckIcon } from "./payroll-icons";

interface WizardFooterProps {
  onSaveDraft: () => void;
  onBack?: () => void;
  onNext: () => void;
  nextLabel?: string;
  nextDisabled?: boolean;
  /** Explains why Next is disabled. */
  nextDisabledReason?: string;
  /** Left-hand summary (Step 2: "48 employees · Gross ₹24,80,000"). Renders the bar variant. */
  summary?: React.ReactNode;
}

const outline =
  "px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors";

export default function WizardFooter({
  onSaveDraft,
  onBack,
  onNext,
  nextLabel = "Next",
  nextDisabled = false,
  nextDisabledReason,
  summary,
}: WizardFooterProps) {
  const isFinish = nextLabel === "Finish";
  const buttons = (
    <div className="flex items-center gap-3">
      <button type="button" onClick={onSaveDraft} className={outline}>
        Save as draft
      </button>
      {onBack && (
        <button type="button" onClick={onBack} className={outline}>
          Back
        </button>
      )}
      <button
        type="button"
        onClick={onNext}
        disabled={nextDisabled}
        title={nextDisabled ? nextDisabledReason : undefined}
        className="px-4 py-2 text-sm font-medium text-white bg-brand-600 rounded-lg hover:bg-brand-700 transition-colors inline-flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-brand-600"
      >
        {nextLabel}
        {isFinish ? <CheckIcon size={15} /> : <ArrowRightIcon size={15} />}
      </button>
    </div>
  );

  if (summary) {
    return (
      <div className="sticky bottom-0 z-20 -mx-8 mt-6">
        <div className="bg-white border-t border-gray-200 px-8 py-4 flex flex-wrap items-center justify-between gap-3 shadow-[0_-4px_12px_rgba(16,24,40,0.04)]">
          <div className="text-sm text-gray-600">{summary}</div>
          {buttons}
        </div>
      </div>
    );
  }

  return <div className="flex justify-end pt-6 pb-2">{buttons}</div>;
}
