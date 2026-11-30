import { redirect } from "next/navigation";

// /settings/payroll on its own opens the first page of the sub-menu.
export default function PayrollSettingsIndex() {
  redirect("/settings/payroll/pay-schedule");
}
