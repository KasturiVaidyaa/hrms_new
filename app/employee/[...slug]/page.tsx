import { redirect } from "next/navigation";

// Any /employee/* path without its own page falls back to the dashboard.
export default function EmployeeCatchAll() {
  redirect("/employee/dashboard");
}
