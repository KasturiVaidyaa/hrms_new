export const PAYROLL_HOME = "/payroll";

/** Wizard step routes, index 0 = Step 1. */
export const STEP_PATHS = [
  "/payroll/run/setup",
  "/payroll/run/select",
  "/payroll/run/calculate",
  "/payroll/run/review",
  "/payroll/run/execute",
] as const;
