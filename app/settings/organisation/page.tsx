import { redirect } from "next/navigation";

// "Organisation" in the breadcrumb has no page of its own; open its first tab.
export default function OrganisationIndex() {
  redirect("/settings/organisation/profile");
}
